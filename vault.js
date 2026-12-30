(() => {
  "use strict";

  const MODULE = "Data Pribadi";
  const CONFIG_ID = "__akira_vault_config_v1__";
  const TITLE_FIELD = { key: "title", label: "Nama / judul", type: "text", required: true };
  const BUILT_INS = [
    { id: "identitas", name: "Identitas", fields: [["nama", "Nama lengkap", "text"], ["tanggal_lahir", "Tanggal lahir", "date"], ["alamat", "Alamat", "textarea"], ["telepon", "Nomor telepon", "tel"], ["catatan", "Catatan", "textarea"]] },
    { id: "nik", name: "NIK", fields: [["nomor_nik", "Nomor NIK", "text"], ["nama", "Nama sesuai identitas", "text"], ["tanggal_lahir", "Tanggal lahir", "date"], ["catatan", "Catatan", "textarea"]] },
    { id: "npwp", name: "NPWP", fields: [["nomor_npwp", "Nomor NPWP", "text"], ["nama", "Nama wajib pajak", "text"], ["alamat", "Alamat", "textarea"], ["catatan", "Catatan", "textarea"]] },
    { id: "rekening-bank", name: "Rekening Bank", fields: [["bank", "Nama bank", "text"], ["pemilik", "Nama pemilik", "text"], ["nomor_rekening", "Nomor rekening", "text"], ["cabang", "Cabang", "text"], ["catatan", "Catatan", "textarea"]] },
    { id: "kartu", name: "Kartu", fields: [["jenis_kartu", "Jenis kartu", "text"], ["nomor_kartu", "Nomor kartu", "text"], ["pemegang", "Nama pemegang", "text"], ["berlaku_sampai", "Berlaku sampai", "date"], ["kode_keamanan", "Kode keamanan", "password"]] },
    { id: "token-listrik", name: "Token Listrik", fields: [["id_pelanggan", "ID pelanggan", "text"], ["nomor_meter", "Nomor meter", "text"], ["nama", "Nama pelanggan", "text"], ["daya", "Daya", "text"], ["catatan", "Catatan", "textarea"]] },
    { id: "wifi", name: "WiFi", fields: [["nama_jaringan", "Nama jaringan (SSID)", "text"], ["kata_sandi", "Kata sandi", "password"], ["alamat_router", "Alamat router", "url"], ["catatan", "Catatan", "textarea"]] },
    { id: "e-money", name: "E-money", fields: [["provider", "Provider", "text"], ["nomor_akun", "Nomor akun / telepon", "text"], ["nama", "Nama pemilik", "text"], ["catatan", "Catatan", "textarea"]] },
    { id: "cicilan", name: "Cicilan", fields: [["penyedia", "Penyedia cicilan", "text"], ["nomor_kontrak", "Nomor kontrak", "text"], ["nominal", "Nominal", "number"], ["jatuh_tempo", "Tanggal jatuh tempo", "date"], ["catatan", "Catatan", "textarea"]] },
    { id: "lainnya", name: "Lainnya", fields: [["detail", "Informasi", "textarea"], ["catatan", "Catatan", "textarea"]] }
  ];
  const ALLOWED_FIELD_TYPES = new Set(["text", "textarea", "number", "date", "email", "tel", "url", "password"]);

  function id() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (!globalThis.crypto?.getRandomValues) throw new Error("Pembuatan ID aman tidak tersedia di browser ini.");
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function builtInConfig() {
    const categories = BUILT_INS.map(({ id: categoryId, name }) => ({ id: categoryId, name, builtIn: true }));
    const types = BUILT_INS.map(category => ({
      id: `type-${category.id}`,
      categoryId: category.id,
      name: category.name,
      builtIn: true,
      fields: [TITLE_FIELD, ...category.fields.map(([key, label, type]) => ({ key, label, type }))]
    }));
    return { version: 1, categories, types };
  }

  function validateName(value, label) {
    const normalized = String(value || "").trim();
    if (!normalized || normalized.length > 60) throw new TypeError(`${label} wajib diisi (maksimal 60 karakter).`);
    return normalized;
  }

  function normalizeFields(fields) {
    if (!Array.isArray(fields) || fields.length > 30) throw new TypeError("Jenis data harus memiliki paling banyak 30 field.");
    const seen = new Set(["title"]);
    const normalized = [TITLE_FIELD];
    for (const [index, rawLabel] of fields.entries()) {
      const label = validateName(rawLabel, `Nama field ${index + 1}`);
      const key = `custom_${index}_${label.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
      if (seen.has(key)) throw new TypeError("Nama field harus unik.");
      seen.add(key);
      normalized.push({ key, label, type: "text" });
    }
    return normalized;
  }

  function validateConfig(config) {
    if (!config || config.version !== 1 || !Array.isArray(config.categories) || !Array.isArray(config.types)) {
      throw new Error("Konfigurasi Personal Vault tidak valid atau rusak.");
    }
    const categoryIds = new Set();
    for (const category of config.categories) {
      if (!category || typeof category.id !== "string" || typeof category.name !== "string" || categoryIds.has(category.id)) {
        throw new Error("Daftar kategori Personal Vault tidak valid.");
      }
      categoryIds.add(category.id);
    }
    const typeIds = new Set();
    for (const type of config.types) {
      if (!type || typeof type.id !== "string" || typeof type.name !== "string" || !categoryIds.has(type.categoryId) ||
          !Array.isArray(type.fields) || typeIds.has(type.id)) {
        throw new Error("Daftar jenis data Personal Vault tidak valid.");
      }
      typeIds.add(type.id);
      const keys = new Set();
      for (const field of type.fields) {
        if (!field || typeof field.key !== "string" || typeof field.label !== "string" ||
            !ALLOWED_FIELD_TYPES.has(field.type) || keys.has(field.key)) {
          throw new Error("Definisi field Personal Vault tidak valid.");
        }
        keys.add(field.key);
      }
      if (!keys.has("title")) throw new Error("Jenis data Personal Vault harus memiliki field nama/judul.");
    }
    return config;
  }

  function create(core) {
    if (!core?.records || !core.vault) throw new TypeError("Core System Personal Vault tidak tersedia.");

    async function getConfig() {
      if (!core.vault.isUnlocked()) throw new core.errors.VaultLockedError();
      const stored = await core.records.get(CONFIG_ID, MODULE);
      if (stored) {
        return validateConfig(stored.config);
      }
      const config = builtInConfig();
      await saveConfig(config);
      return config;
    }

    async function saveConfig(config) {
      validateConfig(config);
      await core.records.put({
        id: CONFIG_ID,
        module: MODULE,
        title: "Konfigurasi Personal Vault",
        kind: "vault-config",
        config,
        created: Date.now()
      });
    }

    function decorate(row, config) {
      if (row.id === CONFIG_ID) return null;
      if (row.categoryId && row.typeId && row.fields) return row;
      const categoryId = config.categories.find(category => category.id === "lainnya")?.id || config.categories[0]?.id;
      const typeId = config.types.find(type => type.categoryId === categoryId)?.id;
      return {
        ...row,
        categoryId,
        typeId,
        favorite: Boolean(row.favorite),
        fields: { title: row.title || "", detail: row.body || "" }
      };
    }

    async function list() {
      const [config, rows] = await Promise.all([getConfig(), core.records.list(MODULE)]);
      return rows.map(row => decorate(row, config)).filter(Boolean).sort((a, b) => Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)) || (b.created || 0) - (a.created || 0));
    }

    async function get(recordId) {
      if (recordId === CONFIG_ID) return undefined;
      const [config, row] = await Promise.all([getConfig(), core.records.get(recordId, MODULE)]);
      return row ? decorate(row, config) : undefined;
    }

    async function save(input) {
      if (input?.id === CONFIG_ID) throw new TypeError("Konfigurasi Vault tidak dapat ditimpa sebagai data.");
      const config = await getConfig();
      if (!input || typeof input !== "object") throw new TypeError("Data Personal Vault tidak valid.");
      const type = config.types.find(item => item.id === input.typeId);
      const category = config.categories.find(item => item.id === input.categoryId);
      if (!type || !category || type.categoryId !== category.id) throw new TypeError("Kategori dan jenis data tidak cocok.");
      const fields = {};
      for (const field of type.fields) {
        const value = input.fields?.[field.key] ?? "";
        if (typeof value !== "string" && typeof value !== "number") throw new TypeError(`Nilai ${field.label} tidak valid.`);
        const normalized = String(value).trim();
        if (field.required && !normalized) throw new TypeError(`${field.label} wajib diisi.`);
        if (normalized.length > 20_000) throw new TypeError(`${field.label} terlalu panjang.`);
        fields[field.key] = normalized;
      }
      const previous = input.id ? await core.records.get(input.id, MODULE) : undefined;
      const title = fields.title;
      if (!title) throw new TypeError("Nama / judul wajib diisi.");
      const record = {
        id: previous?.id || input.id || id(),
        module: MODULE,
        title,
        body: "",
        categoryId: category.id,
        typeId: type.id,
        fields,
        favorite: Boolean(input.favorite ?? previous?.favorite),
        created: previous?.created || Date.now()
      };
      await core.records.put(record, { activity: true });
      return record.id;
    }

    async function remove(recordId) {
      if (recordId === CONFIG_ID) throw new TypeError("Konfigurasi Vault tidak dapat dihapus.");
      return core.records.delete(recordId, MODULE);
    }

    async function toggleFavorite(recordId) {
      const record = await get(recordId);
      if (!record) return false;
      await save({ ...record, favorite: !record.favorite });
      return !record.favorite;
    }

    async function search(query, options = {}) {
      const term = String(query || "").trim().toLocaleLowerCase();
      const [config, records] = await Promise.all([getConfig(), list()]);
      return records.filter(record => {
        if (options.favoritesOnly && !record.favorite) return false;
        if (options.categoryId && record.categoryId !== options.categoryId) return false;
        if (!term) return true;
        const category = config.categories.find(item => item.id === record.categoryId)?.name || "";
        const type = config.types.find(item => item.id === record.typeId)?.name || "";
        return `${record.title} ${category} ${type} ${Object.values(record.fields || {}).join(" ")}`.toLocaleLowerCase().includes(term);
      });
    }

    async function createCategory(name) {
      const config = await getConfig();
      const normalized = validateName(name, "Nama kategori");
      if (config.categories.some(category => category.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Nama kategori sudah digunakan.");
      }
      const category = { id: id(), name: normalized, builtIn: false };
      config.categories.push(category);
      config.types.push({
        id: id(),
        categoryId: category.id,
        name: "Umum",
        builtIn: false,
        fields: [TITLE_FIELD, { key: "detail", label: "Informasi", type: "textarea" }]
      });
      await saveConfig(config);
      return category;
    }

    async function createType(categoryId, name, fieldLabels) {
      const config = await getConfig();
      if (!config.categories.some(category => category.id === categoryId)) throw new TypeError("Kategori tidak ditemukan.");
      const normalized = validateName(name, "Nama jenis data");
      if (config.types.some(type => type.categoryId === categoryId && type.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Jenis data dengan nama tersebut sudah ada pada kategori ini.");
      }
      const type = { id: id(), categoryId, name: normalized, builtIn: false, fields: normalizeFields(fieldLabels) };
      config.types.push(type);
      await saveConfig(config);
      return type;
    }

    async function describe(record) {
      const config = await getConfig();
      return {
        category: config.categories.find(item => item.id === record.categoryId)?.name || "Lainnya",
        type: config.types.find(item => item.id === record.typeId)?.name || "Data lama"
      };
    }

    async function formatForCopy(record, categoryName, typeName) {
      const config = await getConfig();
      const type = config.types.find(item => item.id === record.typeId);
      const lines = [`${record.title}`, `${categoryName} · ${typeName}`];
      for (const field of type?.fields || []) {
        const value = record.fields?.[field.key];
        if (value) lines.push(`${field.label}: ${value}`);
      }
      return lines.join("\n");
    }

    return Object.freeze({
      config: getConfig,
      list,
      get,
      save,
      delete: remove,
      toggleFavorite,
      search,
      createCategory,
      createType,
      describe,
      formatForCopy
    });
  }

  globalThis.AkiraVault = Object.freeze({ MODULE, CONFIG_ID, create });
})();
