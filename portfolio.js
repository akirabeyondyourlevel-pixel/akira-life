(() => {
  "use strict";

  const MODULE = "Portofolio";
  const STATUSES = new Set(["concept", "inProgress", "completed", "published", "archived"]);
  const STATUS_LABELS = Object.freeze({
    concept: "Konsep",
    inProgress: "Sedang dikerjakan",
    completed: "Selesai",
    published: "Dipublikasikan",
    archived: "Diarsipkan"
  });
  const MEDIA_TYPES = new Set([
    "image/png", "image/jpeg", "image/gif", "image/webp", "image/bmp", "image/avif",
    "video/mp4", "video/webm", "video/ogg",
    "audio/mpeg", "audio/mp4", "audio/ogg", "audio/wav", "audio/webm",
    "application/pdf", "text/plain"
  ]);
  const EXTENSION_TYPES = Object.freeze({
    png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif",
    webp: "image/webp", bmp: "image/bmp", avif: "image/avif",
    mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", ogv: "video/ogg",
    mp3: "audio/mpeg", m4a: "audio/mp4", oga: "audio/ogg", ogg: "audio/ogg", wav: "audio/wav",
    pdf: "application/pdf", txt: "text/plain"
  });

  function makeId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (!globalThis.crypto?.getRandomValues) throw new Error("Pembuatan ID aman tidak tersedia.");
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function text(value, label, maxLength, required = false, multiline = false) {
    const normalized = String(value ?? "").trim();
    if ((required && !normalized) || normalized.length > maxLength || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(normalized)) {
      throw new TypeError(`${label} ${required ? "wajib diisi dan " : ""}maksimal ${maxLength} karakter.`);
    }
    return multiline ? String(value ?? "").trim() : normalized;
  }

  function parseDate(value, label = "Tanggal") {
    const normalized = String(value ?? "");
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized);
    if (!match) throw new TypeError(`${label} harus diisi dengan tanggal yang valid.`);
    const [, year, month, day] = match.map(Number);
    const parsed = new Date(year, month - 1, day, 12);
    if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) {
      throw new TypeError(`${label} tidak valid.`);
    }
    return normalized;
  }

  function normalizeTags(value) {
    const raw = Array.isArray(value) ? value : String(value ?? "").split(",");
    const tags = [];
    for (const entry of raw) {
      const tag = text(entry, "Tag", 40);
      if (!tag) continue;
      if (!tags.some(existing => existing.toLocaleLowerCase() === tag.toLocaleLowerCase())) tags.push(tag);
      if (tags.length > 30) throw new TypeError("Maksimal 30 tag per karya.");
    }
    return tags;
  }

  function normalizeLinks(value) {
    if (!Array.isArray(value)) throw new TypeError("Daftar tautan eksternal tidak valid.");
    if (value.length > 20) throw new TypeError("Maksimal 20 tautan eksternal per karya.");
    return value.filter(link => link && String(link.url || "").trim()).map(link => {
      const label = text(link.label || "Tautan", "Label tautan", 60, true);
      const rawUrl = text(link.url, "URL", 2048, true);
      let parsed;
      try { parsed = new URL(rawUrl); } catch { throw new TypeError(`URL untuk ${label} tidak valid.`); }
      if (!["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password || !parsed.hostname) {
        throw new TypeError(`Tautan ${label} harus menggunakan alamat web HTTP atau HTTPS yang aman.`);
      }
      return { label, url: parsed.href };
    });
  }

  async function validateMedia(file, providedName = "") {
    if (!(file instanceof Blob) || !file.size) throw new TypeError("Pilih file media yang tidak kosong.");
    if (file.size > 100 * 1024 * 1024) throw new TypeError("Ukuran setiap media maksimal 100 MiB.");
    const name = text(providedName || file.name || "media", "Nama media", 180, true);
    const extension = name.split(".").pop().toLowerCase();
    const mappedType = EXTENSION_TYPES[extension] || "";
    const mimeType = mappedType || file.type;
    if (!MEDIA_TYPES.has(mimeType)) throw new TypeError("Format media tidak didukung. Pilih gambar, video, audio, PDF, atau TXT.");
    if (file.type && file.type !== "application/octet-stream" && MEDIA_TYPES.has(file.type) && mappedType && mappedType !== file.type) {
      throw new TypeError("Format file dan tipe media tidak cocok.");
    }
    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const header = new TextDecoder().decode(bytes).toLowerCase();
    const starts = signature => signature.every((byte, index) => bytes[index] === byte);
    const valid = {
      "image/png": starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      "image/jpeg": starts([0xff, 0xd8, 0xff]),
      "image/gif": header.startsWith("gif87a") || header.startsWith("gif89a"),
      "image/webp": header.startsWith("riff") && header.slice(8, 12) === "webp",
      "image/bmp": header.startsWith("bm"),
      "image/avif": header.slice(4, 8) === "ftyp" && /avif|avis/.test(header.slice(8, 12)),
      "application/pdf": header.startsWith("%pdf-"),
      "video/mp4": header.slice(4, 8) === "ftyp",
      "video/webm": starts([0x1a, 0x45, 0xdf, 0xa3]),
      "video/ogg": header.startsWith("oggS".toLowerCase()),
      "audio/ogg": header.startsWith("oggs"),
      "audio/wav": header.startsWith("riff") && header.slice(8, 12) === "wave",
      "audio/mpeg": header.startsWith("id3") || starts([0xff, 0xfb]) || starts([0xff, 0xf3]) || starts([0xff, 0xf2]),
      "audio/mp4": header.slice(4, 8) === "ftyp",
      "audio/webm": starts([0x1a, 0x45, 0xdf, 0xa3]),
      "text/plain": true
    }[mimeType];
    if (!valid) throw new TypeError(`File “${name}” tidak didukung atau signature-nya rusak.`);
    if (mimeType === "text/plain") {
      try { await new TextDecoder("utf-8", { fatal: true }).decode(await file.slice(0, Math.min(file.size, 4096)).arrayBuffer()); }
      catch (error) { throw new TypeError(`File “${name}” bukan teks UTF-8 yang valid.`, { cause: error }); }
    }
    return { name, mimeType };
  }

  function create(core) {
    if (!core?.entities || !core?.media) throw new TypeError("Core System Portofolio tidak tersedia.");
    const mediaQueues = new Map();

    function withMediaLock(itemId, operation) {
      const previous = mediaQueues.get(itemId) || Promise.resolve();
      const current = previous.catch(() => {}).then(operation);
      mediaQueues.set(itemId, current);
      return current.finally(() => {
        if (mediaQueues.get(itemId) === current) mediaQueues.delete(itemId);
      });
    }

    async function categories() {
      return (await core.entities.list("categories")).filter(item => item.module === MODULE)
        .sort((left, right) => left.name.localeCompare(right.name, "id"));
    }

    async function get(itemId) {
      const item = await core.entities.get("portfolioItems", itemId);
      if (!item) return undefined;
      const [categoryRows, brands, projects, mediaRows] = await Promise.all([
        categories(), core.entities.list("brands"), core.records.list("AKIRA Studio"), core.media.list({ ownerId: item.id })
      ]);
      const categoryMap = new Map(categoryRows.map(category => [category.id, category.name]));
      const brandMap = new Map(brands.map(brand => [brand.id, brand]));
      const projectMap = new Map(projects.filter(project => project.kind === "project").map(project => [project.id, project]));
      const linkedMediaIds = new Set(item.mediaIds || []);
      if (item.thumbnailMediaId) linkedMediaIds.add(item.thumbnailMediaId);
      const media = mediaRows.filter(row => row.ownerStore === "portfolioItems" && row.ownerId === item.id && linkedMediaIds.has(row.id))
        .sort((left, right) => String(left.createdAt || "").localeCompare(String(right.createdAt || "")));
      return {
        ...item,
        categoryName: categoryMap.get(item.categoryId) || "",
        brandName: brandMap.get(item.brandId)?.name || "",
        projectName: projectMap.get(item.projectId)?.title || "",
        media
      };
    }

    async function list(options = {}) {
      const [rows, categoryRows, brands, projects] = await Promise.all([
        core.entities.list("portfolioItems"), categories(), core.entities.list("brands"), core.records.list("AKIRA Studio")
      ]);
      const categoryMap = new Map(categoryRows.map(category => [category.id, category.name]));
      const brandMap = new Map(brands.map(brand => [brand.id, brand.name]));
      const projectMap = new Map(projects.filter(project => project.kind === "project").map(project => [project.id, project.title]));
      const query = String(options.query || "").trim().toLocaleLowerCase();
      const dateFrom = options.dateFrom ? parseDate(options.dateFrom, "Tanggal awal") : "";
      const dateTo = options.dateTo ? parseDate(options.dateTo, "Tanggal akhir") : "";
      if (dateFrom && dateTo && dateTo < dateFrom) throw new TypeError("Rentang tanggal portofolio tidak valid.");
      const result = rows.filter(item => {
        if (item.categoryId && !categoryMap.has(item.categoryId)) return false;
        if (options.categoryId && item.categoryId !== options.categoryId) return false;
        if (options.status && item.status !== options.status) return false;
        if (options.favoritesOnly && !item.favorite) return false;
        if (options.pinnedOnly && !item.pinned) return false;
        if (dateFrom && item.date < dateFrom || dateTo && item.date > dateTo) return false;
        return !query || `${item.title} ${item.description || ""} ${categoryMap.get(item.categoryId) || ""} ${(item.tags || []).join(" ")} ${(item.tagsText || "")} ${brandMap.get(item.brandId) || ""} ${projectMap.get(item.projectId) || ""}`.toLocaleLowerCase().includes(query);
      }).map(item => ({
        ...item,
        categoryName: categoryMap.get(item.categoryId) || "",
        brandName: brandMap.get(item.brandId) || "",
        projectName: projectMap.get(item.projectId) || ""
      }));
      const direction = options.sortBy === "oldest" ? 1 : -1;
      result.sort((left, right) => {
        if (options.sortBy === "title") return left.title.localeCompare(right.title, "id", { sensitivity: "base" });
        return String(left.date || "").localeCompare(String(right.date || "")) * direction ||
          String(left.createdAt || "").localeCompare(String(right.createdAt || "")) * direction;
      });
      return result;
    }

    async function validateRelations(input, existing) {
      let brandId = String(input.brandId ?? existing?.brandId ?? "");
      const projectId = String(input.projectId ?? existing?.projectId ?? "");
      let brand;
      let project;
      if (brandId) {
        brand = await core.entities.get("brands", brandId);
        if (!brand || brand.studioWorkspace === false) throw new TypeError("Workspace brand AKIRA Studio tidak ditemukan.");
      }
      if (projectId) {
        project = (await core.records.get(projectId, "AKIRA Studio"));
        if (!project || project.kind !== "project") throw new TypeError("Proyek AKIRA Studio tidak ditemukan.");
        if (!brandId) {
          brandId = project.brandId;
          brand = await core.entities.get("brands", brandId);
          if (!brand || brand.studioWorkspace === false) throw new TypeError("Workspace brand untuk proyek tidak ditemukan.");
        } else if (project.brandId !== brandId) {
          throw new TypeError("Proyek harus berasal dari brand yang sama dengan karya.");
        }
      }
      return { brandId, projectId, brand, project };
    }

    async function save(input) {
      if (!input || typeof input !== "object") throw new TypeError("Data karya tidak valid.");
      const existing = input.id ? await core.entities.get("portfolioItems", input.id) : undefined;
      if (input.id && !existing) throw new Error("Karya yang akan diedit tidak ditemukan.");
      const categoryId = String(input.categoryId ?? existing?.categoryId ?? "");
      const category = categoryId ? await core.entities.get("categories", categoryId) : undefined;
      if (categoryId && (!category || category.module !== MODULE)) throw new TypeError("Kategori karya tidak ditemukan.");
      const status = String(input.status ?? existing?.status ?? "completed");
      if (!STATUSES.has(status)) throw new TypeError("Status karya tidak valid.");
      const relations = await validateRelations(input, existing);
      const tags = normalizeTags(input.tags ?? existing?.tags ?? []);
      const links = normalizeLinks(input.links ?? existing?.links ?? []);
      const row = {
        ...existing,
        id: existing?.id || makeId(),
        module: MODULE,
        title: text(input.title, "Judul karya", 160, true),
        description: text(input.description ?? existing?.description, "Deskripsi", 20_000, false, true),
        categoryId,
        categoryName: category?.name || "",
        date: parseDate(input.date ?? existing?.date, "Tanggal karya"),
        status,
        tags,
        tagsText: tags.join(" "),
        links,
        brandId: relations.brandId,
        projectId: relations.projectId,
        favorite: input.favorite === undefined ? Boolean(existing?.favorite) : Boolean(input.favorite),
        pinned: input.pinned === undefined ? Boolean(existing?.pinned) : Boolean(input.pinned),
        thumbnailMediaId: existing?.thumbnailMediaId || "",
        mediaIds: existing?.mediaIds || [],
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await core.entities.put("portfolioItems", row);
      await core.activity.add({ title: existing ? `Karya ${row.title} diperbarui` : `Karya ${row.title} ditambahkan`, module: MODULE });
      return row.id;
    }

    async function createCategory(name) {
      const normalized = text(name, "Nama kategori", 100, true);
      const rows = await categories();
      if (rows.some(item => item.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori portofolio dengan nama tersebut sudah ada.");
      }
      const id = makeId();
      await core.entities.put("categories", { id, name: normalized, module: MODULE });
      return id;
    }

    async function renameCategory(categoryId, name) {
      const rows = await categories();
      const category = rows.find(item => item.id === categoryId);
      if (!category) return false;
      const normalized = text(name, "Nama kategori", 100, true);
      if (rows.some(item => item.id !== categoryId && item.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori portofolio dengan nama tersebut sudah ada.");
      }
      const items = (await core.entities.list("portfolioItems")).filter(item => item.categoryId === categoryId);
      await core.entities.put("categories", { ...category, name: normalized });
      const updated = [];
      try {
        for (const item of items) {
          await core.entities.put("portfolioItems", { ...item, categoryName: normalized });
          updated.push(item);
        }
      } catch (error) {
        const rollbackErrors = [];
        for (const item of updated) {
          try { await core.entities.put("portfolioItems", item); }
          catch (rollbackError) { rollbackErrors.push(rollbackError); }
        }
        try { await core.entities.put("categories", category); }
        catch (rollbackError) { rollbackErrors.push(rollbackError); }
        if (rollbackErrors.length) throw new AggregateError([error, ...rollbackErrors], "Perubahan kategori gagal dan sebagian data tidak dapat dipulihkan.");
        throw error;
      }
      return true;
    }

    async function deleteCategory(categoryId) {
      const category = await core.entities.get("categories", categoryId);
      if (!category || category.module !== MODULE) return false;
      return core.entities.delete("categories", categoryId);
    }

    async function addMedia(itemId, file) {
      return withMediaLock(itemId, async () => {
        const item = await core.entities.get("portfolioItems", itemId);
        if (!item) throw new Error("Karya tidak ditemukan.");
        const { name, mimeType } = await validateMedia(file);
        const id = makeId();
        const storedBlob = file.type === mimeType ? file : new Blob([file], { type: mimeType });
        await core.media.put(storedBlob, {
          id,
          name,
          mimeType,
          ownerStore: "portfolioItems",
          ownerId: itemId,
          createdAt: new Date().toISOString()
        });
        try {
          const current = await core.entities.get("portfolioItems", itemId);
          if (!current) throw new Error("Karya dihapus saat media sedang diunggah.");
          await core.entities.put("portfolioItems", {
            ...current,
            mediaIds: [...new Set([...(current.mediaIds || []), id])]
          });
        } catch (error) {
          try { await core.media.delete(id); }
          catch (cleanupError) {
            throw new AggregateError([error, cleanupError], "Media gagal ditautkan dan pembersihan file tidak tuntas.");
          }
          throw error;
        }
        await core.activity.add({ title: `Media ditambahkan ke ${item.title}`, module: MODULE });
        return id;
      });
    }

    async function setCover(itemId, mediaId = "") {
      return withMediaLock(itemId, async () => {
        const item = await core.entities.get("portfolioItems", itemId);
        if (!item) throw new Error("Karya tidak ditemukan.");
        if (mediaId) {
          const media = await core.media.get(mediaId);
          if (!media || media.ownerStore !== "portfolioItems" || media.ownerId !== itemId ||
              !(item.mediaIds || []).includes(mediaId) || !String(media.mimeType).startsWith("image/")) {
            throw new TypeError("Cover harus berupa gambar yang terlampir pada karya ini.");
          }
        }
        await core.entities.put("portfolioItems", { ...item, thumbnailMediaId: mediaId, updatedAt: new Date().toISOString() });
        return true;
      });
    }

    async function removeMedia(itemId, mediaId) {
      return withMediaLock(itemId, async () => {
        const item = await core.entities.get("portfolioItems", itemId);
        if (!item) throw new Error("Karya tidak ditemukan.");
        const media = await core.media.get(mediaId);
        if (!media) return false;
        if (media.ownerStore !== "portfolioItems" || media.ownerId !== itemId ||
            !(item.mediaIds || []).includes(mediaId) && item.thumbnailMediaId !== mediaId) {
          throw new Error("Media tidak dimiliki karya ini; referensi tidak diubah.");
        }
        const updated = {
          ...item,
          mediaIds: (item.mediaIds || []).filter(id => id !== mediaId),
          thumbnailMediaId: item.thumbnailMediaId === mediaId ? "" : item.thumbnailMediaId,
          updatedAt: new Date().toISOString()
        };
        await core.entities.put("portfolioItems", updated);
        try {
          await core.media.delete(mediaId);
        } catch (error) {
          try {
            await core.entities.put("portfolioItems", item);
          } catch (rollbackError) {
            throw new AggregateError([error, rollbackError], "Penghapusan media gagal dan referensi karya tidak dapat dipulihkan.");
          }
          throw error;
        }
        await core.activity.add({ title: `Media dihapus dari ${item.title}`, module: MODULE });
        return true;
      });
    }

    async function remove(itemId) {
      return withMediaLock(itemId, async () => {
        const item = await core.entities.get("portfolioItems", itemId);
        if (!item) return false;
        const mediaRows = (await core.media.list({ ownerId: itemId }))
          .filter(media => media.ownerStore === "portfolioItems" && media.ownerId === itemId);
        const detached = { ...item, thumbnailMediaId: "", mediaIds: [] };
        await core.entities.put("portfolioItems", detached);
        const removed = [];
        try {
          for (const media of mediaRows) {
            await core.media.delete(media.id);
            removed.push(media);
          }
          if (!await core.entities.delete("portfolioItems", itemId)) throw new Error("Metadata karya tidak ditemukan saat penghapusan.");
        } catch (error) {
          const rollbackErrors = [];
          for (const media of removed) {
            try {
              await core.media.put(media.blob, media);
            } catch (rollbackError) {
              rollbackErrors.push(rollbackError);
            }
          }
          try {
            await core.entities.put("portfolioItems", item);
          } catch (rollbackError) {
            rollbackErrors.push(rollbackError);
          }
          if (rollbackErrors.length) throw new AggregateError([error, ...rollbackErrors], "Penghapusan karya gagal dan media tidak dapat dipulihkan sepenuhnya.");
          throw error;
        }
        await core.activity.add({ title: `Karya ${item.title} dihapus`, module: MODULE });
        return true;
      });
    }

    async function toggle(itemId, field) {
      if (!["favorite", "pinned"].includes(field)) throw new TypeError("Properti karya tidak valid.");
      const item = await core.entities.get("portfolioItems", itemId);
      if (!item) throw new Error("Karya tidak ditemukan.");
      const updated = { ...item, [field]: !item[field], updatedAt: new Date().toISOString() };
      await core.entities.put("portfolioItems", updated);
      await core.activity.add({ title: `${item.title} ${updated[field] ? "ditandai" : "dilepas"} ${field === "favorite" ? "favorit" : "pin"}`, module: MODULE });
      return updated[field];
    }

    async function dashboard() {
      const [items, categoryRows] = await Promise.all([list({ sortBy: "newest" }), categories()]);
      const byCategory = categoryRows.map(category => ({
        id: category.id,
        name: category.name,
        count: items.filter(item => item.categoryId === category.id).length
      })).filter(category => category.count > 0);
      return {
        total: items.length,
        favoriteCount: items.filter(item => item.favorite).length,
        pinnedCount: items.filter(item => item.pinned).length,
        byCategory,
        latest: items.slice(0, 5),
        favorites: items.filter(item => item.favorite).slice(0, 5)
      };
    }

    return Object.freeze({
      module: MODULE,
      STATUSES: { ...STATUS_LABELS },
      categories,
      list,
      get,
      save,
      remove,
      createCategory,
      renameCategory,
      deleteCategory,
      addMedia,
      setCover,
      removeMedia,
      toggle,
      dashboard
    });
  }

  globalThis.AkiraPortfolio = Object.freeze({ create });
})();
