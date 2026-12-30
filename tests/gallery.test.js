import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../gallery.js");

const core = globalThis.AkiraCore;
const gallery = globalThis.AkiraGallery.create(core);
const password = "GalleryPass123";
const replacementPassword = "NewGallery456";

function png(name = "family.png") {
  const file = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])], { type: "image/png" });
  Object.defineProperties(file, { name: { value: name }, lastModified: { value: new Date(2026, 5, 10).getTime() } });
  return file;
}

function video(name = "clip.mp4") {
  const file = new Blob([new Uint8Array([0, 0, 0, 16, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d, 0, 0, 0, 0])], { type: "video/mp4" });
  Object.defineProperties(file, { name: { value: name }, lastModified: { value: new Date(2026, 5, 11).getTime() } });
  return file;
}

test("Gallery encrypts media, locks, supports albums/favorites, survives reopen, and rotates password", async () => {
  await core.open();
  await core.migrateLegacy(null);
  assert.deepEqual(await gallery.securityStatus(), { configured: false, unlocked: false });
  await assert.rejects(gallery.setup("allletters"), /minimal satu huruf dan satu angka/);
  await gallery.setup(password);

  const firstId = await gallery.upload(png());
  const secondId = await gallery.upload(video());
  const firstStored = await core.media.get(firstId);
  assert.equal(firstStored.blob.type, "application/octet-stream");
  assert.equal(firstStored.gallery.encrypted, true);
  assert.equal(firstStored.gallery.originalMimeType, "image/png");
  assert.equal(firstStored.gallery.originalSize, 12);
  assert.equal(firstStored.blob.size, 28);
  assert.notDeepEqual(new Uint8Array(await firstStored.blob.arrayBuffer()), new Uint8Array(await png().arrayBuffer()));
  assert.equal(await (await gallery.preview(firstId)).blob.type, "image/png");
  assert.equal(await (await gallery.preview(secondId)).blob.type, "video/mp4");
  assert.equal((await gallery.list({ type: "photos" })).length, 1);
  assert.equal((await gallery.list({ type: "videos" })).length, 1);
  assert.equal((await gallery.list({ query: "family" })).length, 1);
  assert.ok((await core.search("family")).some(item => item.store === "galleryMedia" && item.id === firstId));
  await assert.rejects(gallery.upload(Object.assign(new Blob([new Uint8Array(12)], { type: "image/png" }), { name: "broken.png" })), /rusak|signature/);
  await assert.rejects(gallery.upload(Object.assign(new Blob(["not supported"], { type: "text/plain" }), { name: "note.txt" })), /format/i);

  const firstAlbumId = await gallery.createAlbum("Keluarga");
  const secondAlbumId = await gallery.createAlbum("Kenangan");
  await assert.rejects(gallery.createAlbum("keluarga"), /sudah digunakan/);
  await gallery.setAlbumMembership(firstId, firstAlbumId, true);
  await gallery.setAlbumMembership(firstId, secondAlbumId, true);
  assert.equal((await gallery.list({ albumId: firstAlbumId }))[0].id, firstId);
  assert.equal((await gallery.list({ albumId: secondAlbumId }))[0].id, firstId);
  await assert.rejects(core.media.delete(firstId), /direferensikan/);
  await assert.rejects(core.entities.delete("albums", firstAlbumId), /relasi/i);
  assert.equal(await gallery.renameAlbum(firstAlbumId, "Keluarga besar"), true);
  assert.equal((await gallery.list({ query: "Keluarga besar" })).length, 1);
  assert.equal(await gallery.toggleFavorite(firstId), true);
  assert.equal((await gallery.list({ favoritesOnly: true })).length, 1);
  const storageInfo = await gallery.storageInfo();
  assert.equal(storageInfo.galleryBytes, 28);

  const oldCipher = await core.media.get(firstId);
  await gallery.changePassword(replacementPassword);
  const newCipher = await core.media.get(firstId);
  assert.notEqual(newCipher.gallery.iv, oldCipher.gallery.iv);
  gallery.lock();
  await assert.rejects(gallery.list(), /sandi internal|salah/i);
  await assert.rejects(gallery.unlock(password), gallery.GalleryUnlockError);
  await gallery.unlock(replacementPassword);
  assert.equal(await (await gallery.preview(firstId)).blob.type, "image/png");

  await core.close();
  await core.open();
  gallery.lock();
  await gallery.unlock(replacementPassword);
  assert.equal(await (await gallery.preview(secondId)).blob.type, "video/mp4");
  const result = await gallery.remove(firstId);
  assert.equal(result, true);
  assert.equal(await core.media.get(firstId), undefined);
  assert.equal((await gallery.list({ albumId: secondAlbumId })).length, 0);

  await gallery.deleteAlbum(firstAlbumId);
  assert.ok(await core.media.get(secondId));
  assert.equal(await gallery.deleteAlbum(secondAlbumId), true);
  assert.ok(await core.media.get(secondId));
  assert.equal(await gallery.removeMany([secondId, secondId]).then(result => result.deleted.length), 1);
  assert.equal((await gallery.list()).length, 0);
  core.close();
});

test("Gallery reports storage quota failures without discarding existing media", async () => {
  await core.open();
  await core.migrateLegacy(null);
  const wrapper = {
    ...core,
    media: {
      ...core.media,
      put: async () => {
        const error = new Error("quota full");
        error.name = "QuotaExceededError";
        throw error;
      }
    }
  };
  const service = globalThis.AkiraGallery.create(wrapper);
  await service.unlock(replacementPassword);
  await assert.rejects(service.upload(png("quota.png")), error => error.name === "QuotaExceededError");
  assert.equal((await core.media.list()).filter(item => item.gallery?.encrypted).length, 0);
  core.close();
});
