import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../notes.js");

const core = globalThis.AkiraCore;
const notes = globalThis.AkiraNotes.create(core);
const backupPassphrase = "notes backup phrase: restore all";

test("Notes CRUD, folders, categories, filters, sorting, persistence, and backup restore", async () => {
  await core.open();
  await core.migrateLegacy(null);

  const categoryId = await notes.createCategory("Pribadi");
  const folderId = await notes.createFolder("Rencana");
  const firstId = await notes.save({
    title: "Belanja mingguan",
    body: "Beli kopi dan sayur",
    categoryId,
    folderId,
    pinned: true,
    favorite: true
  });
  const secondId = await notes.save({
    title: "Catatan kerja",
    body: "Tindak lanjut rapat",
    categoryId,
    pinned: false,
    favorite: false
  });
  let first = await notes.get(firstId);
  assert.equal(first.title, "Belanja mingguan");
  assert.ok(first.createdAt);
  assert.ok(first.updatedAt);
  assert.equal(first.folderId, folderId);

  const originalCreatedAt = first.createdAt;
  await new Promise(resolve => setTimeout(resolve, 3));
  assert.equal(await notes.save({ ...first, title: "Belanja rumah", body: "Kopi, sayur\nRoti" }), firstId);
  first = await notes.get(firstId);
  assert.equal(first.createdAt, originalCreatedAt);
  assert.notEqual(first.updatedAt, first.createdAt);

  assert.equal((await notes.list({ query: "kopi" })).length, 1);
  assert.equal((await notes.list({ query: "Pribadi" })).length, 2);
  assert.equal((await notes.list({ categoryId })).length, 2);
  assert.equal((await notes.list({ folderId })).length, 1);
  assert.equal((await notes.list({ favoritesOnly: true })).length, 1);
  assert.equal((await notes.list({ pinnedOnly: true })).length, 1);
  assert.deepEqual((await notes.list({ sortBy: "title", direction: "asc" })).map(note => note.title), ["Belanja rumah", "Catatan kerja"]);

  assert.equal(await notes.toggle(secondId, "pinned"), true);
  assert.equal(await notes.toggle(secondId, "favorite"), true);
  assert.equal((await notes.list({ pinnedOnly: true })).length, 2);
  await assert.rejects(notes.toggle(secondId, "unknown"), /tidak dikenal/);
  await assert.rejects(notes.save({ title: " ", body: "" }), /Judul wajib/);
  await assert.rejects(notes.save({ ...first, folderId: "missing-folder" }), /Folder catatan tidak ditemukan/);
  await assert.rejects(notes.createCategory("   "), /wajib diisi/);
  await assert.rejects(notes.createCategory("pribadi"), /sudah ada/);

  const draft = notes.createDraft(first);
  assert.equal(notes.isDraftDirty(draft), false);
  draft.draft.body = "Perubahan belum disimpan";
  assert.equal(notes.isDraftDirty(draft), true);
  notes.markDraftSaved(draft, first);
  assert.equal(notes.isDraftDirty(draft), false);

  assert.ok((await core.search("Belanja rumah")).some(item => item.store === "notes" && item.id === firstId));
  await notes.renameCategory(categoryId, "Kehidupan");
  await notes.renameFolder(folderId, "Perencanaan");
  assert.equal((await notes.list({ query: "Kehidupan" })).length, 2);
  assert.equal((await notes.list()).find(note => note.id === firstId).folderName, "Perencanaan");
  await assert.rejects(notes.deleteCategory(categoryId), /relasi/i);
  await assert.rejects(notes.deleteFolder(folderId), /relasi/i);

  const backup = await core.backup.create(backupPassphrase);
  await core.close();
  await core.open();
  assert.equal((await notes.get(firstId)).body, "Kopi, sayur\nRoti");
  assert.equal((await notes.list({ favoritesOnly: true })).length, 2);

  await notes.delete(firstId);
  await notes.delete(secondId);
  assert.equal(await notes.deleteFolder(folderId), true);
  assert.equal(await notes.deleteCategory(categoryId), true);
  assert.equal((await notes.list()).length, 0);

  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  const restored = await notes.list();
  assert.equal(restored.length, 2);
  assert.equal(restored.find(note => note.id === firstId).body, "Kopi, sayur\nRoti");
  assert.equal(restored.find(note => note.id === firstId).categoryName, "Kehidupan");
  assert.equal(restored.find(note => note.id === firstId).folderName, "Perencanaan");
  core.close();
});
