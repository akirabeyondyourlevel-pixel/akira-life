(() => {
  "use strict";
  const paymentQueuesByCore = new WeakMap();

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
    if (!/^\d{4}-\d{2}-\d{2}$/.test(result) || Number.isNaN(Date.parse(`${result}T00:00:00Z`)) ||
        new Date(`${result}T00:00:00Z`).toISOString().slice(0, 10) !== result) {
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

  function sumValues(rows, getValue, accountLabel) {
    const total = rows.reduce((sum, row) => sum + getValue(row), 0);
    if (!Number.isSafeInteger(total)) throw new RangeError(`Akumulasi ${accountLabel.toLocaleLowerCase()} melampaui batas nominal yang didukung.`);
    return total;
  }

  function withTotals(account, payments, today, config) {
    const paidAmount = sumPayments(payments);
    if (paidAmount > account.initialAmount) {
      throw new Error(`Riwayat pembayaran ${config.accountLabel.toLocaleLowerCase()} ${account[config.nameField]} melebihi nominal awal.`);
    }
    const remainingAmount = account.initialAmount - paidAmount;
    const status = remainingAmount === 0 ? "paid" : paidAmount ? "partial" : "unpaid";
    return {
      ...account,
      paidAmount,
      remainingAmount,
      status,
      displayStatus: remainingAmount > 0 && account.dueDate < today ? "overdue" : status
    };
  }

  function create(core, accountType = "debt") {
    if (!core?.entities) throw new TypeError("Core System utang tidak tersedia.");
    const config = accountType === "receivable"
      ? { accountType, storeName: "receivables", nameField: "borrowerName", startDateField: "lentDate", moduleName: "Piutang", accountLabel: "Piutang", nameLabel: "Nama peminjam", amountLabel: "Nominal awal", startDateLabel: "Tanggal uang dipinjamkan" }
      : accountType === "debt"
        ? { accountType, storeName: "debts", nameField: "lenderName", startDateField: "loanDate", moduleName: "Utang", accountLabel: "Utang", nameLabel: "Nama pemberi pinjaman", amountLabel: "Jumlah utang awal", startDateLabel: "Tanggal pinjaman" }
        : null;
    if (!config) throw new TypeError("Jenis akun ledger tidak didukung.");
    let paymentQueues = paymentQueuesByCore.get(core);
    if (!paymentQueues) {
      paymentQueues = new Map();
      paymentQueuesByCore.set(core, paymentQueues);
    }

    async function allPayments(accountId) {
      const rows = await core.entities.list("payments");
      return rows.filter(payment => payment.accountType === config.accountType && payment.accountId === accountId)
        .sort((left, right) => String(right.date).localeCompare(String(left.date)) ||
          String(right.createdAt || "").localeCompare(String(left.createdAt || "")));
    }

    async function get(accountId, options = {}) {
      const account = await core.entities.get(config.storeName, accountId);
      if (!account) return undefined;
      const [payments, today] = await Promise.all([
        allPayments(accountId),
        Promise.resolve(options.today || dayString())
      ]);
      return { ...withTotals(account, payments, today, config), payments };
    }

    function normalizeAccount(input) {
      if (!input || typeof input !== "object") throw new TypeError(`Data ${config.accountLabel.toLocaleLowerCase()} tidak valid.`);
      const startDate = validDate(input[config.startDateField], config.startDateLabel);
      const dueDate = validDate(input.dueDate, "Tanggal jatuh tempo");
      if (dueDate < startDate) throw new TypeError("Tanggal jatuh tempo tidak boleh lebih awal dari tanggal uang dipinjamkan.");
      return {
        [config.nameField]: text(input[config.nameField], config.nameLabel, 160, true),
        phone: text(input.phone, "Nomor telepon", 40),
        initialAmount: amount(input.initialAmount, config.amountLabel),
        [config.startDateField]: startDate,
        dueDate,
        description: text(input.description, "Keterangan", 2000),
        notes: text(input.notes, "Catatan", 20_000)
      };
    }

    async function save(input) {
      const normalized = normalizeAccount(input);
      const previous = input.id ? await core.entities.get(config.storeName, input.id) : undefined;
      if (input.id && !previous) throw new Error(`${config.accountLabel} yang akan diedit tidak ditemukan.`);
      const payments = previous ? await allPayments(previous.id) : [];
      const paidAmount = sumPayments(payments);
      if (normalized.initialAmount < paidAmount) {
        throw new TypeError(`${config.amountLabel} tidak boleh lebih kecil dari total pembayaran yang sudah tercatat.`);
      }
      const now = new Date().toISOString();
      const row = {
        ...normalized,
        title: normalized[config.nameField],
        id: previous?.id || makeId(),
        createdAt: previous?.createdAt || now,
        updatedAt: now
      };
      await core.entities.put(config.storeName, row);
      return row.id;
    }

    async function recordPayment(input) {
      const accountId = text(input?.accountId ?? input?.debtId ?? input?.receivableId, config.accountLabel, 200, true);
      const account = await get(accountId);
      if (!account) throw new Error(`${config.accountLabel} tidak ditemukan.`);
      const paymentAmount = amount(input.amount, "Nominal pembayaran");
      if (account.remainingAmount <= 0) throw new TypeError(`${config.accountLabel} ini sudah lunas.`);
      if (paymentAmount > account.remainingAmount) {
        throw new TypeError(`Nominal pembayaran tidak boleh melebihi sisa ${config.accountLabel.toLocaleLowerCase()}.`);
      }
      const date = validDate(input.date, "Tanggal pembayaran");
      const row = {
        id: makeId(),
        accountType: config.accountType,
        accountId,
        amount: paymentAmount,
        date,
        notes: text(input.notes, "Catatan pembayaran", 2000),
        createdAt: new Date().toISOString()
      };
      await core.entities.put("payments", row);
      return row.id;
    }

    async function addPayment(input) {
      const accountId = text(input?.accountId ?? input?.debtId ?? input?.receivableId, config.accountLabel, 200, true);
      const queueKey = `${config.accountType}:${accountId}`;
      const previous = paymentQueues.get(queueKey) || Promise.resolve();
      let release;
      const lock = new Promise(resolve => { release = resolve; });
      const tail = previous.then(() => lock);
      paymentQueues.set(queueKey, tail);
      await previous;
      try {
        return await recordPayment({ ...input, accountId });
      } finally {
        release();
        if (paymentQueues.get(queueKey) === tail) paymentQueues.delete(queueKey);
      }
    }

    async function history(accountId) {
      if (!await core.entities.get(config.storeName, accountId)) return undefined;
      return allPayments(accountId);
    }

    async function list(options = {}) {
      const [accounts, payments] = await Promise.all([
        core.entities.list(config.storeName),
        core.entities.list("payments")
      ]);
      const today = options.today || dayString();
      const paymentsByDebt = new Map();
      for (const payment of payments) {
        if (payment.accountType !== config.accountType) continue;
        (paymentsByDebt.get(payment.accountId) || paymentsByDebt.set(payment.accountId, []).get(payment.accountId)).push(payment);
      }
      const query = String(options.query || "").trim().toLocaleLowerCase();
      const rows = accounts.map(account => withTotals(account, paymentsByDebt.get(account.id) || [], today, config))
        .filter(account => {
          if (options.status === "active" && account.remainingAmount <= 0) return false;
          if (options.status === "unpaid" && account.status !== "unpaid") return false;
          if (options.status === "partial" && account.status !== "partial") return false;
          if (options.status === "paid" && account.remainingAmount > 0) return false;
          if (options.status === "overdue" && account.displayStatus !== "overdue") return false;
          return !query || `${account[config.nameField]} ${account.phone || ""} ${account.description || ""} ${account.notes || ""}`.toLocaleLowerCase().includes(query);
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
        core.entities.list(config.storeName),
        core.entities.list("payments")
      ]);
      const accountsById = new Map(debts.map(account => [account.id, account]));
      const paymentsByDebt = new Map();
      for (const payment of payments) {
        if (payment.accountType !== config.accountType) continue;
        (paymentsByDebt.get(payment.accountId) || paymentsByDebt.set(payment.accountId, []).get(payment.accountId)).push(payment);
      }
      const rows = debts.map(account => withTotals(account, paymentsByDebt.get(account.id) || [], today, config));
      const active = rows.filter(account => account.remainingAmount > 0);
      const recentPayments = payments.filter(payment => payment.accountType === config.accountType && accountsById.has(payment.accountId))
        .sort((left, right) => String(right.date).localeCompare(String(left.date)) ||
          String(right.createdAt || "").localeCompare(String(left.createdAt || "")))
        .slice(0, 5)
        .map(payment => ({ ...payment, [config.nameField]: accountsById.get(payment.accountId)[config.nameField] }));
      return {
        totalInitial: sumValues(rows, account => account.initialAmount, config.accountLabel),
        totalPaid: sumValues(rows, account => account.paidAmount, config.accountLabel),
        totalRemaining: sumValues(rows, account => account.remainingAmount, config.accountLabel),
        activeCount: active.length,
        dueSoonCount: active.filter(account => account.dueDate >= today && account.dueDate <= dueSoonDate).length,
        overdueCount: active.filter(account => account.dueDate < today).length,
        recentPayments
      };
    }

    async function remove(accountId) {
      const account = await core.entities.get(config.storeName, accountId);
      if (!account) return false;
      const payments = await allPayments(accountId);
      const removedPayments = [];
      try {
        for (const payment of payments) {
          await core.entities.delete("payments", payment.id);
          removedPayments.push(payment);
        }
        const deleted = await core.entities.delete(config.storeName, accountId);
        if (!deleted) throw new Error(`${config.accountLabel} tidak ditemukan saat proses penghapusan.`);
        return true;
      } catch (error) {
        const rollbackErrors = [];
        for (const payment of removedPayments) {
          try { await core.entities.put("payments", payment); } catch (rollbackError) { rollbackErrors.push(rollbackError); }
        }
        if (rollbackErrors.length) {
          throw new AggregateError([error, ...rollbackErrors], `Penghapusan ${config.accountLabel.toLocaleLowerCase()} gagal dan sebagian riwayat pembayaran tidak dapat dipulihkan.`);
        }
        throw error;
      }
    }

    return Object.freeze({
      MODULE: config.moduleName,
      list,
      get,
      save,
      addPayment,
      history,
      dashboard,
      delete: remove
    });
  }

  globalThis.AkiraLedgers = Object.freeze({ create });
  globalThis.AkiraDebts = Object.freeze({ MODULE: "Utang", create: core => create(core, "debt") });
})();
