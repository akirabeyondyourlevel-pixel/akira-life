import test from "node:test";
import assert from "node:assert/strict";
import { File } from "node:buffer";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../documents.js");

const core = globalThis.AkiraCore;
const documents = globalThis.AkiraDocuments.create(core);
const backupPassphrase = "documents backup phrase: restore all";

test("Documents upload, Blob persistence, preview, search, folder/category CRUD, and backup restore", async () => {
  await core.open();
  await core.migrateLegacy(null);

  const categoryId = await documents.createCategory("Kontrak");
  const rootFolderId = await documents.createFolder("Keuangan");
  const childFolderId = await documents.createFolder("2026", rootFolderId);
  const pdfFile = new File(["%PDF-1.7\ncontract fixture"], "contract.pdf", { type: "application/pdf" });
  const textFile = new File(["Catatan dokumen"], "notes.txt", { type: "text/plain" });
  const officeFile = new File([new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2, 3])], "sheet.xlsx");

  await assert.rejects(
    documents.upload(new File(["binary"], "unsupported.zip")),
    documents.errors.UnsupportedDocumentError
  );
  await assert.rejects(
    documents.upload(new File(["not a PDF"], "broken.pdf")),
    documents.errors.CorruptDocumentError
  );
  assert.equal((await documents.list()).length, 0);

  const pdfId = await documents.upload(pdfFile, { categoryId, folderId: rootFolderId });
  const textId = await documents.upload(textFile, { folderId: childFolderId });
  const officeId = await documents.upload(officeFile, { categoryId });
  let pdf = await documents.get(pdfId);
  assert.equal(pdf.name, "contract.pdf");
  assert.equal(pdf.size, pdfFile.size);
  assert.equal(pdf.mimeType, "application/pdf");
  assert.ok(pdf.uploadedAt);

  let file = await documents.getFile(pdfId);
  assert.ok(file.blob instanceof Blob);
  assert.equal(await file.blob.text(), await pdfFile.text());
  const rawMedia = await core.media.get(pdf.mediaId);
  assert.ok(rawMedia.blob instanceof Blob);
  assert.equal(rawMedia.blob.size, pdfFile.size);
  assert.equal(rawMedia.ownerStore, "documents");
  assert.equal(rawMedia.ownerId, pdfId);
  assert.equal((await documents.preview(pdfId)).kind, "pdf");
  assert.equal((await documents.preview(textId)).text, "Catatan dokumen");
  assert.equal((await documents.preview(officeId)).kind, "download");

  await documents.update(pdfId, { name: "Contract final.pdf", categoryId, folderId: childFolderId });
  pdf = await documents.get(pdfId);
  assert.equal(pdf.name, "Contract final.pdf");
  assert.equal(pdf.folderId, childFolderId);
  assert.equal((await core.media.get(pdf.mediaId)).name, "Contract final.pdf");
  await assert.rejects(documents.rename(pdfId, "Contract final.docx"), /Ekstensi file tidak dapat diubah/);
  await assert.rejects(documents.move(pdfId, "unknown-folder"), /Folder tujuan tidak ditemukan/);

  assert.equal((await documents.list({ query: "contract final", categoryId })).length, 1);
  assert.equal((await documents.list({ query: "Kontrak" })).length, 2);
  assert.equal((await documents.list({ folderId: childFolderId })).length, 2);
  assert.equal((await documents.list({ folderId: "__root__" })).length, 1);
  const bySize = await documents.list({ sortBy: "size", direction: "asc" });
  assert.deepEqual(bySize.map(item => item.size), [...bySize.map(item => item.size)].sort((a, b) => a - b));
  assert.ok((await core.search("Contract final")).some(item => item.store === "documents" && item.id === pdfId));

  await documents.renameFolder(rootFolderId, "Keuangan pribadi");
  await documents.renameCategory(categoryId, "Kontrak legal");
  let rows = await documents.list();
  assert.equal(rows.find(item => item.id === pdfId).folderName, "2026");
  assert.equal(rows.find(item => item.id === pdfId).categoryName, "Kontrak legal");
  await assert.rejects(documents.deleteFolder(rootFolderId), /relasi/i);
  await assert.rejects(documents.deleteCategory(categoryId), /relasi/i);
  await assert.rejects(documents.createFolder("   "), /wajib diisi/);

  const quotaError = new core.errors.StorageQuotaError(new Error("test quota"));
  const quotaService = globalThis.AkiraDocuments.create({
    ...core,
    media: { ...core.media, put: async () => { throw quotaError; } }
  });
  await assert.rejects(
    quotaService.upload(new File(["Quota data"], "quota.txt")),
    error => error === quotaError
  );
  assert.equal((await documents.list()).some(item => item.name === "quota.txt"), false);

  await core.close();
  await core.open();
  assert.equal(await (await documents.getFile(pdfId)).blob.text(), await pdfFile.text());

  const backup = await core.backup.create(backupPassphrase);
  await assert.rejects(documents.deleteFolder(rootFolderId), /relasi/i);
  assert.equal(await documents.delete(pdfId), true);
  assert.equal(await core.entities.get("documents", pdfId), undefined);
  assert.equal(await core.media.get(pdf.mediaId), undefined);
  assert.equal(await documents.delete(textId), true);
  assert.equal(await documents.delete(officeId), true);
  assert.equal(await documents.deleteFolder(childFolderId), true);
  assert.equal(await documents.deleteFolder(rootFolderId), true);
  assert.equal(await documents.deleteCategory(categoryId), true);
  assert.equal((await documents.list()).length, 0);

  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  rows = await documents.list();
  assert.equal(rows.length, 3);
  const restoredPdf = rows.find(item => item.id === pdfId);
  assert.equal(restoredPdf.name, "Contract final.pdf");
  assert.equal(restoredPdf.folderId, childFolderId);
  assert.equal(restoredPdf.categoryName, "Kontrak legal");
  assert.equal(await (await documents.getFile(pdfId)).blob.text(), await pdfFile.text());
  assert.equal((await documents.preview(textId)).text, "Catatan dokumen");

  const mediaBeforeCorruption = await core.media.get(restoredPdf.mediaId);
  const brokenBytes = new Uint8Array(await mediaBeforeCorruption.blob.arrayBuffer());
  brokenBytes[0] = 0x21;
  await core.media.put(new Blob([brokenBytes], { type: restoredPdf.mimeType }), mediaBeforeCorruption);
  await assert.rejects(documents.preview(pdfId), documents.errors.CorruptDocumentError);

  core.close();
});
