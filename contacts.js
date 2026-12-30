(() => {
  "use strict";

  const MODULE = "Kontak";
  const PHOTO_MIME_TYPES = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    bmp: "image/bmp",
    avif: "image/avif"
  };

  class InvalidContactPhotoError extends Error {
    constructor(name) {
      super(`Foto “${name}” tidak didukung atau isinya rusak.`);
      this.name = "InvalidContactPhotoError";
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

  function cleanText(value, label, maxLength, required = false) {
    const result = String(value ?? "").trim();
    if (required && !result) throw new TypeError(`${label} wajib diisi.`);
    if (result.length > maxLength) throw new TypeError(`${label} maksimal ${maxLength} karakter.`);
    return result;
  }

  function normalizePhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  }

  function validateBirthday(value) {
    const birthday = cleanText(value, "Tanggal lahir", 10);
    if (!birthday) return "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday) || Number.isNaN(Date.parse(`${birthday}T00:00:00Z`)) ||
        new Date(`${birthday}T00:00:00Z`).toISOString().slice(0, 10) !== birthday) {
      throw new TypeError("Tanggal lahir tidak valid.");
    }
    return birthday;
  }

  function begins(bytes, signature) {
    return signature.every((byte, index) => bytes[index] === byte);
  }

  async function validatePhoto(file) {
    if (!(file instanceof Blob) || typeof file.name !== "string" || file.size === 0) {
      throw new InvalidContactPhotoError(file?.name || "file");
    }
    const extension = file.name.split(".").pop().toLocaleLowerCase();
    const mimeType = PHOTO_MIME_TYPES[extension];
    if (!mimeType) throw new InvalidContactPhotoError(file.name);
    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const headerText = new TextDecoder().decode(bytes).toLowerCase();
    const valid = extension === "png" && begins(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) ||
      ["jpg", "jpeg"].includes(extension) && begins(bytes, [0xff, 0xd8, 0xff]) ||
      extension === "gif" && (headerText.startsWith("gif87a") || headerText.startsWith("gif89a")) ||
      extension === "webp" && headerText.startsWith("riff") && headerText.slice(8, 12) === "webp" ||
      extension === "bmp" && headerText.startsWith("bm") ||
      extension === "avif" && headerText.slice(4, 8) === "ftyp" && /avif|avis/.test(headerText.slice(8, 12));
    if (!valid) throw new InvalidContactPhotoError(file.name);
    return mimeType;
  }

  function create(core) {
    if (!core?.entities || !core?.media) throw new TypeError("Core System kontak tidak tersedia.");

    async function categories() {
      return (await core.entities.list("categories")).filter(category => category.module === MODULE)
        .sort((left, right) => left.name.localeCompare(right.name, "id"));
    }

    async function list(options = {}) {
      const [contacts, contactCategories] = await Promise.all([
        core.entities.list("contacts"),
        categories()
      ]);
      const names = new Map(contactCategories.map(category => [category.id, category.name]));
      const query = String(options.query || "").trim().toLocaleLowerCase();
      const queryDigits = normalizePhone(query);
      const filtered = contacts.filter(contact => {
        if (options.categoryId && contact.categoryId !== options.categoryId) return false;
        if (options.favoritesOnly && !contact.favorite) return false;
        const categoryName = names.get(contact.categoryId) || "";
        const textMatch = `${contact.name} ${contact.phone || ""} ${contact.email || ""} ${categoryName}`.toLocaleLowerCase().includes(query);
        const phoneMatch = queryDigits.length >= 6 && normalizePhone(contact.phone).includes(queryDigits);
        return !query || textMatch || phoneMatch;
      }).map(contact => ({ ...contact, categoryName: names.get(contact.categoryId) || "" }));
      const sortBy = options.sortBy === "createdAt" ? "createdAt" : "name";
      const direction = options.direction === "desc" ? -1 : 1;
      filtered.sort((left, right) => {
        const comparison = sortBy === "createdAt"
          ? String(left.createdAt || "").localeCompare(String(right.createdAt || ""))
          : left.name.localeCompare(right.name, "id", { sensitivity: "base" });
        return comparison * direction;
      });
      return filtered;
    }

    async function get(contactId) {
      return core.entities.get("contacts", contactId);
    }

    async function getPhoto(contactId) {
      const contact = await get(contactId);
      if (!contact) return undefined;
      if (!contact.photoMediaId) return null;
      const media = await core.media.get(contact.photoMediaId);
      if (!media || !(media.blob instanceof Blob)) throw new Error(`Foto profil ${contact.name} tidak ditemukan di penyimpanan.`);
      if (media.ownerStore !== "contacts" || media.ownerId !== contact.id) {
        throw new InvalidContactPhotoError(media.name);
      }
      if (media.size !== media.blob.size) throw new InvalidContactPhotoError(media.name);
      return { blob: media.blob, mimeType: media.mimeType, mediaId: media.id };
    }

    function validateContact(input) {
      if (!input || typeof input !== "object") throw new TypeError("Data kontak tidak valid.");
      const contact = {
        name: cleanText(input.name, "Nama lengkap", 120, true),
        phone: cleanText(input.phone, "Nomor telepon", 40),
        email: cleanText(input.email, "Email", 254).toLocaleLowerCase(),
        address: cleanText(input.address, "Alamat", 2000),
        birthday: validateBirthday(input.birthday),
        company: cleanText(input.company, "Perusahaan atau pekerjaan", 120),
        notes: cleanText(input.notes, "Catatan", 20_000),
        categoryId: cleanText(input.categoryId, "Kategori", 200),
        favorite: Boolean(input.favorite)
      };
      if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
        throw new TypeError("Format email tidak valid.");
      }
      const phoneDigits = normalizePhone(contact.phone);
      if (contact.phone && (phoneDigits.length < 6 || phoneDigits.length > 20)) {
        throw new TypeError("Nomor telepon harus memiliki 6–20 digit.");
      }
      return contact;
    }

    async function assertUnique(contact, contactId) {
      const existing = await core.entities.list("contacts");
      const contactDigits = normalizePhone(contact.phone);
      const duplicate = existing.find(item => {
        if (item.id === contactId) return false;
        const sameEmail = contact.email && item.email?.toLocaleLowerCase() === contact.email;
        const currentDigits = normalizePhone(item.phone);
        const samePhone = contactDigits && currentDigits && currentDigits === contactDigits;
        return sameEmail || samePhone;
      });
      if (duplicate) {
        const field = contact.email && duplicate.email?.toLocaleLowerCase() === contact.email ? "email" : "nomor telepon";
        throw new TypeError(`Kontak dengan ${field} tersebut sudah ada (${duplicate.name}).`);
      }
    }

    async function save(input) {
      const normalized = validateContact(input);
      const previous = input.id ? await get(input.id) : undefined;
      if (input.id && !previous) throw new Error("Kontak yang akan diedit tidak ditemukan.");
      if (normalized.categoryId) {
        const category = await core.entities.get("categories", normalized.categoryId);
        if (!category || category.module !== MODULE) throw new TypeError("Kategori kontak tidak ditemukan.");
      }
      await assertUnique(normalized, previous?.id);

      const contactId = previous?.id || makeId();
      const now = new Date().toISOString();
      const base = {
        ...normalized,
        id: contactId,
        categoryId: normalized.categoryId,
        photoMediaId: previous?.photoMediaId || "",
        createdAt: previous?.createdAt || now,
        updatedAt: now
      };
      const photoFile = input.photo || null;
      const removePhoto = Boolean(input.removePhoto);
      if (photoFile && removePhoto) throw new TypeError("Pilih foto baru atau hapus foto lama, bukan keduanya.");

      if (!photoFile && !removePhoto) {
        await core.entities.put("contacts", base);
        return contactId;
      }

      if (photoFile) {
        const mimeType = await validatePhoto(photoFile);
        let contactCreated = false;
        let newMediaId = "";
        if (!previous) {
          await core.entities.put("contacts", { ...base, photoMediaId: "" });
          contactCreated = true;
        }
        try {
          newMediaId = makeId();
          await core.media.put(photoFile, {
            id: newMediaId,
            name: photoFile.name,
            mimeType,
            ownerStore: "contacts",
            ownerId: contactId,
            createdAt: now
          });
          await core.entities.put("contacts", { ...base, photoMediaId: newMediaId });
        } catch (error) {
          const cleanupErrors = [];
          if (newMediaId) {
            try {
              await core.media.delete(newMediaId);
            } catch (cleanupError) {
              cleanupErrors.push(cleanupError);
            }
          }
          if (contactCreated && cleanupErrors.length === 0) {
            try {
              await core.entities.delete("contacts", contactId);
            } catch (cleanupError) {
              cleanupErrors.push(cleanupError);
            }
          }
          if (cleanupErrors.length) {
            throw new AggregateError([error, ...cleanupErrors], "Penyimpanan kontak gagal dan pembersihan foto sementara tidak tuntas.");
          }
          throw error;
        }
        if (previous?.photoMediaId && previous.photoMediaId !== newMediaId) {
          await core.media.delete(previous.photoMediaId);
        }
        return contactId;
      }

      const previousPhoto = previous?.photoMediaId ? await core.media.get(previous.photoMediaId) : undefined;
      await core.entities.put("contacts", { ...base, photoMediaId: "" });
      if (previous?.photoMediaId) {
        try {
          await core.media.delete(previous.photoMediaId);
        } catch (error) {
          try {
            if (previousPhoto) await core.entities.put("contacts", { ...base, photoMediaId: previous.photoMediaId });
          } catch (rollbackError) {
            throw new AggregateError([error, rollbackError], "Foto tidak dapat dihapus dan referensi kontak tidak dapat dipulihkan.");
          }
          throw error;
        }
      }
      return contactId;
    }

    async function remove(contactId) {
      const contact = await get(contactId);
      if (!contact) return false;
      const media = contact.photoMediaId ? await core.media.get(contact.photoMediaId) : undefined;
      if (media && (media.ownerStore !== "contacts" || media.ownerId !== contact.id)) {
        throw new InvalidContactPhotoError(media.name);
      }
      if (!contact.photoMediaId || !media) return core.entities.delete("contacts", contactId);

      await core.entities.put("contacts", { ...contact, photoMediaId: "" });
      let mediaDeleted = false;
      try {
        await core.media.delete(media.id);
        mediaDeleted = true;
        const deleted = await core.entities.delete("contacts", contactId);
        if (!deleted) throw new Error("Kontak tidak ditemukan saat proses penghapusan.");
      } catch (error) {
        try {
          if (mediaDeleted) await core.media.put(media.blob, media);
          await core.entities.put("contacts", contact);
        } catch (rollbackError) {
          throw new AggregateError([error, rollbackError], "Penghapusan gagal dan kontak tidak dapat dipulihkan sepenuhnya.");
        }
        throw error;
      }
      return true;
    }

    async function toggleFavorite(contactId) {
      const contact = await get(contactId);
      if (!contact) return false;
      await core.entities.put("contacts", { ...contact, favorite: !contact.favorite });
      return !contact.favorite;
    }

    async function createCategory(name) {
      const normalized = cleanText(name, "Nama kategori", 100, true);
      const current = await categories();
      if (current.some(category => category.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori kontak dengan nama tersebut sudah ada.");
      }
      const category = { id: makeId(), name: normalized, module: MODULE };
      await core.entities.put("categories", category);
      return category.id;
    }

    async function renameCategory(categoryId, name) {
      const current = await categories();
      const existing = current.find(category => category.id === categoryId);
      if (!existing) return false;
      const normalized = cleanText(name, "Nama kategori", 100, true);
      if (current.some(category => category.id !== categoryId && category.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori kontak dengan nama tersebut sudah ada.");
      }
      await core.entities.put("categories", { ...existing, name: normalized });
      return true;
    }

    async function deleteCategory(categoryId) {
      const category = await core.entities.get("categories", categoryId);
      if (!category || category.module !== MODULE) return false;
      return core.entities.delete("categories", categoryId);
    }

    function links(contact) {
      const digits = normalizePhone(contact.phone);
      let whatsappDigits = digits;
      if (whatsappDigits.startsWith("0")) whatsappDigits = `62${whatsappDigits.slice(1)}`;
      const safeEmail = String(contact.email || "").trim();
      return {
        phone: digits ? `tel:${String(contact.phone).replace(/[^\d+*#,;]/g, "")}` : "",
        whatsapp: whatsappDigits.length >= 6 ? `https://wa.me/${whatsappDigits}` : "",
        email: safeEmail ? `mailto:${encodeURIComponent(safeEmail).replace(/%40/gi, "@")}` : ""
      };
    }

    return Object.freeze({
      MODULE,
      PHOTO_MIME_TYPES: { ...PHOTO_MIME_TYPES },
      errors: { InvalidContactPhotoError },
      categories,
      list,
      get,
      getPhoto,
      save,
      delete: remove,
      toggleFavorite,
      createCategory,
      renameCategory,
      deleteCategory,
      links
    });
  }

  globalThis.AkiraContacts = Object.freeze({ MODULE, create });
})();
