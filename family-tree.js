(() => {
  "use strict";

  const MODULE = "Pohon Keluarga";
  const GENDERS = new Set(["male", "female", "other", "unspecified"]);
  const PHOTO_TYPES = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    bmp: "image/bmp",
    avif: "image/avif"
  };
  const CARD_WIDTH = 174;
  const CARD_HEIGHT = 96;
  const HORIZONTAL_GAP = 38;
  const VERTICAL_GAP = 70;

  class InvalidFamilyPhotoError extends Error {
    constructor(name) {
      super(`Foto “${name}” tidak didukung atau isinya rusak.`);
      this.name = "InvalidFamilyPhotoError";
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

  function text(value, label, maxLength, required = false) {
    const result = String(value ?? "").trim();
    if (required && !result) throw new TypeError(`${label} wajib diisi.`);
    if (result.length > maxLength) throw new TypeError(`${label} maksimal ${maxLength} karakter.`);
    return result;
  }

  function validDate(value, label) {
    const result = text(value, label, 10);
    if (!result) return "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(result) || Number.isNaN(Date.parse(`${result}T00:00:00Z`)) ||
        new Date(`${result}T00:00:00Z`).toISOString().slice(0, 10) !== result) {
      throw new TypeError(`${label} tidak valid.`);
    }
    return result;
  }

  function startsWith(bytes, signature) {
    return signature.every((byte, index) => bytes[index] === byte);
  }

  async function validatePhoto(file) {
    if (!(file instanceof Blob) || typeof file.name !== "string" || !file.size) {
      throw new InvalidFamilyPhotoError(file?.name || "file");
    }
    const extension = file.name.split(".").pop().toLocaleLowerCase();
    const mimeType = PHOTO_TYPES[extension];
    if (!mimeType) throw new InvalidFamilyPhotoError(file.name);
    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const signature = new TextDecoder().decode(bytes).toLowerCase();
    const valid =
      extension === "png" && startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) ||
      ["jpg", "jpeg"].includes(extension) && startsWith(bytes, [0xff, 0xd8, 0xff]) ||
      extension === "gif" && (signature.startsWith("gif87a") || signature.startsWith("gif89a")) ||
      extension === "webp" && signature.startsWith("riff") && signature.slice(8, 12) === "webp" ||
      extension === "bmp" && signature.startsWith("bm") ||
      extension === "avif" && signature.slice(4, 8) === "ftyp" && /avif|avis/.test(signature.slice(8, 12));
    if (!valid) throw new InvalidFamilyPhotoError(file.name);
    return mimeType;
  }

  function normalizeMember(input) {
    if (!input || typeof input !== "object") throw new TypeError("Data anggota keluarga tidak valid.");
    const gender = input.gender || "unspecified";
    if (!GENDERS.has(gender)) throw new TypeError("Jenis kelamin tidak valid.");
    const birthDate = validDate(input.birthDate, "Tanggal lahir");
    const deathDate = validDate(input.deathDate, "Tanggal meninggal");
    if (birthDate && deathDate && deathDate < birthDate) {
      throw new TypeError("Tanggal meninggal tidak boleh lebih awal dari tanggal lahir.");
    }
    const status = deathDate ? "deceased" : input.status || "alive";
    if (!["alive", "deceased"].includes(status)) throw new TypeError("Status hidup tidak valid.");
    return {
      name: text(input.name, "Nama lengkap", 120, true),
      gender,
      birthDate,
      deathDate,
      birthPlace: text(input.birthPlace, "Tempat lahir", 160),
      notes: text(input.notes, "Catatan", 20_000),
      status
    };
  }

  function buildLayout(members, relations) {
    const byId = new Map(members.map(member => [member.id, member]));
    const root = new Map(members.map(member => [member.id, member.id]));
    const find = id => {
      let current = id;
      while (root.get(current) !== current) {
        root.set(current, root.get(root.get(current)));
        current = root.get(current);
      }
      return current;
    };
    const unite = (left, right) => {
      const leftRoot = find(left);
      const rightRoot = find(right);
      if (leftRoot !== rightRoot) root.set(rightRoot, leftRoot);
    };
    for (const relation of relations) {
      if (relation.type === "spouse" && byId.has(relation.fromId) && byId.has(relation.toId)) {
        unite(relation.fromId, relation.toId);
      }
    }

    const buildGroups = shouldGroupSpouses => {
      const groupsByRoot = new Map();
      const groupOf = new Map();
      for (const member of members) {
        const groupId = shouldGroupSpouses ? find(member.id) : member.id;
        (groupsByRoot.get(groupId) || groupsByRoot.set(groupId, []).get(groupId)).push(member);
        groupOf.set(member.id, groupId);
      }
      const groups = [...groupsByRoot.entries()].map(([id, people]) => ({ id, people }));
      const children = new Map(groups.map(group => [group.id, new Set()]));
      const indegree = new Map(groups.map(group => [group.id, 0]));
      let invalidInternalEdge = false;
      for (const relation of relations) {
        if (relation.type !== "parent" || !groupOf.has(relation.fromId) || !groupOf.has(relation.toId)) continue;
        const from = groupOf.get(relation.fromId);
        const to = groupOf.get(relation.toId);
        if (from === to) {
          invalidInternalEdge = true;
          continue;
        }
        if (!children.get(from).has(to)) {
          children.get(from).add(to);
          indegree.set(to, indegree.get(to) + 1);
        }
      }
      if (invalidInternalEdge) return null;
      const levels = new Map(groups.map(group => [group.id, 0]));
      const ready = groups.filter(group => indegree.get(group.id) === 0).map(group => group.id);
      let readyIndex = 0;
      let visited = 0;
      while (readyIndex < ready.length) {
        const current = ready[readyIndex++];
        visited++;
        for (const childId of children.get(current)) {
          levels.set(childId, Math.max(levels.get(childId), levels.get(current) + 1));
          indegree.set(childId, indegree.get(childId) - 1);
          if (indegree.get(childId) === 0) ready.push(childId);
        }
      }
      return visited === groups.length ? { groups, groupOf, levels } : null;
    };

    const graph = buildGroups(true) || buildGroups(false);
    const rows = new Map();
    for (const group of graph?.groups || members.map(member => ({ id: member.id, people: [member] }))) {
      const generation = graph?.levels.get(group.id) || 0;
      (rows.get(generation) || rows.set(generation, []).get(generation)).push(group);
    }
    const positions = new Map();
    let maxColumns = 0;
    let maxGeneration = 0;
    for (const [generation, row] of rows) {
      row.sort((left, right) => left.people[0].name.localeCompare(right.people[0].name, "id", { sensitivity: "base" }));
      const cardCount = row.reduce((total, group) => total + group.people.length, 0);
      maxColumns = Math.max(maxColumns, cardCount);
      maxGeneration = Math.max(maxGeneration, generation);
      let index = 0;
      for (const group of row) {
        group.people.sort((left, right) => left.name.localeCompare(right.name, "id", { sensitivity: "base" }));
        for (const member of group.people) {
          positions.set(member.id, {
            id: member.id,
            x: 32 + index++ * (CARD_WIDTH + HORIZONTAL_GAP),
            y: 30 + generation * (CARD_HEIGHT + VERTICAL_GAP),
            generation
          });
        }
      }
    }
    const edges = relations.filter(relation => positions.has(relation.fromId) && positions.has(relation.toId))
      .map(relation => ({ id: relation.id, type: relation.type, fromId: relation.fromId, toId: relation.toId }));
    return {
      positions,
      edges,
      width: Math.max(280, 64 + maxColumns * (CARD_WIDTH + HORIZONTAL_GAP)),
      height: Math.max(220, 60 + (maxGeneration + 1) * (CARD_HEIGHT + VERTICAL_GAP)),
      cardWidth: CARD_WIDTH,
      cardHeight: CARD_HEIGHT
    };
  }

  function create(core) {
    if (!core?.entities || !core?.media) throw new TypeError("Core System keluarga tidak tersedia.");

    async function list(options = {}) {
      const [members, relations] = await Promise.all([
        core.entities.list("familyMembers"),
        core.entities.list("familyRelations")
      ]);
      const query = String(options.query || "").trim().toLocaleLowerCase();
      const filtered = members.filter(member => {
        if (options.status && member.status !== options.status) return false;
        if (options.gender && member.gender !== options.gender) return false;
        return !query || `${member.name} ${member.birthPlace || ""} ${member.notes || ""}`.toLocaleLowerCase().includes(query);
      });
      const sortBy = options.sortBy === "createdAt" ? "createdAt" : "name";
      const direction = options.direction === "desc" ? -1 : 1;
      filtered.sort((left, right) => {
        const comparison = sortBy === "createdAt"
          ? String(left.createdAt || "").localeCompare(String(right.createdAt || ""))
          : left.name.localeCompare(right.name, "id", { sensitivity: "base" });
        return comparison * direction;
      });
      return { members: filtered, relations };
    }

    async function get(memberId) {
      return core.entities.get("familyMembers", memberId);
    }

    async function getPhoto(memberId) {
      const member = await get(memberId);
      if (!member) return undefined;
      if (!member.photoMediaId) return null;
      const media = await core.media.get(member.photoMediaId);
      if (!media || !(media.blob instanceof Blob)) throw new Error(`Foto profil ${member.name} tidak ditemukan di penyimpanan.`);
      if (media.ownerStore !== "familyMembers" || media.ownerId !== member.id || media.size !== media.blob.size) {
        throw new InvalidFamilyPhotoError(media.name);
      }
      return { blob: media.blob, mimeType: media.mimeType, mediaId: media.id };
    }

    async function save(input) {
      const normalized = normalizeMember(input);
      const previous = input.id ? await get(input.id) : undefined;
      if (input.id && !previous) throw new Error("Anggota yang akan diedit tidak ditemukan.");
      const id = previous?.id || makeId();
      const now = new Date().toISOString();
      const base = {
        ...normalized,
        id,
        photoMediaId: previous?.photoMediaId || "",
        createdAt: previous?.createdAt || now,
        updatedAt: now
      };
      const photo = input.photo || null;
      const removePhoto = Boolean(input.removePhoto);
      if (photo && removePhoto) throw new TypeError("Pilih foto baru atau hapus foto lama, bukan keduanya.");
      if (!photo && !removePhoto) {
        await core.entities.put("familyMembers", base);
        return id;
      }

      if (photo) {
        const mimeType = await validatePhoto(photo);
        const photoBlob = photo.type === mimeType ? photo : new Blob([photo], { type: mimeType });
        let memberCreated = false;
        const newMediaId = makeId();
        if (!previous) {
          await core.entities.put("familyMembers", { ...base, photoMediaId: "" });
          memberCreated = true;
        }
        try {
          await core.media.put(photoBlob, {
            id: newMediaId,
            name: photo.name,
            mimeType,
            ownerStore: "familyMembers",
            ownerId: id,
            createdAt: now
          });
          await core.entities.put("familyMembers", { ...base, photoMediaId: newMediaId });
        } catch (error) {
          const cleanupErrors = [];
          try { await core.media.delete(newMediaId); } catch (cleanupError) {
            if (cleanupError?.message !== "Media tidak ditemukan.") cleanupErrors.push(cleanupError);
          }
          if (memberCreated && !cleanupErrors.length) {
            try { await core.entities.delete("familyMembers", id); } catch (cleanupError) { cleanupErrors.push(cleanupError); }
          }
          if (cleanupErrors.length) {
            throw new AggregateError([error, ...cleanupErrors], "Penyimpanan anggota gagal dan pembersihan foto sementara tidak tuntas.");
          }
          throw error;
        }
        if (previous?.photoMediaId && previous.photoMediaId !== newMediaId) {
          try {
            await core.media.delete(previous.photoMediaId);
          } catch (error) {
            const rollbackErrors = [];
            try { await core.entities.put("familyMembers", { ...base, photoMediaId: previous.photoMediaId }); } catch (rollbackError) { rollbackErrors.push(rollbackError); }
            try { await core.media.delete(newMediaId); } catch (rollbackError) { rollbackErrors.push(rollbackError); }
            if (rollbackErrors.length) throw new AggregateError([error, ...rollbackErrors], "Foto lama gagal dihapus dan perubahan foto tidak dapat dipulihkan.");
            throw error;
          }
        }
        return id;
      }

      const previousMedia = previous?.photoMediaId ? await core.media.get(previous.photoMediaId) : undefined;
      await core.entities.put("familyMembers", { ...base, photoMediaId: "" });
      if (previous?.photoMediaId && previousMedia) {
        try {
          await core.media.delete(previous.photoMediaId);
        } catch (error) {
          try {
            await core.entities.put("familyMembers", { ...base, photoMediaId: previous.photoMediaId });
          } catch (rollbackError) {
            throw new AggregateError([error, rollbackError], "Foto tidak dapat dihapus dan referensi anggota tidak dapat dipulihkan.");
          }
          throw error;
        }
      }
      return id;
    }

    async function relationships(memberId) {
      const member = await get(memberId);
      if (!member) return [];
      const [members, relations] = await Promise.all([
        core.entities.list("familyMembers"),
        core.entities.list("familyRelations")
      ]);
      const people = new Map(members.map(person => [person.id, person]));
      const parentsByChild = new Map();
      const childrenByParent = new Map();
      for (const relation of relations) {
        if (relation.type !== "parent") continue;
        (parentsByChild.get(relation.toId) || parentsByChild.set(relation.toId, []).get(relation.toId)).push(relation.fromId);
        (childrenByParent.get(relation.fromId) || childrenByParent.set(relation.fromId, []).get(relation.fromId)).push(relation.toId);
      }
      const result = [];
      const add = (id, role) => {
        const person = people.get(id);
        if (person && id !== memberId && !result.some(item => item.person.id === id && item.role === role)) {
          result.push({ person, role });
        }
      };
      for (const parentId of parentsByChild.get(memberId) || []) {
        add(parentId, "parent");
        for (const grandparentId of parentsByChild.get(parentId) || []) add(grandparentId, "grandparent");
        for (const siblingId of childrenByParent.get(parentId) || []) add(siblingId, "sibling");
      }
      for (const childId of childrenByParent.get(memberId) || []) {
        add(childId, "child");
        for (const grandchildId of childrenByParent.get(childId) || []) add(grandchildId, "grandchild");
      }
      for (const relation of relations) {
        if (relation.type === "spouse" && (relation.fromId === memberId || relation.toId === memberId)) {
          add(relation.fromId === memberId ? relation.toId : relation.fromId, "spouse");
        }
      }
      return result;
    }

    async function saveRelation(input) {
      if (!input || !["parent", "child", "spouse"].includes(input.kind)) throw new TypeError("Jenis hubungan keluarga tidak valid.");
      const memberId = text(input.memberId, "Anggota", 200, true);
      const relatedId = text(input.relatedId, "Anggota terkait", 200, true);
      if (memberId === relatedId) throw new TypeError("Seseorang tidak dapat memiliki hubungan dengan dirinya sendiri.");
      const member = await get(memberId);
      const related = await get(relatedId);
      if (!member || !related) throw new TypeError("Kedua anggota hubungan harus sudah tersimpan.");
      const existingRelations = await core.entities.list("familyRelations");
      const currentRelation = input.id ? existingRelations.find(relation => relation.id === input.id) : null;
      if (input.id && !currentRelation) throw new Error("Hubungan yang akan diedit tidak ditemukan.");
      const parentRelations = existingRelations.filter(relation => relation.type === "parent" && relation.id !== input.id);
      const isAncestor = (ancestorId, descendantId) => {
        const children = new Map();
        for (const relation of parentRelations) {
          (children.get(relation.fromId) || children.set(relation.fromId, []).get(relation.fromId)).push(relation.toId);
        }
        const pending = [...(children.get(ancestorId) || [])];
        const visited = new Set();
        while (pending.length) {
          const current = pending.pop();
          if (current === descendantId) return true;
          if (visited.has(current)) continue;
          visited.add(current);
          pending.push(...(children.get(current) || []));
        }
        return false;
      };
      if (input.kind === "spouse") {
        if (isAncestor(memberId, relatedId) || isAncestor(relatedId, memberId)) {
          throw new TypeError("Pasangan tidak boleh menjadi leluhur atau keturunan satu sama lain.");
        }
        const parentIds = new Set(parentRelations.filter(relation => relation.toId === memberId).map(relation => relation.fromId));
        if (parentRelations.some(relation => relation.toId === relatedId && parentIds.has(relation.fromId))) {
          throw new TypeError("Saudara kandung tidak dapat dicatat sebagai pasangan.");
        }
      } else if (existingRelations.some(relation => relation.id !== input.id && relation.type === "spouse" &&
        (relation.fromId === memberId && relation.toId === relatedId || relation.fromId === relatedId && relation.toId === memberId))) {
        throw new TypeError("Pasangan tidak dapat sekaligus menjadi orang tua atau anak.");
      }
      const fromId = input.kind === "parent" ? relatedId : memberId;
      const toId = input.kind === "parent" ? memberId : relatedId;
      const relation = {
        id: input.id || makeId(),
        type: input.kind === "spouse" ? "spouse" : "parent",
        fromId,
        toId
      };
      await core.entities.put("familyRelations", relation);
      return relation.id;
    }

    async function removeRelation(relationId) {
      return core.entities.delete("familyRelations", relationId);
    }

    async function remove(memberId) {
      const member = await get(memberId);
      if (!member) return false;
      const relations = (await core.entities.list("familyRelations"))
        .filter(relation => relation.fromId === memberId || relation.toId === memberId);
      let photo = member.photoMediaId ? await core.media.get(member.photoMediaId) : undefined;
      if (photo && (photo.ownerStore !== "familyMembers" || photo.ownerId !== member.id)) {
        throw new InvalidFamilyPhotoError(photo.name);
      }
      const deletedRelations = [];
      let photoDetached = false;
      let photoDeleted = false;
      try {
        if (member.photoMediaId) {
          await core.entities.put("familyMembers", { ...member, photoMediaId: "" });
          photoDetached = true;
        }
        for (const relation of relations) {
          await core.entities.delete("familyRelations", relation.id);
          deletedRelations.push(relation);
        }
        if (photo) {
          await core.media.delete(photo.id);
          photoDeleted = true;
        }
        const deleted = await core.entities.delete("familyMembers", memberId);
        if (!deleted) throw new Error("Anggota tidak ditemukan saat proses penghapusan.");
        return true;
      } catch (error) {
        const rollbackErrors = [];
        if (photoDeleted && photo) {
          try { await core.media.put(photo.blob, photo); } catch (rollbackError) { rollbackErrors.push(rollbackError); }
        }
        if (photoDetached) {
          try { await core.entities.put("familyMembers", member); } catch (rollbackError) { rollbackErrors.push(rollbackError); }
        }
        for (const relation of deletedRelations) {
          try { await core.entities.put("familyRelations", relation); } catch (rollbackError) { rollbackErrors.push(rollbackError); }
        }
        if (rollbackErrors.length) {
          throw new AggregateError([error, ...rollbackErrors], "Penghapusan gagal dan sebagian data keluarga tidak dapat dipulihkan.");
        }
        throw error;
      }
    }

    return Object.freeze({
      MODULE,
      PHOTO_TYPES: { ...PHOTO_TYPES },
      errors: { InvalidFamilyPhotoError },
      list,
      get,
      getPhoto,
      save,
      relationships,
      saveRelation,
      removeRelation,
      delete: remove,
      layout: buildLayout
    });
  }

  globalThis.AkiraFamilyTree = Object.freeze({ MODULE, create, layout: buildLayout });
})();
