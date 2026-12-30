(() => {
  "use strict";

  const MODULE = "AKIRA Studio";
  const PROJECT_STATUSES = new Set(["idea", "planning", "active", "paused", "completed", "cancelled"]);
  const TASK_PRIORITIES = new Set(["low", "medium", "high"]);
  const TASK_REMINDERS = new Set([0, 5, 10, 15, 30, 60, 1440]);
  const BUSINESS_CATEGORIES = ["Kreatif", "Kuliner", "Fashion", "Teknologi", "Jasa", "Ritel", "Lainnya"];
  const ASSET_EXTENSIONS = new Set(["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "png", "jpg", "jpeg", "gif", "webp", "bmp", "svg", "avif", "tif", "tiff"]);
  const ASSET_MIME_TYPES = new Set([
    "application/pdf", "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/plain", "image/png", "image/jpeg", "image/gif", "image/webp", "image/bmp", "image/svg+xml",
    "image/avif", "image/tiff"
  ]);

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

  function date(value, label, optional = true) {
    const normalized = String(value ?? "");
    if (!normalized && optional) return "";
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized);
    if (!match) throw new TypeError(`${label} tidak valid.`);
    const [, year, month, day] = match.map(Number);
    const parsed = new Date(year, month - 1, day, 12);
    if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) {
      throw new TypeError(`${label} tidak valid.`);
    }
    return normalized;
  }

  function dateKey(value = new Date()) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  }

  function bodyFor(record) {
    return [record.description, record.category, record.status, record.priority, record.dueDate, record.content,
      record.notes].filter(Boolean).join(" ");
  }

  function create(core, scheduleService = null) {
    if (!core?.entities || !core?.records || !core?.media) throw new TypeError("Core System AKIRA Studio tidak tersedia.");

    async function workspace(brandId) {
      const brand = await core.entities.get("brands", brandId);
      return brand && brand.studioWorkspace !== false ? brand : undefined;
    }

    function ensureWorkspaceWritable(brand) {
      if (brand.status === "archived") throw new Error("Workspace diarsipkan. Aktifkan kembali untuk mengubah datanya.");
    }

    async function getRecord(id, kind) {
      const row = await core.records.get(id, MODULE);
      return row?.kind === kind ? row : undefined;
    }

    async function getItem(id) {
      const row = await core.records.get(id, MODULE);
      if (!row || !["project", "task", "brandNote"].includes(row.kind)) return undefined;
      const brand = await workspace(row.brandId);
      if (row.kind === "project") return { ...row, brandName: brand?.name || "" };
      if (row.kind === "task") {
        const project = row.projectId ? await getProject(row.projectId) : undefined;
        return { ...row, brandName: brand?.name || "", projectName: project?.title || "" };
      }
      return { ...row, brandName: brand?.name || "" };
    }

    async function records(kind) {
      return (await core.records.list(MODULE)).filter(row => row.kind === kind);
    }

    async function addActivity(title, brandId = "") {
      const brand = brandId ? await workspace(brandId) : undefined;
      await core.activity.add({ title: brand ? `${brand.name}: ${title}` : title, module: MODULE, created: Date.now() });
    }

    async function listWorkspaces(options = {}) {
      const rows = (await core.entities.list("brands")).filter(row => row.studioWorkspace || row.studioWorkspace === undefined);
      const filtered = rows.filter(row => {
        if (options.status === "active" && row.status === "archived") return false;
        if (options.status === "archived" && row.status !== "archived") return false;
        const query = String(options.query || "").trim().toLocaleLowerCase();
        return !query || `${row.name} ${row.description || ""} ${row.businessCategory || ""}`.toLocaleLowerCase().includes(query);
      });
      return filtered.sort((left, right) => left.name.localeCompare(right.name, "id"));
    }

    async function saveWorkspace(input) {
      const existing = input?.id ? await core.entities.get("brands", input.id) : undefined;
      if (input?.id && !existing) throw new Error("Workspace yang akan diperbarui tidak ditemukan.");
      const name = text(input?.name, "Nama brand", 100, true);
      const businessCategory = text(input?.businessCategory, "Kategori bisnis", 80, true);
      const status = input?.status ?? existing?.status ?? "active";
      if (!["active", "archived"].includes(status)) throw new TypeError("Status workspace tidak valid.");
      const duplicates = await listWorkspaces();
      if (duplicates.some(item => item.id !== existing?.id && item.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
        throw new TypeError("Nama workspace sudah digunakan.");
      }
      const row = {
        ...existing,
        id: existing?.id || makeId(),
        studioWorkspace: true,
        name,
        description: text(input?.description, "Deskripsi", 2000, false, true),
        businessCategory,
        status,
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await core.entities.put("brands", row);
      await addActivity(existing ? `Workspace ${row.name} diperbarui` : `Workspace ${row.name} dibuat`, row.id);
      return row.id;
    }

    async function setWorkspaceStatus(brandId, status) {
      if (!["active", "archived"].includes(status)) throw new TypeError("Status workspace tidak valid.");
      const current = await workspace(brandId);
      if (!current) throw new Error("Workspace tidak ditemukan.");
      await core.entities.put("brands", { ...current, status, updatedAt: new Date().toISOString() });
      await addActivity(`Workspace ${current.name} ${status === "archived" ? "diarsipkan" : "diaktifkan kembali"}`, brandId);
      return true;
    }

    async function setWorkspaceLogo(brandId, file) {
      const current = await workspace(brandId);
      if (!current) throw new Error("Workspace tidak ditemukan.");
      if (!(file instanceof Blob) || !file.type.startsWith("image/") || !file.size) {
        throw new TypeError("Logo harus berupa file gambar yang valid.");
      }
      if (file.size > 10 * 1024 * 1024) throw new TypeError("Ukuran logo maksimal 10 MiB.");
      const mediaId = await core.media.put(file, {
        name: file.name || `${current.name}-logo`,
        ownerStore: "brands",
        ownerId: brandId
      });
      try {
        await core.entities.put("brands", { ...current, logoMediaId: mediaId, updatedAt: new Date().toISOString() });
      } catch (error) {
        await core.media.delete(mediaId);
        throw error;
      }
      if (current.logoMediaId) {
        try {
          await core.media.delete(current.logoMediaId);
        } catch (error) {
          await core.entities.put("brands", current);
          await core.media.delete(mediaId);
          throw error;
        }
      }
      await addActivity(`Logo workspace ${current.name} diperbarui`, brandId);
      return mediaId;
    }

    async function removeWorkspaceLogo(brandId) {
      const current = await workspace(brandId);
      if (!current) throw new Error("Workspace tidak ditemukan.");
      if (!current.logoMediaId) return false;
      await core.entities.put("brands", { ...current, logoMediaId: "", updatedAt: new Date().toISOString() });
      try {
        await core.media.delete(current.logoMediaId);
      } catch (error) {
        await core.entities.put("brands", current);
        throw error;
      }
      await addActivity(`Logo workspace ${current.name} dihapus`, brandId);
      return true;
    }

    async function getProject(id) {
      const row = await getRecord(id, "project");
      if (!row) return undefined;
      const brand = await workspace(row.brandId);
      return { ...row, brandName: brand?.name || "" };
    }

    async function listProjects(options = {}) {
      const [rows, workspaces, taskRows] = await Promise.all([records("project"), listWorkspaces(), records("task")]);
      const brandMap = new Map(workspaces.map(brand => [brand.id, brand]));
      const tasksByProject = new Map();
      for (const task of taskRows) {
        if (!task.projectId) continue;
        tasksByProject.set(task.projectId, [...(tasksByProject.get(task.projectId) || []), task]);
      }
      const query = String(options.query || "").trim().toLocaleLowerCase();
      return rows.filter(row => {
        if (!brandMap.has(row.brandId)) return false;
        if (options.brandId && row.brandId !== options.brandId) return false;
        if (options.status && row.status !== options.status) return false;
        return !query || `${row.title} ${row.body || ""} ${row.category || ""} ${brandMap.get(row.brandId).name}`.toLocaleLowerCase().includes(query);
      }).map(row => {
        const assigned = tasksByProject.get(row.id) || [];
        const done = assigned.filter(task => task.completed).length;
        return {
          ...row,
          brandName: brandMap.get(row.brandId).name,
          taskCount: assigned.length,
          completedTaskCount: done,
          progress: assigned.length ? Math.round(done / assigned.length * 100) : row.status === "completed" ? 100 : 0
        };
      }).sort((left, right) => {
        if (options.sortBy === "name") return left.title.localeCompare(right.title, "id");
        if (options.sortBy === "deadline") return (left.deadline || "9999").localeCompare(right.deadline || "9999");
        return String(right.updatedAt || "").localeCompare(String(left.updatedAt || ""));
      });
    }

    async function saveProject(input) {
      if (!input || typeof input !== "object") throw new TypeError("Data proyek tidak valid.");
      const existing = input?.id ? await getProject(input.id) : undefined;
      if (input?.id && !existing) throw new Error("Proyek yang akan diperbarui tidak ditemukan.");
      const brand = await workspace(input?.brandId || existing?.brandId);
      if (!brand) throw new TypeError("Pilih workspace brand yang valid.");
      ensureWorkspaceWritable(brand);
      const status = String(input.status || "idea");
      if (!PROJECT_STATUSES.has(status)) throw new TypeError("Status proyek tidak valid.");
      const priority = input.priority == null || input.priority === "" ? "medium" : String(input.priority);
      if (!TASK_PRIORITIES.has(priority)) throw new TypeError("Prioritas proyek tidak valid.");
      const startDate = date(input.startDate, "Tanggal mulai");
      const deadline = date(input.deadline, "Deadline");
      if (startDate && deadline && deadline < startDate) throw new TypeError("Deadline tidak boleh sebelum tanggal mulai.");
      const row = {
        ...existing,
        id: existing?.id || makeId(),
        module: MODULE,
        kind: "project",
        brandId: brand.id,
        brandName: brand.name,
        title: text(input.title, "Nama proyek", 160, true),
        description: text(input.description, "Deskripsi", 4000, false, true),
        category: text(input.category, "Kategori", 100),
        status,
        priority,
        startDate,
        deadline,
        notes: text(input.notes, "Catatan", 10_000, false, true),
        created: existing?.created || Date.now(),
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      row.body = bodyFor(row);
      await core.records.put(row);
      await addActivity(existing ? `Proyek ${row.title} diperbarui` : `Proyek ${row.title} dibuat`, brand.id);
      return row.id;
    }

    async function deleteProject(projectId) {
      const project = await getProject(projectId);
      if (!project) return false;
      const linked = (await records("task")).some(task => task.projectId === projectId);
      if (linked) throw new Error("Proyek masih memiliki tugas. Pindahkan atau hapus tugas terlebih dahulu.");
      const portfolioLinked = (await core.entities.list("portfolioItems")).some(item => item.projectId === projectId);
      if (portfolioLinked) throw new Error("Proyek masih ditautkan ke karya Portofolio. Ubah relasi karya terlebih dahulu.");
      return core.records.delete(projectId, MODULE);
    }

    async function getTask(id) {
      const row = await getRecord(id, "task");
      if (!row) return undefined;
      const [brand, project] = await Promise.all([
        workspace(row.brandId),
        row.projectId ? getProject(row.projectId) : Promise.resolve(undefined)
      ]);
      return { ...row, brandName: brand?.name || "", projectName: project?.title || "" };
    }

    async function listTasks(options = {}) {
      const [rows, workspaces, projects] = await Promise.all([records("task"), listWorkspaces(), records("project")]);
      const brandMap = new Map(workspaces.map(brand => [brand.id, brand]));
      const projectMap = new Map(projects.map(project => [project.id, project]));
      const query = String(options.query || "").trim().toLocaleLowerCase();
      const today = dateKey();
      const allowedStatuses = new Set(["open", "completed", "overdue", "upcoming"]);
      if (options.status && !allowedStatuses.has(options.status)) throw new TypeError("Filter status tugas tidak valid.");
      return rows.filter(row => {
        if (!brandMap.has(row.brandId)) return false;
        if (options.brandId && row.brandId !== options.brandId) return false;
        if (options.projectId && row.projectId !== options.projectId) return false;
        if (options.priority && row.priority !== options.priority) return false;
        if (options.status === "open" && row.completed) return false;
        if (options.status === "completed" && !row.completed) return false;
        if (options.status === "overdue" && (row.completed || !row.dueDate || row.dueDate >= today)) return false;
        if (options.status === "upcoming" && (row.completed || !row.dueDate || row.dueDate < today)) return false;
        if (options.dueBefore && (!row.dueDate || row.dueDate > options.dueBefore)) return false;
        return !query || `${row.title} ${row.body || ""} ${brandMap.get(row.brandId).name} ${projectMap.get(row.projectId)?.title || ""}`.toLocaleLowerCase().includes(query);
      }).map(row => ({ ...row, brandName: brandMap.get(row.brandId).name, projectName: projectMap.get(row.projectId)?.title || "" }))
        .sort((left, right) => {
          if (options.sortBy === "title") return left.title.localeCompare(right.title, "id");
          if (options.sortBy === "priority") return ({ high: 0, medium: 1, low: 2 }[left.priority] - { high: 0, medium: 1, low: 2 }[right.priority]);
          return (left.dueDate || "9999").localeCompare(right.dueDate || "9999");
        });
    }

    function scheduleInput(task, scheduleId) {
      const [hour, minute] = task.dueTime.split(":").map(Number);
      const endMinutes = Math.min(hour * 60 + minute + 30, 23 * 60 + 59);
      const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
      return {
        ...(scheduleId ? { id: scheduleId } : {}),
        title: `Tugas Studio: ${task.title}`,
        description: task.description || `Tenggat tugas untuk ${task.brandName}.`,
        date: task.dueDate,
        startTime: task.dueTime,
        endTime,
        categoryId: "",
        location: "",
        color: "lavender",
        reminderMinutes: task.reminderMinutes
      };
    }

    async function saveTask(input) {
      if (!input || typeof input !== "object") throw new TypeError("Data tugas tidak valid.");
      const existing = input?.id ? await getTask(input.id) : undefined;
      if (input?.id && !existing) throw new Error("Tugas yang akan diperbarui tidak ditemukan.");
      const brand = await workspace(input?.brandId || existing?.brandId);
      if (!brand) throw new TypeError("Pilih workspace brand yang valid.");
      ensureWorkspaceWritable(brand);
      const projectId = String(input.projectId || "");
      const project = projectId ? await getProject(projectId) : undefined;
      if (projectId && (!project || project.brandId !== brand.id)) throw new TypeError("Proyek harus berasal dari workspace brand yang sama.");
      const dueDate = date(input.dueDate, "Deadline");
      const dueTime = String(input.dueTime || "");
      if (dueTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(dueTime)) throw new TypeError("Waktu deadline tidak valid.");
      const reminderMinutes = Number(input.reminderMinutes || 0);
      const priority = input.priority == null || input.priority === "" ? "medium" : String(input.priority);
      if (!TASK_PRIORITIES.has(priority)) throw new TypeError("Prioritas tugas tidak valid.");
      if (!TASK_REMINDERS.has(reminderMinutes)) throw new TypeError("Pilihan pengingat tugas tidak valid.");
      if (reminderMinutes && (!dueDate || !dueTime)) throw new TypeError("Isi tanggal dan waktu deadline untuk mengaktifkan pengingat.");
      if (reminderMinutes && dueTime >= "23:30") throw new TypeError("Waktu pengingat harus sebelum 23:30 agar jadwal tugas memiliki durasi.");
      if (existing?.scheduleId && !scheduleService) throw new Error("Perubahan tugas ini memerlukan modul Schedule yang tersedia.");
      const previousSchedule = existing?.scheduleId ? await scheduleService.get(existing.scheduleId) : undefined;
      const row = {
        ...existing,
        id: existing?.id || makeId(),
        module: MODULE,
        kind: "task",
        brandId: brand.id,
        brandName: brand.name,
        projectId: project?.id || "",
        projectName: project?.title || "",
        title: text(input.title, "Nama tugas", 160, true),
        description: text(input.description, "Deskripsi", 4000, false, true),
        completed: Boolean(input.completed ?? existing?.completed),
        priority,
        dueDate,
        dueTime,
        reminderMinutes,
        scheduleId: previousSchedule?.id || "",
        created: existing?.created || Date.now(),
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      row.body = bodyFor(row);
      const previous = existing ? { ...existing } : null;
      await core.records.put(row);
      let updatedSchedule = null;
      let createdScheduleId = "";
      let deletedSchedule = null;
      try {
        if (reminderMinutes) {
          if (!scheduleService) throw new Error("Pengingat memerlukan modul Schedule yang tersedia.");
          updatedSchedule = previousSchedule || null;
          row.scheduleId = await scheduleService.save(scheduleInput(row, previousSchedule?.id));
          if (!previousSchedule) createdScheduleId = row.scheduleId;
        } else if (previousSchedule) {
          await scheduleService.delete(previousSchedule.id);
          deletedSchedule = previousSchedule;
          row.scheduleId = "";
        }
        row.body = bodyFor(row);
        await core.records.put(row);
      } catch (error) {
        let rollbackError = null;
        try {
          if (createdScheduleId) await scheduleService.delete(createdScheduleId);
          else if (updatedSchedule && previous) await scheduleService.save(scheduleInput(previous, previousSchedule.id));
          else if (deletedSchedule && previous) {
            previous.scheduleId = await scheduleService.save(scheduleInput(previous));
            previous.body = bodyFor(previous);
          }
        } catch (failure) {
          rollbackError = failure;
        }
        if (previous) await core.records.put(previous);
        else await core.records.delete(row.id, MODULE);
        if (rollbackError) throw new AggregateError([error, rollbackError], "Perubahan tugas gagal dan sinkronisasi Jadwal tidak dapat dipulihkan.");
        throw error;
      }
      await addActivity(existing ? `Tugas ${row.title} diperbarui` : `Tugas ${row.title} dibuat`, brand.id);
      return row.id;
    }

    async function setTaskCompleted(taskId, completed) {
      if (typeof completed !== "boolean") throw new TypeError("Status tugas harus berupa boolean.");
      const task = await getTask(taskId);
      if (!task) throw new Error("Tugas tidak ditemukan.");
      if (task.scheduleId && !scheduleService) throw new Error("Perubahan tugas ini memerlukan modul Schedule yang tersedia.");
      const brand = await workspace(task.brandId);
      if (!brand) throw new Error("Workspace tugas tidak ditemukan.");
      ensureWorkspaceWritable(brand);
      const linkedSchedule = task.scheduleId && scheduleService ? await scheduleService.get(task.scheduleId) : undefined;
      if (linkedSchedule) {
        await scheduleService.setCompleted(task.scheduleId, linkedSchedule.date, Boolean(completed));
      }
      const next = { ...task, completed: Boolean(completed), updatedAt: new Date().toISOString() };
      next.body = bodyFor(next);
      try {
        await core.records.put(next);
      } catch (error) {
        if (linkedSchedule) await scheduleService.setCompleted(task.scheduleId, linkedSchedule.date, Boolean(linkedSchedule.completed));
        throw error;
      }
      await addActivity(`Tugas ${next.title} ${next.completed ? "diselesaikan" : "dibuka kembali"}`, next.brandId);
      return next;
    }

    async function deleteTask(taskId) {
      const task = await getTask(taskId);
      if (!task) return false;
      if (task.scheduleId && !scheduleService) throw new Error("Penghapusan tugas ini memerlukan modul Schedule yang tersedia.");
      if (task.scheduleId) await scheduleService.delete(task.scheduleId);
      return core.records.delete(taskId, MODULE);
    }

    async function listNotes(options = {}) {
      const [rows, workspaces] = await Promise.all([records("brandNote"), listWorkspaces()]);
      const brandMap = new Map(workspaces.map(brand => [brand.id, brand]));
      const query = String(options.query || "").trim().toLocaleLowerCase();
      return rows.filter(row => brandMap.has(row.brandId) &&
        (!options.brandId || row.brandId === options.brandId) &&
        (!query || `${row.title} ${row.content || ""} ${brandMap.get(row.brandId).name}`.toLocaleLowerCase().includes(query)))
        .map(row => ({ ...row, brandName: brandMap.get(row.brandId).name }))
        .sort((left, right) => String(right.updatedAt || "").localeCompare(String(left.updatedAt || "")));
    }

    async function saveNote(input) {
      if (!input || typeof input !== "object") throw new TypeError("Data catatan brand tidak valid.");
      const existing = input?.id ? await getRecord(input.id, "brandNote") : undefined;
      if (input?.id && !existing) throw new Error("Catatan brand yang akan diperbarui tidak ditemukan.");
      const brand = await workspace(input?.brandId || existing?.brandId);
      if (!brand) throw new TypeError("Pilih workspace brand yang valid.");
      ensureWorkspaceWritable(brand);
      const row = {
        ...existing,
        id: existing?.id || makeId(),
        module: MODULE,
        kind: "brandNote",
        brandId: brand.id,
        brandName: brand.name,
        title: text(input.title, "Judul catatan", 160, true),
        content: text(input.content, "Isi catatan", 20_000, false, true),
        created: existing?.created || Date.now(),
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      row.body = row.content;
      await core.records.put(row);
      await addActivity(existing ? `Catatan ${row.title} diperbarui` : `Catatan ${row.title} dibuat`, brand.id);
      return row.id;
    }

    async function deleteNote(noteId) {
      const note = await getRecord(noteId, "brandNote");
      if (!note) return false;
      return core.records.delete(noteId, MODULE);
    }

    async function listAssets(brandId) {
      if (!await workspace(brandId)) throw new Error("Workspace tidak ditemukan.");
      return (await core.entities.list("brandAssets")).filter(item => item.brandId === brandId)
        .sort((left, right) => String(right.createdAt || "").localeCompare(String(left.createdAt || "")));
    }

    async function addAsset(brandId, file, metadata = {}) {
      const brand = await workspace(brandId);
      if (!brand) throw new Error("Workspace tidak ditemukan.");
      ensureWorkspaceWritable(brand);
      if (!(file instanceof Blob) || !file.size) throw new TypeError("Pilih file lampiran yang valid.");
      if (file.size > 25 * 1024 * 1024) throw new TypeError("Ukuran lampiran maksimal 25 MiB.");
      const extension = String(file.name || "").split(".").pop().toLowerCase();
      if (!ASSET_EXTENSIONS.has(extension) && !ASSET_MIME_TYPES.has(file.type)) {
        throw new TypeError("Format lampiran tidak didukung. Pilih dokumen umum atau gambar.");
      }
      const id = makeId();
      const asset = {
        id,
        brandId,
        name: text(metadata.name || file.name || "Lampiran", "Nama lampiran", 180, true),
        category: text(metadata.category, "Kategori lampiran", 80),
        notes: text(metadata.notes, "Catatan lampiran", 2000, false, true),
        createdAt: new Date().toISOString()
      };
      await core.entities.put("brandAssets", asset);
      let mediaId = "";
      try {
        mediaId = await core.media.put(file, { name: asset.name, ownerStore: "brandAssets", ownerId: id });
        await core.entities.put("brandAssets", { ...asset, mediaId });
      } catch (error) {
        if (mediaId) await core.media.delete(mediaId);
        await core.entities.delete("brandAssets", id);
        throw error;
      }
      await addActivity(`Lampiran ${asset.name} ditambahkan`, brandId);
      return id;
    }

    async function assetFile(assetId) {
      const asset = await core.entities.get("brandAssets", assetId);
      if (!asset?.mediaId) throw new Error("Isi file lampiran tidak ditemukan.");
      const media = await core.media.get(asset.mediaId);
      if (!media || !(media.blob instanceof Blob)) throw new Error("Blob lampiran tidak valid atau tidak tersedia.");
      return { asset, media };
    }

    async function deleteAsset(assetId) {
      const asset = await core.entities.get("brandAssets", assetId);
      if (!asset) return false;
      if (asset.mediaId) {
        await core.entities.put("brandAssets", { ...asset, mediaId: "" });
        try {
          await core.entities.delete("brandAssets", assetId);
        } catch (error) {
          await core.entities.put("brandAssets", asset);
          throw error;
        }
        try {
          await core.media.delete(asset.mediaId);
        } catch (error) {
          await core.entities.put("brandAssets", asset);
          throw error;
        }
      } else {
        await core.entities.delete("brandAssets", assetId);
      }
      await addActivity(`Lampiran ${asset.name} dihapus`, asset.brandId);
      return true;
    }

    async function dashboard() {
      const [workspaces, projects, tasks, notes, activity] = await Promise.all([
        listWorkspaces(), listProjects(), listTasks(), listNotes(), core.activity.list()
      ]);
      const brandMap = new Map(workspaces.map(brand => [brand.id, brand]));
      const activeTasks = tasks.filter(task => !task.completed);
      const latest = activity.filter(item => item.module === MODULE)
        .sort((left, right) => right.created - left.created).slice(0, 8)
        .map(item => ({ ...item, brandName: brandMap.get(item.brandId)?.name || "" }));
      return {
        workspaces,
        projectCount: projects.length,
        activeTaskCount: activeTasks.length,
        completedTaskCount: tasks.filter(task => task.completed).length,
        overdueTaskCount: activeTasks.filter(task => task.dueDate && task.dueDate < dateKey()).length,
        upcomingTaskCount: activeTasks.filter(task => task.dueDate && task.dueDate >= dateKey() &&
          task.dueDate <= dateKey(new Date(Date.now() + 7 * 86_400_000))).length,
        notesCount: notes.length,
        recentActivity: latest
      };
    }

    async function search(query) {
      const term = String(query || "").trim().toLocaleLowerCase();
      if (!term) return [];
      const [rows, workspaces, projects] = await Promise.all([core.records.list(MODULE), listWorkspaces(), records("project")]);
      const brandMap = new Map(workspaces.map(brand => [brand.id, brand.name]));
      const projectMap = new Map(projects.map(project => [project.id, project.title]));
      return rows.filter(row => ["project", "task", "brandNote"].includes(row.kind) &&
        `${row.title} ${row.body || ""} ${brandMap.get(row.brandId) || ""} ${projectMap.get(row.projectId) || ""}`.toLocaleLowerCase().includes(term));
    }

    return Object.freeze({
      module: MODULE,
      businessCategories: [...BUSINESS_CATEGORIES],
      getItem,
      listWorkspaces, saveWorkspace, setWorkspaceStatus, setWorkspaceLogo, removeWorkspaceLogo, workspace,
      listProjects, getProject, saveProject, deleteProject,
      listTasks, getTask, saveTask, setTaskCompleted, deleteTask,
      listNotes, saveNote, deleteNote,
      listAssets, addAsset, assetFile, deleteAsset, dashboard, search
    });
  }

  globalThis.AkiraStudio = Object.freeze({ create });
})();
