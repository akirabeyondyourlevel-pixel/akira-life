(() => {
  "use strict";

  const DB_NAME = "akira-life";
  const DB_VERSION = 1;
  const KDF_ITERATIONS = 600000;
  const BACKUP_CHUNK_SIZE = 1024 * 1024;
  const BACKUP_MAGIC = new Uint8Array([65, 75, 73, 82, 65, 66, 75, 80]);
  const BACKUP_FORMAT = "AKIRA-LIFE-ENCRYPTED-BACKUP";
  const LEGACY_MIGRATION_KEY = "legacy-local-storage-v1";
  const UTF8 = new TextEncoder();
  const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

  const STORE_DEFS = {
    records: { keyPath: "id", indexes: [["byModule", "module"], ["byModuleCreated", ["module", "created"]], ["byUpdatedAt", "updatedAt"]] },
    settings: { keyPath: "key", indexes: [] },
    activity: { keyPath: "id", indexes: [["byCreatedAt", "created"], ["byModule", "module"]] },
    appMeta: { keyPath: "key", indexes: [] },
    vaultMeta: { keyPath: "key", indexes: [] },
    categories: { keyPath: "id", indexes: [["byModule", "module"], ["byName", "name"]] },
    folders: { keyPath: "id", indexes: [["byModule", "module"], ["byParentId", "parentId"], ["byName", "name"]] },
    documents: { keyPath: "id", indexes: [["byFolder", "folderId"], ["byCategory", "categoryId"], ["byName", "name"], ["byUpdatedAt", "updatedAt"]] },
    contacts: { keyPath: "id", indexes: [["byName", "name"], ["byCategory", "categoryId"], ["byFavorite", "favorite"]] },
    familyMembers: { keyPath: "id", indexes: [["byName", "name"], ["byBranch", "branch"]] },
    familyRelations: { keyPath: "id", indexes: [["byFromId", "fromId"], ["byToId", "toId"], ["byType", "type"]] },
    debts: { keyPath: "id", indexes: [["byDueDate", "dueDate"], ["byStatus", "status"], ["byCategory", "categoryId"], ["byUpdatedAt", "updatedAt"]] },
    receivables: { keyPath: "id", indexes: [["byDueDate", "dueDate"], ["byStatus", "status"], ["byCategory", "categoryId"], ["byUpdatedAt", "updatedAt"]] },
    payments: { keyPath: "id", indexes: [["byAccountId", "accountId"], ["byDate", "date"]] },
    calculations: { keyPath: "id", indexes: [["byCreatedAt", "createdAt"]] },
    notes: { keyPath: "id", indexes: [["byUpdatedAt", "updatedAt"], ["byFolder", "folderId"], ["byPinned", "pinned"], ["byFavorite", "favorite"]] },
    schedules: { keyPath: "id", indexes: [["byStartAt", "startAt"], ["byCategory", "categoryId"]] },
    brands: { keyPath: "id", indexes: [["byName", "name"]] },
    products: { keyPath: "id", indexes: [["byBrandId", "brandId"], ["byCategory", "categoryId"], ["byName", "name"]] },
    brandExpenses: { keyPath: "id", indexes: [["byBrandId", "brandId"], ["byCategory", "categoryId"], ["byDate", "date"]] },
    brandAssets: { keyPath: "id", indexes: [["byBrandId", "brandId"], ["byCategory", "categoryId"], ["byCreatedAt", "createdAt"]] },
    portfolioItems: { keyPath: "id", indexes: [["byStatus", "status"], ["byCategory", "categoryId"], ["byUpdatedAt", "updatedAt"]] },
    albums: { keyPath: "id", indexes: [["byName", "name"], ["byUpdatedAt", "updatedAt"]] },
    media: { keyPath: "id", indexes: [["byOwnerStore", "ownerStore"], ["byOwnerId", "ownerId"], ["byAlbumId", "albumId"], ["byMimeType", "mimeType"], ["byCreatedAt", "createdAt"]] }
  };
  const STORE_NAMES = Object.keys(STORE_DEFS);
  const ENTITY_STORES = STORE_NAMES.filter(name => !["records", "settings", "activity", "appMeta", "vaultMeta", "media"].includes(name));
  const PRIVATE_MODULE = "Data Pribadi";
  const GALLERY_MEDIA_TYPES = new Set([
    "image/png", "image/jpeg", "image/gif", "image/webp", "image/bmp", "image/avif", "image/x-icon",
    "video/mp4", "video/quicktime", "video/webm", "video/ogg"
  ]);
  const MEDIA_REFERENCE_FIELDS = {
    documents: ["mediaId"],
    contacts: ["photoMediaId"],
    familyMembers: ["photoMediaId"],
    brands: ["logoMediaId"],
    portfolioItems: ["thumbnailMediaId", "mediaIds"],
    albums: ["mediaIds"],
    brandAssets: ["mediaId"]
  };

  let database = null;
  let vaultKey = null;
  let vaultMetadata = null;

  class StorageError extends Error {
    constructor(message, cause) {
      super(message, { cause });
      this.name = "StorageError";
    }
  }
  class StorageQuotaError extends StorageError {
    constructor(cause) {
      super("Penyimpanan perangkat penuh. Hapus sebagian data atau media, lalu coba lagi.", cause);
      this.name = "StorageQuotaError";
    }
  }
  class VaultLockedError extends Error {
    constructor() {
      super("Vault terkunci. Buka kunci sebelum membaca atau mengubah data pribadi.");
      this.name = "VaultLockedError";
    }
  }
  class VaultUnlockError extends Error {
    constructor(cause) {
      super("Kata sandi atau kunci pemulihan salah, atau data vault rusak.", { cause });
      this.name = "VaultUnlockError";
    }
  }
  class BackupFormatError extends Error {
    constructor(message, cause) {
      super(message, { cause });
      this.name = "BackupFormatError";
    }
  }
  class BackupPasswordError extends Error {
    constructor(cause) {
      super("Kata sandi backup salah atau isi arsip berubah.", { cause });
      this.name = "BackupPasswordError";
    }
  }

  function cryptoApi() {
    if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues) {
      throw new Error("Web Crypto tidak tersedia. Buka AKIRA LIFE melalui HTTPS atau localhost.");
    }
    return globalThis.crypto;
  }

  function newId() {
    const crypto = cryptoApi();
    if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function randomBytes(length) {
    return cryptoApi().getRandomValues(new Uint8Array(length));
  }

  function toBase64(bytes) {
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
    }
    return btoa(binary);
  }

  function fromBase64(value) {
    if (typeof value !== "string" || value.length > 100_000_000) throw new TypeError("Invalid base64 data");
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function fromBase64Url(value) {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    return fromBase64(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  }

  function requirePassphrase(passphrase) {
    if (typeof passphrase !== "string" || passphrase.length < 10 || passphrase.length > 1024) {
      throw new TypeError("Kata sandi harus sepanjang 10–1024 karakter.");
    }
  }

  function requestResult(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("IndexedDB request failed"));
    });
  }

  function transactionResult(transaction) {
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error || new Error("Transaksi IndexedDB dibatalkan"));
      transaction.onerror = () => {};
    });
  }

  function normalizeStorageError(error) {
    if (error?.name === "QuotaExceededError") return new StorageQuotaError(error);
    return error instanceof Error ? error : new StorageError("Operasi penyimpanan gagal.", error);
  }

  async function open() {
    if (database) return database;
    if (!globalThis.indexedDB) throw new Error("IndexedDB tidak tersedia pada browser ini.");
    const request = globalThis.indexedDB.open(DB_NAME, DB_VERSION);
    const opened = new Promise((resolve, reject) => {
      request.onupgradeneeded = () => {
        const db = request.result;
        const transaction = request.transaction;
        for (const [name, definition] of Object.entries(STORE_DEFS)) {
          const store = db.objectStoreNames.contains(name)
            ? transaction.objectStore(name)
            : db.createObjectStore(name, { keyPath: definition.keyPath });
          for (const [indexName, keyPath] of definition.indexes) {
            if (!store.indexNames.contains(indexName)) store.createIndex(indexName, keyPath, { unique: false });
          }
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(normalizeStorageError(request.error));
      request.onblocked = () => reject(new Error("Pembaruan database terblokir tab lain. Tutup tab AKIRA LIFE yang lain dan coba lagi."));
    });
    database = await opened;
    database.onversionchange = () => {
      database.close();
      database = null;
    };
    return database;
  }

  function close() {
    if (database) database.close();
    database = null;
    lockVault();
  }

  async function runTransaction(storeNames, mode, callback) {
    await open();
    const names = [...new Set(storeNames)];
    for (const name of names) if (!STORE_DEFS[name]) throw new TypeError(`Unknown store: ${name}`);
    return new Promise((resolve, reject) => {
      let transaction;
      try {
        transaction = database.transaction(names, mode);
      } catch (error) {
        reject(normalizeStorageError(error));
        return;
      }
      let result;
      let callbackError = null;
      const done = transactionResult(transaction);
      try {
        result = callback(transaction);
        if (result && typeof result.then === "function") throw new TypeError("Transaction callbacks must not await.");
      } catch (error) {
        callbackError = error;
        try { transaction.abort(); } catch {}
      }
      done.then(() => resolve(result), error => reject(normalizeStorageError(callbackError || error)));
    });
  }

  async function readOne(storeName, key) {
    await open();
    const transaction = database.transaction([storeName], "readonly");
    const done = transactionResult(transaction);
    const request = transaction.objectStore(storeName).get(key);
    const [value] = await Promise.all([requestResult(request), done]);
    return value;
  }

  async function readAll(storeName, query) {
    await open();
    const transaction = database.transaction([storeName], "readonly");
    const done = transactionResult(transaction);
    const store = transaction.objectStore(storeName);
    const request = query === undefined ? store.getAll() : store.index(query.index).getAll(query.value);
    const [values] = await Promise.all([requestResult(request), done]);
    return values;
  }

  function isPlainObject(value) {
    return value !== null && typeof value === "object" && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
  }

  function validateEntity(storeName, row) {
    if (!ENTITY_STORES.includes(storeName)) throw new TypeError(`Store is not a module entity store: ${storeName}`);
    if (!isPlainObject(row) || typeof row.id !== "string" || !row.id || row.id.length > 200) throw new TypeError("Entity requires a valid string id.");
  }

  async function deriveAesKey(passphrase, salt, iterations = KDF_ITERATIONS) {
    requirePassphrase(passphrase);
    const subtle = cryptoApi().subtle;
    const material = await subtle.importKey("raw", UTF8.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    return subtle.deriveKey(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function aesEncrypt(key, plaintext, additionalData) {
    const iv = randomBytes(12);
    const ciphertext = await cryptoApi().subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: UTF8.encode(additionalData), tagLength: 128 },
      key,
      plaintext
    );
    return { iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(ciphertext)) };
  }

  async function aesDecrypt(key, envelope, additionalData) {
    return cryptoApi().subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(envelope.iv), additionalData: UTF8.encode(additionalData), tagLength: 128 },
      key,
      fromBase64(envelope.ciphertext)
    );
  }

  function decodeVaultMetadata(metadata) {
    if (!metadata || metadata.key !== "vault" || metadata.version !== 1 || metadata.kdf !== "PBKDF2-SHA-256" ||
        !Number.isInteger(metadata.iterations) || metadata.iterations < 100_000 || metadata.iterations > 2_000_000) {
      throw new Error("Konfigurasi Personal Vault tidak valid.");
    }
    const salt = fromBase64(metadata.salt);
    const wrappedIv = fromBase64(metadata.wrappedKey?.iv);
    const wrappedKey = fromBase64(metadata.wrappedKey?.ciphertext);
    const recoveryIv = fromBase64(metadata.recoveryWrappedKey?.iv);
    const recoveryWrappedKey = fromBase64(metadata.recoveryWrappedKey?.ciphertext);
    if (salt.length !== 16 || wrappedIv.length !== 12 || wrappedKey.length !== 48 ||
        recoveryIv.length !== 12 || recoveryWrappedKey.length !== 48) {
      throw new Error("Metadata kunci Personal Vault rusak.");
    }
    return { salt, wrappedKey: { iv: metadata.wrappedKey.iv, ciphertext: metadata.wrappedKey.ciphertext } };
  }

  async function getVaultMetadata() {
    const metadata = await readOne("vaultMeta", "vault");
    vaultMetadata = metadata || null;
    return vaultMetadata;
  }

  async function storeVaultMetadata(metadata) {
    await runTransaction(["vaultMeta"], "readwrite", transaction => transaction.objectStore("vaultMeta").put(metadata));
    vaultMetadata = metadata;
  }

  async function importAesKey(raw, extractable = false) {
    return cryptoApi().subtle.importKey("raw", raw, { name: "AES-GCM" }, extractable, ["encrypt", "decrypt"]);
  }

  function getVaultKey() {
    if (!vaultKey) throw new VaultLockedError();
    return vaultKey;
  }

  async function setupVault(passphrase) {
    requirePassphrase(passphrase);
    const existing = await getVaultMetadata();
    if (existing) throw new Error("Vault sudah disiapkan.");

    const rawKey = randomBytes(32);
    const dataKey = await importAesKey(rawKey);
    const salt = randomBytes(16);
    const recoveryBytes = randomBytes(32);
    const recoveryCode = toBase64(recoveryBytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    const passKey = await deriveAesKey(passphrase, salt);
    const recoveryKey = await importAesKey(recoveryBytes);
    const [passWrapped, recoveryWrapped] = await Promise.all([
      aesEncrypt(passKey, rawKey, "akira-life-vault-key-v1"),
      aesEncrypt(recoveryKey, rawKey, "akira-life-vault-recovery-v1")
    ]);
    rawKey.fill(0);
    recoveryBytes.fill(0);
    const metadata = {
      key: "vault",
      version: 1,
      kdf: "PBKDF2-SHA-256",
      iterations: KDF_ITERATIONS,
      salt: toBase64(salt),
      wrappedKey: passWrapped,
      recoveryWrappedKey: recoveryWrapped,
      createdAt: new Date().toISOString()
    };
    try {
      await runTransaction(["vaultMeta"], "readwrite", transaction => transaction.objectStore("vaultMeta").add(metadata));
    } catch (error) {
      rawKey.fill(0);
      throw new Error("Vault sudah disiapkan pada tab lain. Muat ulang dan buka kunci vault yang tersimpan.", { cause: error });
    }
    vaultMetadata = metadata;
    vaultKey = dataKey;
    return { recoveryCode };
  }

  async function unlockVault(passphrase) {
    const metadata = await getVaultMetadata();
    if (!metadata) throw new Error("Vault belum disiapkan.");
    requirePassphrase(passphrase);
    try {
      const decoded = decodeVaultMetadata(metadata);
      const wrappingKey = await deriveAesKey(passphrase, decoded.salt, metadata.iterations);
      const rawKey = new Uint8Array(await aesDecrypt(wrappingKey, decoded.wrappedKey, "akira-life-vault-key-v1"));
      vaultKey = await importAesKey(rawKey);
      rawKey.fill(0);
      return true;
    } catch (error) {
      vaultKey = null;
      throw new VaultUnlockError(error);
    }
  }

  async function unlockVaultWithRecovery(recoveryCode) {
    const metadata = await getVaultMetadata();
    if (!metadata) throw new Error("Vault belum disiapkan.");
    if (typeof recoveryCode !== "string") throw new VaultUnlockError();
    try {
      decodeVaultMetadata(metadata);
      const recoveryBytes = fromBase64Url(recoveryCode);
      if (recoveryBytes.length !== 32) throw new Error("Invalid recovery key");
      const recoveryKey = await importAesKey(recoveryBytes);
      const rawKey = new Uint8Array(await aesDecrypt(recoveryKey, metadata.recoveryWrappedKey, "akira-life-vault-recovery-v1"));
      vaultKey = await importAesKey(rawKey);
      recoveryBytes.fill(0);
      rawKey.fill(0);
      return true;
    } catch (error) {
      vaultKey = null;
      throw new VaultUnlockError(error);
    }
  }

  async function resetVaultPassphrase(recoveryCode, newPassphrase) {
    requirePassphrase(newPassphrase);
    const metadata = await getVaultMetadata();
    if (!metadata || typeof recoveryCode !== "string") throw new VaultUnlockError();
    let rawKey;
    try {
      decodeVaultMetadata(metadata);
      const recoveryBytes = fromBase64Url(recoveryCode);
      if (recoveryBytes.length !== 32) throw new Error("Invalid recovery key");
      const recoveryKey = await importAesKey(recoveryBytes);
      rawKey = new Uint8Array(await aesDecrypt(recoveryKey, metadata.recoveryWrappedKey, "akira-life-vault-recovery-v1"));
      recoveryBytes.fill(0);
    } catch (error) {
      throw new VaultUnlockError(error);
    }
    const salt = randomBytes(16);
    const wrappingKey = await deriveAesKey(newPassphrase, salt);
    const wrappedKey = await aesEncrypt(wrappingKey, rawKey, "akira-life-vault-key-v1");
    vaultKey = await importAesKey(rawKey);
    rawKey.fill(0);
    await storeVaultMetadata({ ...metadata, salt: toBase64(salt), wrappedKey, updatedAt: new Date().toISOString() });
    return true;
  }

  function lockVault() {
    vaultKey = null;
  }

  async function encryptVaultRecord(row) {
    const key = getVaultKey();
    const ciphertext = await aesEncrypt(key, UTF8.encode(JSON.stringify(row)), `akira-life-vault-record-v1:${row.id}`);
    return {
      id: row.id,
      module: PRIVATE_MODULE,
      encrypted: true,
      envelopeVersion: 1,
      envelope: ciphertext,
      created: row.created || Date.now(),
      updatedAt: row.updatedAt || new Date().toISOString()
    };
  }

  async function decryptVaultRecord(row) {
    if (!vaultKey) throw new VaultLockedError();
    try {
      const plaintext = await aesDecrypt(vaultKey, row.envelope, `akira-life-vault-record-v1:${row.id}`);
      const decoded = JSON.parse(UTF8_DECODER.decode(plaintext));
      if (!isPlainObject(decoded) || decoded.id !== row.id || decoded.title === undefined) throw new Error("Invalid vault record");
      return decoded;
    } catch (error) {
      throw new StorageError("Data vault gagal diverifikasi atau didekripsi.", error);
    }
  }

  function normalizeRecord(row, module) {
    if (!isPlainObject(row) || typeof row.id !== "string" || !row.id || typeof row.title !== "string") {
      throw new TypeError("Record harus memiliki id dan title berbentuk teks.");
    }
    const safeModule = module || row.module;
    if (typeof safeModule !== "string" || !safeModule || safeModule.length > 80) throw new TypeError("Record module tidak valid.");
    return { ...row, module: safeModule, updatedAt: new Date().toISOString() };
  }

  async function putRecord(row, options = {}) {
    const normalized = normalizeRecord(row, row.module);
    const stored = normalized.module === PRIVATE_MODULE ? await encryptVaultRecord(normalized) : normalized;
    const stores = options.activity ? ["records", "activity"] : ["records"];
    await runTransaction(stores, "readwrite", transaction => {
      const request = transaction.objectStore("records").put(stored);
      if (options.activity) {
        const title = normalized.module === PRIVATE_MODULE ? "Data pribadi diperbarui" : normalized.title;
        transaction.objectStore("activity").put({ id: newId(), title, module: normalized.module, created: Date.now() });
      }
      return request;
    });
    return normalized.id;
  }

  async function listRecords(module) {
    const rows = module === undefined
      ? await readAll("records")
      : await readAll("records", { index: "byModule", value: module });
    const decoded = [];
    for (const row of rows) {
      if (row.encrypted) {
        if (!vaultKey) {
          if (module === PRIVATE_MODULE) throw new VaultLockedError();
          continue;
        }
        decoded.push(await decryptVaultRecord(row));
      } else {
        decoded.push(row);
      }
    }
    return decoded;
  }

  async function getRecord(id, module) {
    const row = await readOne("records", id);
    if (!row || (module && row.module !== module)) return undefined;
    return row.encrypted ? decryptVaultRecord(row) : row;
  }

  async function deleteRecord(id, module) {
    const row = await readOne("records", id);
    if (!row || (module && row.module !== module)) return false;
    if (row.encrypted) getVaultKey();
    await runTransaction(["records", "activity"], "readwrite", transaction => {
      transaction.objectStore("records").delete(id);
      transaction.objectStore("activity").put({
        id: newId(),
        title: row.module === PRIVATE_MODULE ? "Data pribadi dihapus" : `${row.title || "Data"} dihapus`,
        module: row.module,
        created: Date.now()
      });
    });
    return true;
  }

  function defaultSettings() {
    return {
      name: "",
      banner: "default",
      hidden: [],
      order: ["Data Pribadi", "Dokumen", "Kontak", "Pohon Keluarga", "Utang", "Piutang", "Kalkulator", "Catatan", "Jadwal", "AKIRA Studio", "Portofolio", "Galeri"],
      dark: false,
      language: "id"
    };
  }

  function normalizeLegacyState(state) {
    if (state === null || state === undefined) return { records: {}, settings: defaultSettings(), activity: [] };
    if (!isPlainObject(state) || !isPlainObject(state.records) || !isPlainObject(state.settings)) {
      throw new TypeError("Data lama tidak memiliki struktur AKIRA LIFE yang valid.");
    }
    const records = {};
    for (const [module, rows] of Object.entries(state.records)) {
      if (!module || module.length > 80 || ["__proto__", "constructor", "prototype"].includes(module) || !Array.isArray(rows)) {
        throw new TypeError("Data lama memiliki daftar modul yang tidak valid.");
      }
      const seen = new Set();
      records[module] = rows.map(row => {
        if (!isPlainObject(row) || typeof row.id !== "string" || !row.id || row.id.length > 200 ||
            typeof row.title !== "string" || row.title.length > 120 || seen.has(row.id)) {
          throw new TypeError(`Record lama pada ${module} tidak valid.`);
        }
        if (row.body !== undefined && typeof row.body !== "string") throw new TypeError("Detail record lama tidak valid.");
        if (row.date !== undefined && typeof row.date !== "string") throw new TypeError("Tanggal record lama tidak valid.");
        if (row.amount !== undefined && typeof row.amount !== "string" && typeof row.amount !== "number") throw new TypeError("Nominal record lama tidak valid.");
        if (typeof row.amount === "number" && (!Number.isFinite(row.amount) || row.amount < 0)) throw new TypeError("Nominal record lama tidak valid.");
        if (typeof row.amount === "string" && row.amount !== "" && (!Number.isFinite(Number(row.amount)) || Number(row.amount) < 0)) {
          throw new TypeError("Nominal record lama tidak valid.");
        }
        if (row.status !== undefined && typeof row.status !== "string") throw new TypeError("Status record lama tidak valid.");
        if (row.created !== undefined && (typeof row.created !== "number" || !Number.isFinite(row.created))) throw new TypeError("Waktu record lama tidak valid.");
        seen.add(row.id);
        return { ...row, module, body: row.body || "", date: row.date || "", amount: row.amount ?? "", status: row.status || "Belum Lunas", created: row.created || Date.now() };
      });
    }
    const settings = { ...defaultSettings() };
    for (const key of ["name", "banner"]) {
      if (state.settings[key] !== undefined && typeof state.settings[key] !== "string") throw new TypeError(`Pengaturan ${key} tidak valid.`);
      if (state.settings[key] !== undefined) settings[key] = state.settings[key];
    }
    if (state.settings.dark !== undefined && typeof state.settings.dark !== "boolean") throw new TypeError("Pengaturan tema tidak valid.");
    if (state.settings.dark !== undefined) settings.dark = state.settings.dark;
    for (const key of ["hidden", "order"]) {
      if (state.settings[key] !== undefined && (!Array.isArray(state.settings[key]) || state.settings[key].some(value => typeof value !== "string"))) {
        throw new TypeError(`Pengaturan ${key} tidak valid.`);
      }
      if (state.settings[key] !== undefined) settings[key] = state.settings[key];
    }
    if (state.activity !== undefined && !Array.isArray(state.activity)) throw new TypeError("Riwayat aktivitas lama bukan array.");
    const activity = Array.isArray(state.activity) ? state.activity.map(item => {
      if (!isPlainObject(item) || typeof item.title !== "string" || typeof item.module !== "string") throw new TypeError("Riwayat aktivitas lama tidak valid.");
      if (item.created !== undefined && (typeof item.created !== "number" || !Number.isFinite(item.created))) throw new TypeError("Waktu aktivitas lama tidak valid.");
      return {
        id: typeof item.id === "string" ? item.id : newId(),
        title: item.module === PRIVATE_MODULE ? "Data pribadi diperbarui" : item.title,
        module: item.module,
        created: Number.isFinite(item.created) ? item.created : Date.now()
      };
    }) : [];
    return { records, settings, activity };
  }

  async function prepareLegacyRecords(legacy) {
    const rows = [];
    for (const [module, moduleRows] of Object.entries(legacy.records)) {
      for (const row of moduleRows) {
        const record = normalizeRecord(row, module);
        rows.push(module === PRIVATE_MODULE ? await encryptVaultRecord(record) : record);
      }
    }
    if (legacy.records[PRIVATE_MODULE]?.length && !vaultKey) throw new VaultLockedError();
    return rows;
  }

  async function migrateLegacy(state) {
    if (await readOne("appMeta", LEGACY_MIGRATION_KEY)) return { migrated: false, alreadyComplete: true };
    const legacy = normalizeLegacyState(state);
    const rows = await prepareLegacyRecords(legacy);
    const settings = { key: "app", value: legacy.settings };
    return new Promise(async (resolve, reject) => {
      try {
        await open();
        const transaction = database.transaction(["appMeta", "records", "settings", "activity"], "readwrite");
        const done = transactionResult(transaction);
        let migrated = false;
        const markerRequest = transaction.objectStore("appMeta").get(LEGACY_MIGRATION_KEY);
        markerRequest.onsuccess = () => {
          if (markerRequest.result) return;
          migrated = true;
          transaction.objectStore("records").clear();
          transaction.objectStore("activity").clear();
          for (const row of rows) transaction.objectStore("records").put(row);
          transaction.objectStore("settings").put(settings);
          for (const item of legacy.activity) transaction.objectStore("activity").put(item);
          transaction.objectStore("appMeta").put({ key: LEGACY_MIGRATION_KEY, completedAt: new Date().toISOString(), source: state ? "localStorage" : "empty" });
        };
        markerRequest.onerror = () => {
          try { transaction.abort(); } catch {}
        };
        await done;
        resolve({ migrated, alreadyComplete: !migrated });
      } catch (error) {
        reject(normalizeStorageError(error));
      }
    });
  }

  async function legacyMigrationComplete() {
    return Boolean(await readOne("appMeta", LEGACY_MIGRATION_KEY));
  }

  async function loadApplicationState() {
    await open();
    const transaction = database.transaction(["records", "settings", "activity"], "readonly");
    const done = transactionResult(transaction);
    const recordsRequest = transaction.objectStore("records").getAll();
    const settingsRequest = transaction.objectStore("settings").get("app");
    const activityRequest = transaction.objectStore("activity").index("byCreatedAt").getAll();
    const [storedRecords, settings, activity] = await Promise.all([
      requestResult(recordsRequest), requestResult(settingsRequest), requestResult(activityRequest), done
    ]);
    const records = {};
    for (const row of storedRecords) {
      if (row.encrypted && !vaultKey) continue;
      const record = row.encrypted ? await decryptVaultRecord(row) : row;
      (records[record.module] ||= []).push(record);
    }
    return {
      records,
      settings: settings?.value || defaultSettings(),
      activity: activity.sort((a, b) => b.created - a.created)
    };
  }

  async function saveSettings(value) {
    if (!isPlainObject(value)) throw new TypeError("Pengaturan harus berupa object.");
    await runTransaction(["settings"], "readwrite", transaction => transaction.objectStore("settings").put({ key: "app", value }));
    return true;
  }

  async function addActivity(item) {
    if (!isPlainObject(item) || typeof item.title !== "string" || typeof item.module !== "string") throw new TypeError("Aktivitas tidak valid.");
    const id = item.id || newId();
    await runTransaction(["activity"], "readwrite", transaction => transaction.objectStore("activity").put({
      id,
      title: item.module === PRIVATE_MODULE ? "Data pribadi diperbarui" : item.title,
      module: item.module,
      created: Number.isFinite(item.created) ? item.created : Date.now()
    }));
    return id;
  }

  async function putEntity(storeName, row) {
    validateEntity(storeName, row);
    if (storeName === "familyRelations") return putFamilyRelation(row);
    if (storeName === "folders") return putFolder(row);
    const owners = [];
    if (storeName === "payments") {
      if (!Number.isSafeInteger(row.amount) || row.amount <= 0 || !["debt", "receivable"].includes(row.accountType) || typeof row.accountId !== "string") {
        throw new TypeError("Pembayaran memerlukan tipe akun, ID, dan nominal rupiah bulat yang valid.");
      }
      const ownerStore = row.accountType === "debt" ? "debts" : "receivables";
      owners.push([ownerStore, row.accountId]);
    }
    if (["products", "brandExpenses", "brandAssets"].includes(storeName)) {
      if (typeof row.brandId !== "string" || !row.brandId) throw new TypeError("Data brand harus memiliki brandId.");
      owners.push(["brands", row.brandId]);
    }
    if (row.categoryId) owners.push(["categories", row.categoryId]);
    if (row.folderId && ["documents", "notes", "folders"].includes(storeName)) owners.push(["folders", row.folderId]);
    for (const field of MEDIA_REFERENCE_FIELDS[storeName] || []) {
      const references = row[field];
      if (field === "mediaIds" && references !== undefined && !Array.isArray(references)) {
        throw new TypeError(`${storeName}.${field} harus berupa daftar ID media.`);
      }
      if (Array.isArray(references)) {
        if (new Set(references).size !== references.length || references.some(id => typeof id !== "string" || !id)) {
          throw new TypeError(`${storeName}.${field} harus berisi ID media unik yang valid.`);
        }
        for (const id of references) owners.push(["media", id]);
      } else if (references) owners.push(["media", references]);
    }
    return putEntityWithOwners(storeName, row, owners);
  }

  async function putEntityWithOwners(storeName, row, owners) {
    if (!owners.length) {
      await runTransaction([storeName], "readwrite", transaction => transaction.objectStore(storeName).put({ ...row, updatedAt: new Date().toISOString() }));
      return row.id;
    }
    await open();
    return new Promise((resolve, reject) => {
      const storeNames = [...new Set([storeName, ...owners.map(([ownerStore]) => ownerStore)])];
      const transaction = database.transaction(storeNames, "readwrite");
      const done = transactionResult(transaction);
      let validationError = null;
      let ownersRemaining = owners.length;
      const write = () => transaction.objectStore(storeName).put({ ...row, updatedAt: new Date().toISOString() });
      for (const [ownerStore, ownerId] of owners) {
        if (typeof ownerId !== "string" || !ownerId) {
          validationError = new TypeError(`Relasi ${ownerStore} tidak memiliki ID yang valid.`);
          transaction.abort();
          break;
        }
        const ownerRequest = transaction.objectStore(ownerStore).get(ownerId);
        ownerRequest.onsuccess = () => {
          if (transaction.error || validationError) return;
          if (!ownerRequest.result) {
            validationError = new Error(`Record relasi ${ownerId} tidak ditemukan pada ${ownerStore}.`);
            try { transaction.abort(); } catch {}
            return;
          }
          ownersRemaining--;
          if (ownersRemaining === 0) write();
        };
      }
      done.then(() => resolve(row.id), error => reject(validationError || normalizeStorageError(error)));
    });
  }

  async function putFolder(row) {
    if (row.parentId && (typeof row.parentId !== "string" || row.parentId === row.id)) {
      throw new TypeError("Folder parent tidak valid.");
    }
    await open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(["folders"], "readwrite");
      const done = transactionResult(transaction);
      let validationError = null;
      const request = transaction.objectStore("folders").getAll();
      request.onsuccess = () => {
        const folders = new Map(request.result.map(folder => [folder.id, folder]));
        if (row.parentId && !folders.has(row.parentId)) {
          validationError = new Error("Folder parent tidak ditemukan.");
          transaction.abort();
          return;
        }
        let parentId = row.parentId;
        const visited = new Set();
        while (parentId) {
          if (parentId === row.id || visited.has(parentId)) {
            validationError = new Error("Struktur folder tidak boleh membentuk siklus.");
            transaction.abort();
            return;
          }
          visited.add(parentId);
          parentId = folders.get(parentId)?.parentId;
        }
        transaction.objectStore("folders").put({ ...row, updatedAt: new Date().toISOString() });
      };
      done.then(() => resolve(row.id), error => reject(validationError || normalizeStorageError(error)));
    });
  }

  async function putFamilyRelation(row) {
    if (!["parent", "spouse"].includes(row.type) || typeof row.fromId !== "string" || typeof row.toId !== "string" || row.fromId === row.toId) {
      throw new TypeError("Relasi keluarga tidak valid.");
    }
    await open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(["familyMembers", "familyRelations"], "readwrite");
      const done = transactionResult(transaction);
      let validationError = null;
      let result;
      const membersRequest = transaction.objectStore("familyMembers").getAll();
      const relationsRequest = transaction.objectStore("familyRelations").getAll();
      let members;
      let relations;
      const validateAndWrite = () => {
        if (!members || !relations) return;
        const memberIds = new Set(members.map(member => member.id));
        if (!memberIds.has(row.fromId) || !memberIds.has(row.toId)) {
          validationError = new Error("Kedua anggota keluarga harus sudah tersimpan.");
          transaction.abort();
          return;
        }
        const duplicate = relations.some(relation => relation.id !== row.id &&
          relation.type === row.type &&
          (relation.fromId === row.fromId && relation.toId === row.toId ||
            row.type === "spouse" && relation.fromId === row.toId && relation.toId === row.fromId));
        if (duplicate) {
          validationError = new Error("Relasi tersebut sudah tercatat.");
          transaction.abort();
          return;
        }
        if (row.type === "parent") {
          const children = new Map();
          for (const relation of relations) {
            if (relation.id === row.id || relation.type !== "parent") continue;
            (children.get(relation.fromId) || children.set(relation.fromId, new Set()).get(relation.fromId)).add(relation.toId);
          }
          const pending = [row.toId];
          const visited = new Set();
          while (pending.length) {
            const current = pending.pop();
            if (current === row.fromId) {
              validationError = new Error("Relasi ini akan membentuk siklus keluarga.");
              transaction.abort();
              return;
            }
            if (visited.has(current)) continue;
            visited.add(current);
            pending.push(...(children.get(current) || []));
          }
        }
        result = transaction.objectStore("familyRelations").put({ ...row, updatedAt: new Date().toISOString() });
      };
      membersRequest.onsuccess = () => { members = membersRequest.result; validateAndWrite(); };
      relationsRequest.onsuccess = () => { relations = relationsRequest.result; validateAndWrite(); };
      done.then(() => resolve(row.id), error => reject(validationError || normalizeStorageError(error)));
    });
  }

  async function listEntities(storeName, query) {
    validateEntityStore(storeName);
    if (query?.index) return readAll(storeName, query);
    return readAll(storeName);
  }

  function validateEntityStore(storeName) {
    if (!ENTITY_STORES.includes(storeName)) throw new TypeError(`Store is not a module entity store: ${storeName}`);
  }

  async function deleteEntity(storeName, id) {
    validateEntityStore(storeName);
    if (typeof id !== "string" || !id) throw new TypeError("Entity ID tidak valid.");
    const dependencyMap = {
      familyMembers: [["familyRelations", null]],
      brands: [["products", "byBrandId"], ["brandExpenses", "byBrandId"], ["brandAssets", "byBrandId"]],
      portfolioItems: [["media", "byOwnerStore"]],
      albums: [["media", "byAlbumId"]],
      categories: [["documents", "byCategory"], ["contacts", "byCategory"], ["debts", "byCategory"], ["receivables", "byCategory"], ["notes", null], ["products", "byCategory"], ["schedules", "byCategory"], ["portfolioItems", "byCategory"], ["brandExpenses", "byCategory"], ["brandAssets", "byCategory"]],
      folders: [["documents", "byFolder"], ["notes", "byFolder"], ["folders", "byParentId"]],
      debts: [["payments", "byAccountId"]],
      receivables: [["payments", "byAccountId"]],
      contacts: [["media", "byOwnerStore"]],
      documents: [["media", "byOwnerStore"]]
    };
    const dependentStores = dependencyMap[storeName] || [];
    const stores = [storeName, ...dependentStores.map(([name]) => name)];
    await open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(stores, "readwrite");
      const done = transactionResult(transaction);
      const store = transaction.objectStore(storeName);
      let found = false;
      let protectedError = null;
      const rowRequest = store.get(id);
      rowRequest.onsuccess = () => {
        if (!rowRequest.result) return;
        found = true;
        if (storeName === "albums" && Array.isArray(rowRequest.result.mediaIds) && rowRequest.result.mediaIds.length) {
          protectedError = new Error("Album masih memiliki relasi media. Hapus relasi album terlebih dahulu.");
          try { transaction.abort(); } catch {}
          return;
        }
        for (const [dependentName, indexName] of dependentStores) {
          const dependentStore = transaction.objectStore(dependentName);
          const index = indexName ? dependentStore.index(indexName) : null;
          const query = dependentName === "media" ? storeName : id;
          const request = index ? index.getAll(query) : dependentStore.getAll();
          request.onsuccess = () => {
            if (transaction.error || protectedError) return;
            const linked = dependentName === "familyRelations"
              ? request.result.filter(relation => relation.fromId === id || relation.toId === id)
              : dependentName === "payments"
                ? request.result.filter(payment => payment.accountId === id && payment.accountType === (storeName === "debts" ? "debt" : "receivable"))
                : dependentName === "media"
                  ? request.result.filter(media => media.ownerId === id)
                  : dependentName === "notes" && storeName === "categories"
                    ? request.result.filter(note => note.categoryId === id)
                  : request.result;
            if (linked.length) {
              protectedError = new Error("Data masih memiliki relasi. Hapus atau pindahkan relasinya terlebih dahulu.");
              try { transaction.abort(); } catch {}
              return;
            }
            store.delete(id);
          };
        }
        if (!dependentStores.length) store.delete(id);
      };
      done.then(() => resolve(found), error => reject(protectedError || normalizeStorageError(error)));
    });
  }

  async function putMedia(blob, metadata = {}) {
    if (!(blob instanceof Blob)) throw new TypeError("Media harus berupa Blob atau File.");
    const row = {
      id: metadata.id || newId(),
      name: typeof metadata.name === "string" ? metadata.name : "media",
      mimeType: blob.type || metadata.mimeType || "application/octet-stream",
      size: blob.size,
      blob,
      ownerStore: metadata.ownerStore || "",
      ownerId: metadata.ownerId || "",
      albumId: metadata.albumId || "",
      createdAt: metadata.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...(metadata.gallery ? { gallery: metadata.gallery } : {})
    };
    if (Boolean(row.ownerStore) !== Boolean(row.ownerId)) throw new TypeError("Media harus memiliki ownerStore dan ownerId sekaligus.");
    if (row.ownerStore && !STORE_DEFS[row.ownerStore]) throw new TypeError("Media owner store tidak valid.");
    const stores = row.ownerStore ? ["media", row.ownerStore] : ["media"];
    try {
      await runTransaction(stores, "readwrite", transaction => {
      if (row.ownerStore && row.ownerId) {
        const ownerRequest = transaction.objectStore(row.ownerStore).get(row.ownerId);
        ownerRequest.onsuccess = () => {
          if (!ownerRequest.result) {
            try { transaction.abort(); } catch {}
            return;
          }
          transaction.objectStore("media").put(row);
        };
      } else {
        transaction.objectStore("media").put(row);
      }
      });
    } catch (error) {
      if (error?.name === "AbortError") throw new Error("Record pemilik media tidak ditemukan; file tidak disimpan.");
      throw error;
    }
    return row.id;
  }

  async function getMedia(id) {
    return readOne("media", id);
  }

  async function listMedia(query = {}) {
    if (query.albumId) return readAll("media", { index: "byAlbumId", value: query.albumId });
    if (query.ownerId) return readAll("media", { index: "byOwnerId", value: query.ownerId });
    return readAll("media");
  }

  async function deleteMedia(id) {
    await open();
    const referenceStores = Object.keys(MEDIA_REFERENCE_FIELDS);
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(["media", ...referenceStores], "readwrite");
      const done = transactionResult(transaction);
      let mediaMissing = false;
      let referenceError = null;
      let remaining = referenceStores.length;
      const mediaRequest = transaction.objectStore("media").get(id);
      const checkReferences = () => {
        if (mediaMissing || referenceError) return;
        if (!transaction.error) transaction.objectStore("media").delete(id);
      };
      mediaRequest.onsuccess = () => {
        if (!mediaRequest.result) {
          mediaMissing = true;
          return;
        }
        for (const storeName of referenceStores) {
          const request = transaction.objectStore(storeName).getAll();
          request.onsuccess = () => {
            if (transaction.error || referenceError) return;
            const fields = MEDIA_REFERENCE_FIELDS[storeName];
            const linked = request.result.some(row => fields.some(field =>
              Array.isArray(row[field]) ? row[field].includes(id) : row[field] === id
            ));
            if (linked) {
              referenceError = new Error("Media masih direferensikan oleh data. Lepaskan referensinya terlebih dahulu.");
              try { transaction.abort(); } catch {}
              return;
            }
            remaining--;
            if (remaining === 0) checkReferences();
          };
        }
      };
      done.then(() => resolve(!mediaMissing), error => reject(referenceError || normalizeStorageError(error)));
    });
  }

  async function search(query) {
    const term = String(query || "").trim().toLocaleLowerCase();
    if (!term) return [];
    const results = [];
    const recordRows = await listRecords();
    for (const row of recordRows) {
      if (`${row.title || ""} ${row.body || ""} ${row.module || ""}`.toLocaleLowerCase().includes(term)) {
        results.push({ id: row.id, store: "records", module: row.module, title: row.title, body: row.body || "" });
      }
    }
    for (const storeName of ENTITY_STORES) {
      const rows = await readAll(storeName);
      for (const row of rows) {
        const searchable = Object.entries(row).filter(([key, value]) => typeof value === "string" && !/password|token|ciphertext|secret/i.test(key)).map(([, value]) => value).join(" ");
        if (searchable.toLocaleLowerCase().includes(term)) {
          results.push({ id: row.id, store: storeName, title: row.title || row.name || row.fullName || storeName, body: row.description || row.notes || "" });
        }
      }
    }
    const galleryAlbums = await readAll("albums");
    for (const item of await readAll("media")) {
      if (!item.gallery || item.gallery.deleted) continue;
      const albumNames = galleryAlbums.filter(album => (album.mediaIds || []).includes(item.id)).map(album => album.name);
      const title = item.gallery.name || item.name || "Media";
      const body = [item.gallery.originalMimeType, item.gallery.date, ...albumNames].filter(Boolean).join(" ");
      if (`${title} ${body}`.toLocaleLowerCase().includes(term)) {
        results.push({ id: item.id, store: "galleryMedia", module: "Galeri", title, body });
      }
    }
    return results;
  }

  async function createSnapshot() {
    await open();
    const transaction = database.transaction(STORE_NAMES, "readonly");
    const done = transactionResult(transaction);
    const requests = STORE_NAMES.map(name => transaction.objectStore(name).getAll());
    const [allRows] = await Promise.all([Promise.all(requests.map(requestResult)), done]);
    const stores = {};
    const media = [];
    STORE_NAMES.forEach((name, index) => {
      if (name === "media") {
        for (const row of allRows[index]) {
          if (!(row.blob instanceof Blob)) throw new BackupFormatError(`Media ${row.id} tidak memiliki Blob yang valid.`);
          const { blob, ...metadata } = row;
          media.push({ ...metadata, blob });
        }
      } else {
        stores[name] = name === "activity"
          ? allRows[index].map(item => item.module === PRIVATE_MODULE ? { ...item, title: "Data pribadi diperbarui" } : item)
          : allRows[index];
      }
    });
    return { format: "akira-life-database", formatVersion: 1, dbVersion: DB_VERSION, exportedAt: new Date().toISOString(), stores, media };
  }

  function validateSnapshot(snapshot) {
    if (!isPlainObject(snapshot) || snapshot.format !== "akira-life-database" || snapshot.formatVersion !== 1 ||
        !Number.isInteger(snapshot.dbVersion) || snapshot.dbVersion < 1 || snapshot.dbVersion > DB_VERSION ||
        !isPlainObject(snapshot.stores) || !Array.isArray(snapshot.media)) {
      throw new BackupFormatError("Struktur backup tidak didukung atau tidak valid.");
    }
    const expectedStores = STORE_NAMES.filter(name => name !== "media");
    if (Object.keys(snapshot.stores).length !== expectedStores.length ||
        expectedStores.some(name => !Object.hasOwn(snapshot.stores, name))) {
      throw new BackupFormatError("Backup tidak mencakup seluruh object store.");
    }
    const maps = {};
    for (const storeName of expectedStores) {
      const rows = snapshot.stores[storeName];
      if (!Array.isArray(rows)) throw new BackupFormatError(`Data store ${storeName} bukan array.`);
      const keyPath = STORE_DEFS[storeName].keyPath;
      const seen = new Set();
      for (const row of rows) {
        if (!isPlainObject(row) || typeof row[keyPath] !== "string" || !row[keyPath]) throw new BackupFormatError(`Record pada ${storeName} tidak valid.`);
        if (seen.has(row[keyPath])) throw new BackupFormatError(`ID ganda pada ${storeName}.`);
        seen.add(row[keyPath]);
        if (storeName === "records") {
          if (typeof row.module !== "string" || (row.encrypted && (!row.envelope || row.module !== PRIVATE_MODULE)) ||
              row.module === PRIVATE_MODULE && !row.encrypted) {
            throw new BackupFormatError("Data Personal Vault tidak terenkripsi dengan benar.");
          }
          if (row.encrypted) {
            if (row.envelopeVersion !== 1 || typeof row.envelope.iv !== "string" || typeof row.envelope.ciphertext !== "string" ||
                ["title", "body", "date", "amount", "status"].some(field => Object.hasOwn(row, field))) {
              throw new BackupFormatError("Record Personal Vault memiliki metadata plaintext atau envelope tidak valid.");
            }
          } else if (typeof row.title !== "string" || typeof row.created !== "number" || !Number.isFinite(row.created)) {
            throw new BackupFormatError("Record generik pada backup tidak valid.");
          }
        }
      }
      maps[storeName] = new Map(rows.map(row => [row[keyPath], row]));
    }
    const appSettings = maps.settings.get("app")?.value;
    if (!isPlainObject(appSettings) || typeof appSettings.name !== "string" ||
        typeof appSettings.banner !== "string" || typeof appSettings.dark !== "boolean" ||
        !Array.isArray(appSettings.hidden) || appSettings.hidden.some(value => typeof value !== "string") ||
        !Array.isArray(appSettings.order) || appSettings.order.some(value => typeof value !== "string") ||
        appSettings.language !== undefined && typeof appSettings.language !== "string") {
      throw new BackupFormatError("Pengaturan aplikasi pada backup tidak valid.");
    }
    for (const item of snapshot.stores.activity) {
      if (typeof item.title !== "string" || typeof item.module !== "string" ||
          typeof item.created !== "number" || !Number.isFinite(item.created)) {
        throw new BackupFormatError("Riwayat aktivitas pada backup tidak valid.");
      }
    }
    const mediaIds = new Set();
    for (const item of snapshot.media) {
      if (!isPlainObject(item) || typeof item.id !== "string" || mediaIds.has(item.id) ||
          !Number.isSafeInteger(item.size) || item.size < 0 || !(item.blob instanceof Blob) || item.blob.size !== item.size ||
          typeof item.mimeType !== "string" || Boolean(item.ownerStore) !== Boolean(item.ownerId)) {
        throw new BackupFormatError("Metadata atau isi file media tidak valid.");
      }
      if (item.gallery !== undefined) {
        const gallery = item.gallery;
        try {
          if (!isPlainObject(gallery) || gallery.encrypted !== true || gallery.version !== 1 ||
              typeof gallery.name !== "string" || !gallery.name || gallery.name.length > 240 ||
              !GALLERY_MEDIA_TYPES.has(gallery.originalMimeType) || !Number.isSafeInteger(gallery.originalSize) ||
              gallery.originalSize < 12 || typeof gallery.date !== "string" ||
              !/^\d{4}-\d{2}-\d{2}$/.test(gallery.date) || typeof gallery.favorite !== "boolean" ||
              fromBase64(gallery.iv).length !== 12 || item.mimeType !== "application/octet-stream" ||
              item.size !== gallery.originalSize + 16) {
            throw new Error("Gallery metadata invalid");
          }
        } catch (error) {
          throw new BackupFormatError(`Metadata media Galeri ${item.id} tidak valid.`, error);
        }
      }
      mediaIds.add(item.id);
      if (item.ownerStore && item.ownerStore !== "records" && !ENTITY_STORES.includes(item.ownerStore)) {
        throw new BackupFormatError(`Owner media ${item.id} tidak dikenal.`);
      }
      if (item.ownerStore && item.ownerId && maps[item.ownerStore] && !maps[item.ownerStore].has(item.ownerId)) {
        throw new BackupFormatError(`Media ${item.id} merujuk ke owner yang tidak ada.`);
      }
      if (item.albumId && !maps.albums.has(item.albumId)) throw new BackupFormatError(`Media ${item.id} merujuk ke album yang tidak ada.`);
    }
    const vaultRows = snapshot.stores.records.filter(row => row.module === PRIVATE_MODULE);
    const vaultMetadata = snapshot.stores.vaultMeta.find(row => row.key === "vault");
    if (vaultRows.length && !vaultMetadata) throw new BackupFormatError("Metadata Personal Vault tidak ada.");
    if (vaultMetadata) {
      try {
        if (vaultMetadata.version !== 1 || vaultMetadata.kdf !== "PBKDF2-SHA-256" ||
            !Number.isInteger(vaultMetadata.iterations) || vaultMetadata.iterations < 100_000 || vaultMetadata.iterations > 2_000_000 ||
            fromBase64(vaultMetadata.salt).length !== 16 ||
            fromBase64(vaultMetadata.wrappedKey.iv).length !== 12 || fromBase64(vaultMetadata.wrappedKey.ciphertext).length !== 48 ||
            fromBase64(vaultMetadata.recoveryWrappedKey.iv).length !== 12 || fromBase64(vaultMetadata.recoveryWrappedKey.ciphertext).length !== 48 ||
            vaultRows.some(row => row.envelopeVersion !== 1 || fromBase64(row.envelope.iv).length !== 12 || fromBase64(row.envelope.ciphertext).length < 17)) {
          throw new Error("Vault backup metadata is invalid");
        }
      } catch (error) {
        throw new BackupFormatError("Metadata enkripsi Personal Vault tidak valid.", error);
      }
    }
    for (const relation of snapshot.stores.familyRelations) {
      if (!maps.familyMembers.has(relation.fromId) || !maps.familyMembers.has(relation.toId) || relation.fromId === relation.toId) {
        throw new BackupFormatError("Relasi keluarga merujuk ke anggota yang tidak ada.");
      }
    }
    for (const storeName of expectedStores) {
      for (const row of snapshot.stores[storeName]) {
        if (row.categoryId && !maps.categories.has(row.categoryId)) throw new BackupFormatError(`${storeName} merujuk ke kategori yang tidak ada.`);
        if (row.folderId && !maps.folders.has(row.folderId)) throw new BackupFormatError(`${storeName} merujuk ke folder yang tidak ada.`);
        if (row.parentId && storeName === "folders" && !maps.folders.has(row.parentId)) throw new BackupFormatError("Folder merujuk ke parent yang tidak ada.");
        for (const field of MEDIA_REFERENCE_FIELDS[storeName] || []) {
          const references = row[field];
          if (field === "mediaIds" && references !== undefined && !Array.isArray(references)) {
            throw new BackupFormatError(`${storeName}.${field} harus berupa daftar ID media.`);
          }
          if (Array.isArray(references)) {
            if (new Set(references).size !== references.length || references.some(id => typeof id !== "string" || !mediaIds.has(id))) {
              throw new BackupFormatError(`${storeName} merujuk ke media yang tidak ada atau berulang.`);
            }
          } else if (references && !mediaIds.has(references)) {
            throw new BackupFormatError(`${storeName} merujuk ke media yang tidak ada.`);
          }
        }
      }
    }
    const parentEdges = new Map();
    const relationKeys = new Set();
    for (const relation of snapshot.stores.familyRelations) {
      const normalized = relation.type === "spouse" && relation.fromId > relation.toId
        ? `${relation.type}:${relation.toId}:${relation.fromId}`
        : `${relation.type}:${relation.fromId}:${relation.toId}`;
      if (!["parent", "spouse"].includes(relation.type) || relationKeys.has(normalized)) {
        throw new BackupFormatError("Relasi keluarga ganda atau tidak valid.");
      }
      relationKeys.add(normalized);
      if (relation.type === "parent") {
        (parentEdges.get(relation.fromId) || parentEdges.set(relation.fromId, new Set()).get(relation.fromId)).add(relation.toId);
      }
    }
    for (const [ancestor, descendants] of parentEdges) {
      const pending = [...descendants];
      const visited = new Set();
      while (pending.length) {
        const member = pending.pop();
        if (member === ancestor) throw new BackupFormatError("Relasi keluarga pada backup membentuk siklus.");
        if (visited.has(member)) continue;
        visited.add(member);
        pending.push(...(parentEdges.get(member) || []));
      }
    }
    for (const folder of snapshot.stores.folders) {
      const visited = new Set([folder.id]);
      let parentId = folder.parentId;
      while (parentId) {
        if (visited.has(parentId)) throw new BackupFormatError("Struktur folder pada backup membentuk siklus.");
        visited.add(parentId);
        parentId = maps.folders.get(parentId)?.parentId;
      }
    }
    for (const payment of snapshot.stores.payments) {
      const store = payment.accountType === "debt" ? "debts" : payment.accountType === "receivable" ? "receivables" : null;
      if (!store || !maps[store].has(payment.accountId) || !Number.isSafeInteger(payment.amount) || payment.amount <= 0) {
        throw new BackupFormatError("Pembayaran merujuk ke akun atau nominal yang tidak valid.");
      }
    }
    for (const storeName of ["products", "brandExpenses", "brandAssets"]) {
      for (const row of snapshot.stores[storeName]) {
        if (row.brandId && !maps.brands.has(row.brandId)) throw new BackupFormatError(`${storeName} merujuk ke brand yang tidak ada.`);
      }
    }
    return snapshot;
  }

  function uint32(value) {
    const bytes = new Uint8Array(4);
    new DataView(bytes.buffer).setUint32(0, value, false);
    return bytes;
  }

  function readUint32(bytes) {
    return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0, false);
  }

  function makeIv(prefix, index) {
    const iv = new Uint8Array(12);
    iv.set(prefix, 0);
    new DataView(iv.buffer).setUint32(8, index, false);
    return iv;
  }

  function backupAdditionalData(archiveId, index) {
    return UTF8.encode(`${BACKUP_FORMAT}:1:${archiveId}:${index}`);
  }

  async function createEncryptedBackup(passphrase) {
    requirePassphrase(passphrase);
    const snapshot = validateSnapshot(await createSnapshot());
    const mediaMetadata = snapshot.media.map(({ blob, ...metadata }) => metadata);
    const manifest = {
      format: snapshot.format,
      formatVersion: snapshot.formatVersion,
      dbVersion: snapshot.dbVersion,
      exportedAt: snapshot.exportedAt,
      stores: snapshot.stores,
      media: mediaMetadata
    };
    const manifestBytes = UTF8.encode(JSON.stringify(manifest));
    const payload = new Blob([uint32(manifestBytes.length), manifestBytes, ...snapshot.media.map(item => item.blob)]);
    const salt = randomBytes(16);
    const noncePrefix = randomBytes(8);
    const archiveId = newId();
    const iterations = KDF_ITERATIONS;
    const key = await deriveAesKey(passphrase, salt, iterations);
    const chunkCount = Math.ceil(payload.size / BACKUP_CHUNK_SIZE);
    const encryptedParts = [];
    for (let index = 0; index < chunkCount; index++) {
      const start = index * BACKUP_CHUNK_SIZE;
      const bytes = await payload.slice(start, Math.min(start + BACKUP_CHUNK_SIZE, payload.size)).arrayBuffer();
      const encrypted = await cryptoApi().subtle.encrypt({
        name: "AES-GCM",
        iv: makeIv(noncePrefix, index),
        additionalData: backupAdditionalData(archiveId, index),
        tagLength: 128
      }, key, bytes);
      encryptedParts.push(encrypted);
    }
    const header = {
      format: BACKUP_FORMAT,
      formatVersion: 1,
      algorithm: "AES-GCM-256",
      kdf: "PBKDF2-SHA-256",
      iterations,
      salt: toBase64(salt),
      noncePrefix: toBase64(noncePrefix),
      archiveId,
      chunkSize: BACKUP_CHUNK_SIZE,
      chunkCount,
      plainSize: payload.size
    };
    const headerBytes = UTF8.encode(JSON.stringify(header));
    if (headerBytes.length > 16_384) throw new BackupFormatError("Header backup terlalu besar.");
    return new Blob([BACKUP_MAGIC, uint32(headerBytes.length), headerBytes, ...encryptedParts], { type: "application/octet-stream" });
  }

  async function decryptBackup(file, passphrase) {
    requirePassphrase(passphrase);
    if (!(file instanceof Blob) || file.size < BACKUP_MAGIC.length + 4) throw new BackupFormatError("File backup tidak valid.");
    const prefix = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (!BACKUP_MAGIC.every((byte, index) => prefix[index] === byte)) throw new BackupFormatError("Format file bukan backup AKIRA LIFE terenkripsi.");
    const headerLength = readUint32(prefix.subarray(8, 12));
    if (!headerLength || headerLength > 16_384 || 12 + headerLength > file.size) throw new BackupFormatError("Header backup rusak.");
    let header;
    try {
      header = JSON.parse(UTF8_DECODER.decode(await file.slice(12, 12 + headerLength).arrayBuffer()));
    } catch (error) {
      throw new BackupFormatError("Header backup tidak dapat dibaca.", error);
    }
    if (!isPlainObject(header) || header.format !== BACKUP_FORMAT || header.formatVersion !== 1 ||
        header.algorithm !== "AES-GCM-256" || header.kdf !== "PBKDF2-SHA-256" ||
        !Number.isInteger(header.iterations) || header.iterations < 100_000 || header.iterations > 2_000_000 ||
        header.chunkSize !== BACKUP_CHUNK_SIZE || !Number.isSafeInteger(header.plainSize) || header.plainSize < 4 ||
        !Number.isInteger(header.chunkCount) || header.chunkCount < 1 || header.chunkCount !== Math.ceil(header.plainSize / header.chunkSize) ||
        typeof header.archiveId !== "string") {
      throw new BackupFormatError("Parameter format backup tidak valid.");
    }
    const salt = fromBase64(header.salt);
    const noncePrefix = fromBase64(header.noncePrefix);
    if (salt.length !== 16 || noncePrefix.length !== 8) throw new BackupFormatError("Parameter kriptografi backup rusak.");
    const ciphertextOffset = 12 + headerLength;
    const expectedSize = ciphertextOffset + header.plainSize + header.chunkCount * 16;
    if (!Number.isSafeInteger(expectedSize) || expectedSize !== file.size) throw new BackupFormatError("Ukuran file backup tidak cocok dengan header.");
    const key = await deriveAesKey(passphrase, salt, header.iterations);
    const plaintextParts = [];
    try {
      for (let index = 0; index < header.chunkCount; index++) {
        const plainStart = index * header.chunkSize;
        const plainLength = Math.min(header.chunkSize, header.plainSize - plainStart);
        const cipherStart = ciphertextOffset + plainStart + index * 16;
        const ciphertext = await file.slice(cipherStart, cipherStart + plainLength + 16).arrayBuffer();
        const plaintext = await cryptoApi().subtle.decrypt({
          name: "AES-GCM",
          iv: makeIv(noncePrefix, index),
          additionalData: backupAdditionalData(header.archiveId, index),
          tagLength: 128
        }, key, ciphertext);
        plaintextParts.push(plaintext);
      }
    } catch (error) {
      throw new BackupPasswordError(error);
    }
    const payload = new Blob(plaintextParts);
    const metadataLength = readUint32(new Uint8Array(await payload.slice(0, 4).arrayBuffer()));
    if (!metadataLength || metadataLength > 128 * 1024 * 1024 || metadataLength + 4 > payload.size) {
      throw new BackupFormatError("Manifest backup rusak.");
    }
    let manifest;
    try {
      manifest = JSON.parse(UTF8_DECODER.decode(await payload.slice(4, 4 + metadataLength).arrayBuffer()));
    } catch (error) {
      throw new BackupFormatError("Manifest backup tidak valid.", error);
    }
    if (!isPlainObject(manifest) || !Array.isArray(manifest.media)) throw new BackupFormatError("Manifest media tidak valid.");
    let offset = 4 + metadataLength;
    const media = [];
    for (const metadata of manifest.media) {
      if (!isPlainObject(metadata) || !Number.isSafeInteger(metadata.size) || metadata.size < 0 || offset + metadata.size > payload.size) {
        throw new BackupFormatError("Rentang file media dalam backup tidak valid.");
      }
      media.push({ ...metadata, blob: payload.slice(offset, offset + metadata.size, metadata.mimeType) });
      offset += metadata.size;
    }
    if (offset !== payload.size) throw new BackupFormatError("Backup memiliki data berlebih atau terpotong.");
    return validateSnapshot({ ...manifest, media });
  }

  async function restoreSnapshot(snapshot) {
    validateSnapshot(snapshot);
    const rows = { ...snapshot.stores };
    rows.activity = rows.activity.map(item => item.module === PRIVATE_MODULE ? { ...item, title: "Data pribadi diperbarui" } : item);
    rows.media = snapshot.media.map(item => ({ ...item }));
    await runTransaction(STORE_NAMES, "readwrite", transaction => {
      for (const storeName of STORE_NAMES) {
        const store = transaction.objectStore(storeName);
        store.clear();
        for (const row of rows[storeName]) store.put(row);
      }
    });
    lockVault();
    vaultMetadata = null;
    return true;
  }

  async function prepareLegacyRestore(state) {
    return normalizeLegacyState(state);
  }

  async function restoreLegacyState(state) {
    const legacy = normalizeLegacyState(state);
    const rows = await prepareLegacyRecords(legacy);
    const activity = legacy.activity.map(item => ({ ...item, id: item.id || newId() }));
    await runTransaction(["records", "settings", "activity"], "readwrite", transaction => {
      transaction.objectStore("records").clear();
      transaction.objectStore("activity").clear();
      for (const row of rows) transaction.objectStore("records").put(row);
      transaction.objectStore("settings").put({ key: "app", value: legacy.settings });
      for (const item of activity) transaction.objectStore("activity").put(item);
    });
    return true;
  }

  async function storageEstimate() {
    if (!globalThis.navigator?.storage?.estimate) return null;
    return globalThis.navigator.storage.estimate();
  }

  async function setSetting(key, value) {
    if (typeof key !== "string" || !key) throw new TypeError("Settings key tidak valid.");
    await runTransaction(["settings"], "readwrite", transaction => transaction.objectStore("settings").put({ key, value }));
    return true;
  }

  const api = {
    DB_NAME,
    DB_VERSION,
    STORE_NAMES: [...STORE_NAMES],
    ENTITY_STORES: [...ENTITY_STORES],
    open: async () => { await open(); },
    close,
    migrateLegacy,
    migration: { isLegacyComplete: legacyMigrationComplete },
    loadApplicationState,
    saveSettings,
    settings: { get: key => readOne("settings", key), set: setSetting },
    records: { get: getRecord, list: listRecords, put: putRecord, delete: deleteRecord },
    entities: {
      get: (storeName, id) => { validateEntityStore(storeName); return readOne(storeName, id); },
      put: putEntity,
      list: listEntities,
      delete: deleteEntity
    },
    media: { put: putMedia, get: getMedia, list: listMedia, delete: deleteMedia },
    activity: { add: addActivity, list: () => readAll("activity") },
    search,
    estimate: storageEstimate,
    vault: {
      setup: setupVault,
      unlock: unlockVault,
      unlockWithRecovery: unlockVaultWithRecovery,
      resetPassphrase: resetVaultPassphrase,
      lock: lockVault,
      isUnlocked: () => Boolean(vaultKey),
      status: async () => ({ configured: Boolean(await getVaultMetadata()), unlocked: Boolean(vaultKey) })
    },
    backup: {
      create: createEncryptedBackup,
      snapshot: createSnapshot,
      validateSnapshot,
      prepareRestore: decryptBackup,
      restore: restoreSnapshot,
      prepareLegacyRestore,
      restoreLegacy: restoreLegacyState
    },
    errors: { StorageError, StorageQuotaError, VaultLockedError, VaultUnlockError, BackupFormatError, BackupPasswordError }
  };

  globalThis.AkiraCore = Object.freeze(api);
})();
