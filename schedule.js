(() => {
  "use strict";

  const MODULE = "Jadwal";
  const COLORS = Object.freeze({
    cream: "#b69a78",
    terracotta: "#bd7864",
    sage: "#77927a",
    blue: "#6f8fa5",
    lavender: "#9383a8",
    amber: "#c29a52"
  });
  const FREQUENCIES = new Set(["none", "daily", "weekly", "monthly", "yearly", "custom"]);
  const UNITS = new Set(["days", "weeks", "months", "years"]);
  const MAX_REPEAT_INTERVAL = 365;

  function makeId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (!globalThis.crypto?.getRandomValues) throw new Error("Pembuatan ID aman tidak tersedia.");
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function parseDate(value, label = "Tanggal") {
    const text = String(value || "");
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (!match) throw new TypeError(`${label} harus menggunakan format tanggal yang valid.`);
    const [, year, month, day] = match.map(Number);
    const date = new Date(year, month - 1, day, 12);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
      throw new TypeError(`${label} tidak valid.`);
    }
    return text;
  }

  function parseTime(value, label) {
    const text = String(value || "");
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(text)) throw new TypeError(`${label} harus menggunakan format waktu 24 jam.`);
    return text;
  }

  function localDateTime(dateValue, timeValue) {
    const [year, month, day] = dateValue.split("-").map(Number);
    const [hour, minute] = timeValue.split(":").map(Number);
    const result = new Date(year, month - 1, day, hour, minute, 0, 0);
    if (result.getFullYear() !== year || result.getMonth() !== month - 1 || result.getDate() !== day ||
        result.getHours() !== hour || result.getMinutes() !== minute) {
      throw new TypeError("Waktu lokal ini tidak tersedia pada zona waktu perangkat.");
    }
    return result;
  }

  function dateFromParts(year, month, day) {
    const result = new Date(year, month - 1, day, 12);
    return `${result.getFullYear()}-${String(result.getMonth() + 1).padStart(2, "0")}-${String(result.getDate()).padStart(2, "0")}`;
  }

  function dateParts(value) {
    return value.split("-").map(Number);
  }

  function addDays(value, amount) {
    const [year, month, day] = dateParts(value);
    return dateFromParts(year, month, day + amount);
  }

  function shiftMonth(value, amount) {
    const [year, month] = dateParts(parseDate(value));
    const target = new Date(year, month - 1 + amount, 1, 12);
    return dateFromParts(target.getFullYear(), target.getMonth() + 1, 1);
  }

  function calendarGrid(year, monthIndex) {
    if (!Number.isInteger(year) || year < 1 || year > 9998 || !Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex > 11) {
      throw new TypeError("Bulan kalender tidak valid.");
    }
    const first = dateFromParts(year, monthIndex + 1, 1);
    const [firstYear, firstMonth, firstDay] = dateParts(first);
    const offset = (new Date(firstYear, firstMonth - 1, firstDay, 12).getDay() + 6) % 7;
    const start = addDays(first, -offset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = addDays(start, index);
      const [cellYear, cellMonth, day] = dateParts(date);
      return { date, day, inMonth: cellYear === year && cellMonth === monthIndex + 1 };
    });
  }

  function daysBetween(from, to) {
    const [fromYear, fromMonth, fromDay] = dateParts(from);
    const [toYear, toMonth, toDay] = dateParts(to);
    return Math.round((Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(fromYear, fromMonth - 1, fromDay)) / 86_400_000);
  }

  function monthsBetween(from, to) {
    const [fromYear, fromMonth] = dateParts(from);
    const [toYear, toMonth] = dateParts(to);
    return (toYear - fromYear) * 12 + toMonth - fromMonth;
  }

  function clampDay(year, monthIndex, day) {
    return Math.min(day, new Date(year, monthIndex + 1, 0).getDate());
  }

  function customUnitFor(repeat) {
    if (repeat.frequency !== "custom") {
      return { daily: "days", weekly: "weeks", monthly: "months", yearly: "years" }[repeat.frequency] || "days";
    }
    return repeat.unit;
  }

  function repeatStepDays(repeat) {
    if (repeat.frequency === "daily") return repeat.interval;
    if (repeat.frequency === "weekly") return repeat.interval * 7;
    if (repeat.frequency === "custom" && repeat.unit === "days") return repeat.interval;
    if (repeat.frequency === "custom" && repeat.unit === "weeks") return repeat.interval * 7;
    return null;
  }

  function approximateIndex(baseDate, fromDate, repeat) {
    const unit = customUnitFor(repeat);
    if (unit === "days" || unit === "weeks") {
      const step = repeatStepDays(repeat);
      return Math.max(0, Math.floor(daysBetween(baseDate, fromDate) / step) - 1);
    }
    const step = unit === "months" ? repeat.interval : repeat.interval * 12;
    return Math.max(0, Math.floor(monthsBetween(baseDate, fromDate) / step) - 1);
  }

  function occurrenceDate(baseDate, repeat, index) {
    const [year, month, day] = dateParts(baseDate);
    const unit = customUnitFor(repeat);
    if (unit === "days" || unit === "weeks") {
      const step = repeatStepDays(repeat);
      return addDays(baseDate, step * index);
    }
    const monthOffset = unit === "months" ? repeat.interval * index : repeat.interval * index * 12;
    const totalMonths = year * 12 + (month - 1) + monthOffset;
    const targetYear = Math.floor(totalMonths / 12);
    const targetMonthIndex = ((totalMonths % 12) + 12) % 12;
    return dateFromParts(targetYear, targetMonthIndex + 1, clampDay(targetYear, targetMonthIndex, day));
  }

  function normalizeRepeat(input, eventDate) {
    const raw = typeof input === "string" ? { frequency: input } : input || {};
    const frequency = raw.frequency || "none";
    if (!FREQUENCIES.has(frequency)) throw new TypeError("Pola pengulangan tidak dikenal.");
    const interval = frequency === "none" ? 1 : Number(raw.interval == null || raw.interval === "" ? 1 : raw.interval);
    if (!Number.isInteger(interval) || interval < 1 || interval > MAX_REPEAT_INTERVAL) {
      throw new TypeError(`Interval pengulangan harus antara 1 dan ${MAX_REPEAT_INTERVAL}.`);
    }
    const unit = frequency === "custom" ? String(raw.unit || "") : customUnitFor({ frequency });
    if (frequency === "custom" && !UNITS.has(unit)) throw new TypeError("Satuan interval khusus tidak valid.");
    const until = raw.until ? parseDate(raw.until, "Tanggal akhir pengulangan") : "";
    if (until && until < eventDate) throw new TypeError("Tanggal akhir pengulangan tidak boleh sebelum tanggal jadwal.");
    return { frequency, interval, unit, until };
  }

  function text(value, label, maxLength, required = false, preserveWhitespace = false) {
    const result = String(value ?? "");
    const normalized = preserveWhitespace ? result : result.trim();
    if ((required && !normalized.trim()) || normalized.length > maxLength || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(normalized)) {
      throw new TypeError(`${label} ${required ? "wajib diisi dan " : ""}maksimal ${maxLength} karakter.`);
    }
    return normalized;
  }

  function normalizeReminder(value) {
    const minutes = Number(value);
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 10_080) {
      throw new TypeError("Pengingat harus 0–10080 menit sebelum jadwal.");
    }
    return minutes;
  }

  function normalizeInput(input, existing) {
    if (!input || typeof input !== "object") throw new TypeError("Data jadwal tidak valid.");
    const title = text(input.title, "Judul", 160, true);
    const description = text(input.description, "Deskripsi", 10_000, false, true);
    const date = parseDate(input.date);
    const startTime = parseTime(input.startTime, "Waktu mulai");
    const endTime = parseTime(input.endTime, "Waktu selesai");
    if (endTime <= startTime) throw new TypeError("Waktu selesai harus setelah waktu mulai pada tanggal yang sama.");
    const start = localDateTime(date, startTime);
    const end = localDateTime(date, endTime);
    const location = text(input.location, "Lokasi", 200);
    const categoryId = text(input.categoryId, "Kategori", 200);
    const color = Object.hasOwn(COLORS, input.color) ? input.color : "cream";
    const repeat = normalizeRepeat(input.repeat, date);
    const completedDates = Array.isArray(existing?.completedDates)
      ? [...new Set(existing.completedDates.filter(item => /^\d{4}-\d{2}-\d{2}$/.test(item)))]
      : [];
    return {
      id: existing?.id || makeId(),
      module: MODULE,
      title,
      description,
      date,
      startTime,
      endTime,
      startAt: start.toISOString(),
      endAt: end.toISOString(),
      categoryId,
      location,
      color,
      repeat,
      repeatUntil: repeat.until,
      reminderMinutes: normalizeReminder(input.reminderMinutes ?? 10),
      completed: Boolean(input.completed ?? existing?.completed),
      completedDates,
      lastReminderKey: existing?.lastReminderKey || "",
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "local",
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  function makeOccurrence(schedule, date) {
    const start = localDateTime(date, schedule.startTime);
    const end = localDateTime(date, schedule.endTime);
    const recurring = schedule.repeat?.frequency && schedule.repeat.frequency !== "none";
    const completed = recurring
      ? (schedule.completedDates || []).includes(date)
      : Boolean(schedule.completed);
    return {
      ...schedule,
      occurrenceDate: date,
      occurrenceStartAt: start.toISOString(),
      occurrenceEndAt: end.toISOString(),
      startAt: start.toISOString(),
      endAt: end.toISOString(),
      completed,
      occurrenceKey: `${schedule.id}:${date}:${start.getTime()}`
    };
  }

  function expand(schedule, fromDate, toDate) {
    const baseDate = schedule.date;
    const repeat = schedule.repeat || { frequency: "none", interval: 1, unit: "days", until: "" };
    const from = fromDate || baseDate;
    const to = toDate || baseDate;
    const result = [];
    if (repeat.frequency === "none") {
      if (baseDate >= from && baseDate <= to) result.push(makeOccurrence(schedule, baseDate));
      return result;
    }
    let index = approximateIndex(baseDate, from, repeat);
    let generated = 0;
    while (generated < 1_000) {
      const date = occurrenceDate(baseDate, repeat, index);
      if (date > to || (repeat.until && date > repeat.until)) break;
      if (date >= from) result.push(makeOccurrence(schedule, date));
      index++;
      generated++;
    }
    return result;
  }

  function notificationMode(permission, apiAvailable = typeof globalThis.Notification !== "undefined") {
    return apiAvailable && permission === "granted" ? "notification" : "in-app";
  }

  async function requestNotificationPermission(notificationApi = globalThis.Notification) {
    if (typeof notificationApi?.requestPermission !== "function") return "unsupported";
    return notificationApi.requestPermission();
  }

  function isReminderDue(schedule, occurrence, now = new Date()) {
    const minutes = Number(schedule.reminderMinutes);
    if (!Number.isInteger(minutes) || minutes <= 0 || occurrence.completed) return false;
    const start = new Date(occurrence.occurrenceStartAt || occurrence.startAt);
    const reminderAt = new Date(start.getTime() - minutes * 60_000);
    return now >= reminderAt && now < start;
  }

  function create(core) {
    if (!core?.entities) throw new TypeError("Core System jadwal tidak tersedia.");

    async function categories() {
      return (await core.entities.list("categories"))
        .filter(category => category.module === MODULE)
        .sort((left, right) => left.name.localeCompare(right.name, "id"));
    }

    async function get(scheduleId) {
      return core.entities.get("schedules", scheduleId);
    }

    async function save(input) {
      const existing = input?.id ? await get(input.id) : undefined;
      if (input?.id && !existing) throw new Error("Jadwal yang akan diperbarui tidak ditemukan.");
      const row = normalizeInput(input, existing);
      if (row.categoryId) {
        const category = await core.entities.get("categories", row.categoryId);
        if (!category || category.module !== MODULE) throw new TypeError("Kategori jadwal tidak ditemukan.");
      }
      await core.entities.put("schedules", row);
      return row.id;
    }

    async function list(options = {}) {
      const [schedules, categoryRows] = await Promise.all([
        core.entities.list("schedules"),
        categories()
      ]);
      const categoryMap = new Map(categoryRows.map(category => [category.id, category.name]));
      const from = options.from ? parseDate(options.from, "Tanggal awal") : "0000-01-01";
      const to = options.to ? parseDate(options.to, "Tanggal akhir") : "9999-12-31";
      if (to < from) throw new TypeError("Rentang tanggal tidak valid.");
      const query = String(options.query || "").trim().toLocaleLowerCase();
      const rows = schedules.flatMap(schedule => {
        if (schedule.categoryId && !categoryMap.has(schedule.categoryId)) return [];
        if (options.categoryId && schedule.categoryId !== options.categoryId) return [];
        const categoryName = categoryMap.get(schedule.categoryId) || "";
        if (query && !`${schedule.title} ${schedule.description || ""} ${schedule.location || ""} ${categoryName}`.toLocaleLowerCase().includes(query)) return [];
        return expand(schedule, from, to).map(occurrence => ({
          ...occurrence,
          categoryName
        }));
      }).filter(occurrence => {
        if (options.date && occurrence.occurrenceDate !== options.date) return false;
        if (options.status === "completed" && !occurrence.completed) return false;
        if (options.status === "pending" && occurrence.completed) return false;
        if (options.status === "upcoming" && (occurrence.completed || new Date(occurrence.startAt) < new Date())) return false;
        return true;
      });
      const sortBy = options.sortBy || "startAt";
      const direction = options.direction === "desc" || sortBy === "createdNewest" ? -1 : 1;
      rows.sort((left, right) => {
        const comparison = sortBy === "createdNewest" || sortBy === "createdOldest"
          ? String(left.createdAt || "").localeCompare(String(right.createdAt || ""))
          : String(left.startAt).localeCompare(String(right.startAt));
        return comparison * direction;
      });
      return rows;
    }

    async function remove(scheduleId) {
      return core.entities.delete("schedules", scheduleId);
    }

    async function setCompleted(scheduleId, date, completed) {
      const schedule = await get(scheduleId);
      if (!schedule) throw new Error("Jadwal tidak ditemukan.");
      const eventDate = parseDate(date || schedule.date);
      const occurrence = expand(schedule, eventDate, eventDate).find(item => item.occurrenceDate === eventDate);
      if (!occurrence) throw new TypeError("Tanggal tersebut bukan bagian dari jadwal berulang.");
      const recurring = schedule.repeat?.frequency && schedule.repeat.frequency !== "none";
      if (recurring) {
        const completedDates = new Set(schedule.completedDates || []);
        if (completed) completedDates.add(eventDate);
        else completedDates.delete(eventDate);
        schedule.completedDates = [...completedDates].sort();
      } else {
        schedule.completed = Boolean(completed);
      }
      await core.entities.put("schedules", schedule);
      return Boolean(completed);
    }

    async function findConflicts(input) {
      const existing = input?.id ? await get(input.id) : undefined;
      const candidate = normalizeInput(input, existing);
      const until = candidate.repeat.frequency === "none"
        ? candidate.date
        : (candidate.repeat.until || addDays(candidate.date, 365));
      const candidates = expand(candidate, candidate.date, until);
      const existingRows = await list({ from: candidate.date, to: until });
      const conflicts = new Map();
      const byDate = new Map();
      for (const other of existingRows) {
        const rows = byDate.get(other.occurrenceDate) || [];
        rows.push(other);
        byDate.set(other.occurrenceDate, rows);
      }
      for (const occurrence of candidates) {
        for (const other of byDate.get(occurrence.occurrenceDate) || []) {
          if (other.id === candidate.id) continue;
          if (new Date(other.startAt) < new Date(occurrence.endAt) &&
              new Date(occurrence.startAt) < new Date(other.endAt)) {
            conflicts.set(`${other.id}:${other.occurrenceDate}`, {
              id: other.id,
              title: other.title,
              date: other.occurrenceDate,
              startAt: other.startAt,
              endAt: other.endAt
            });
          }
        }
      }
      return [...conflicts.values()].sort((left, right) => left.startAt.localeCompare(right.startAt));
    }

    async function markReminderShown(scheduleId, occurrenceKey) {
      const schedule = await get(scheduleId);
      if (!schedule) return false;
      if (schedule.lastReminderKey === occurrenceKey) return false;
      await core.entities.put("schedules", { ...schedule, lastReminderKey: occurrenceKey });
      return true;
    }

    async function createCategory(name) {
      const normalized = text(name, "Nama kategori", 100, true);
      const rows = await categories();
      if (rows.some(category => category.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori jadwal dengan nama tersebut sudah ada.");
      }
      const category = { id: makeId(), name: normalized, module: MODULE };
      await core.entities.put("categories", category);
      return category.id;
    }

    async function renameCategory(categoryId, name) {
      const rows = await categories();
      const current = rows.find(category => category.id === categoryId);
      if (!current) return false;
      const normalized = text(name, "Nama kategori", 100, true);
      if (rows.some(category => category.id !== categoryId && category.name.toLocaleLowerCase() === normalized.toLocaleLowerCase())) {
        throw new TypeError("Kategori jadwal dengan nama tersebut sudah ada.");
      }
      await core.entities.put("categories", { ...current, name: normalized });
      return true;
    }

    async function deleteCategory(categoryId) {
      const category = await core.entities.get("categories", categoryId);
      if (!category || category.module !== MODULE) return false;
      return core.entities.delete("categories", categoryId);
    }

    return Object.freeze({
      MODULE,
      COLORS,
      categories,
      get,
      list,
      save,
      delete: remove,
      setCompleted,
      findConflicts,
      markReminderShown,
      createCategory,
      renameCategory,
      deleteCategory,
      shiftMonth,
      calendarGrid,
      notificationMode,
      requestNotificationPermission,
      isReminderDue,
      expand
    });
  }

  globalThis.AkiraSchedule = Object.freeze({ MODULE, COLORS, create, notificationMode, isReminderDue });
})();
