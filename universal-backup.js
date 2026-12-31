(() => {
  "use strict";

  const FORMAT = "AKIRA-LIFE-UNIVERSAL-ZIP";
  const VERSION = 1;
  const ARCHIVE_ROOT = "AKIRA_LIFE_BACKUP";
  const encoder = new TextEncoder();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const CRC_TABLE = new Uint32Array(256);
  for (let index = 0; index < CRC_TABLE.length; index++) {
    let value = index;
    for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    CRC_TABLE[index] = value >>> 0;
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  function u16(view, offset, value) { view.setUint16(offset, value, true); }
  function u32(view, offset, value) { view.setUint32(offset, value >>> 0, true); }
  function read16(view, offset) { return view.getUint16(offset, true); }
  function read32(view, offset) { return view.getUint32(offset, true); }

  function safePath(path) {
    if (typeof path !== "string" || !path || path.startsWith("/") || path.includes("\\") ||
        path.split("/").some(part => !part || part === "." || part === "..") || /[\u0000-\u001f]/.test(path)) {
      throw new TypeError("Arsip ZIP memiliki path yang tidak aman.");
    }
    return path;
  }

  async function makeZip(files, password) {
    if (!globalThis.zip?.ZipWriter || !globalThis.zip?.BlobWriter) throw new Error("Komponen ZIP AES belum termuat. Muat ulang AKIRA LIFE.");
    if (typeof password !== "string" || password.length < 12) throw new TypeError("Kata sandi ZIP harus minimal 12 karakter.");
    const writer = new zip.ZipWriter(new zip.BlobWriter("application/zip"), { bufferedWrite: true, useWebWorkers: false });
    try {
      for (const file of files) {
        safePath(file.path);
        const blob = file.blob instanceof Blob ? file.blob : new Blob([file.bytes]);
        await writer.add(`${ARCHIVE_ROOT}/${file.path}`, new zip.BlobReader(blob), { password, encryptionStrength: 3, compressionMethod: 0 });
      }
      return await writer.close();
    } catch (error) {
      try { await writer.close(); } catch {}
      throw error;
    }
  }

  async function inflateRaw(data) {
    if (typeof DecompressionStream !== "function") throw new Error("Browser ini tidak mendukung ZIP terkompresi. Gunakan backup ZIP AKIRA LIFE tanpa kompresi.");
    try {
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    } catch (error) {
      throw new Error("Isi ZIP terkompresi tidak dapat dibuka.", { cause: error });
    }
  }

  async function readZip(blob, password) {
    if (!(blob instanceof Blob) || blob.size < 22) throw new TypeError("File bukan ZIP yang valid.");
    if (!globalThis.zip?.ZipReader || !globalThis.zip?.BlobReader) throw new Error("Komponen pembaca ZIP belum termuat. Muat ulang AKIRA LIFE.");
    const reader = new zip.ZipReader(new zip.BlobReader(blob), { useWebWorkers: false });
    const files = new Map();
    try {
      const entries = await reader.getEntries();
      if (!entries.length || entries.length > 65534) throw new TypeError("Jumlah file ZIP tidak valid.");
      for (const entry of entries) {
        const archivePath = safePath(entry.filename);
        if (!archivePath.startsWith(`${ARCHIVE_ROOT}/`)) throw new TypeError("Semua isi ZIP harus berada di folder AKIRA_LIFE_BACKUP.");
        const path = archivePath.slice(ARCHIVE_ROOT.length + 1);
        if (entry.directory) continue;
        if (files.has(path)) throw new TypeError(`Path file ZIP duplikat: ${path}`);
        if (entry.uncompressedSize > 1024 * 1024 * 1024) throw new RangeError(`File ${path} terlalu besar untuk divalidasi di browser.`);
        try {
          files.set(path, await entry.getData(new zip.Uint8ArrayWriter(), { password }));
        } catch (error) {
          throw new Error("Kata sandi ZIP salah atau arsip rusak.", { cause: error });
        }
      }
      return files;
    } finally { await reader.close(); }
  }

  async function digest(bytes) {
    if (!globalThis.crypto?.subtle) throw new Error("Web Crypto tidak tersedia untuk memvalidasi backup ZIP.");
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    return [...hash].map(byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function readRecoveryDocuments() {
    const names = ["README.md", "ARCHITECTURE.md", "DATABASE_SCHEMA.md", "RECOVERY_GUIDE.md", "RECOVERY_KIT.md"];
    const result = {};
    for (const name of names) {
      const response = await fetch(new URL(`./${name}`, document.baseURI));
      if (!response.ok) throw new Error(`Dokumentasi recovery ${name} tidak tersedia (${response.status}).`);
      result[name] = await response.text();
    }
    return result;
  }

  async function readRecoverySources() {
    const names = [
      "recovery-source-pages.yml", ".gitignore", "CHANGELOG.md", "DEVELOPMENT_PROGRESS.md",
      "TESTING.md", "package.json", "package-lock.json", "scripts/build.js",
      "tests/calculator.test.js", "tests/contacts.test.js", "tests/core.test.js", "tests/debts.test.js",
      "tests/documents.test.js", "tests/family-tree.test.js", "tests/full-backup.test.js", "tests/gallery.test.js",
      "tests/notes.test.js", "tests/portfolio.test.js", "tests/pwa.test.js", "tests/receivables.test.js",
      "tests/schedule.test.js", "tests/studio.test.js", "tests/universal-backup.test.js", "tests/vault.test.js",
      "app.js", "calculator.js", "contacts.js", "core.js", "debts.js", "documents.js", "family-tree.js",
      "gallery.js", "full-backup.js", "index.html", "landscape.svg", "manifest.webmanifest", "notes.js",
      "portfolio.js", "receivables.js", "schedule.js", "studio.js", "style.css", "sw.js",
      "universal-backup.js", "vault.js", "zip.min.js", "ZIPJS-LICENSE.txt", "icon-192.png", "icon-512.png"
    ];
    const result = [];
    for (const name of names) {
      const response = await fetch(new URL(`./recovery-source/${name}`, document.baseURI));
      if (!response.ok) throw new Error(`Source recovery ${name} tidak tersedia (${response.status}).`);
      const archivePath = name === "recovery-source-pages.yml" ? ".github/workflows/pages.yml" : name;
      result.push({ path: `source/${archivePath}`, blob: await response.blob() });
    }
    return result;
  }

  function jsonBytes(value) {
    return encoder.encode(JSON.stringify(value, null, 2));
  }

  function mediaPath(media) {
    const cleaned = String(media.gallery?.name || media.name || "media").normalize("NFC").replace(/[^\p{L}\p{N}._ -]/gu, "_").replace(/\s+/g, "_").slice(0, 120);
    return `media/${media.id}--${cleaned || "media"}`;
  }

  function create(core, galleryService) {
    async function exportZip(options = {}) {
      if (typeof options.password !== "string" || options.password.length < 12) throw new TypeError("Kata sandi arsip ZIP harus minimal 12 karakter.");
      const snapshot = await core.backup.snapshot();
      core.backup.validateSnapshot(snapshot);
      const decryptedGallery = await galleryService.exportDecryptedMedia(snapshot, options.galleryPassword || "");
      const documentation = await readRecoveryDocuments();
      const sourceFiles = await readRecoverySources();
      const files = [];
      const manifestEntries = [];
      const addFile = async (path, bytes, metadata = {}) => {
        const raw = bytes instanceof Blob ? new Uint8Array(await bytes.arrayBuffer()) : bytes instanceof Uint8Array ? bytes : encoder.encode(String(bytes));
        files.push({ path, bytes: raw });
        manifestEntries.push({ path, size: raw.byteLength, sha256: await digest(raw), ...metadata });
      };

      await addFile("database/records.encrypted.json", jsonBytes(snapshot.stores.records), {
        type: "database-store-encrypted-restore-copy",
        store: "records",
        purpose: "Preserves AKIRA LIFE restore compatibility; use database/records.json for readable standalone data."
      });
      const stores = structuredClone(snapshot.stores);
      if (Array.isArray(stores.records)) {
        stores.records = stores.records.filter(row => !(row.module === "Data Pribadi" && row.encrypted));
        if (Array.isArray(options.vaultRecords)) stores.records.push(...options.vaultRecords);
      }
      for (const [store, rows] of Object.entries(stores)) {
        await addFile(`database/${store}.json`, jsonBytes(rows), { type: "database-store", store });
      }
      if (options.vaultRecords) {
        await addFile("database/personal-vault.json", jsonBytes(options.vaultRecords), {
          type: "sensitive-decrypted-vault",
          warning: "Contains unencrypted Personal Vault content."
        });
      }

      const mediaIndex = [];
      for (const media of snapshot.media) {
        const path = mediaPath(media);
        const plaintextGallery = decryptedGallery.get(media.id);
        const raw = plaintextGallery || media.blob;
        const { blob, ...metadata } = media;
        mediaIndex.push({ ...metadata, path, archivedSize: raw.size, decryptedForUniversalArchive: Boolean(plaintextGallery) });
        await addFile(path, raw, {
          type: "media",
          mediaId: media.id,
          ownerStore: media.ownerStore,
          ownerId: media.ownerId,
          albumId: media.albumId
        });
      }
      await addFile("database/media-index.json", jsonBytes(mediaIndex), { type: "media-index" });

      const schema = {
        format: "akira-life-universal-schema",
        version: VERSION,
        database: core.DB_NAME,
        databaseVersion: core.DB_VERSION,
        stores: core.STORE_NAMES.map(name => ({ name, keyPath: name === "settings" || name === "appMeta" || name === "vaultMeta" ? "key" : "id" })),
        modules: [
          "Personal Vault", "Documents", "Contacts", "Family Tree", "Debt", "Receivables",
          "Calculator", "Notes", "Schedule", "AKIRA Studio", "Portfolio", "Gallery"
        ],
        relationships: [
          "payments.accountId -> debts.id or receivables.id",
          "familyRelations.fromId/toId -> familyMembers.id",
          "documents.mediaId -> media.id",
          "contacts.photoMediaId -> media.id",
          "familyMembers.photoMediaId -> media.id",
          "portfolioItems.mediaIds/thumbnailMediaId -> media.id",
          "albums.mediaIds -> media.id",
          "Gallery media rows use gallery metadata and encrypted Blob bytes in IndexedDB."
        ]
      };
      await addFile("schema.json", jsonBytes(schema), { type: "schema" });
      await addFile("README.txt", `AKIRA LIFE UNIVERSAL BACKUP\n\nAll backup contents are grouped inside the AKIRA_LIFE_BACKUP/ folder. This standard ZIP contains JSON database stores and original media files.\nGallery media is decrypted inside this archive so the ZIP remains readable without the Gallery password. Personal Vault is included encrypted in records.json. If database/personal-vault.json is present, it contains sensitive plaintext and must be protected accordingly.\n\nTo restore with AKIRA LIFE, select this ZIP from Restore Universal ZIP and follow the validation and confirmation steps. Gallery media will be re-encrypted on import using the Gallery password supplied during restore. Personal Vault ciphertext retains its own passphrase/recovery requirements.\n\nThe archive is stored without compression and supports ZIP32. Keep this archive secure; it may contain private documents and Gallery photos/videos.\n`, { type: "instructions" });
      await addFile("recovery-kit/README.txt", `RECOVERY KIT\n\nThis directory contains the project documentation needed to understand the data model and recovery process. It is a technical guide, not an automatic replacement application. Rebuilding an equivalent application requires implementation, security review, and testing.\n\nTechnology: browser JavaScript, IndexedDB, Web Crypto API, service worker/PWA, static GitHub Pages. No backend is required.\n\nSee the accompanying architecture, database schema, recovery guide, and module documentation files. Database JSON preserves Core store names, row IDs, and relations. Media files are listed in database/media-index.json and manifest.json. Restore the encrypted Gallery media by deriving its key from the Gallery passphrase and the included Gallery settings. The Personal Vault remains encrypted unless an explicitly requested decrypted export is included.\n`, { type: "recovery-kit" });
      for (const [name, content] of Object.entries(documentation)) {
        await addFile(`recovery-kit/${name}`, content, { type: "recovery-document" });
      }
      for (const source of sourceFiles) {
        await addFile(source.path, source.blob, { type: "application-source" });
      }

      const manifest = {
        format: FORMAT,
        formatVersion: VERSION,
        exportedAt: new Date().toISOString(),
        databaseVersion: core.DB_VERSION,
        modules: schema.modules,
        encryptedGalleryMediaExportedDecrypted: decryptedGallery.size,
        sourceFileCount: sourceFiles.length,
        containsDecryptedPersonalVault: Boolean(options.vaultRecords),
        files: manifestEntries
      };
      files.push({ path: "manifest.json", bytes: jsonBytes(manifest) });
      const blob = await makeZip(files, options.password);
      const checked = await readZip(blob, options.password);
      const checkedManifest = JSON.parse(decoder.decode(checked.get("manifest.json")));
      if (checkedManifest.format !== FORMAT || checkedManifest.files.length !== manifestEntries.length) {
        throw new Error("Validasi hasil ZIP gagal.");
      }
      for (const entry of checkedManifest.files) {
        const bytes = checked.get(entry.path);
        if (!bytes || bytes.byteLength !== entry.size || await digest(bytes) !== entry.sha256) {
          throw new Error(`Validasi hasil ZIP gagal pada ${entry.path}.`);
        }
      }
      return { blob, manifest };
    }

    async function prepareRestore(blob, options = {}) {
      const files = await readZip(blob, options.password);
      const manifestBytes = files.get("manifest.json");
      const schemaBytes = files.get("schema.json");
      const readmeBytes = files.get("README.txt");
      if (!manifestBytes || !schemaBytes || !readmeBytes || !files.has("recovery-kit/README.txt")) {
        throw new TypeError("ZIP universal kehilangan manifest, schema, README, atau recovery kit.");
      }
      const manifest = JSON.parse(decoder.decode(manifestBytes));
      const schema = JSON.parse(decoder.decode(schemaBytes));
      if (manifest.format !== FORMAT || manifest.formatVersion !== VERSION || schema.format !== "akira-life-universal-schema" ||
          !Array.isArray(manifest.files) || !Array.isArray(schema.stores)) {
        throw new TypeError("Format backup ZIP tidak didukung.");
      }
      if (manifest.files.length !== files.size - 1) throw new TypeError("Daftar file dalam manifest tidak cocok dengan isi ZIP.");
      const expected = new Set(["manifest.json"]);
      for (const entry of manifest.files) {
        safePath(entry.path);
        if (expected.has(entry.path)) throw new TypeError(`Path manifest duplikat: ${entry.path}`);
        expected.add(entry.path);
        const bytes = files.get(entry.path);
        if (!bytes || !Number.isSafeInteger(entry.size) || bytes.byteLength !== entry.size ||
            typeof entry.sha256 !== "string" || await digest(bytes) !== entry.sha256) {
          throw new TypeError(`Pemeriksaan hash atau ukuran gagal pada ${entry.path}.`);
        }
      }
      if (expected.size !== files.size || [...files.keys()].some(path => !expected.has(path))) throw new TypeError("ZIP berisi file tambahan yang tidak tercantum dalam manifest.");
      const stores = {};
      const storeNames = core.STORE_NAMES.filter(name => name !== "media");
      if (schema.stores.map(store => store.name).sort().join() !== [...core.STORE_NAMES].sort().join()) {
        throw new TypeError("Schema backup tidak sesuai dengan Core database ini.");
      }
      for (const store of storeNames) {
        const bytes = files.get(`database/${store}.json`);
        if (!bytes) throw new TypeError(`Data database/${store}.json tidak ada.`);
        stores[store] = JSON.parse(decoder.decode(bytes));
        if (!Array.isArray(stores[store])) throw new TypeError(`database/${store}.json harus berupa daftar.`);
      }
      const encryptedRecordsBytes = files.get("database/records.encrypted.json");
      if (!encryptedRecordsBytes) throw new TypeError("Salinan record terenkripsi untuk pemulihan AKIRA LIFE tidak ada.");
      stores.records = JSON.parse(decoder.decode(encryptedRecordsBytes));
      if (!Array.isArray(stores.records)) throw new TypeError("Salinan record terenkripsi tidak valid.");
      const indexBytes = files.get("database/media-index.json");
      if (!indexBytes) throw new TypeError("Indeks media tidak ada.");
      const mediaIndex = JSON.parse(decoder.decode(indexBytes));
      if (!Array.isArray(mediaIndex)) throw new TypeError("Indeks media tidak valid.");
      const media = [];
      const ids = new Set();
      for (const metadata of mediaIndex) {
        if (!metadata || typeof metadata.id !== "string" || ids.has(metadata.id) ||
            typeof metadata.path !== "string" || !Number.isSafeInteger(metadata.archivedSize) || metadata.archivedSize < 0) {
          throw new TypeError("Metadata media ZIP tidak valid atau memiliki ID ganda.");
        }
        ids.add(metadata.id);
        const bytes = files.get(metadata.path);
        if (!bytes || bytes.byteLength !== metadata.archivedSize) throw new TypeError(`Isi media ${metadata.id} tidak ditemukan atau ukurannya salah.`);
        const { path, archivedSize, decryptedForUniversalArchive, ...coreMetadata } = metadata;
        media.push({ ...coreMetadata, blob: new Blob([bytes], { type: coreMetadata.mimeType }) });
      }
      const security = stores.settings.find(row => row.key === "gallery-security-v1")?.value;
      const protectedMedia = await galleryService.restoreEncryptedMedia(media, security, options.galleryPassword || "");
      const snapshot = {
        format: "akira-life-database",
        formatVersion: 1,
        dbVersion: manifest.databaseVersion,
        exportedAt: manifest.exportedAt,
        stores,
        media: protectedMedia
      };
      core.backup.validateSnapshot(snapshot);
      return { snapshot, manifest, mediaCount: media.length };
    }

    async function inspect(blob) {
      const files = await readZip(blob);
      const index = files.get("database/media-index.json");
      const manifestFile = files.get("manifest.json");
      if (!index || !manifestFile) throw new TypeError("Manifest atau indeks media backup tidak ditemukan.");
      const media = JSON.parse(decoder.decode(index));
      const manifest = JSON.parse(decoder.decode(manifestFile));
      return {
        manifest,
        galleryPasswordRequired: Array.isArray(media) && media.some(item => item.gallery?.encrypted),
        containsDecryptedPersonalVault: Boolean(manifest.containsDecryptedPersonalVault)
      };
    }

    return Object.freeze({ exportZip, prepareRestore, inspect, readZip, FORMAT, VERSION, ARCHIVE_ROOT });
  }

  globalThis.AkiraUniversalBackup = Object.freeze({ create });
})();
