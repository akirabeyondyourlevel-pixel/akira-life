import test from "node:test";
process.env.TZ = "Asia/Jakarta";
import assert from "node:assert/strict";
import { File } from "node:buffer";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../contacts.js");

const core = globalThis.AkiraCore;
const contacts = globalThis.AkiraContacts.create(core);
const backupPassphrase = "contacts backup phrase: restore all";
const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);

test("Contacts CRUD, validation, categories, favorite/search, photo Blob, and backup restore", async () => {
  await core.open();
  await core.migrateLegacy(null);

  const categoryId = await contacts.createCategory("Keluarga");
  await assert.rejects(contacts.createCategory("keluarga"), /sudah ada/);
  await assert.rejects(contacts.save({ name: " " }), /Nama lengkap wajib/);
  await assert.rejects(contacts.save({ name: "Invalid email", email: "not-an-email" }), /Format email/);
  await assert.rejects(contacts.save({ name: "Invalid phone", phone: "12" }), /6–20 digit/);
  await assert.rejects(contacts.save({ name: "Invalid date", birthday: "2025-02-30" }), /Tanggal lahir/);
  await assert.rejects(
    contacts.save({ name: "Bad photo", photo: new File(["not an image"], "portrait.png") }),
    contacts.errors.InvalidContactPhotoError
  );
  assert.equal((await contacts.list()).length, 0);

  const firstPhoto = new File([pngHeader], "rani.png", { type: "image/png" });
  const raniId = await contacts.save({
    name: "Rani Putri",
    phone: "+62 812-3456-789",
    email: "Rani@example.test",
    address: "Bandung",
    birthday: "1992-06-15",
    company: "AKIRA",
    notes: "Teman sekolah",
    categoryId,
    favorite: true,
    photo: firstPhoto
  });
  let rani = await contacts.get(raniId);
  assert.equal(rani.name, "Rani Putri");
  assert.equal(rani.email, "rani@example.test");
  assert.equal(rani.phone, "+62 812-3456-789");
  assert.equal(rani.categoryId, categoryId);
  assert.equal(rani.favorite, true);
  assert.ok(rani.createdAt);
  assert.ok(rani.photoMediaId);

  let photo = await contacts.getPhoto(raniId);
  assert.ok(photo.blob instanceof Blob);
  assert.equal(await photo.blob.text(), await firstPhoto.text());
  const storedPhoto = await core.media.get(rani.photoMediaId);
  assert.ok(storedPhoto.blob instanceof Blob);
  assert.equal(storedPhoto.ownerStore, "contacts");
  assert.equal(storedPhoto.ownerId, raniId);
  await assert.rejects(core.media.delete(rani.photoMediaId), /direferensikan/);

  assert.equal((await contacts.list({ query: "rani" })).length, 1);
  assert.equal((await contacts.list({ query: "8123456789" })).length, 1);
  assert.equal((await contacts.list({ query: "example.test" })).length, 1);
  assert.equal((await contacts.list({ query: "keluarga", categoryId })).length, 1);
  assert.equal((await contacts.list({ favoritesOnly: true })).length, 1);
  assert.equal((await contacts.list({ favoritesOnly: true, categoryId: "missing" })).length, 0);
  assert.equal((await core.search("rani@example.test")).some(item => item.store === "contacts" && item.id === raniId), true);
  await new Promise(resolve => setTimeout(resolve, 5));
  const secondId = await contacts.save({
    name: "Ayu Zahra",
    phone: "0812-1111-222",
    email: "ayu@example.test"
  });

  const links = contacts.links(rani);
  assert.equal(links.phone, "tel:+628123456789");
  assert.equal(links.whatsapp, "https://wa.me/628123456789");
  assert.equal(links.email, "mailto:rani@example.test");
  await assert.rejects(contacts.save({ name: "Duplicate phone", phone: "0812 3456 789" }), /nomor telepon tersebut sudah ada/);
  await assert.rejects(contacts.save({ name: "Duplicate email", email: "RANI@example.test" }), /email tersebut sudah ada/);

  const replacementPhoto = new File([pngHeader, new Uint8Array([5])], "rani-new.png", { type: "image/png" });
  const createdAt = rani.createdAt;
  const editedId = await contacts.save({
    ...rani,
    name: "Rani Putri Wijaya",
    phone: "0812 3456 789",
    email: "rani@example.test",
    photo: replacementPhoto
  });
  assert.equal(editedId, raniId);
  rani = await contacts.get(raniId);
  assert.equal(rani.name, "Rani Putri Wijaya");
  assert.equal(rani.createdAt, createdAt);
  assert.notEqual(rani.photoMediaId, storedPhoto.id);
  assert.equal(await core.media.get(storedPhoto.id), undefined);
  assert.equal(await (await contacts.getPhoto(raniId)).blob.text(), await replacementPhoto.text());

  await assert.rejects(contacts.deleteCategory(categoryId), /relasi/i);
  assert.equal(await contacts.renameCategory(categoryId, "Keluarga dekat"), true);
  assert.equal((await contacts.list({ query: "keluarga dekat" })).length, 1);
  assert.equal((await contacts.list({ sortBy: "name", direction: "asc" }))[0].name, "Ayu Zahra");
  assert.equal((await contacts.list({ sortBy: "createdAt", direction: "desc" }))[0].id, secondId);
  assert.equal(await contacts.toggleFavorite(raniId), false);
  assert.equal((await contacts.list({ favoritesOnly: true })).length, 0);
  assert.equal(await contacts.toggleFavorite(raniId), true);

  const quotaError = new core.errors.StorageQuotaError(new Error("test quota"));
  const quotaContacts = globalThis.AkiraContacts.create({
    ...core,
    media: { ...core.media, put: async () => { throw quotaError; } }
  });
  await assert.rejects(quotaContacts.save({
    name: "Quota contact",
    photo: new File([pngHeader], "quota.png")
  }), error => error === quotaError);
  assert.equal((await contacts.list()).some(contact => contact.name === "Quota contact"), false);

  const photoId = rani.photoMediaId;
  assert.equal(await contacts.save({ ...rani, removePhoto: true }), raniId);
  assert.equal(await core.media.get(photoId), undefined);
  assert.equal(await contacts.getPhoto(raniId), null);
  rani = await contacts.get(raniId);
  await contacts.save({ ...rani, photo: replacementPhoto });
  rani = await contacts.get(raniId);

  await core.close();
  await core.open();
  assert.equal((await contacts.get(raniId)).name, "Rani Putri Wijaya");
  assert.equal(await (await contacts.getPhoto(raniId)).blob.text(), await replacementPhoto.text());

  const backup = await core.backup.create(backupPassphrase);
  assert.equal(await contacts.delete(raniId), true);
  assert.equal(await contacts.delete(secondId), true);
  assert.equal(await core.entities.get("contacts", raniId), undefined);
  assert.equal(await core.media.get(rani.photoMediaId), undefined);
  assert.equal(await contacts.deleteCategory(categoryId), true);
  assert.equal((await contacts.list()).length, 0);

  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  const restored = await contacts.get(raniId);
  const restoredSecond = await contacts.get(secondId);
  assert.equal(restored.name, "Rani Putri Wijaya");
  assert.equal(restoredSecond.name, "Ayu Zahra");
  assert.equal((await contacts.list({ sortBy: "name", direction: "asc" }))[0].name, "Ayu Zahra");
  assert.equal(restored.categoryId, categoryId);
  assert.equal(await (await contacts.getPhoto(raniId)).blob.text(), await replacementPhoto.text());
  assert.equal((await contacts.categories()).find(category => category.id === categoryId).name, "Keluarga dekat");

  core.close();
});
