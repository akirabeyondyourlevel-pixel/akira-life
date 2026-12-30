(() => {
  "use strict";

  const MODULE = "Dokumen";
  const MIME_TYPES = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    txt: "text/plain",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    bmp: "image/bmp",
    svg: "image/svg+xml",
    avif: "image/avif",
    tif: "image/tiff",
    tiff: "image/tiff"
  };
  const EXTENSIONS = Object.keys(MIME_TYPES);
  const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp", "avif"]);

  class UnsupportedDocumentError extends Error {
    constructor(name) {
      super(`Format file “${name}” tidak didukung.`);
      this.name = "UnsupportedDocumentError";
    }
  }

  class CorruptDocumentError extends Error {
    constructor(name) {
      super(`Isi file “${name}” rusak atau tidak sesuai dengan formatnya.`);
      this.name = "CorruptDocumentError";
    }
  }

  function makeId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (!globalThis.crypto?.getRandomValues) throw new Error("Pembuatan ID aman tidak tersedia.");
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function extensionOf(name) {
    const suffix = String(name).split(".").pop();
    return suffix && suffix !== name ? suffix.toLocaleLowerCase() : "";
  }

  function validateName(name) {
    const value = String(name || "").trim();
    if (!value || value.length > 255 || /[\\/\u0000-\u001f]/.test(value)) {
      throw new TypeError("Nama dokumen harus 1–255 karakter dan tidak boleh berisi pemisah folder.");
    }
    const extension = extensionOf(value);
    if (!Object.hasOwn(MIME_TYPES, extension)) throw new UnsupportedDocumentError(value);
    return value;
  }

  function validateRenamedName(name, currentName) {
    const value = validateName(name);
    if (extensionOf(value) !== extensionOf(currentName)) {
      throw new TypeError("Ekstensi file tidak dapat diubah saat mengganti nama.");
    }
    return value;
  }

  function startsWith(bytes, signature) {
    return signature.every((value, index) => bytes[index] === value);
  }

  async function validateBlob(blob, name) {
    const extension = extensionOf(name);
    if (!Object.hasOwn(MIME_TYPES, extension)) throw new UnsupportedDocumentError(name);
    if (!(blob instanceof Blob) || (blob.size === 0 && extension !== "txt")) throw new CorruptDocumentError(name);
    const header = new Uint8Array(await blob.slice(0, 1024).arrayBuffer());
    const text = new TextDecoder().decode(header).trimStart().toLowerCase();
    const valid = extension === "txt" ||
      extension === "pdf" && text.startsWith("%pdf-") ||
      ["doc", "xls", "ppt"].includes(extension) && startsWith(header, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]) ||
      ["docx", "xlsx", "pptx"].includes(extension) && startsWith(header, [0x50, 0x4b, 0x03, 0x04]) ||
      extension === "png" && startsWith(header, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) ||
      ["jpg", "jpeg"].includes(extension) && startsWith(header, [0xff, 0xd8, 0xff]) ||
      extension === "gif" && (text.startsWith("gif87a") || text.startsWith("gif89a")) ||
      extension === "webp" && text.startsWith("riff") && text.slice(8, 12) === "webp" ||
      extension === "bmp" && text.startsWith("bm") ||
      extension === "avif" && text.slice(4, 12).includes("ftyp") && /avif|avis/.test(text.slice(8, 16)) ||
      ["tif", "tiff"].includes(extension) && (startsWith(header, [0x49, 0x49, 0x2a, 0x00]) || startsWith(header, [0x4d, 0x4d, 0x00, 0x2a])) ||
      extension === "svg" && text.includes("<svg");
    if (!valid) throw new CorruptDocumentError(name);
    return MIME_TYPES[extension];
  }

  function normalizeEntityName(value, label) {
    const name = String(value || "").trim();
    if (!name || name.length > 100 || /[\u0000-\u001f]/.test(name)) {
      throw new TypeError(`${label} wajib diisi (maksimal 100 karakter).`);
    }
    return name;
  }

  function create(core) {
    if (!core?.entities || !core?.media) throw new TypeError("Core System dokumen tidak tersedia.");

    async function listCategories() {
      return (await core.entities.list("categories")).filter(category => category.module === MODULE)
        .sort((a, b) => a.name.localeCompare(b.name, "id"));
    }

    async function listFolders() {
      return (await core.entities.list("folders")).filter(folder => folder.module === MODULE)
        .sort((a, b) => a.name.localeCompare(b.name, "id"));
    }

    async function list(options = {}) {
      const [documents, categories, folders] = await Promise.all([
        core.entities.list("documents"),
        listCategories(),
        listFolders()
      ]);
      const categoryMap = new Map(categories.map(category => [category.id, category.name]));
      const folderMap = new Map(folders.map(folder => [folder.id, folder]));
      const query = String(options.query || "").trim().toLocaleLowerCase();
      const filtered = documents.filter(document => {
        if (options.categoryId && document.categoryId !== options.categoryId) return false;
        if (options.folderId === "__root__" && document.folderId) return false;
        if (options.folderId && options.folderId !== "__root__" && document.folderId !== options.folderId) return false;
        return !query || `${document.name} ${categoryMap.get(document.categoryId) || ""}`.toLocaleLowerCase().includes(query);
      }).map(document => ({
        ...document,
        categoryName: categoryMap.get(document.categoryId) || "",
        folderName: folderMap.get(document.folderId)?.name || ""
      }));

      const sortBy = ["name", "size", "uploadedAt"].includes(options.sortBy) ? options.sortBy : "uploadedAt";
      const direction = options.direction === "asc" ? 1 : -1;
      filtered.sort((left, right) => {
        const comparison = sortBy === "name"
          ? left.name.localeCompare(right.name, "id", { sensitivity: "base" })
          : sortBy === "size"
            ? Number(left.size) - Number(right.size)
            : String(left.uploadedAt || "").localeCompare(String(right.uploadedAt || ""));
        return comparison * direction;
      });
      return filtered;
    }

    async function get(documentId) {
      return core.entities.get("documents", documentId);
    }

    async function getFile(documentId) {
      const document = await get(documentId);
      if (!document) return undefined;
      if (typeof document.mediaId !== "string" || !document.mediaId) throw new Error(`Isi dokumen “${document.name}” tidak terhubung.`);
      const media = await core.media.get(document.mediaId);
      if (!media || !(media.blob instanceof Blob)) throw new Error(`Isi dokumen “${document.name}” tidak ditemukan di penyimpanan.`);
      if (media.ownerStore !== "documents" || media.ownerId !== document.id) {
        throw new CorruptDocumentError(document.name);
      }
      if (media.size !== document.size || media.blob.size !== document.size) throw new CorruptDocumentError(document.name);
      const mimeType = await validateBlob(media.blob, document.name);
      return { document, media, blob: media.blob, mimeType };
    }

    async function preview(documentId) {
      const file = await getFile(documentId);
      if (!file) return undefined;
      const extension = extensionOf(file.document.name);
      if (extension === "pdf") return { ...file, kind: "pdf" };
      if (IMAGE_EXTENSIONS.has(extension)) return { ...file, kind: "image" };
      if (extension === "txt" || extension === "svg") {
        const previewBlob = file.blob.slice(0, 1024 * 1024);
        return {
          ...file,
          kind: "text",
          text: await previewBlob.text(),
          truncated: file.blob.size > previewBlob.size
        };
      }
      return { ...file, kind: "download" };
    }

    async function upload(file, options = {}) {
      if (!(file instanceof Blob) || typeof file.name !== "string") {
        throw new TypeError("Pilih file dokumen dari perangkat.");
      }
      const name = validateName(options.name || file.name);
      const mimeType = await validateBlob(file, name);
      const categoryId = options.categoryId || "";
      const folderId = options.folderId || "";
      const documentId = makeId();
      const mediaId = makeId();
      const now = new Date().toISOString();
      const document = {
        id: documentId,
        module: MODULE,
        name,
        mediaId: "",
        categoryId,
        folderId,
        size: file.size,
        mimeType,
        extension: extensionOf(name),
        uploadedAt: now,
        createdAt: now
      };
      let documentCreated = false;
      let mediaCreated = false;
      try {
        await core.entities.put("documents", document);
        documentCreated = true;
        await core.media.put(file, { id: mediaId, name, mimeType, ownerStore: "documents", ownerId: documentId, createdAt: now });
        mediaCreated = true;
        await core.entities.put("documents", { ...document, mediaId });
      } catch (error) {
        const cleanupErrors = [];
        if (mediaCreated) {
          try {
            await core.media.delete(mediaId);
          } catch (cleanupError) {
            cleanupErrors.push(cleanupError);
          }
        }
        if (documentCreated && cleanupErrors.length === 0) {
          try {
            await core.entities.delete("documents", documentId);
          } catch (cleanupError) {
            cleanupErrors.push(cleanupError);
          }
        }
        if (cleanupErrors.length) {
          throw new AggregateError([error, ...cleanupErrors], "Upload gagal dan pembersihan data sementara tidak tuntas.");
        }
        throw error;
      }
      return documentId;
    }

    async function update(documentId, changes = {}) {
      const document = await get(documentId);
      if (!document) return false;
      const name = changes.name === undefined ? document.name : validateRenamedName(changes.name, document.name);
      const categoryId = changes.categoryId === undefined ? document.categoryId || "" : changes.categoryId || "";
      const folderId = changes.folderId === undefined ? document.folderId || "" : changes.folderId || "";
      if (categoryId) {
        const category = await core.entities.get("categories", categoryId);
        if (!category || category.module !== MODULE) throw new TypeError("Kategori dokumen tidak ditemukan.");
      }
      if (folderId) {
        const folder = await core.entities.get("folders", folderId);
        if (!folder || folder.module !== MODULE) throw new TypeError("Folder tujuan tidak ditemukan.");
      }
      const current = name !== document.name ? await getFile(documentId) : undefined;
      const updated = { ...document, name, categoryId, folderId };
      let mediaRenamed = false;
      try {
        if (current) {
          await core.media.put(current.blob, { ...current.media, name });
          mediaRenamed = true;
        }
        await core.entities.put("documents", updated);
      } catch (error) {
        if (mediaRenamed && current) {
          try {
            await core.media.put(current.blob, current.media);
          } catch (rollbackError) {
            throw new AggregateError([error, rollbackError], "Perubahan dokumen gagal dan metadata media tidak dapat dipulihkan.");
          }
        }
        throw error;
      }
      return true;
    }

    async function rename(documentId, newName) {
      return update(documentId, { name: newName });
    }

    async function move(documentId, folderId = "") {
      return update(documentId, { folderId: folderId || "" });
    }

    async function remove(documentId) {
      const document = await get(documentId);
      if (!document) return false;
      const media = document.mediaId ? await core.media.get(document.mediaId) : undefined;
      if (document.mediaId && !media) return core.entities.delete("documents", documentId);
      if (media && (media.ownerStore !== "documents" || media.ownerId !== document.id)) {
        throw new CorruptDocumentError(document.name);
      }

      if (document.mediaId) {
        const { mediaId, ...detached } = document;
        await core.entities.put("documents", { ...detached, mediaId: "" });
        let mediaDeleted = false;
        try {
          await core.media.delete(mediaId);
          mediaDeleted = true;
          const deleted = await core.entities.delete("documents", documentId);
          if (!deleted) throw new Error("Metadata dokumen tidak ditemukan saat penghapusan.");
        } catch (error) {
          try {
            if (mediaDeleted) {
              await core.media.put(media.blob, media);
            }
            await core.entities.put("documents", document);
          } catch (rollbackError) {
            throw new AggregateError([error, rollbackError], "Penghapusan gagal dan dokumen tidak dapat dipulihkan sepenuhnya.");
          }
          throw error;
        }
      } else {
        await core.entities.delete("documents", documentId);
      }
      return true;
    }

    async function createCategory(name) {
      const normalized = normalizeEntityName(name, "Nama kategori");
      const categories = await listCategories();
      if (categories.some(category => category.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori dokumen dengan nama tersebut sudah ada.");
      }
      const category = { id: makeId(), name: normalized, module: MODULE };
      await core.entities.put("categories", category);
      return category.id;
    }

    async function renameCategory(categoryId, name) {
      const categories = await listCategories();
      const category = categories.find(item => item.id === categoryId);
      if (!category) return false;
      const normalized = normalizeEntityName(name, "Nama kategori");
      if (categories.some(item => item.id !== categoryId && item.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori dokumen dengan nama tersebut sudah ada.");
      }
      await core.entities.put("categories", { ...category, name: normalized });
      return true;
    }

    async function deleteCategory(categoryId) {
      const category = await core.entities.get("categories", categoryId);
      if (!category || category.module !== MODULE) return false;
      return core.entities.delete("categories", categoryId);
    }

    async function createFolder(name, parentId = "") {
      const normalized = normalizeEntityName(name, "Nama folder");
      const folders = await listFolders();
      if (folders.some(folder => folder.parentId === parentId && folder.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Folder dengan nama tersebut sudah ada di lokasi ini.");
      }
      if (parentId && !folders.some(folder => folder.id === parentId)) throw new TypeError("Folder induk tidak ditemukan.");
      const folder = { id: makeId(), module: MODULE, name: normalized, parentId: parentId || "" };
      await core.entities.put("folders", folder);
      return folder.id;
    }

    async function renameFolder(folderId, name) {
      const folders = await listFolders();
      const folder = folders.find(item => item.id === folderId);
      if (!folder) return false;
      const normalized = normalizeEntityName(name, "Nama folder");
      if (folders.some(item => item.id !== folderId && item.parentId === folder.parentId && item.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Folder dengan nama tersebut sudah ada di lokasi ini.");
      }
      await core.entities.put("folders", { ...folder, name: normalized });
      return true;
    }

    async function deleteFolder(folderId) {
      const folder = await core.entities.get("folders", folderId);
      if (!folder || folder.module !== MODULE) return false;
      return core.entities.delete("folders", folderId);
    }

    return Object.freeze({
      MODULE,
      EXTENSIONS: [...EXTENSIONS],
      errors: { UnsupportedDocumentError, CorruptDocumentError },
      categories: listCategories,
      folders: listFolders,
      list,
      get,
      getFile,
      preview,
      upload,
      update,
      rename,
      move,
      delete: remove,
      createCategory,
      renameCategory,
      deleteCategory,
      createFolder,
      renameFolder,
      deleteFolder
    });
  }

  globalThis.AkiraDocuments = Object.freeze({ MODULE, EXTENSIONS: [...EXTENSIONS], create });
})();
