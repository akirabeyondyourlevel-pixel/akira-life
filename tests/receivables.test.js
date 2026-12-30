import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../debts.js");
await import("../receivables.js");

const core = globalThis.AkiraCore;
const receivables = globalThis.AkiraReceivables.create(core);
const concurrentReceivables = globalThis.AkiraReceivables.create(core);
const backupPassphrase = "receivables backup phrase";

test("Receivables CRUD, payments, concurrency, dashboard, persistence, and backup restore", async () => {
  await core.open();
  await core.migrateLegacy(null);

  await assert.rejects(receivables.save({ borrowerName: " ", initialAmount: 1000, lentDate: "2026-01-01", dueDate: "2026-02-01" }), /Nama peminjam wajib/);
  await assert.rejects(receivables.save({ borrowerName: "Invalid amount", initialAmount: 0, lentDate: "2026-01-01", dueDate: "2026-02-01" }), /Nominal awal/);
  await assert.rejects(receivables.save({ borrowerName: "Fraction", initialAmount: 1.5, lentDate: "2026-01-01", dueDate: "2026-02-01" }), /nominal rupiah bulat/);
  await assert.rejects(receivables.save({ borrowerName: "Invalid date", initialAmount: 1000, lentDate: "2026-02-30", dueDate: "2026-03-01" }), /Tanggal uang dipinjamkan/);
  await assert.rejects(receivables.save({ borrowerName: "Date order", initialAmount: 1000, lentDate: "2026-02-01", dueDate: "2026-01-01" }), /tidak boleh lebih awal/);

  const primaryId = await receivables.save({
    borrowerName: "Rani",
    phone: "08123456789",
    initialAmount: 100_000,
    lentDate: "2026-11-01",
    dueDate: "2027-01-15",
    description: "Modal usaha",
    notes: "Dibayar bertahap"
  });
  const overdueId = await receivables.save({
    borrowerName: "Budi",
    initialAmount: 150_000,
    lentDate: "2026-01-01",
    dueDate: "2026-12-29"
  });
  const soonId = await receivables.save({
    borrowerName: "Nina",
    initialAmount: 300_000,
    lentDate: "2026-10-01",
    dueDate: "2027-01-03"
  });
  const concurrentId = await receivables.save({
    borrowerName: "Tono",
    initialAmount: 500_000,
    lentDate: "2026-10-01",
    dueDate: "2027-01-20"
  });

  let account = await receivables.get(primaryId, { today: "2026-12-30" });
  assert.equal(account.status, "unpaid");
  assert.equal(account.remainingAmount, 100_000);
  await assert.rejects(receivables.addPayment({ accountId: primaryId, amount: 0, date: "2026-12-01" }), /Nominal pembayaran/);
  await assert.rejects(receivables.addPayment({ accountId: primaryId, amount: 100_001, date: "2026-12-01" }), /melebihi sisa piutang/);

  const partialId = await receivables.addPayment({
    accountId: primaryId,
    amount: 25_000,
    date: "2026-12-01",
    notes: "Diterima sebagian"
  });
  account = await receivables.get(primaryId, { today: "2026-12-30" });
  assert.equal(account.status, "partial");
  assert.equal(account.paidAmount, 25_000);
  assert.equal(account.remainingAmount, 75_000);
  assert.equal((await receivables.list({ status: "partial" })).some(row => row.id === primaryId), true);
  assert.equal((await receivables.list({ status: "unpaid" })).some(row => row.id === overdueId), true);
  await assert.rejects(receivables.save({ ...account, initialAmount: 20_000 }), /tidak boleh lebih kecil/);

  const updatedId = await receivables.save({
    ...account,
    borrowerName: "Rani Wijaya",
    phone: "0215550123",
    initialAmount: 100_000,
    description: "Modal dan peralatan",
    notes: "Jadwal diperbarui"
  });
  assert.equal(updatedId, primaryId);
  assert.equal((await receivables.get(primaryId)).payments[0].id, partialId);

  const fullPaymentId = await receivables.addPayment({
    accountId: primaryId,
    amount: 75_000,
    date: "2026-12-30",
    notes: "Pelunasan"
  });
  account = await receivables.get(primaryId, { today: "2026-12-30" });
  assert.equal(account.status, "paid");
  assert.equal(account.remainingAmount, 0);
  assert.equal(account.paidAmount, account.initialAmount);
  assert.deepEqual(account.payments.map(payment => payment.id), [fullPaymentId, partialId]);
  await assert.rejects(receivables.addPayment({ accountId: primaryId, amount: 1, date: "2026-12-30" }), /sudah lunas/);

  const simultaneousPayments = await Promise.allSettled([
    receivables.addPayment({ accountId: concurrentId, amount: 400_000, date: "2026-12-30", notes: "Transfer A" }),
    concurrentReceivables.addPayment({ accountId: concurrentId, amount: 400_000, date: "2026-12-30", notes: "Transfer B" })
  ]);
  assert.equal(simultaneousPayments.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(simultaneousPayments.filter(result => result.status === "rejected").length, 1);
  assert.equal((await receivables.get(concurrentId)).remainingAmount, 100_000);

  assert.equal((await receivables.list({ status: "active", today: "2026-12-30" })).length, 3);
  assert.equal((await receivables.list({ status: "paid", today: "2026-12-30" })).length, 1);
  assert.deepEqual((await receivables.list({ status: "overdue", today: "2026-12-30" })).map(row => row.id), [overdueId]);
  assert.equal((await receivables.list({ query: "rani wijaya" })).length, 1);
  assert.equal((await receivables.list({ sortBy: "amount", direction: "desc" }))[0].id, concurrentId);
  assert.equal((await receivables.list({ sortBy: "dueDate", direction: "asc" }))[0].id, overdueId);
  const dashboard = await receivables.dashboard({ today: "2026-12-30", dueSoonDays: 7 });
  assert.equal(dashboard.totalInitial, 1_050_000);
  assert.equal(dashboard.totalPaid, 500_000);
  assert.equal(dashboard.totalRemaining, 550_000);
  assert.equal(dashboard.activeCount, 3);
  assert.equal(dashboard.dueSoonCount, 1);
  assert.equal(dashboard.overdueCount, 1);
  assert.ok(dashboard.recentPayments.some(payment => payment.borrowerName === "Rani Wijaya"));
  assert.equal((await core.search("Rani Wijaya")).some(item => item.store === "receivables" && item.id === primaryId), true);

  await core.close();
  await core.open();
  assert.equal((await receivables.get(primaryId)).payments.length, 2);
  assert.equal((await receivables.get(primaryId)).paidAmount, 100_000);
  const backup = await core.backup.create(backupPassphrase);
  await receivables.delete(primaryId);
  assert.equal(await receivables.get(primaryId), undefined);
  assert.equal((await core.entities.list("payments")).some(payment => payment.accountId === primaryId && payment.accountType === "receivable"), false);

  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  account = await receivables.get(primaryId);
  assert.equal(account.borrowerName, "Rani Wijaya");
  assert.equal(account.payments.length, 2);
  assert.equal(account.paidAmount, account.initialAmount);
  assert.equal((await receivables.history(primaryId)).length, 2);
  assert.equal((await core.entities.list("payments")).some(payment => payment.accountType === "debt"), false);

  await core.close();
});
