import test from "node:test";
process.env.TZ = "Asia/Jakarta";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../debts.js");

const core = globalThis.AkiraCore;
const debts = globalThis.AkiraDebts.create(core);
const backupPassphrase = "debt backup phrase: restore all";

test("Debt CRUD, partial/full payments, validation, dashboard, history, and backup restore", async () => {
  await core.open();
  await core.migrateLegacy(null);

  await assert.rejects(debts.save({ lenderName: " ", initialAmount: 1000, loanDate: "2026-01-01", dueDate: "2026-02-01" }), /Nama pemberi pinjaman wajib/);
  await assert.rejects(debts.save({ lenderName: "Invalid amount", initialAmount: 0, loanDate: "2026-01-01", dueDate: "2026-02-01" }), /Jumlah utang awal/);
  await assert.rejects(debts.save({ lenderName: "Fraction", initialAmount: 1.5, loanDate: "2026-01-01", dueDate: "2026-02-01" }), /nominal rupiah bulat/);
  await assert.rejects(debts.save({ lenderName: "Invalid date", initialAmount: 1000, loanDate: "2026-02-30", dueDate: "2026-03-01" }), /Tanggal pinjaman/);
  await assert.rejects(debts.save({ lenderName: "Date order", initialAmount: 1000, loanDate: "2026-02-01", dueDate: "2026-01-01" }), /tidak boleh lebih awal/);

  const primaryId = await debts.save({
    lenderName: "Bank Nusantara",
    phone: "08123456789",
    initialAmount: 10_000_000,
    loanDate: "2026-11-01",
    dueDate: "2027-01-15",
    description: "Modal usaha",
    notes: "Cicilan pertama"
  });
  const overdueId = await debts.save({
    lenderName: "Koperasi Lama",
    initialAmount: 1_500_000,
    loanDate: "2026-01-01",
    dueDate: "2026-12-29"
  });
  const soonId = await debts.save({
    lenderName: "Teman Usaha",
    initialAmount: 30_000_000,
    loanDate: "2026-10-01",
    dueDate: "2027-01-03"
  });
  const concurrentId = await debts.save({
    lenderName: "Keluarga",
    initialAmount: 5_000_000,
    loanDate: "2026-10-01",
    dueDate: "2027-01-20"
  });

  let debt = await debts.get(primaryId, { today: "2026-12-30" });
  assert.equal(debt.status, "unpaid");
  assert.equal(debt.remainingAmount, 10_000_000);
  assert.deepEqual(debt.payments, []);
  await assert.rejects(debts.addPayment({ debtId: primaryId, amount: 0, date: "2026-12-01" }), /Nominal pembayaran/);
  await assert.rejects(debts.addPayment({ debtId: primaryId, amount: 1000, date: "2026-02-30" }), /Tanggal pembayaran/);
  await assert.rejects(debts.addPayment({ debtId: primaryId, amount: 10_000_001, date: "2026-12-01" }), /melebihi sisa utang/);

  const createdAt = debt.createdAt;
  const partialPaymentId = await debts.addPayment({
    debtId: primaryId,
    amount: 3_000_000,
    date: "2026-12-01",
    notes: "Pembayaran sebagian"
  });
  debt = await debts.get(primaryId, { today: "2026-12-30" });
  assert.equal(debt.paidAmount, 3_000_000);
  assert.equal(debt.remainingAmount, 7_000_000);
  assert.equal(debt.status, "partial");
  await assert.rejects(debts.save({ ...debt, initialAmount: 2_000_000 }), /lebih kecil dari total pembayaran/);
  assert.equal(await core.entities.delete("debts", primaryId).then(() => false, error => /relasi/i.test(error.message)), true);

  const editedId = await debts.save({
    ...debt,
    lenderName: "Bank Nusantara Baru",
    phone: "0215550123",
    initialAmount: 10_000_000,
    description: "Modal dan peralatan",
    notes: "Jadwal pembayaran diperbarui"
  });
  assert.equal(editedId, primaryId);
  assert.equal((await debts.history(primaryId)).length, 1);
  assert.equal((await debts.get(primaryId)).createdAt, createdAt);
  assert.equal((await debts.get(primaryId)).payments[0].id, partialPaymentId);

  const finalPaymentId = await debts.addPayment({
    debtId: primaryId,
    amount: 7_000_000,
    date: "2026-12-30",
    notes: "Pelunasan"
  });
  debt = await debts.get(primaryId, { today: "2026-12-30" });
  assert.equal(debt.status, "paid");
  assert.equal(debt.remainingAmount, 0);
  assert.equal(debt.paidAmount, debt.initialAmount);
  assert.deepEqual(debt.payments.map(payment => payment.id), [finalPaymentId, partialPaymentId]);
  await assert.rejects(debts.addPayment({ debtId: primaryId, amount: 1, date: "2026-12-30" }), /sudah lunas/);

  const simultaneousPayments = await Promise.allSettled([
    debts.addPayment({ debtId: concurrentId, amount: 4_000_000, date: "2026-12-30", notes: "Concurrent A" }),
    debts.addPayment({ debtId: concurrentId, amount: 4_000_000, date: "2026-12-30", notes: "Concurrent B" })
  ]);
  assert.equal(simultaneousPayments.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(simultaneousPayments.filter(result => result.status === "rejected").length, 1);
  assert.equal((await debts.get(concurrentId)).remainingAmount, 1_000_000);

  assert.equal((await debts.list({ status: "active", today: "2026-12-30" })).length, 3);
  assert.equal((await debts.list({ status: "paid", today: "2026-12-30" })).length, 1);
  assert.equal((await debts.list({ status: "overdue", today: "2026-12-30" })).map(row => row.id).join(), overdueId);
  assert.equal((await debts.list({ query: "Nusantara baru" })).length, 1);
  assert.equal((await debts.list({ sortBy: "amount", direction: "desc" }))[0].id, soonId);
  assert.equal((await debts.list({ sortBy: "dueDate", direction: "asc" }))[0].id, overdueId);
  const dashboard = await debts.dashboard({ today: "2026-12-30", dueSoonDays: 7 });
  assert.equal(dashboard.totalInitial, 46_500_000);
  assert.equal(dashboard.totalPaid, 14_000_000);
  assert.equal(dashboard.totalRemaining, 32_500_000);
  assert.equal(dashboard.activeCount, 3);
  assert.equal(dashboard.dueSoonCount, 1);
  assert.equal(dashboard.overdueCount, 1);
  assert.ok(dashboard.recentPayments.some(payment => payment.id === partialPaymentId));
  assert.equal((await core.search("Bank Nusantara Baru")).some(item => item.store === "debts" && item.id === primaryId), true);

  await core.close();
  await core.open();
  assert.equal((await debts.get(primaryId)).payments.length, 2);
  assert.equal((await debts.get(primaryId)).paidAmount, 10_000_000);
  const backup = await core.backup.create(backupPassphrase);
  assert.equal(await debts.delete(primaryId), true);
  assert.equal(await debts.get(primaryId), undefined);
  assert.equal((await core.entities.list("payments")).some(payment => payment.accountId === primaryId), false);

  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  debt = await debts.get(primaryId);
  assert.equal(debt.lenderName, "Bank Nusantara Baru");
  assert.equal(debt.payments.length, 2);
  assert.equal(debt.paidAmount, debt.initialAmount);
  assert.equal((await debts.history(primaryId)).length, 2);

  await core.close();
});
