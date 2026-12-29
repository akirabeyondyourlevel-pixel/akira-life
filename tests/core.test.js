import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
const core = globalThis.AkiraCore;

const vaultPassphrase = "vault password for core tests";
const backupPassphrase = "backup password for core tests";
let recoveryCode;

test("IndexedDB migration, vault encryption, CRUD, media, backup, rollback, and reopen", async t => {
  await core.open();

  await t.test("migrates the legacy state and encrypts Personal Vault rows", async () => {
    ({ recoveryCode } = await core.vault.setup(vaultPassphrase));
    const legacy = {
      records: {
        "Data Pribadi": [{ id: "private-1", title: "NIK", body: "123456789", created: 1 }],
        Catatan: [{ id: "note-1", title: "Migrated note", body: "kept", created: 2 }]
      },
      settings: { name: "Ayu", hidden: [], order: ["Catatan"], dark: false },
      activity: [
        { title: "Migrated note", module: "Catatan", created: 2 },
        { title: "NIK", module: "Data Pribadi", created: 1 }
      ]
    };
    assert.deepEqual(await core.migrateLegacy(legacy), { migrated: true, alreadyComplete: false });
    assert.deepEqual(await core.migrateLegacy(legacy), { migrated: false, alreadyComplete: true });

    core.vault.lock();
    const state = await core.loadApplicationState();
    assert.equal(state.records.Catatan[0].body, "kept");
    assert.equal(state.settings.name, "Ayu");
    assert.equal(state.records["Data Pribadi"], undefined);
    assert.equal(state.activity.find(item => item.module === "Data Pribadi").title, "Data pribadi diperbarui");

    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(core.DB_NAME);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const encryptedRow = await new Promise((resolve, reject) => {
      const request = db.transaction("records").objectStore("records").get("private-1");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    assert.equal(encryptedRow.encrypted, true);
    assert.equal("title" in encryptedRow, false);
    assert.equal(JSON.stringify(encryptedRow).includes("123456789"), false);
    db.close();

    await assert.rejects(core.records.list("Data Pribadi"), core.errors.VaultLockedError);
    await assert.rejects(core.vault.unlock("wrong passphrase value"), core.errors.VaultUnlockError);
    await core.vault.unlock(vaultPassphrase);
    assert.equal((await core.records.list("Data Pribadi"))[0].title, "NIK");
  });

  await t.test("supports CRUD, family relation constraints, and Blob media", async () => {
    await core.records.put({ id: "note-1", module: "Catatan", title: "Updated note", body: "persisted", created: 2 });
    assert.equal((await core.records.get("note-1")).title, "Updated note");
    assert.equal((await core.records.list("Catatan")).length, 1);

    for (const id of ["person-a", "person-b", "person-c"]) {
      await core.entities.put("familyMembers", { id, name: id });
    }
    await core.entities.put("familyRelations", { id: "rel-ab", type: "parent", fromId: "person-a", toId: "person-b" });
    await core.entities.put("familyRelations", { id: "rel-bc", type: "parent", fromId: "person-b", toId: "person-c" });
    await assert.rejects(core.entities.put("familyRelations", { id: "rel-ca", type: "parent", fromId: "person-c", toId: "person-a" }), /siklus/);
    await assert.rejects(core.entities.delete("familyMembers", "person-b"), /relasi/i);
    await core.entities.put("folders", { id: "folder-a", name: "A" });
    await core.entities.put("folders", { id: "folder-b", name: "B", parentId: "folder-a" });
    await assert.rejects(core.entities.put("folders", { id: "folder-a", name: "A", parentId: "folder-b" }), /siklus/);

    await core.entities.put("contacts", { id: "contact-1", name: "Rani", email: "rani@example.test" });
    await core.entities.put("brands", { id: "brand-1", name: "AKIRA SCENT" });
    await core.entities.put("products", { id: "product-1", brandId: "brand-1", name: "Product" });
    await assert.rejects(core.entities.delete("brands", "brand-1"), /relasi/i);
    await assert.rejects(core.entities.put("products", { id: "product-invalid", brandId: "missing", name: "Invalid" }), /tidak ditemukan/);
    await core.entities.put("debts", { id: "debt-1", name: "Lender" });
    await core.entities.put("payments", { id: "payment-1", accountType: "debt", accountId: "debt-1", amount: 12500, date: "2026-01-01" });
    await assert.rejects(core.entities.delete("debts", "debt-1"), /relasi/i);
    const mediaBlob = new Blob(["image payload"], { type: "image/png" });
    const mediaId = await core.media.put(mediaBlob, { name: "portrait.png", ownerStore: "contacts", ownerId: "contact-1" });
    const media = await core.media.get(mediaId);
    assert.equal(media.blob.type, "image/png");
    assert.equal(await media.blob.text(), "image payload");
    assert.equal((await core.media.list({ ownerId: "contact-1" })).length, 1);
    const referencedMediaId = await core.media.put(new Blob(["portrait"], { type: "image/png" }), {
      name: "referenced.png", ownerStore: "contacts", ownerId: "contact-1"
    });
    await core.entities.put("contacts", { id: "contact-1", name: "Rani", photoMediaId: referencedMediaId });
    await assert.rejects(core.media.delete(referencedMediaId), /referensikan/);
    await core.entities.put("contacts", { id: "contact-1", name: "Rani" });
    assert.equal(await core.media.delete(referencedMediaId), true);
    assert.equal(await core.records.delete("note-1", "Catatan"), true);
    assert.equal(await core.records.get("note-1"), undefined);

    const legacyImport = await core.backup.prepareLegacyRestore({
      records: {
        "Data Pribadi": [{ id: "private-from-json", title: "NPWP", body: "secret legacy", created: 3 }],
        Catatan: [{ id: "note-from-json", title: "Legacy JSON", body: "imported", created: 4 }]
      },
      settings: { name: "Rani", hidden: [], order: ["Catatan"], dark: false },
      activity: []
    });
    await core.backup.restoreLegacy(legacyImport);
    assert.equal((await core.records.list("Data Pribadi")).find(row => row.id === "private-from-json").body, "secret legacy");
    assert.equal((await core.entities.get("contacts", "contact-1")).name, "Rani");
    assert.equal(await (await core.media.get(mediaId)).blob.text(), "image payload");
  });

  await t.test("encrypted backup includes media, rejects corruption, and restores atomically", async () => {
    await core.records.put({ id: "note-backup", module: "Catatan", title: "Before backup", body: "original", created: 5 });
    const backup = await core.backup.create(backupPassphrase);
    assert.ok(backup.size > 100);
    assert.equal(new TextDecoder().decode(await backup.slice(0, 8).arrayBuffer()), "AKIRABKP");

    await core.records.put({ id: "note-backup", module: "Catatan", title: "After backup", body: "changed", created: 5 });
    await assert.rejects(core.backup.prepareRestore(backup, "incorrect backup password"), core.errors.BackupPasswordError);
    const damaged = new Blob([await backup.slice(0, backup.size - 1).arrayBuffer(), new Uint8Array([0])]);
    await assert.rejects(core.backup.prepareRestore(damaged, backupPassphrase));
    assert.equal((await core.records.get("note-backup")).title, "After backup");

    const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
    assert.equal(prepared.media.length, 1);
    assert.deepEqual(Object.keys(prepared.stores).sort(), core.STORE_NAMES.filter(name => name !== "media").sort());
    await core.backup.restore(prepared);
    assert.equal((await core.records.get("note-backup")).title, "Before backup");
    assert.equal(await (await core.media.get(prepared.media[0].id)).blob.text(), "image payload");
    assert.equal((await core.entities.get("products", "product-1")).brandId, "brand-1");
    assert.equal((await core.entities.get("familyRelations", "rel-ab")).toId, "person-b");
    assert.equal((await core.entities.get("payments", "payment-1")).amount, 12500);
    assert.equal((await core.settings.get("app")).value.name, "Rani");

    const beforeFailure = await core.records.get("note-backup");
    await assert.rejects(core.backup.restore({ format: "broken" }), core.errors.BackupFormatError);
    assert.deepEqual(await core.records.get("note-backup"), beforeFailure);
    const orphanedReference = {
      ...prepared,
      stores: {
        ...prepared.stores,
        familyRelations: [],
        documents: [{ id: "document-orphan", mediaId: "missing-media" }]
      }
    };
    await assert.rejects(core.backup.restore(orphanedReference), /media yang tidak ada/);
    assert.deepEqual(await core.records.get("note-backup"), beforeFailure);
    const settingsBefore = await core.settings.get("app");
    const transactionFailure = {
      ...prepared,
      stores: {
        ...prepared.stores,
        settings: prepared.stores.settings.map(row => ({ ...row, unsupported: () => {} }))
      }
    };
    await assert.rejects(core.backup.restore(transactionFailure));
    assert.deepEqual(await core.records.get("note-backup"), beforeFailure);
    assert.deepEqual(await core.settings.get("app"), settingsBefore);
  });

  await t.test("supports recovery, passphrase reset, and persistence after reopen", async () => {
    core.vault.lock();
    await core.vault.unlockWithRecovery(recoveryCode);
    await core.vault.resetPassphrase(recoveryCode, "replacement vault passphrase");
    core.vault.lock();
    await assert.rejects(core.vault.unlock(vaultPassphrase), core.errors.VaultUnlockError);
    await core.vault.unlock("replacement vault passphrase");
    assert.equal((await core.records.list("Data Pribadi"))[0].body, "secret legacy");

    core.vault.lock();
    core.close();
    await core.open();
    assert.equal((await core.records.get("note-backup")).title, "Before backup");
    assert.equal((await core.entities.get("contacts", "contact-1")).name, "Rani");
    const reopenedMedia = await core.media.list();
    assert.equal(await (await core.media.get(reopenedMedia[0].id)).blob.text(), "image payload");
  });
});
