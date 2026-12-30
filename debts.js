(() => {
  "use strict";

  const MODULE = "Utang";

  function makeId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (!globalThis.crypto?.getRandomValues) throw new Error("Pembuatan ID aman tidak tersedia.");
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function text(value, label, maxLength, required = false) {
    const result = String(value ?? "").trim();
    if (required && !result) throw new TypeError(`${label} wajib diisi.`);
    if (result.length > maxLength) throw new TypeError(`${label} maksimal ${maxLength} karakter.`);
    return result;
  }

  function validDate(value, label) {
    const result = text(value, label, 10, true);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(result) || Number.isNaN(Date.parse(`${result}T00:00:00`)) ||
        new Date(`${result}T00:00:00`).toISOString().slice(0, 10) !== result) {
      throw new TypeError(`${label} tidak valid.`);
    }
    return result;
  }

  function amount(value, label) {
    const raw = typeof value === "number" ? value : String(value ?? "").trim();
    const number = typeof raw === "number" || /^\d+$/.test(raw) ? Number(raw) : NaN;
    if (!Number.isSafeInteger(number) || number <= 0) throw new TypeError(`${label} harus berupa nominal rupiah bulat lebih dari 0.`);
    return number;
  }

  function dayString(date = new Date()) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  }

  function sumPayments(payments) {
    const total = payments.reduce((sum, payment) => sum + payment.amount, 0);
    if (!Number.isSafeInteger(total)) throw new RangeError("Akumulasi pembayaran melampaui batas nominal yang didukung.");
    return total;
  }

  function sumValues(rows, getValue) {
    const total = rows.reduce((sum, row) => sum + getValue(row), 0);
    if (!Number.isSafeInteger(total)) throw new RangeError("Akumulasi utang melampaui batas nominal yang didukung.");
    return total;
  }

  function withTotals(debt, payments, today) {
    const paidAmount = sumPayments(payments);
    if (paidAmount > debt.initialAmount) {
      throw new Error(`Riwayat pembayaran utang ${debt.lenderName} melebihi jumlah utang awal.`);
    }
    const remainingAmount = debt.initialAmount - paidAmount;
    const status = remainingAmount === 0 ? "paid" : paidAmount ? "partial" : "unpaid";
    return {
      ...debt,
      paidAmount,
      remainingAmount,
      status,
      displayStatus: remainingAmount > 0 && debt.dueDate < today ? "overdue" : status
    };
  }

  function create(core) {
    if (!core?.entities) throw new TypeError("Core System utang tidak tersedia.");
    const paymentQueues = new Map();

    async function allPayments(debtId) {
      const rows = await core.entities.list("payments");
      return rows.filter(payment => payment.accountType === "debt" && payment.accountId === debtId)
        .sort((left, right) => String(right.date).localeCompare(String(left.date)) ||
          String(right.createdAt || "").localeCompare(String(left.createdAt || "")));
    }

    async function get(debtId, options = {}) {
      const debt = await core.entities.get("debts", debtId);
      if (!debt) return undefined;
      const [payments, today] = await Promise.all([
        allPayments(debtId),
        Promise.resolve(options.today || dayString())
      ]);
      return { ...withTotals(debt, payments, today), payments };
    }

    function normalizeDebt(input) {
      if (!input || typeof input !== "object") throw new TypeError("Data utang tidak valid.");
      const loanDate = validDate(input.loanDate, "Tanggal pinjaman");
      const dueDate = validDate(input.dueDate, "Tanggal jatuh tempo");
      if (dueDate < loanDate) throw new TypeError("Tanggal jatuh tempo tidak boleh lebih awal dari tanggal pinjaman.");
      return {
        lenderName: text(input.lenderName, "Nama pemberi pinjaman", 160, true),
        phone: text(input.phone, "Nomor telepon", 40),
        initialAmount: amount(input.initialAmount, "Jumlah utang awal"),
        loanDate,
        dueDate,
        description: text(input.description, "Keterangan", 2000),
        notes: text(input.notes, "Catatan", 20_000)
      };
    }

    async function save(input) {
      const normalized = normalizeDebt(input);
      const previous = input.id ? await core.entities.get("debts", input.id) : undefined;
      if (input.id && !previous) throw new Error("Utang yang akan diedit tidak ditemukan.");
      const payments = previous ? await allPayments(previous.id) : [];
      const paidAmount = sumPayments(payments);
      if (normalized.initialAmount < paidAmount) {
        throw new TypeError("Jumlah utang awal tidak boleh lebih kecil dari total pembayaran yang sudah tercatat.");
      }
      const now = new Date().toISOString();
      const row = {
        ...normalized,
        title: normalized.lenderName,
        id: previous?.id || makeId(),
        createdAt: previous?.createdAt || now,
        updatedAt: now
      };
      await core.entities.put("debts", row);
      return row.id;
    }

    async function recordPayment(input) {
      const debtId = text(input?.debtId, "Utang", 200, true);
      const debt = await get(debtId);
      if (!debt) throw new Error("Utang tidak ditemukan.");
      const paymentAmount = amount(input.amount, "Nominal pembayaran");
      if (debt.remainingAmount <= 0) throw new TypeError("Utang ini sudah lunas.");
      if (paymentAmount > debt.remainingAmount) {
        throw new TypeError("Nominal pembayaran tidak boleh melebihi sisa utang.");
      }
      const date = validDate(input.date, "Tanggal pembayaran");
      const row = {
        id: makeId(),
        accountType: "debt",
        accountId: debtId,
        amount: paymentAmount,
        date,
        notes: text(input.notes, "Catatan pembayaran", 2000)
      };
      await core.entities.put("payments", row);
      return row.id;
    }

    async function addPayment(input) {
      const debtId = text(input?.debtId, "Utang", 200, true);
      const previous = paymentQueues.get(debtId) || Promise.resolve();
      let release;
      const lock = new Promise(resolve => { release = resolve; });
      const tail = previous.then(() => lock);
      paymentQueues.set(debtId, tail);
      await previous;
      try {
        return await recordPayment({ ...input, debtId });
      } finally {
        release();
        if (paymentQueues.get(debtId) === tail) paymentQueues.delete(debtId);
      }
    }

    async function history(debtId) {
      if (!await core.entities.get("debts", debtId)) return undefined;
      return allPayments(debtId);
    }

    async function list(options = {}) {
      const [debts, payments] = await Promise.all([
        core.entities.list("debts"),
        core.entities.list("payments")
      ]);
      const today = options.today || dayString();
      const paymentsByDebt = new Map();
      for (const payment of payments) {
        if (payment.accountType !== "debt") continue;
        (paymentsByDebt.get(payment.accountId) || paymentsByDebt.set(payment.accountId, []).get(payment.accountId)).push(payment);
      }
      const query = String(options.query || "").trim().toLocaleLowerCase();
      const rows = debts.map(debt => withTotals(debt, paymentsByDebt.get(debt.id) || [], today))
        .filter(debt => {
          if (options.status === "active" && debt.remainingAmount <= 0) return false;
          if (options.status === "paid" && debt.remainingAmount > 0) return false;
          if (options.status === "overdue" && debt.displayStatus !== "overdue") return false;
          return !query || `${debt.lenderName} ${debt.phone || ""} ${debt.description || ""} ${debt.notes || ""}`.toLocaleLowerCase().includes(query);
        });
      const sortBy = options.sortBy === "amount" ? "amount" : "dueDate";
      const direction = options.direction === "desc" ? -1 : 1;
      rows.sort((left, right) => {
        const comparison = sortBy === "amount"
          ? left.initialAmount - right.initialAmount
          : left.dueDate.localeCompare(right.dueDate);
        return comparison * direction;
      });
      return rows;
    }

    async function dashboard(options = {}) {
      const today = options.today || dayString();
      const dueSoonDays = Number.isInteger(options.dueSoonDays) && options.dueSoonDays >= 0 ? options.dueSoonDays : 7;
      const dueSoonLimit = new Date(`${today}T00:00:00`);
      dueSoonLimit.setDate(dueSoonLimit.getDate() + dueSoonDays);
      const dueSoonDate = dayString(dueSoonLimit);
      const [debts, payments] = await Promise.all([
        core.entities.list("debts"),
        core.entities.list("payments")
      ]);
      const debtsById = new Map(debts.map(debt => [debt.id, debt]));
      const paymentsByDebt = new Map();
      for (const payment of payments) {
        if (payment.accountType !== "debt") continue;
        (paymentsByDebt.get(payment.accountId) || paymentsByDebt.set(payment.accountId, []).get(payment.accountId)).push(payment);
      }
      const rows = debts.map(debt => withTotals(debt, paymentsByDebt.get(debt.id) || [], today));
      const active = rows.filter(debt => debt.remainingAmount > 0);
      const recentPayments = payments.filter(payment => payment.accountType === "debt" && debtsById.has(payment.accountId))
        .sort((left, right) => String(right.date).localeCompare(String(left.date)) ||
          String(right.createdAt || "").localeCompare(String(left.createdAt || "")))
        .slice(0, 5)
        .map(payment => ({ ...payment, lenderName: debtsById.get(payment.accountId).lenderName }));
      return {
        totalInitial: sumValues(rows, debt => debt.initialAmount),
        totalPaid: sumValues(rows, debt => debt.paidAmount),
        totalRemaining: sumValues(rows, debt => debt.remainingAmount),
        activeCount: active.length,
        dueSoonCount: active.filter(debt => debt.dueDate >= today && debt.dueDate <= dueSoonDate).length,
        overdueCount: active.filter(debt => debt.dueDate < today).length,
        recentPayments
      };
    }

    async function remove(debtId) {
      const debt = await core.entities.get("debts", debtId);
      if (!debt) return false;
      const payments = await allPayments(debtId);
      const removedPayments = [];
      try {
        for (const payment of payments) {
          await core.entities.delete("payments", payment.id);
          removedPayments.push(payment);
        }
        const deleted = await core.entities.delete("debts", debtId);
        if (!deleted) throw new Error("Utang tidak ditemukan saat proses penghapusan.");
        return true;
      } catch (error) {
        const rollbackErrors = [];
        for (const payment of removedPayments) {
          try { await core.entities.put("payments", payment); } catch (rollbackError) { rollbackErrors.push(rollbackError); }
        }
        if (rollbackErrors.length) {
          throw new AggregateError([error, ...rollbackErrors], "Penghapusan utang gagal dan sebagian riwayat pembayaran tidak dapat dipulihkan.");
        }
        throw error;
      }
    }

    return Object.freeze({
      MODULE,
      list,
      get,
      save,
      addPayment,
      history,
      dashboard,
      delete: remove
    });
  }

  globalThis.AkiraDebts = Object.freeze({ MODULE, create });
})();
