import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
globalThis.document = { baseURI: new URL("../", import.meta.url).href };
globalThis.fetch = async url => {
  let path = fileURLToPath(url).replace("/recovery-source/", "/");
  if (path.endsWith("/recovery-source-pages.yml")) path = path.replace(/recovery-source-pages\.yml$/, ".github/workflows/pages.yml");
  return new Response(await readFile(path), {
    status: 200,
    headers: { "Content-Type": "text/markdown; charset=utf-8" }
  });
};
await import("../core.js");
await import("../gallery.js");
await import("../zip.min.js");
await import("../universal-backup.js");

const core = globalThis.AkiraCore;
const gallery = globalThis.AkiraGallery.create(core);
const universal = globalThis.AkiraUniversalBackup.create(core, gallery);
const galleryPassword = "GalleryPass123";
const archivePassword = "ArchivePass123!";

function namedImage() {
  const file = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])], { type: "image/jpeg" });
  Object.defineProperties(file, { name: { value: "private-photo.jpg" }, lastModified: { value: new Date(2026, 6, 1).getTime() } });
  return file;
}

test("Universal ZIP is readable, hash-validated, preserves stores/relations/media, and restores atomically", async () => {
  await core.open();
  await core.migrateLegacy(null);
  await core.entities.put("contacts", { id: "contact-universal", name: "Backup contact", email: "local@example.test" });
  const contactBlob = new Blob(["contact attachment"], { type: "text/plain" });
  const contactMediaId = await core.media.put(contactBlob, {
    id: "contact-media-universal", name: "attachment.txt", ownerStore: "contacts", ownerId: "contact-universal"
  });
  await core.entities.put("contacts", { id: "contact-universal", name: "Backup contact", photoMediaId: contactMediaId });
  await core.records.put({ id: "universal-note", module: "Catatan", title: "ZIP note", body: "source data", created: 3 });
  await core.vault.setup("VaultPass123!");
  await core.records.put({ id: "universal-vault-item", module: "Data Pribadi", title: "Vault plaintext check", secret: "private-data", created: 4 });
  await gallery.setup(galleryPassword);
  const galleryMediaId = await gallery.upload(namedImage());
  const albumId = await gallery.createAlbum("Archive album");
  await gallery.setAlbumMembership(galleryMediaId, albumId, true);

  const vaultRecords = await core.records.list("Data Pribadi");
  const { blob, manifest } = await universal.exportZip({ password: archivePassword, galleryPassword, vaultRecords });
  assert.equal(manifest.format, universal.FORMAT);
  assert.ok(blob.size > 200);
  assert.deepEqual([...new Uint8Array(await blob.slice(0, 4).arrayBuffer())], [0x50, 0x4b, 0x03, 0x04]);
  const physicalReader = new zip.ZipReader(new zip.BlobReader(blob), { useWebWorkers: false });
  const physicalEntries = await physicalReader.getEntries();
  assert.ok(physicalEntries.length > 0 && physicalEntries.every(entry => entry.filename.startsWith("AKIRA_LIFE_BACKUP/")));
  await physicalReader.close();
  const entries = await universal.readZip(blob, archivePassword);
  assert.ok(entries.has("database/contacts.json"));
  assert.ok(entries.has("database/records.json"));
  assert.ok(entries.has("database/media-index.json"));
  assert.ok(entries.has("schema.json"));
  assert.ok(entries.has("README.txt"));
  assert.ok(entries.has("recovery-kit/RECOVERY_KIT.md"));
  assert.ok(entries.has("source/core.js"));
  assert.ok(entries.has("source/zip.min.js"));
  const readableRecords = JSON.parse(new TextDecoder().decode(entries.get("database/records.json")));
  assert.equal(readableRecords.find(row => row.id === "universal-vault-item").secret, "private-data");
  const readableVault = JSON.parse(new TextDecoder().decode(entries.get("database/personal-vault.json")));
  assert.equal(readableVault[0].title, "Vault plaintext check");
  await assert.rejects(universal.readZip(blob, "WrongArchive123!"), /kata sandi ZIP salah atau arsip rusak/i);
  const mediaIndex = JSON.parse(new TextDecoder().decode(entries.get("database/media-index.json")));
  const galleryIndex = mediaIndex.find(item => item.id === galleryMediaId);
  assert.equal(galleryIndex.decryptedForUniversalArchive, true);
  const plaintextPath = manifest.files.find(file => file.mediaId === galleryMediaId).path;
  assert.equal(entries.get(plaintextPath).byteLength, namedImage().size);
  assert.deepEqual([...entries.get(plaintextPath).slice(0, 3)], [0xff, 0xd8, 0xff]);

  const prepared = await universal.prepareRestore(blob, { password: archivePassword, galleryPassword });
  assert.equal(prepared.mediaCount, 2);
  assert.equal(prepared.snapshot.stores.contacts.find(row => row.id === "contact-universal").photoMediaId, contactMediaId);
  const restoredGalleryMedia = prepared.snapshot.media.find(item => item.id === galleryMediaId);
  assert.equal(restoredGalleryMedia.gallery.encrypted, true);
  assert.equal(restoredGalleryMedia.size, namedImage().size + 16);
  await assert.rejects(universal.prepareRestore(blob, { password: "WrongArchive123!", galleryPassword }), /kata sandi ZIP salah atau arsip rusak/i);

  await core.records.put({ id: "universal-note", module: "Catatan", title: "Changed after backup", body: "new", created: 3 });
  await gallery.remove(galleryMediaId);
  assert.equal((await core.records.get("universal-note")).title, "Changed after backup");
  await core.backup.restore(prepared.snapshot);
  assert.equal((await core.records.get("universal-note")).title, "ZIP note");
  assert.equal((await core.entities.get("albums", albumId)).mediaIds[0], galleryMediaId);
  assert.equal(await (await core.media.get(contactMediaId)).blob.text(), "contact attachment");
  gallery.lock();
  await gallery.unlock(galleryPassword);
  assert.equal(await (await gallery.preview(galleryMediaId)).blob.size, namedImage().size);

  const damaged = blob.slice(0, blob.size - 10, "application/zip");
  await assert.rejects(universal.prepareRestore(damaged, { password: archivePassword, galleryPassword }));
  assert.equal((await core.records.get("universal-note")).title, "ZIP note");
  core.close();
});
