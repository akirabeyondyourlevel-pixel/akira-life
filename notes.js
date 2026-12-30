(() => {
  "use strict";

  const MODULE = "Catatan";

  function makeId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (!globalThis.crypto?.getRandomValues) throw new Error("Pembuatan ID aman tidak tersedia.");
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function cleanText(value, label, maxLength, required = false) {
    const text = String(value ?? "").trim();
    if ((required && !text) || text.length > maxLength || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) {
      throw new TypeError(`${label} wajib diisi dan maksimal ${maxLength} karakter.`);
    }
    return text;
  }

  function uniqueName(value, label) {
    return cleanText(value, label, 100, true);
  }

  function cleanBody(value) {
    const body = String(value ?? "");
    if (body.length > 200_000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(body)) {
      throw new TypeError("Isi catatan maksimal 200000 karakter dan berisi teks yang valid.");
    }
    return body;
  }

  function draftFields(note = {}) {
    return {
      id: note.id || "",
      title: note.title || "",
      body: note.body || "",
      categoryId: note.categoryId || "",
      folderId: note.folderId || "",
      pinned: Boolean(note.pinned),
      favorite: Boolean(note.favorite)
    };
  }

  function createDraft(note) {
    const draft = draftFields(note);
    return { draft, savedSnapshot: JSON.stringify(draft) };
  }

  function isDraftDirty(state) {
    return Boolean(state?.draft) && JSON.stringify(draftFields(state.draft)) !== state.savedSnapshot;
  }

  function markDraftSaved(state, note) {
    if (!state || !note) throw new TypeError("Draft atau catatan tersimpan tidak valid.");
    state.draft = draftFields(note);
    state.savedSnapshot = JSON.stringify(state.draft);
    return state;
  }

  function create(core) {
    if (!core?.entities) throw new TypeError("Core System catatan tidak tersedia.");

    async function categories() {
      return (await core.entities.list("categories"))
        .filter(category => category.module === MODULE)
        .sort((left, right) => left.name.localeCompare(right.name, "id"));
    }

    async function folders() {
      return (await core.entities.list("folders"))
        .filter(folder => folder.module === MODULE)
        .sort((left, right) => left.name.localeCompare(right.name, "id"));
    }

    async function list(options = {}) {
      const [notes, categoryRows, folderRows] = await Promise.all([
        core.entities.list("notes"),
        categories(),
        folders()
      ]);
      const categoryMap = new Map(categoryRows.map(category => [category.id, category.name]));
      const folderMap = new Map(folderRows.map(folder => [folder.id, folder]));
      const query = String(options.query || "").trim().toLocaleLowerCase();
      const rows = notes.filter(note => {
        if (note.categoryId && !categoryMap.has(note.categoryId)) return false;
        if (note.folderId && !folderMap.has(note.folderId)) return false;
        if (options.categoryId && note.categoryId !== options.categoryId) return false;
        if (options.folderId && note.folderId !== options.folderId) return false;
        if (options.favoritesOnly && !note.favorite) return false;
        if (options.pinnedOnly && !note.pinned) return false;
        const categoryName = categoryMap.get(note.categoryId) || "";
        const folderName = folderMap.get(note.folderId)?.name || "";
        return !query || `${note.title} ${note.body} ${categoryName} ${folderName}`.toLocaleLowerCase().includes(query);
      }).map(note => ({
        ...note,
        categoryName: categoryMap.get(note.categoryId) || "",
        folderName: folderMap.get(note.folderId)?.name || ""
      }));
      const sortBy = ["createdAt", "title", "updatedAt"].includes(options.sortBy) ? options.sortBy : "updatedAt";
      const direction = options.direction === "asc" ? 1 : -1;
      rows.sort((left, right) => {
        const comparison = sortBy === "title"
          ? left.title.localeCompare(right.title, "id", { sensitivity: "base" })
          : String(left[sortBy] || "").localeCompare(String(right[sortBy] || ""));
        return comparison * direction;
      });
      return rows;
    }

    async function get(noteId) {
      return core.entities.get("notes", noteId);
    }

    async function save(input) {
      if (!input || typeof input !== "object") throw new TypeError("Data catatan tidak valid.");
      const title = cleanText(input.title, "Judul", 200, true);
      const body = cleanBody(input.body);
      const categoryId = cleanText(input.categoryId, "Kategori", 200);
      const folderId = cleanText(input.folderId, "Folder", 200);
      const existing = input.id ? await get(input.id) : undefined;
      if (input.id && !existing) throw new Error("Catatan yang akan diperbarui tidak ditemukan.");
      if (categoryId) {
        const category = await core.entities.get("categories", categoryId);
        if (!category || category.module !== MODULE) throw new TypeError("Kategori catatan tidak ditemukan.");
      }
      if (folderId) {
        const folder = await core.entities.get("folders", folderId);
        if (!folder || folder.module !== MODULE) throw new TypeError("Folder catatan tidak ditemukan.");
      }
      const now = new Date().toISOString();
      const row = {
        id: existing?.id || makeId(),
        module: MODULE,
        title,
        body,
        categoryId,
        folderId,
        pinned: Boolean(input.pinned),
        favorite: Boolean(input.favorite),
        createdAt: existing?.createdAt || now,
        updatedAt: now
      };
      await core.entities.put("notes", row);
      return row.id;
    }

    async function toggle(noteId, field) {
      if (!["pinned", "favorite"].includes(field)) throw new TypeError("Aksi catatan tidak dikenal.");
      const note = await get(noteId);
      if (!note) throw new Error("Catatan tidak ditemukan.");
      const updated = { ...note, [field]: !note[field] };
      await core.entities.put("notes", updated);
      return updated[field];
    }

    async function remove(noteId) {
      return core.entities.delete("notes", noteId);
    }

    async function createCategory(name) {
      const normalized = uniqueName(name, "Nama kategori");
      const rows = await categories();
      if (rows.some(category => category.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori catatan dengan nama tersebut sudah ada.");
      }
      const category = { id: makeId(), module: MODULE, name: normalized };
      await core.entities.put("categories", category);
      return category.id;
    }

    async function renameCategory(categoryId, name) {
      const current = (await categories()).find(category => category.id === categoryId);
      if (!current) return false;
      const normalized = uniqueName(name, "Nama kategori");
      if ((await categories()).some(category => category.id !== categoryId && category.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori catatan dengan nama tersebut sudah ada.");
      }
      await core.entities.put("categories", { ...current, name: normalized });
      return true;
    }

    async function deleteCategory(categoryId) {
      const category = await core.entities.get("categories", categoryId);
      if (!category || category.module !== MODULE) return false;
      return core.entities.delete("categories", categoryId);
    }

    async function createFolder(name, parentId = "") {
      const normalized = uniqueName(name, "Nama folder");
      const rows = await folders();
      const parent = parentId ? rows.find(folder => folder.id === parentId) : null;
      if (parentId && !parent) throw new TypeError("Folder induk catatan tidak ditemukan.");
      if (rows.some(folder => (folder.parentId || "") === (parentId || "") && folder.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Folder catatan dengan nama tersebut sudah ada di lokasi ini.");
      }
      const folder = { id: makeId(), module: MODULE, name: normalized, parentId: parent?.id || "" };
      await core.entities.put("folders", folder);
      return folder.id;
    }

    async function renameFolder(folderId, name) {
      const rows = await folders();
      const current = rows.find(folder => folder.id === folderId);
      if (!current) return false;
      const normalized = uniqueName(name, "Nama folder");
      if (rows.some(folder => folder.id !== folderId && (folder.parentId || "") === (current.parentId || "") && folder.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Folder catatan dengan nama tersebut sudah ada di lokasi ini.");
      }
      await core.entities.put("folders", { ...current, name: normalized });
      return true;
    }

    async function deleteFolder(folderId) {
      const folder = await core.entities.get("folders", folderId);
      if (!folder || folder.module !== MODULE) return false;
      return core.entities.delete("folders", folderId);
    }

    return Object.freeze({
      MODULE,
      categories,
      folders,
      list,
      get,
      save,
      toggle,
      delete: remove,
      createCategory,
      renameCategory,
      deleteCategory,
      createFolder,
      renameFolder,
      deleteFolder,
      createDraft,
      isDraftDirty,
      markDraftSaved
    });
  }

  globalThis.AkiraNotes = Object.freeze({ MODULE, create, createDraft, isDraftDirty, markDraftSaved });
})();
