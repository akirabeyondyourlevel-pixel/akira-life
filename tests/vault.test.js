import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../vault.js");

const core = globalThis.AkiraCore;
const vault = globalThis.AkiraVault.create(core);
const vaultPassphrase = "vault test phrase: safe storage";
const backupPassphrase = "backup test phrase: safe restore";

test("Personal Vault categories, custom types, encrypted CRUD, search, favorites, lock, and backup restore", async () => {
  await core.open();
  await core.vault.setup(vaultPassphrase);
  await core.migrateLegacy({
    records: { "Data Pribadi": [{ id: "legacy-vault-row", title: "Kartu lama", body: "Dari migrasi", created: 1 }] },
    settings: { name: "", banner: "default", hidden: [], order: ["Data Pribadi"], dark: false },
    activity: []
  });

  const config = await vault.config();
  assert.equal(await vault.get(globalThis.AkiraVault.CONFIG_ID), undefined);
  await assert.rejects(vault.save({
    id: globalThis.AkiraVault.CONFIG_ID,
    categoryId: "lainnya",
    typeId: "type-lainnya",
    fields: { title: "Overwrite config" }
  }), /tidak dapat ditimpa/);
  assert.deepEqual(config.categories.map(category => category.name), [
    "Identitas", "NIK", "NPWP", "Rekening Bank", "Kartu",
    "Token Listrik", "WiFi", "E-money", "Cicilan", "Lainnya"
  ]);
  assert.equal(config.types.length, 10);
  const migrated = await vault.get("legacy-vault-row");
  assert.equal(migrated.title, "Kartu lama");
  assert.equal(migrated.fields.detail, "Dari migrasi");
  assert.equal(await vault.delete("legacy-vault-row"), true);

  const customCategory = await vault.createCategory("Asuransi");
  assert.equal(customCategory.name, "Asuransi");
  const customType = await vault.createType(customCategory.id, "Polis", ["Nomor polis", "Nama tertanggung"]);
  const titleField = customType.fields.find(field => field.key === "title");
  const policyField = customType.fields.find(field => field.label === "Nomor polis");
  const holderField = customType.fields.find(field => field.label === "Nama tertanggung");
  assert.ok(titleField?.required);

  await assert.rejects(vault.createCategory("Asuransi"), /sudah digunakan/);
  await assert.rejects(vault.createType("missing-category", "Invalid", []), /tidak ditemukan/);
  await assert.rejects(vault.createType(customCategory.id, "Polis", []), /sudah ada/);
  await assert.rejects(vault.save({
    categoryId: customCategory.id,
    typeId: customType.id,
    fields: { [titleField.key]: "", [policyField.key]: "x", [holderField.key]: "Ayu" }
  }), /wajib diisi/);

  const sensitiveValue = "POLICY-SECRET-9081";
  const recordId = await vault.save({
    categoryId: customCategory.id,
    typeId: customType.id,
    fields: {
      [titleField.key]: "Polis keluarga",
      [policyField.key]: sensitiveValue,
      [holderField.key]: "Ayu"
    }
  });
  let record = await vault.get(recordId);
  assert.equal(record.title, "Polis keluarga");
  assert.equal(record.fields[policyField.key], sensitiveValue);
  assert.equal((await vault.list()).length, 1);
  assert.match(await vault.formatForCopy(record, "Asuransi", "Polis"), /Nomor polis: POLICY-SECRET-9081/);
  assert.equal((await vault.search("secret-9081")).length, 1);
  assert.equal((await vault.search("", { categoryId: customCategory.id })).length, 1);
  assert.equal((await vault.search("", { favoritesOnly: true })).length, 0);

  const database = await new Promise((resolve, reject) => {
    const request = indexedDB.open(core.DB_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const storedRows = await new Promise((resolve, reject) => {
    const request = database.transaction("records").objectStore("records").getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const storedRecord = storedRows.find(row => row.id === recordId);
  const storedConfig = storedRows.find(row => row.id === globalThis.AkiraVault.CONFIG_ID);
  assert.equal(storedRecord.encrypted, true);
  assert.equal(storedConfig.encrypted, true);
  assert.equal(JSON.stringify(storedRecord).includes(sensitiveValue), false);
  assert.equal(JSON.stringify(storedConfig).includes("Asuransi"), false);
  assert.equal("title" in storedRecord, false);
  database.close();

  assert.equal(await vault.toggleFavorite(recordId), true);
  assert.equal((await vault.search("", { favoritesOnly: true })).length, 1);
  record = await vault.get(recordId);
  const updatedId = await vault.save({
    ...record,
    fields: { ...record.fields, [holderField.key]: "Ayu Pratama" }
  });
  assert.equal(updatedId, recordId);
  assert.equal((await vault.get(recordId)).fields[holderField.key], "Ayu Pratama");
  assert.equal((await vault.search("Ayu Pratama")).length, 1);

  const backup = await core.backup.create(backupPassphrase);
  assert.equal(await vault.delete(recordId), true);
  assert.equal(await vault.get(recordId), undefined);
  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  assert.equal(core.vault.isUnlocked(), false);
  await assert.rejects(vault.config(), core.errors.VaultLockedError);
  await core.vault.unlock(vaultPassphrase);
  assert.equal((await vault.get(recordId)).fields[policyField.key], sensitiveValue);
  assert.equal((await vault.config()).categories.some(category => category.name === "Asuransi"), true);

  assert.equal(await vault.delete(recordId), true);
  assert.equal(await vault.delete(recordId), false);
  await core.vault.lock();
  await assert.rejects(vault.list(), core.errors.VaultLockedError);
  await assert.rejects(vault.search("secret"), core.errors.VaultLockedError);

  core.close();
});
