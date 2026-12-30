import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../schedule.js");
await import("../studio.js");

const core = globalThis.AkiraCore;
const schedule = globalThis.AkiraSchedule.create(core);
const studio = globalThis.AkiraStudio.create(core, schedule);
const backupPassphrase = "studio backup phrase: restore all";
const localDateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

test("AKIRA Studio workspace, project, task, note, assets, search, persistence, and backup", async () => {
  await core.open();
  await core.migrateLegacy(null);

  const firstBrandId = await studio.saveWorkspace({
    name: "Ruang Kreatif",
    description: "Studio desain dan konten",
    businessCategory: "Kreatif"
  });
  const secondBrandId = await studio.saveWorkspace({
    name: "Ruang Kuliner",
    description: "Usaha makanan",
    businessCategory: "Kuliner"
  });
  assert.equal((await studio.listWorkspaces()).length, 2);
  await assert.rejects(studio.saveWorkspace({ name: "ruang kreatif", businessCategory: "Kreatif" }), /sudah digunakan/);
  await assert.rejects(studio.saveWorkspace({ name: "Tanpa kategori", businessCategory: "" }), /wajib diisi/);
  await studio.saveWorkspace({ id: firstBrandId, name: "Ruang Kreatif", description: "Deskripsi diperbarui", businessCategory: "Kreatif" });
  assert.equal((await studio.workspace(firstBrandId)).description, "Deskripsi diperbarui");

  const logo = new Blob(["studio logo"], { type: "image/png" });
  const logoId = await studio.setWorkspaceLogo(firstBrandId, logo);
  assert.equal((await core.media.get(logoId)).blob.type, "image/png");
  await assert.rejects(studio.setWorkspaceLogo(firstBrandId, new Blob(["not image"], { type: "text/plain" })), /gambar/);
  const replacementLogoId = await studio.setWorkspaceLogo(firstBrandId, new Blob(["updated studio logo"], { type: "image/png" }));
  assert.equal(await core.media.get(logoId), undefined);
  assert.equal(await (await core.media.get(replacementLogoId)).blob.text(), "updated studio logo");
  assert.equal(await studio.removeWorkspaceLogo(firstBrandId), true);
  assert.equal(await core.media.get(replacementLogoId), undefined);
  const backupLogoId = await studio.setWorkspaceLogo(firstBrandId, new Blob(["logo backup"], { type: "image/png" }));

  const projectId = await studio.saveProject({
    brandId: firstBrandId,
    title: "Identitas visual",
    description: "Rancang identitas merek",
    category: "Desain",
    status: "active",
    priority: "high",
    startDate: "2026-01-01",
    deadline: "2027-01-01",
    notes: "Simpan varian final"
  });
  await assert.rejects(studio.saveProject({
    brandId: firstBrandId, title: "Tanggal salah", startDate: "2027-01-02", deadline: "2027-01-01"
  }), /sebelum tanggal mulai/);
  await assert.rejects(studio.saveProject({ brandId: firstBrandId, title: "Prioritas salah", priority: "urgent" }), /Prioritas proyek/);
  await studio.saveProject({
    id: projectId, brandId: firstBrandId, title: "Identitas visual",
    description: "Deskripsi proyek diperbarui", category: "Desain", status: "active",
    priority: "high", startDate: "2026-01-01", deadline: "2027-01-01", notes: "Simpan varian final"
  });
  assert.equal((await studio.getProject(projectId)).description, "Deskripsi proyek diperbarui");
  assert.equal((await studio.listProjects({ brandId: secondBrandId })).length, 0);
  assert.equal((await studio.listProjects({ status: "active", sortBy: "name" }))[0].id, projectId);

  const taskId = await studio.saveTask({
    brandId: firstBrandId,
    projectId,
    title: "Buat prototipe",
    description: "Siapkan dua opsi",
    priority: "high",
    dueDate: "2030-03-10",
    dueTime: "10:00",
    reminderMinutes: 15
  });
  const task = await studio.getTask(taskId);
  assert.ok(task.scheduleId);
  assert.equal((await schedule.get(task.scheduleId)).reminderMinutes, 15);
  await studio.saveTask({ ...task, title: "Buat prototipe", description: "Deskripsi tugas diperbarui", dueTime: "10:30", reminderMinutes: 30 });
  assert.equal((await schedule.get(task.scheduleId)).reminderMinutes, 30);
  await assert.rejects(studio.saveTask({
    brandId: firstBrandId, title: "Terlambat malam", dueDate: "2030-03-10", dueTime: "23:55", reminderMinutes: 5
  }), /sebelum 23:30/);
  await assert.rejects(studio.saveTask({
    brandId: secondBrandId, projectId, title: "Tugas salah", dueDate: "2030-03-10"
  }), /workspace brand yang sama/);
  await assert.rejects(studio.saveTask({
    brandId: firstBrandId, title: "Pengingat tanpa waktu", dueDate: "2030-03-10", reminderMinutes: 10
  }), /tanggal dan waktu deadline/);
  await assert.rejects(studio.saveTask({ brandId: firstBrandId, title: "Prioritas salah", priority: "urgent" }), /Prioritas tugas/);
  assert.equal((await studio.listTasks({ brandId: firstBrandId, priority: "high", status: "open" })).length, 1);
  assert.equal((await studio.listTasks({ brandId: secondBrandId })).length, 0);
  const overdueTaskId = await studio.saveTask({ brandId: firstBrandId, title: "Tugas terlambat", dueDate: "2020-01-01", priority: "low" });
  const upcomingTaskId = await studio.saveTask({
    brandId: firstBrandId, title: "Tugas berikutnya", dueDate: localDateKey(new Date(Date.now() + 3 * 86_400_000)), priority: "medium"
  });
  assert.deepEqual((await studio.listTasks({ status: "overdue" })).map(row => row.id), [overdueTaskId]);
  assert.ok((await studio.listTasks({ status: "upcoming" })).some(row => row.id === upcomingTaskId));
  assert.ok((await studio.listTasks({ dueBefore: "2021-01-01" })).some(row => row.id === overdueTaskId));
  assert.deepEqual((await studio.listTasks({ sortBy: "priority" })).slice(0, 3).map(row => row.priority), ["high", "medium", "low"]);
  assert.ok((await studio.listTasks({ query: "prototipe" })).some(row => row.id === taskId));
  await studio.saveWorkspace({ id: firstBrandId, name: "Ruang Kreatif 2026", description: "Deskripsi diperbarui", businessCategory: "Kreatif" });
  assert.equal((await studio.listProjects({ brandId: firstBrandId }))[0].brandName, "Ruang Kreatif 2026");
  assert.ok((await studio.search("Ruang Kreatif 2026")).some(row => row.id === taskId));

  await studio.setTaskCompleted(taskId, true);
  assert.equal((await studio.getTask(taskId)).completed, true);
  assert.equal((await schedule.get(task.scheduleId)).completed, true);
  assert.equal((await studio.listProjects({ brandId: firstBrandId }))[0].progress, 100);
  await studio.saveTask({ ...await studio.getTask(taskId), completed: false, reminderMinutes: 0 });
  assert.equal(await schedule.get(task.scheduleId), undefined);
  assert.equal((await studio.listProjects({ brandId: firstBrandId }))[0].progress, 0);
  await assert.rejects(studio.deleteProject(projectId), /masih memiliki tugas/);

  const noteId = await studio.saveNote({
    brandId: firstBrandId,
    title: "Strategi konten",
    content: "Ide kampanye\nRencana kuartal"
  });
  assert.equal((await studio.listNotes({ brandId: firstBrandId, query: "kuartal" })).length, 1);
  assert.equal((await studio.listNotes({ brandId: secondBrandId })).length, 0);
  await studio.saveNote({ id: noteId, brandId: firstBrandId, title: "Strategi konten", content: "Isi diperbarui\nRencana kuartal" });
  assert.equal((await studio.listNotes({ brandId: firstBrandId }))[0].content, "Isi diperbarui\nRencana kuartal");

  const image = new Blob(["asset contents"], { type: "image/png" });
  const assetId = await studio.addAsset(firstBrandId, image, { name: "referensi.png", category: "Referensi" });
  const file = await studio.assetFile(assetId);
  assert.equal(file.media.blob.type, "image/png");
  assert.equal(await file.media.blob.text(), "asset contents");
  assert.equal(file.media.ownerStore, "brandAssets");
  assert.equal(file.media.ownerId, assetId);
  await assert.rejects(core.media.delete(file.asset.mediaId), /direferensikan/);
  assert.equal((await studio.listAssets(firstBrandId)).length, 1);
  await assert.rejects(studio.addAsset(firstBrandId, new Blob([""], { type: "text/plain" }), { name: "empty.txt" }), /valid/);

  await studio.setWorkspaceStatus(firstBrandId, "archived");
  assert.equal((await studio.listWorkspaces({ status: "active" })).some(row => row.id === firstBrandId), false);
  await assert.rejects(studio.saveTask({ brandId: firstBrandId, title: "Workspace baca-saja" }), /diarsipkan/);
  await studio.setWorkspaceStatus(firstBrandId, "active");
  assert.equal((await studio.listWorkspaces({ status: "active" })).some(row => row.id === firstBrandId), true);
  assert.equal((await studio.getTask(upcomingTaskId)).brandId, firstBrandId);

  const globalMatches = await core.search("prototipe");
  assert.ok(globalMatches.some(item => item.id === taskId && item.module === "AKIRA Studio"));
  assert.ok((await core.search("Ruang Kreatif 2026")).some(item => item.id === firstBrandId && item.store === "brands"));
  const serviceMatches = await studio.search("identitas");
  assert.ok(serviceMatches.some(item => item.id === projectId));
  const dashboard = await studio.dashboard();
  assert.equal(dashboard.projectCount, 1);
  assert.equal(dashboard.activeTaskCount, 3);
  assert.equal(dashboard.completedTaskCount, 0);
  assert.equal(dashboard.overdueTaskCount, 1);
  assert.equal(dashboard.upcomingTaskCount, 1);
  assert.ok(dashboard.recentActivity.length > 0);

  const reminderTaskId = await studio.saveTask({
    brandId: firstBrandId,
    title: "Agenda tugas",
    dueDate: "2030-04-20",
    dueTime: "14:00",
    reminderMinutes: 5
  });
  const reminderTask = await studio.getTask(reminderTaskId);
  assert.ok(await schedule.get(reminderTask.scheduleId));

  await core.close();
  await core.open();
  assert.equal((await studio.getProject(projectId)).title, "Identitas visual");
  assert.equal((await studio.getTask(taskId)).title, "Buat prototipe");
  assert.equal((await studio.listNotes({ brandId: firstBrandId }))[0].content, "Isi diperbarui\nRencana kuartal");
  assert.equal(await (await studio.assetFile(assetId)).media.blob.text(), "asset contents");

  const backup = await core.backup.create(backupPassphrase);
  await studio.deleteTask(taskId);
  await studio.deleteTask(overdueTaskId);
  await studio.deleteTask(upcomingTaskId);
  await studio.deleteTask(reminderTaskId);
  assert.equal(await schedule.get(reminderTask.scheduleId), undefined);
  await studio.deleteNote(noteId);
  await studio.deleteAsset(assetId);
  await studio.removeWorkspaceLogo(firstBrandId);
  await assert.rejects(studio.assetFile(assetId), /tidak ditemukan/);
  assert.equal(await core.media.get(file.asset.mediaId), undefined);
  assert.equal((await studio.getProject(projectId)).brandId, firstBrandId);
  assert.equal(await studio.deleteProject(projectId), true);
  assert.equal(await studio.getProject(projectId), undefined);
  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  assert.equal((await studio.getTask(taskId)).title, "Buat prototipe");
  assert.ok(await schedule.get(reminderTask.scheduleId));
  assert.equal((await studio.listNotes({ brandId: firstBrandId })).length, 1);
  assert.equal(await (await studio.assetFile(assetId)).media.blob.text(), "asset contents");
  const restoredBrand = await core.entities.get("brands", firstBrandId);
  assert.equal(restoredBrand.name, "Ruang Kreatif 2026");
  assert.equal(await (await core.media.get(backupLogoId)).blob.text(), "logo backup");
});
