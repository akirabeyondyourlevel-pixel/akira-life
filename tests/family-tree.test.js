import test from "node:test";
process.env.TZ = "Asia/Jakarta";
import assert from "node:assert/strict";
import { File } from "node:buffer";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../family-tree.js");

const core = globalThis.AkiraCore;
const family = globalThis.AkiraFamilyTree.create(core);
const backupPassphrase = "family backup phrase: restore all";
const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);

test("Family Tree CRUD, photos, relationships, layout, deletion, and backup restore", async () => {
  await core.open();
  await core.migrateLegacy(null);

  await assert.rejects(family.save({ name: " " }), /Nama lengkap wajib/);
  await assert.rejects(family.save({ name: "Invalid date", birthDate: "2025-02-30" }), /Tanggal lahir/);
  await assert.rejects(family.save({ name: "Invalid status", status: "unknown" }), /Status hidup/);
  await assert.rejects(
    family.save({ name: "Bad photo", photo: new File(["not an image"], "portrait.png") }),
    family.errors.InvalidFamilyPhotoError
  );
  assert.equal((await family.list()).members.length, 0);

  const fatherPhoto = new File([pngHeader], "father.png", { type: "image/png" });
  const fatherId = await family.save({
    name: "Budi Santoso",
    gender: "male",
    birthDate: "1950-01-02",
    birthPlace: "Yogyakarta",
    notes: "Kakek dari pihak ayah",
    photo: fatherPhoto
  });
  const motherId = await family.save({
    name: "Sari Santoso",
    gender: "female",
    birthDate: "1952-05-04"
  });
  const childId = await family.save({ name: "Dewi Santoso", gender: "female", birthDate: "1980-03-07" });
  const partnerId = await family.save({ name: "Andi Wijaya", gender: "male", birthDate: "1979-08-09" });
  const grandchildId = await family.save({ name: "Raka Wijaya", gender: "male", birthDate: "2008-11-12" });
  const siblingId = await family.save({ name: "Rina Santoso", gender: "female", birthDate: "1983-05-06" });
  const deceasedId = await family.save({
    name: "Mira",
    status: "alive",
    birthDate: "1940-01-01",
    deathDate: "2020-02-03"
  });

  assert.equal(new Set([fatherId, motherId, childId, partnerId, grandchildId, siblingId, deceasedId]).size, 7);
  assert.equal((await family.get(deceasedId)).status, "deceased");
  assert.ok((await family.get(fatherId)).createdAt);
  const fatherPhotoData = await family.getPhoto(fatherId);
  assert.ok(fatherPhotoData.blob instanceof Blob);
  assert.equal(await fatherPhotoData.blob.text(), await fatherPhoto.text());
  const storedPhoto = await core.media.get(fatherPhotoData.mediaId);
  assert.equal(storedPhoto.ownerStore, "familyMembers");
  assert.equal(storedPhoto.ownerId, fatherId);
  await assert.rejects(core.media.delete(storedPhoto.id), /direferensikan/);

  const fatherRelation = await family.saveRelation({ kind: "child", memberId: fatherId, relatedId: childId });
  const motherRelation = await family.saveRelation({ kind: "child", memberId: motherId, relatedId: childId });
  const spouseRelation = await family.saveRelation({ kind: "spouse", memberId: fatherId, relatedId: motherId });
  const childSpouseRelation = await family.saveRelation({ kind: "spouse", memberId: childId, relatedId: partnerId });
  const grandchildRelation = await family.saveRelation({ kind: "child", memberId: childId, relatedId: grandchildId });
  await family.saveRelation({ kind: "child", memberId: fatherId, relatedId: siblingId });
  await family.saveRelation({ kind: "child", memberId: motherId, relatedId: siblingId });
  assert.equal((await core.entities.get("familyRelations", fatherRelation)).fromId, fatherId);
  assert.equal((await core.entities.get("familyRelations", grandchildRelation)).toId, grandchildId);

  await assert.rejects(
    family.saveRelation({ kind: "child", memberId: fatherId, relatedId: childId }),
    /sudah tercatat/
  );
  await assert.rejects(
    family.saveRelation({ kind: "spouse", memberId: motherId, relatedId: fatherId }),
    /sudah tercatat/
  );
  await assert.rejects(family.saveRelation({ kind: "parent", memberId: fatherId, relatedId: fatherId }), /dirinya sendiri/);
  await assert.rejects(family.saveRelation({ kind: "spouse", memberId: childId, relatedId: fatherId }), /leluhur atau keturunan/);
  await assert.rejects(family.saveRelation({ kind: "spouse", memberId: childId, relatedId: siblingId }), /Saudara kandung/);
  await assert.rejects(
    family.saveRelation({ kind: "parent", memberId: fatherId, relatedId: grandchildId }),
    /siklus/
  );
  await assert.rejects(family.saveRelation({ kind: "spouse", memberId: fatherId, relatedId: "missing-member" }), /harus sudah tersimpan/);

  const { members, relations } = await family.list({ query: "yogyakarta" });
  assert.deepEqual(members.map(member => member.id), [fatherId]);
  assert.equal(relations.length, 7);
  assert.ok((await core.search("Yogyakarta")).some(item => item.store === "familyMembers" && item.id === fatherId));
  assert.equal((await family.list({ status: "deceased" })).members.length, 1);
  const layout = family.layout(await core.entities.list("familyMembers"), await core.entities.list("familyRelations"));
  assert.equal(layout.positions.get(fatherId).generation, 0);
  assert.equal(layout.positions.get(motherId).generation, 0);
  assert.notEqual(layout.positions.get(fatherId).x, layout.positions.get(motherId).x);
  assert.equal(layout.positions.get(childId).generation, 1);
  assert.equal(layout.positions.get(grandchildId).generation, 2);
  assert.ok(layout.edges.some(edge => edge.id === spouseRelation && edge.type === "spouse"));
  assert.equal(layout.positions.size, 7);
  assert.ok(layout.width > 0 && layout.height > 0);
  const childConnections = await family.relationships(childId);
  assert.ok(childConnections.some(item => item.person.id === fatherId && item.role === "parent"));
  assert.ok(childConnections.some(item => item.person.id === partnerId && item.role === "spouse"));
  assert.ok(childConnections.some(item => item.person.id === siblingId && item.role === "sibling"));
  const grandchildConnections = await family.relationships(grandchildId);
  assert.ok(grandchildConnections.some(item => item.person.id === fatherId && item.role === "grandparent"));

  await core.close();
  await core.open();
  assert.equal((await family.get(childId)).name, "Dewi Santoso");
  assert.equal(await (await family.getPhoto(fatherId)).blob.text(), await fatherPhoto.text());
  assert.ok(await core.entities.get("familyRelations", fatherRelation));

  const updatedPhoto = new File([pngHeader, new Uint8Array([5])], "father-new.png", { type: "image/png" });
  await family.save({ ...(await family.get(fatherId)), name: "Budi Santoso Wijaya", photo: updatedPhoto });
  const updatedFather = await family.get(fatherId);
  assert.equal(updatedFather.name, "Budi Santoso Wijaya");
  assert.equal(await core.media.get(storedPhoto.id), undefined);
  assert.equal(await (await family.getPhoto(fatherId)).blob.text(), await updatedPhoto.text());
  await family.save({ ...updatedFather, removePhoto: true });
  assert.equal(await core.media.get(updatedFather.photoMediaId), undefined);
  assert.equal(await family.getPhoto(fatherId), null);
  await family.save({ ...updatedFather, photo: updatedPhoto });
  const restoredPhotoMember = await family.get(fatherId);
  assert.ok(restoredPhotoMember.photoMediaId);
  assert.equal(await (await family.getPhoto(fatherId)).blob.text(), await updatedPhoto.text());
  const newPhotoId = restoredPhotoMember.photoMediaId;

  await family.saveRelation({ id: childSpouseRelation, kind: "child", memberId: childId, relatedId: partnerId });
  assert.equal((await core.entities.get("familyRelations", childSpouseRelation)).type, "parent");
  await family.saveRelation({ id: childSpouseRelation, kind: "spouse", memberId: childId, relatedId: partnerId });
  assert.equal(await family.removeRelation(childSpouseRelation), true);
  assert.equal(await family.get(partnerId) !== undefined, true);
  assert.equal(await core.entities.get("familyRelations", childSpouseRelation), undefined);
  await family.saveRelation({ kind: "spouse", memberId: childId, relatedId: partnerId });

  const backup = await core.backup.create(backupPassphrase);
  assert.equal(await family.delete(fatherId), true);
  assert.equal(await family.get(fatherId), undefined);
  assert.equal(await core.media.get(newPhotoId), undefined);
  assert.equal((await core.entities.list("familyRelations")).some(row => row.fromId === fatherId || row.toId === fatherId), false);
  assert.equal(await family.delete(fatherId), false);

  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  assert.equal((await family.get(fatherId)).name, "Budi Santoso Wijaya");
  assert.equal(await (await family.getPhoto(fatherId)).blob.text(), await updatedPhoto.text());
  assert.ok((await core.entities.get("familyRelations", spouseRelation)));
  assert.ok((await core.entities.get("familyRelations", fatherRelation)));
  assert.equal((await family.layout(await core.entities.list("familyMembers"), await core.entities.list("familyRelations"))).positions.size, 7);

  assert.equal(await family.delete(deceasedId), true);
  assert.equal(await family.get(deceasedId), undefined);
  await core.close();
});
