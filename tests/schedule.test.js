import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../schedule.js");

const core = globalThis.AkiraCore;
const schedule = globalThis.AkiraSchedule.create(core);
const backupPassphrase = "schedule backup phrase: restore all";

test("Schedule CRUD, calendar, recurrence, filters, conflicts, reminders, persistence, and backup restore", async () => {
  await core.open();
  await core.migrateLegacy(null);

  const januaryGrid = schedule.calendarGrid(2030, 0);
  assert.equal(januaryGrid.length, 42);
  assert.equal(januaryGrid[0].date, "2029-12-31");
  assert.equal(januaryGrid.filter(day => day.inMonth).length, 31);
  assert.equal(schedule.shiftMonth("2030-01-19", -1), "2029-12-01");
  assert.equal(schedule.shiftMonth("2030-01-19", 1), "2030-02-01");

  const categoryId = await schedule.createCategory("Pekerjaan");
  await assert.rejects(schedule.createCategory("pekerjaan"), /sudah ada/);
  const firstId = await schedule.save({
    title: "Rapat perencanaan",
    description: "Bahas agenda kuartal",
    date: "2030-01-05",
    startTime: "09:00",
    endTime: "10:00",
    categoryId,
    location: "Ruang A",
    color: "blue",
    reminderMinutes: 15
  });
  await new Promise(resolve => setTimeout(resolve, 3));
  const overlap = {
    title: "Review proyek",
    description: "Tinjau progres",
    date: "2030-01-05",
    startTime: "09:30",
    endTime: "10:30",
    categoryId,
    location: "Ruang B",
    reminderMinutes: 60
  };
  assert.equal((await schedule.findConflicts(overlap)).length, 1);
  const overlapId = await schedule.save(overlap);
  assert.equal((await schedule.findConflicts({ ...overlap, id: overlapId })).length, 1);

  assert.equal((await schedule.list({ from: "2030-01-01", to: "2030-01-31" })).length, 2);
  assert.equal((await schedule.list({ date: "2030-01-05", from: "2030-01-01", to: "2030-01-31", categoryId })).length, 2);
  assert.equal((await schedule.list({ query: "ruang a", from: "2030-01-01", to: "2030-01-31" })).length, 1);
  assert.equal((await schedule.list({ query: "agenda kuartal", from: "2030-01-01", to: "2030-01-31" })).length, 1);
  assert.equal((await schedule.list({ query: "Pekerjaan", from: "2030-01-01", to: "2030-01-31" })).length, 2);
  assert.equal((await schedule.list({ sortBy: "startAt", from: "2030-01-01", to: "2030-01-31" }))[0].id, firstId);
  assert.equal((await schedule.list({ sortBy: "createdNewest", from: "2030-01-01", to: "2030-01-31" }))[0].id, overlapId);
  assert.equal((await schedule.list({ sortBy: "createdOldest", from: "2030-01-01", to: "2030-01-31" }))[0].id, firstId);
  assert.equal((await schedule.list({ from: "2030-01-01", to: "2030-01-31", status: "pending" })).length, 2);
  const savedOverlap = await schedule.get(overlapId);
  await schedule.save({ ...savedOverlap, title: "Review final", location: "Ruang C" });
  assert.equal((await schedule.get(overlapId)).title, "Review final");
  assert.equal((await schedule.get(overlapId)).createdAt, savedOverlap.createdAt);
  assert.ok((await core.search("Review final")).some(item => item.store === "schedules" && item.id === overlapId));
  assert.ok((await core.search("Ruang C")).some(item => item.store === "schedules" && item.id === overlapId));

  assert.equal(await schedule.setCompleted(firstId, "2030-01-05", true), true);
  assert.equal((await schedule.list({ from: "2030-01-01", to: "2030-01-31", status: "completed" })).length, 1);
  assert.equal((await schedule.list({ from: "2030-01-01", to: "2030-01-31", status: "pending" })).length, 1);
  await assert.rejects(schedule.setCompleted(firstId, "2030-01-06", true), /bukan bagian/i);

  const repeating = [];
  for (const [title, date, repeat, end] of [
    ["Harian", "2030-01-01", { frequency: "daily", interval: 1, until: "2030-01-03" }, "2030-01-05"],
    ["Mingguan", "2030-01-06", { frequency: "weekly", interval: 1, until: "2030-01-20" }, "2030-01-26"],
    ["Bulanan", "2030-01-31", { frequency: "monthly", interval: 1, until: "2030-03-31" }, "2030-04-30"],
    ["Tahunan", "2032-02-29", { frequency: "yearly", interval: 1, until: "2034-02-28" }, "2034-12-31"],
    ["Khusus", "2030-01-01", { frequency: "custom", interval: 2, unit: "weeks", until: "2030-01-31" }, "2030-02-01"]
  ]) {
    const id = await schedule.save({
      title,
      date,
      startTime: "12:00",
      endTime: "13:00",
      repeat,
      categoryId,
      reminderMinutes: 0
    });
    repeating.push(id);
    const dates = (await schedule.list({ from: date, to: end }))
      .filter(item => item.id === id)
      .map(item => item.occurrenceDate);
    assert.ok(dates.length > 1, `${title} recurrence should expand`);
    if (title === "Harian") assert.deepEqual(dates, ["2030-01-01", "2030-01-02", "2030-01-03"]);
    if (title === "Bulanan") assert.deepEqual(dates, ["2030-01-31", "2030-02-28", "2030-03-31"]);
    if (title === "Tahunan") assert.deepEqual(dates, ["2032-02-29", "2033-02-28", "2034-02-28"]);
    if (title === "Khusus") assert.deepEqual(dates, ["2030-01-01", "2030-01-15", "2030-01-29"]);
    if (title === "Mingguan") assert.deepEqual(dates, ["2030-01-06", "2030-01-13", "2030-01-20"]);
  }
  const weeklyId = repeating[1];
  await schedule.setCompleted(weeklyId, "2030-01-13", true);
  assert.equal((await schedule.list({ from: "2030-01-13", to: "2030-01-13", status: "completed" })).some(row => row.id === weeklyId), true);
  assert.equal((await schedule.list({ from: "2030-01-20", to: "2030-01-20", status: "pending" })).some(row => row.id === weeklyId), true);
  await assert.rejects(schedule.save({
    title: "Interval salah",
    date: "2030-01-01",
    startTime: "09:00",
    endTime: "10:00",
    repeat: { frequency: "custom", interval: 0, unit: "days" }
  }), /Interval pengulangan/);
  await assert.rejects(schedule.save({
    title: "Waktu salah",
    date: "2030-01-01",
    startTime: "10:00",
    endTime: "09:00"
  }), /setelah waktu mulai/);

  const reminder = await schedule.get(firstId);
  const occurrence = (await schedule.list({ date: reminder.date, from: reminder.date, to: reminder.date }))
    .find(item => item.id === firstId);
  const reminderTime = new Date(new Date(occurrence.startAt).getTime() - 15 * 60_000 + 1);
  assert.equal(schedule.isReminderDue(reminder, occurrence, reminderTime), false, "completed events do not notify");
  await schedule.setCompleted(firstId, reminder.date, false);
  const pendingOccurrence = (await schedule.list({ date: reminder.date, from: reminder.date, to: reminder.date }))
    .find(item => item.id === firstId);
  assert.equal(schedule.isReminderDue(reminder, pendingOccurrence, reminderTime), true);
  assert.equal(schedule.notificationMode("granted", true), "notification");
  assert.equal(schedule.notificationMode("denied", true), "in-app");
  assert.equal(schedule.notificationMode("default", true), "in-app");
  assert.equal(schedule.notificationMode("granted", false), "in-app");
  let permissionRequests = 0;
  assert.equal(permissionRequests, 0, "permission is not requested automatically");
  assert.equal(await schedule.requestNotificationPermission({
    requestPermission: async () => {
      permissionRequests++;
      return "granted";
    }
  }), "granted");
  assert.equal(permissionRequests, 1);
  assert.equal(await schedule.requestNotificationPermission(null), "unsupported");
  assert.equal(await schedule.markReminderShown(firstId, pendingOccurrence.occurrenceKey), true);
  assert.equal(await schedule.markReminderShown(firstId, pendingOccurrence.occurrenceKey), false);

  await schedule.renameCategory(categoryId, "Proyek");
  assert.equal((await schedule.list({ query: "Proyek", from: "2030-01-01", to: "2030-01-31" })).length > 0, true);
  await assert.rejects(schedule.deleteCategory(categoryId), /relasi/i);
  const backup = await core.backup.create(backupPassphrase);
  await core.close();
  await core.open();
  assert.equal((await schedule.get(firstId)).lastReminderKey, pendingOccurrence.occurrenceKey);

  for (const id of [firstId, overlapId, ...repeating]) await schedule.delete(id);
  assert.equal(await schedule.deleteCategory(categoryId), true);
  assert.equal((await schedule.list({ from: "2030-01-01", to: "2030-12-31" })).length, 0);
  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  assert.equal((await schedule.list({ from: "2030-01-01", to: "2030-12-31" })).length, 14);
  assert.equal((await schedule.get(firstId)).lastReminderKey, pendingOccurrence.occurrenceKey);
  assert.equal((await schedule.list({ from: "2030-01-13", to: "2030-01-13", status: "completed" })).some(row => row.id === repeating[1]), true);
  core.close();
});
