(() => {
  "use strict";

  const FORMAT = "AKIRA-LIFE-UNIVERSAL-ZIP";
  const VERSION = 1;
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

  function makeZip(files) {
    if (!Array.isArray(files) || files.length > 65_534) throw new RangeError("Jumlah file melebihi kemampuan arsip ZIP standar.");
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    const seen = new Set();
    return (async () => {
      for (const file of files) {
        const path = safePath(file.path);
        if (seen.has(path)) throw new TypeError(`Path file ZIP duplikat: ${path}`);
        seen.add(path);
        const name = encoder.encode(path);
        const data = file.blob instanceof Blob ? new Uint8Array(await file.blob.arrayBuffer()) : new Uint8Array(file.bytes);
        if (data.length > 0xffffffff || offset > 0xffffffff) throw new RangeError("Arsip melebihi batas ZIP32; buat backup yang lebih kecil.");
        const crc = crc32(data);
        const local = new Uint8Array(30 + name.length);
        const localView = new DataView(local.buffer);
        u32(localView, 0, 0x04034b50);
        u16(localView, 4, 20);
        u16(localView, 6, 0x0800);
        u16(localView, 8, 0);
        u16(localView, 10, 0);
        u16(localView, 12, 0);
        u32(localView, 14, crc);
        u32(localView, 18, data.length);
        u32(localView, 22, data.length);
        u16(localView, 26, name.length);
        u16(localView, 28, 0);
        local.set(name, 30);
        localParts.push(local, data);

        const central = new Uint8Array(46 + name.length);
        const centralView = new DataView(central.buffer);
        u32(centralView, 0, 0x02014b50);
        u16(centralView, 4, 0x0314);
        u16(centralView, 6, 20);
        u16(centralView, 8, 0x0800);
        u16(centralView, 10, 0);
        u16(centralView, 12, 0);
        u16(centralView, 14, 0);
        u32(centralView, 16, crc);
        u32(centralView, 20, data.length);
        u32(centralView, 24, data.length);
        u16(centralView, 28, name.length);
        u16(centralView, 30, 0);
        u16(centralView, 32, 0);
        u16(centralView, 34, 0);
        u16(centralView, 36, 0);
        u32(centralView, 38, 0);
        u32(centralView, 42, offset);
        central.set(name, 46);
        centralParts.push(central);
        offset += local.length + data.length;
      }
      const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
      if (files.length > 0xffff || offset > 0xffffffff || centralSize > 0xffffffff) throw new RangeError("Arsip melebihi batas ZIP32.");
      const end = new Uint8Array(22);
      const endView = new DataView(end.buffer);
      u32(endView, 0, 0x06054b50);
      u16(endView, 4, 0);
      u16(endView, 6, 0);
      u16(endView, 8, files.length);
      u16(endView, 10, files.length);
      u32(endView, 12, centralSize);
      u32(endView, 16, offset);
      u16(endView, 20, 0);
      return new Blob([...localParts, ...centralParts, end], { type: "application/zip" });
    })();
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

  async function readZip(blob) {
    if (!(blob instanceof Blob) || blob.size < 22) throw new TypeError("File bukan ZIP yang valid.");
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(bytes.buffer);
    const start = Math.max(0, bytes.length - 65_557);
    let endOffset = -1;
    for (let offset = bytes.length - 22; offset >= start; offset--) {
      if (read32(view, offset) === 0x06054b50) { endOffset = offset; break; }
    }
    if (endOffset < 0) throw new TypeError("Directory akhir ZIP tidak ditemukan.");
    const disk = read16(view, endOffset + 4);
    const centralDisk = read16(view, endOffset + 6);
    const diskEntries = read16(view, endOffset + 8);
    const totalEntries = read16(view, endOffset + 10);
    const centralSize = read32(view, endOffset + 12);
    const centralOffset = read32(view, endOffset + 16);
    const commentLength = read16(view, endOffset + 20);
    if (disk || centralDisk || diskEntries !== totalEntries || totalEntries === 0xffff ||
        centralOffset + centralSize > endOffset || endOffset + 22 + commentLength !== bytes.length) {
      throw new TypeError("ZIP terpisah, ZIP64, atau struktur ZIP rusak tidak didukung.");
    }
    const files = new Map();
    let cursor = centralOffset;
    for (let index = 0; index < totalEntries; index++) {
      if (cursor + 46 > bytes.length || read32(view, cursor) !== 0x02014b50) throw new TypeError("Directory ZIP rusak.");
      const flags = read16(view, cursor + 8);
      const method = read16(view, cursor + 10);
      const expectedCrc = read32(view, cursor + 16);
      const compressedSize = read32(view, cursor + 20);
      const uncompressedSize = read32(view, cursor + 24);
      const nameLength = read16(view, cursor + 28);
      const extraLength = read16(view, cursor + 30);
      const fileCommentLength = read16(view, cursor + 32);
      const localOffset = read32(view, cursor + 42);
      const recordLength = 46 + nameLength + extraLength + fileCommentLength;
      if (cursor + recordLength > bytes.length || flags & 1 || flags & 0x40 ||
          ![0, 8].includes(method) || compressedSize === 0xffffffff || uncompressedSize === 0xffffffff) {
        throw new TypeError("Entry ZIP terenkripsi atau memakai fitur yang tidak didukung.");
      }
      const path = safePath(decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength)));
      if (files.has(path)) throw new TypeError(`Path file ZIP duplikat: ${path}`);
      if (localOffset + 30 > bytes.length || read32(view, localOffset) !== 0x04034b50) throw new TypeError("Header file ZIP rusak.");
      const localNameLength = read16(view, localOffset + 26);
      const localExtraLength = read16(view, localOffset + 28);
      const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
      const dataEnd = dataOffset + compressedSize;
      if (dataEnd > bytes.length) throw new TypeError(`Isi file ${path} terpotong.`);
      const localPath = decoder.decode(bytes.subarray(localOffset + 30, localOffset + 30 + localNameLength));
      if (localPath !== path) throw new TypeError("Nama file ZIP tidak konsisten.");
      const compressed = bytes.subarray(dataOffset, dataEnd);
      const data = method === 0 ? compressed : await inflateRaw(compressed);
      if (data.length !== uncompressedSize || crc32(data) !== expectedCrc) throw new TypeError(`Integritas file ${path} tidak valid.`);
      files.set(path, data);
      cursor += recordLength;
    }
    if (cursor !== centralOffset + centralSize) throw new TypeError("Ukuran directory ZIP tidak cocok.");
    return files;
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

  function jsonBytes(value) {
    return encoder.encode(JSON.stringify(value, null, 2));
  }

  function mediaPath(media) {
    const cleaned = String(media.gallery?.name || media.name || "media").normalize("NFC").replace(/[^\p{L}\p{N}._ -]/gu, "_").replace(/\s+/g, "_").slice(0, 120);
    return `media/${media.id}--${cleaned || "media"}`;
  }

  function create(core, galleryService) {
    async function exportZip(options = {}) {
      const snapshot = await core.backup.snapshot();
      core.backup.validateSnapshot(snapshot);
      const decryptedGallery = await galleryService.exportDecryptedMedia(snapshot, options.galleryPassword || "");
      const documentation = await readRecoveryDocuments();
      const files = [];
      const manifestEntries = [];
      const addFile = async (path, bytes, metadata = {}) => {
        const raw = bytes instanceof Blob ? new Uint8Array(await bytes.arrayBuffer()) : bytes instanceof Uint8Array ? bytes : encoder.encode(String(bytes));
        files.push({ path, bytes: raw });
        manifestEntries.push({ path, size: raw.byteLength, sha256: await digest(raw), ...metadata });
      };

      for (const [store, rows] of Object.entries(snapshot.stores)) {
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
      await addFile("README.txt", `AKIRA LIFE UNIVERSAL BACKUP\n\nThis standard ZIP contains JSON database stores and original media files.\nGallery media is decrypted inside this archive so the ZIP remains readable without the Gallery password. Personal Vault is included encrypted in records.json. If database/personal-vault.json is present, it contains sensitive plaintext and must be protected accordingly.\n\nTo restore with AKIRA LIFE, select this ZIP from Restore Universal ZIP and follow the validation and confirmation steps. Gallery media will be re-encrypted on import using the Gallery password supplied during restore. Personal Vault ciphertext retains its own passphrase/recovery requirements.\n\nThe archive is stored without compression and supports ZIP32. Keep this archive secure; it may contain private documents and Gallery photos/videos.\n`, { type: "instructions" });
      await addFile("recovery-kit/README.txt", `RECOVERY KIT\n\nThis directory contains the project documentation needed to understand the data model and recovery process. It is a technical guide, not an automatic replacement application. Rebuilding an equivalent application requires implementation, security review, and testing.\n\nTechnology: browser JavaScript, IndexedDB, Web Crypto API, service worker/PWA, static GitHub Pages. No backend is required.\n\nSee the accompanying architecture, database schema, recovery guide, and module documentation files. Database JSON preserves Core store names, row IDs, and relations. Media files are listed in database/media-index.json and manifest.json. Restore the encrypted Gallery media by deriving its key from the Gallery passphrase and the included Gallery settings. The Personal Vault remains encrypted unless an explicitly requested decrypted export is included.\n`, { type: "recovery-kit" });
      for (const [name, content] of Object.entries(documentation)) {
        await addFile(`recovery-kit/${name}`, content, { type: "recovery-document" });
      }

      const manifest = {
        format: FORMAT,
        formatVersion: VERSION,
        exportedAt: new Date().toISOString(),
        databaseVersion: core.DB_VERSION,
        modules: schema.modules,
        encryptedGalleryMediaExportedDecrypted: decryptedGallery.size,
        containsDecryptedPersonalVault: Boolean(options.vaultRecords),
        files: manifestEntries
      };
      files.push({ path: "manifest.json", bytes: jsonBytes(manifest) });
      const blob = await makeZip(files);
      const checked = await readZip(blob);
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
      const files = await readZip(blob);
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

    return Object.freeze({ exportZip, prepareRestore, inspect, readZip, FORMAT, VERSION });
  }

  globalThis.AkiraUniversalBackup = Object.freeze({ create });
})();
