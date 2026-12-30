(() => {
  "use strict";

  const MODULE = "Galeri";
  const SECURITY_KEY = "gallery-security-v1";
  const ITERATIONS = 600_000;
  const CHECK_TEXT = new TextEncoder().encode("AKIRA-LIFE-GALLERY-KEY-CHECK-v1");
  const IMAGE_TYPES = new Map([
    ["png", "image/png"], ["jpg", "image/jpeg"], ["jpeg", "image/jpeg"],
    ["gif", "image/gif"], ["webp", "image/webp"], ["bmp", "image/bmp"], ["avif", "image/avif"], ["ico", "image/x-icon"]
  ]);
  const VIDEO_TYPES = new Map([
    ["mp4", "video/mp4"], ["m4v", "video/mp4"], ["mov", "video/quicktime"],
    ["webm", "video/webm"], ["ogv", "video/ogg"], ["ogg", "video/ogg"]
  ]);
  const TYPES = new Set([...IMAGE_TYPES.values(), ...VIDEO_TYPES.values()]);
  const encoder = new TextEncoder();

  class GalleryUnlockError extends Error {
    constructor(cause) {
      super("Sandi Galeri salah atau data kunci rusak.", { cause });
      this.name = "GalleryUnlockError";
    }
  }

  function cryptoApi() {
    if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues) throw new Error("Web Crypto tidak tersedia. Buka AKIRA LIFE melalui HTTPS atau localhost.");
    return globalThis.crypto;
  }

  function randomBytes(length) {
    return cryptoApi().getRandomValues(new Uint8Array(length));
  }

  function makeId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    return [...randomBytes(16)].map(value => value.toString(16).padStart(2, "0")).join("");
  }

  function toBase64(bytes) {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }

  function fromBase64(value) {
    if (typeof value !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw new TypeError("Data sandi Galeri tidak valid.");
    const binary = atob(value);
    return Uint8Array.from(binary, character => character.charCodeAt(0));
  }

  function validatePassword(password) {
    if (typeof password !== "string" || password.length < 8 || password.length > 64 ||
        !/[A-Za-z]/.test(password) || !/\d/.test(password) || !/^[A-Za-z0-9]+$/.test(password)) {
      throw new TypeError("Sandi harus 8–64 karakter, hanya huruf dan angka, serta berisi minimal satu huruf dan satu angka.");
    }
  }

  async function deriveKey(password, salt, iterations = ITERATIONS) {
    const material = await cryptoApi().subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
    return cryptoApi().subtle.deriveKey(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function encryptedCheck(key, iv) {
    return cryptoApi().subtle.encrypt({ name: "AES-GCM", iv }, key, CHECK_TEXT);
  }

  async function decryptCheck(key, iv, ciphertext) {
    const plaintext = await cryptoApi().subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
    const bytes = new Uint8Array(plaintext);
    if (bytes.length !== CHECK_TEXT.length || bytes.some((byte, index) => byte !== CHECK_TEXT[index])) throw new Error("Invalid gallery key.");
  }

  function signature(bytes, type) {
    const header = new TextDecoder().decode(bytes).toLowerCase();
    const starts = (...values) => values.every((value, index) => bytes[index] === value);
    if (type === "image/png") return starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    if (type === "image/jpeg") return starts(0xff, 0xd8, 0xff);
    if (type === "image/gif") return header.startsWith("gif87a") || header.startsWith("gif89a");
    if (type === "image/webp") return header.startsWith("riff") && header.slice(8, 12) === "webp";
    if (type === "image/bmp") return header.startsWith("bm");
    if (type === "image/avif") return header.slice(4, 8) === "ftyp" && /avif|avis/.test(header.slice(8, 16));
    if (type === "image/x-icon") return starts(0, 0, 1, 0);
    if (type === "video/mp4" || type === "video/quicktime") return header.slice(4, 8) === "ftyp";
    if (type === "video/webm") return starts(0x1a, 0x45, 0xdf, 0xa3);
    if (type === "video/ogg") return header.startsWith("oggs");
    return false;
  }

  async function validateFile(file) {
    if (!(file instanceof Blob) || !Number.isSafeInteger(file.size) || file.size < 12) throw new TypeError("Pilih file foto atau video yang valid dan tidak kosong.");
    const name = String(file.name || "media").normalize("NFC").trim();
    if (!name || name.length > 240 || /[\u0000-\u001f]/.test(name)) throw new TypeError("Nama file tidak valid atau terlalu panjang.");
    const extension = name.split(".").pop().toLowerCase();
    const type = IMAGE_TYPES.get(extension) || VIDEO_TYPES.get(extension);
    if (!type || !TYPES.has(type)) throw new TypeError("Format Galeri hanya mendukung foto dan video umum.");
    if (file.type && file.type !== "application/octet-stream" && TYPES.has(file.type) && file.type !== type) {
      throw new TypeError("Ekstensi file tidak sesuai dengan tipe media.");
    }
    if (!signature(new Uint8Array(await file.slice(0, 16).arrayBuffer()), type)) {
      throw new TypeError(`File “${name}” rusak atau signature formatnya tidak cocok.`);
    }
    return { name, type };
  }

  function localDate(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return new Date().toISOString().slice(0, 10);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function safeText(value, label, max) {
    const result = String(value ?? "").trim();
    if (!result || result.length > max || /[\u0000-\u001f]/.test(result)) throw new TypeError(`${label} wajib diisi (maksimal ${max} karakter).`);
    return result;
  }

  function create(core) {
    if (!core?.entities || !core?.media || !core?.settings) throw new TypeError("Core System Galeri tidak tersedia.");
    let key = null;
    let security = null;
    let generation = 0;
    let mutationQueue = Promise.resolve();

    function withLock(_id, operation) {
      const next = mutationQueue.catch(() => {}).then(operation);
      mutationQueue = next;
      return next.finally(() => {
        if (mutationQueue === next) mutationQueue = Promise.resolve();
      });
    }

    async function securityStatus() {
      const row = await core.settings.get(SECURITY_KEY);
      return { configured: Boolean(row?.value), unlocked: Boolean(key) };
    }

    async function createCredential(password) {
      validatePassword(password);
      const salt = randomBytes(16);
      const verifyIv = randomBytes(12);
      const derived = await deriveKey(password, salt);
      return {
        version: 1,
        kdf: "PBKDF2-SHA-256",
        iterations: ITERATIONS,
        salt: toBase64(salt),
        verifyIv: toBase64(verifyIv),
        verifier: toBase64(new Uint8Array(await encryptedCheck(derived, verifyIv))),
        createdAt: new Date().toISOString()
      };
    }

    async function unlock(password) {
      const row = await core.settings.get(SECURITY_KEY);
      if (!row?.value) throw new Error("Sandi internal Galeri belum dibuat.");
      const saved = row.value;
      try {
        if (saved.version !== 1 || saved.kdf !== "PBKDF2-SHA-256" || saved.iterations !== ITERATIONS) throw new Error("Invalid gallery credential.");
        const salt = fromBase64(saved.salt);
        const verifyIv = fromBase64(saved.verifyIv);
        if (salt.length !== 16 || verifyIv.length !== 12) throw new Error("Invalid gallery credential.");
        const derived = await deriveKey(password, salt, saved.iterations);
        await decryptCheck(derived, verifyIv, fromBase64(saved.verifier));
        key = derived;
        security = saved;
        generation++;
        return true;
      } catch (error) {
        key = null;
        security = null;
        if (error instanceof TypeError && error.message.startsWith("Sandi harus")) throw error;
        throw new GalleryUnlockError(error);
      }
    }

    async function setup(password) {
      if ((await securityStatus()).configured) throw new Error("Sandi internal Galeri sudah dibuat.");
      const created = await createCredential(password);
      await core.settings.set(SECURITY_KEY, created);
      await unlock(password);
      return true;
    }

    function lock() {
      key = null;
      security = null;
      generation++;
    }

    function getKey() {
      if (!key || !security) throw new GalleryUnlockError();
      return key;
    }

    async function decryptBlob(media, selectedKey = getKey()) {
      if (!media?.gallery?.encrypted || media.blob.type !== "application/octet-stream") throw new Error("Media Galeri tidak memiliki format terenkripsi yang valid.");
      const iv = fromBase64(media.gallery.iv);
      if (iv.length !== 12) throw new Error("Nonce media Galeri tidak valid.");
      const bytes = await cryptoApi().subtle.decrypt({ name: "AES-GCM", iv }, selectedKey, await media.blob.arrayBuffer());
      if (bytes.byteLength !== media.gallery.originalSize) throw new Error("Ukuran media Galeri setelah dekripsi tidak cocok.");
      return new Blob([bytes], { type: media.gallery.originalMimeType });
    }

    async function list(options = {}) {
      getKey();
      const [allMedia, albums] = await Promise.all([core.media.list(), listAlbums()]);
      const albumMap = new Map(albums.map(album => [album.id, album]));
      let items = allMedia.filter(media => media.gallery?.encrypted).map(media => ({
        id: media.id,
        name: media.gallery.name,
        mimeType: media.gallery.originalMimeType,
        size: media.gallery.originalSize,
        date: media.gallery.date,
        favorite: Boolean(media.gallery.favorite),
        albumIds: albums.filter(album => album.mediaIds.includes(media.id)).map(album => album.id),
        albumNames: albums.filter(album => album.mediaIds.includes(media.id)).map(album => album.name),
        createdAt: media.createdAt
      }));
      const query = String(options.query || "").trim().toLocaleLowerCase();
      if (query) items = items.filter(item => `${item.name} ${item.mimeType} ${item.date} ${item.albumNames.join(" ")}`.toLocaleLowerCase().includes(query));
      if (options.albumId) items = items.filter(item => albumMap.has(options.albumId) && albumMap.get(options.albumId).mediaIds.includes(item.id));
      if (options.favoritesOnly) items = items.filter(item => item.favorite);
      if (options.type === "photos") items = items.filter(item => item.mimeType.startsWith("image/"));
      if (options.type === "videos") items = items.filter(item => item.mimeType.startsWith("video/"));
      const direction = options.sortBy === "oldest" || options.sortBy === "name" && options.direction === "asc" ? 1 : -1;
      items.sort((left, right) => options.sortBy === "name"
        ? left.name.localeCompare(right.name, "id", { sensitivity: "base" }) * direction
        : String(left.date).localeCompare(String(right.date)) * direction || left.name.localeCompare(right.name, "id"));
      return items;
    }

    async function listAlbums() {
      return (await core.entities.list("albums"))
        .filter(album => album.module === MODULE)
        .map(album => ({ ...album, mediaIds: Array.isArray(album.mediaIds) ? [...new Set(album.mediaIds)] : [] }))
        .sort((left, right) => left.name.localeCompare(right.name, "id"));
    }

    async function createAlbum(name) {
      getKey();
      const normalized = safeText(name, "Nama album", 100);
      if ((await listAlbums()).some(album => album.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Nama album tersebut sudah digunakan.");
      }
      const id = makeId();
      await core.entities.put("albums", { id, module: MODULE, name: normalized, mediaIds: [], createdAt: new Date().toISOString() });
      return id;
    }

    async function renameAlbum(id, name) {
      return withLock(`album:${id}`, async () => {
        getKey();
        const album = (await listAlbums()).find(item => item.id === id);
        if (!album) return false;
        const normalized = safeText(name, "Nama album", 100);
        if ((await listAlbums()).some(item => item.id !== id && item.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
          throw new TypeError("Nama album tersebut sudah digunakan.");
        }
        await core.entities.put("albums", { ...album, name: normalized, updatedAt: new Date().toISOString() });
        return true;
      });
    }

    async function deleteAlbum(id) {
      return withLock(`album:${id}`, async () => {
        getKey();
        const album = (await listAlbums()).find(item => item.id === id);
        if (!album) return false;
        if (album.mediaIds.length) await core.entities.put("albums", { ...album, mediaIds: [] });
        try {
          return await core.entities.delete("albums", id);
        } catch (error) {
          if (album.mediaIds.length) {
            try { await core.entities.put("albums", album); }
            catch (rollbackError) { throw new AggregateError([error, rollbackError], "Album gagal dihapus dan relasi media tidak dapat dipulihkan."); }
          }
          throw error;
        }
      });
    }

    async function setAlbumMembership(mediaId, albumId, shouldInclude) {
      return withLock(`album:${albumId}`, async () => {
        getKey();
        const media = await core.media.get(mediaId);
        if (!media?.gallery?.encrypted) throw new Error("Media Galeri tidak ditemukan.");
        const album = (await listAlbums()).find(item => item.id === albumId);
        if (!album) throw new Error("Album tidak ditemukan.");
        const mediaIds = new Set(album.mediaIds);
        if (shouldInclude) mediaIds.add(mediaId);
        else mediaIds.delete(mediaId);
        await core.entities.put("albums", { ...album, mediaIds: [...mediaIds], updatedAt: new Date().toISOString() });
        return true;
      });
    }

    async function upload(file) {
      const activeKey = getKey();
      const expectedGeneration = generation;
      return withLock(`upload:${makeId()}`, async () => {
        if (generation !== expectedGeneration || key !== activeKey) throw new GalleryUnlockError();
        const { name, type } = await validateFile(file);
        const id = makeId();
        const iv = randomBytes(12);
        const plaintext = await file.arrayBuffer();
        if (generation !== expectedGeneration) throw new GalleryUnlockError();
        const encrypted = await cryptoApi().subtle.encrypt({ name: "AES-GCM", iv }, activeKey, plaintext);
        if (generation !== expectedGeneration) throw new GalleryUnlockError();
        const date = localDate(file.lastModified ? new Date(file.lastModified) : new Date());
        const gallery = {
          encrypted: true,
          version: 1,
          name,
          originalMimeType: type,
          originalSize: file.size,
          date,
          favorite: false,
          iv: toBase64(iv)
        };
        await core.media.put(new Blob([encrypted], { type: "application/octet-stream" }), {
          id,
          name: id,
          mimeType: "application/octet-stream",
          ownerStore: "",
          ownerId: "",
          createdAt: new Date().toISOString(),
          gallery
        });
        return id;
      });
    }

    async function preview(id) {
      const activeKey = getKey();
      const expectedGeneration = generation;
      const media = await core.media.get(id);
      if (!media?.gallery?.encrypted) throw new Error("Media Galeri tidak ditemukan.");
      const blob = await decryptBlob(media, activeKey);
      if (generation !== expectedGeneration) throw new GalleryUnlockError();
      return { blob, name: media.gallery.name, mimeType: media.gallery.originalMimeType, size: media.gallery.originalSize, date: media.gallery.date };
    }

    async function toggleFavorite(id) {
      return withLock(id, async () => {
        getKey();
        const media = await core.media.get(id);
        if (!media?.gallery?.encrypted) throw new Error("Media Galeri tidak ditemukan.");
        await core.media.put(media.blob, { ...media, gallery: { ...media.gallery, favorite: !media.gallery.favorite } });
        return !media.gallery.favorite;
      });
    }

    async function remove(id) {
      return withLock(id, async () => {
        getKey();
        const media = await core.media.get(id);
        if (!media?.gallery?.encrypted) return false;
        const touched = [];
        try {
          for (const album of await listAlbums()) {
            if (!album.mediaIds.includes(id)) continue;
            const updated = { ...album, mediaIds: album.mediaIds.filter(mediaId => mediaId !== id) };
            await core.entities.put("albums", updated);
            touched.push(album);
          }
          return await core.media.delete(id);
        } catch (error) {
          const rollbackErrors = [];
          for (const album of touched) {
            try { await core.entities.put("albums", album); }
            catch (rollbackError) { rollbackErrors.push(rollbackError); }
          }
          if (rollbackErrors.length) throw new AggregateError([error, ...rollbackErrors], "Media gagal dihapus dan sebagian relasi album tidak dapat dipulihkan.");
          throw error;
        }
      });
    }

    async function removeMany(ids) {
      const uniqueIds = [...new Set(ids)];
      const deleted = [];
      const errors = [];
      for (const id of uniqueIds) {
        try {
          if (await remove(id)) deleted.push(id);
        } catch (error) {
          errors.push({ id, error });
        }
      }
      return { deleted, errors };
    }

    async function storageInfo() {
      const [estimate, media] = await Promise.all([
        core.estimate(),
        core.media.list()
      ]);
      const galleryBytes = media.filter(item => item.gallery?.encrypted).reduce((sum, item) => sum + item.gallery.originalSize, 0);
      if (!estimate || !Number.isFinite(estimate.usage) || !Number.isFinite(estimate.quota) || estimate.quota <= 0) {
        return { available: false, galleryBytes };
      }
      return {
        available: true,
        usage: estimate.usage,
        quota: estimate.quota,
        percent: Math.min(100, estimate.usage / estimate.quota * 100),
        galleryBytes
      };
    }

    async function exportDecryptedMedia(snapshot, password) {
      const saved = snapshot.stores.settings.find(item => item.key === SECURITY_KEY)?.value;
      const galleryRows = snapshot.media.filter(row => row.gallery?.encrypted);
      if (!saved) {
        if (galleryRows.length) throw new Error("Media Galeri tidak memiliki konfigurasi sandi pada database.");
        return new Map();
      }
      try {
        validatePassword(password);
        const salt = fromBase64(saved.salt);
        const iv = fromBase64(saved.verifyIv);
        const activeKey = await deriveKey(password, salt, saved.iterations);
        await decryptCheck(activeKey, iv, fromBase64(saved.verifier));
        const result = new Map();
        for (const item of galleryRows) {
          result.set(item.id, await decryptBlob(item, activeKey));
        }
        return result;
      } catch (error) {
        if (error instanceof TypeError && error.message.startsWith("Sandi harus")) throw error;
        throw new GalleryUnlockError(error);
      }
    }

    async function restoreEncryptedMedia(media, securityRecord, password) {
      const galleryRows = media.filter(item => item.gallery?.encrypted);
      if (!galleryRows.length) return media;
      if (!securityRecord) throw new Error("Backup memiliki media Galeri tanpa konfigurasi sandi internal.");
      validatePassword(password);
      const salt = fromBase64(securityRecord.salt);
      const verifyIv = fromBase64(securityRecord.verifyIv);
      const restoreKey = await deriveKey(password, salt, securityRecord.iterations);
      try {
        await decryptCheck(restoreKey, verifyIv, fromBase64(securityRecord.verifier));
      } catch (error) {
        throw new GalleryUnlockError(error);
      }
      const result = [];
      for (const item of media) {
        if (!item.gallery?.encrypted) {
          result.push(item);
          continue;
        }
        const raw = item.blob;
        if (raw.size !== item.gallery.originalSize) throw new Error(`Ukuran file Galeri ${item.id} tidak cocok dengan metadata backup.`);
        const checkFile = new Blob([raw], { type: item.gallery.originalMimeType });
        Object.defineProperty(checkFile, "name", { value: item.gallery.name });
        await validateFile(checkFile);
        const iv = randomBytes(12);
        const encrypted = await cryptoApi().subtle.encrypt({ name: "AES-GCM", iv }, restoreKey, await raw.arrayBuffer());
        const gallery = { ...item.gallery, iv: toBase64(iv) };
        result.push({
          ...item,
          name: item.id,
          mimeType: "application/octet-stream",
          size: encrypted.byteLength,
          blob: new Blob([encrypted], { type: "application/octet-stream" }),
          gallery
        });
      }
      return result;
    }

    return Object.freeze({
      module: MODULE,
      securityStatus,
      setup,
      unlock,
      lock,
      changePassword: password => withLock("gallery-password", async () => {
        const oldKey = getKey();
        validatePassword(password);
        const created = await createCredential(password);
        const newKey = await deriveKey(password, fromBase64(created.salt), created.iterations);
        const galleryMedia = (await core.media.list()).filter(item => item.gallery?.encrypted);
        const replacements = [];
        for (const item of galleryMedia) {
          const plain = await decryptBlob(item, oldKey);
          const iv = randomBytes(12);
          const encrypted = await cryptoApi().subtle.encrypt({ name: "AES-GCM", iv }, newKey, await plain.arrayBuffer());
          replacements.push({
            previous: item,
            next: {
              ...item,
              name: item.id,
              mimeType: "application/octet-stream",
              size: encrypted.byteLength,
              blob: new Blob([encrypted], { type: "application/octet-stream" }),
              gallery: { ...item.gallery, iv: toBase64(iv) }
            }
          });
        }
        let written = 0;
        try {
          for (const replacement of replacements) {
            const { previous, next } = replacement;
            await core.media.put(next.blob, { ...next, gallery: next.gallery });
            written++;
          }
          await core.settings.set(SECURITY_KEY, created);
        } catch (error) {
          const rollbackErrors = [];
          for (const replacement of replacements.slice(0, written).reverse()) {
            try { await core.media.put(replacement.previous.blob, replacement.previous); }
            catch (rollbackError) { rollbackErrors.push(rollbackError); }
          }
          if (rollbackErrors.length) throw new AggregateError([error, ...rollbackErrors], "Penggantian sandi gagal dan sebagian media tidak dapat dipulihkan.");
          throw error;
        }
        key = newKey;
        security = created;
        generation++;
        return true;
      }),
      list,
      listAlbums,
      createAlbum,
      renameAlbum,
      deleteAlbum,
      setAlbumMembership,
      upload,
      preview,
      toggleFavorite,
      remove,
      removeMany,
      storageInfo,
      exportDecryptedMedia,
      restoreEncryptedMedia,
      validateFile,
      GalleryUnlockError
    });
  }

  globalThis.AkiraGallery = Object.freeze({ create });
})();
