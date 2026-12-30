import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../studio.js");
await import("../portfolio.js");

const core = globalThis.AkiraCore;
const portfolio = globalThis.AkiraPortfolio.create(core);
const studio = globalThis.AkiraStudio.create(core);
const backupPassphrase = "portfolio backup phrase: restore all";
const png = () => new Blob([
  new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
], { type: "image/png" });

test("Portfolio CRUD, categories, links, media Blob, Studio relations, persistence, search, and backup restore", async () => {
  await core.open();
  await core.migrateLegacy(null);

  const categoryId = await portfolio.createCategory("Desain");
  await assert.rejects(portfolio.createCategory("desain"), /sudah ada/);
  const otherCategoryId = await portfolio.createCategory("Fotografi");
  const brandId = await studio.saveWorkspace({ name: "Ruang Visual", businessCategory: "Kreatif" });
  const otherBrandId = await studio.saveWorkspace({ name: "Ruang Lain", businessCategory: "Jasa" });
  const projectId = await studio.saveProject({
    brandId,
    title: "Identitas visual",
    category: "Desain",
    status: "active",
    priority: "medium",
    startDate: "2025-01-01",
    deadline: "2025-03-01"
  });

  const firstId = await portfolio.save({
    title: "Identitas AKIRA",
    description: "Sistem identitas visual untuk brand",
    categoryId,
    date: "2025-02-01",
    status: "completed",
    tags: ["brand", "desain", "Brand"],
    links: [{ label: "Website", url: "https://example.com/akira" }],
    projectId
  });
  const first = await portfolio.get(firstId);
  assert.equal(first.brandId, brandId);
  assert.equal(first.projectId, projectId);
  assert.equal(first.brandName, "Ruang Visual");
  assert.equal(first.projectName, "Identitas visual");
  assert.deepEqual(first.tags, ["brand", "desain"]);
  assert.equal(first.links[0].url, "https://example.com/akira");
  assert.ok(first.createdAt);
  await assert.rejects(portfolio.save({
    title: "Tautan berbahaya",
    date: "2025-02-01",
    links: [{ label: "Tidak aman", url: "javascript:alert(1)" }]
  }), /HTTP atau HTTPS/);
  await assert.rejects(portfolio.save({ title: "Tanggal rusak", date: "2025-02-30" }), /tidak valid/);
  await assert.rejects(portfolio.save({
    title: "Proyek beda brand", date: "2025-02-01", brandId: otherBrandId, projectId
  }), /brand yang sama/);

  const secondId = await portfolio.save({
    title: "Foto Produk",
    description: "Koleksi foto",
    categoryId: otherCategoryId,
    date: "2024-12-05",
    status: "published",
    tags: ["produk", "foto"],
    brandId: otherBrandId
  });
  assert.equal((await portfolio.list({ query: "Desain" })).length, 1);
  assert.equal((await portfolio.list({ query: "brand" })).length, 1);
  assert.equal((await portfolio.list({ categoryId: otherCategoryId })).length, 1);
  assert.equal((await portfolio.list({ status: "published" })).map(row => row.id).join(), secondId);
  assert.deepEqual((await portfolio.list({ sortBy: "oldest" })).map(row => row.id), [secondId, firstId]);
  assert.deepEqual((await portfolio.list({ sortBy: "title" })).map(row => row.title), ["Foto Produk", "Identitas AKIRA"]);
  assert.ok((await core.search("brand")).some(row => row.store === "portfolioItems" && row.id === firstId));
  await assert.rejects(portfolio.deleteCategory(categoryId), /relasi/i);

  await portfolio.save({
    ...first,
    title: "Identitas AKIRA 2025",
    description: "Deskripsi diperbarui",
    status: "published"
  });
  assert.equal((await portfolio.get(firstId)).title, "Identitas AKIRA 2025");
  await portfolio.renameCategory(categoryId, "Visual");
  assert.equal((await portfolio.list({ query: "Visual" })).length, 1);
  assert.ok((await core.search("Visual")).some(row => row.store === "portfolioItems" && row.id === firstId));
  assert.equal(await portfolio.toggle(firstId, "favorite"), true);
  assert.equal(await portfolio.toggle(firstId, "pinned"), true);
  assert.equal((await portfolio.list({ favoritesOnly: true })).length, 1);
  assert.equal((await portfolio.list({ pinnedOnly: true })).length, 1);
  await assert.rejects(portfolio.toggle(firstId, "unknown"), /tidak valid/);

  const imageId = await portfolio.addMedia(firstId, png());
  const image = await core.media.get(imageId);
  assert.ok(image.blob instanceof Blob);
  assert.equal(image.mimeType, "image/png");
  assert.equal(image.ownerStore, "portfolioItems");
  assert.equal(image.ownerId, firstId);
  assert.ok((await portfolio.get(firstId)).mediaIds.includes(imageId));
  assert.equal(await image.blob.slice(0, 8).arrayBuffer().then(buffer => new Uint8Array(buffer)[0]), 0x89);
  await portfolio.setCover(firstId, imageId);
  assert.equal((await portfolio.get(firstId)).thumbnailMediaId, imageId);
  await assert.rejects(core.media.delete(imageId), /direferensikan/);
  await assert.rejects(core.entities.delete("portfolioItems", firstId), /relasi/i);
  await assert.rejects(portfolio.setCover(secondId, imageId), /Cover harus/);
  await assert.rejects(portfolio.addMedia(firstId, new Blob(["broken"], { type: "image/png" })), /signature-nya rusak/);
  await assert.rejects(portfolio.addMedia(firstId, new Blob(["script"], { type: "image/svg+xml" })), /tidak didukung/);

  const textId = await portfolio.addMedia(firstId, new Blob(["project notes"], { type: "text/plain" }));
  assert.equal((await core.media.get(textId)).blob.type, "text/plain");
  await assert.rejects(studio.deleteProject(projectId), /ditautkan ke karya Portofolio/);
  const summary = await portfolio.dashboard();
  assert.equal(summary.total, 2);
  assert.equal(summary.favoriteCount, 1);
  assert.equal(summary.pinnedCount, 1);
  assert.equal(summary.byCategory.find(row => row.name === "Visual").count, 1);
  assert.equal(summary.latest[0].id, firstId);
  assert.equal(summary.favorites[0].id, firstId);

  const backup = await core.backup.create(backupPassphrase);
  await core.close();
  await core.open();
  assert.equal((await portfolio.get(firstId)).title, "Identitas AKIRA 2025");
  assert.equal(await (await core.media.get(imageId)).blob.slice(0, 8).arrayBuffer().then(buffer => new Uint8Array(buffer)[0]), 0x89);
  assert.equal(await (await core.media.get(textId)).blob.text(), "project notes");

  await portfolio.removeMedia(firstId, imageId);
  assert.equal((await portfolio.get(firstId)).thumbnailMediaId, "");
  assert.equal(await core.media.get(imageId), undefined);
  assert.equal(await portfolio.remove(firstId), true);
  assert.equal(await core.media.get(textId), undefined);
  assert.equal(await studio.deleteProject(projectId), true);
  assert.equal(await portfolio.remove(secondId), true);
  assert.equal(await portfolio.deleteCategory(categoryId), true);
  assert.equal(await portfolio.deleteCategory(otherCategoryId), true);
  assert.equal((await portfolio.list()).length, 0);

  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  const restored = await portfolio.get(firstId);
  assert.equal(restored.title, "Identitas AKIRA 2025");
  assert.equal(restored.categoryName, "Visual");
  assert.equal(restored.thumbnailMediaId, imageId);
  assert.equal(restored.media.length, 2);
  assert.equal(await (await core.media.get(textId)).blob.text(), "project notes");
  assert.equal((await studio.getProject(projectId)).title, "Identitas visual");
  core.close();
});
