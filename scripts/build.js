import { mkdir, copyFile, readFile, stat } from "node:fs/promises";
import { resolve, basename } from "node:path";

const root = resolve(import.meta.dirname, "..");
const output = resolve(root, "dist");
const assets = [
  "index.html", "style.css", "core.js", "vault.js", "documents.js", "contacts.js",
  "family-tree.js", "debts.js", "receivables.js", "calculator.js", "notes.js",
  "schedule.js", "studio.js", "portfolio.js", "gallery.js", "universal-backup.js",
  "app.js", "sw.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "landscape.svg",
  "README.md", "ARCHITECTURE.md", "DATABASE_SCHEMA.md", "RECOVERY_GUIDE.md", "RECOVERY_KIT.md"
];

await mkdir(output, { recursive: true });
for (const asset of assets) {
  const source = resolve(root, asset);
  const details = await stat(source);
  if (!details.isFile()) throw new Error(`Build asset is not a file: ${asset}`);
  await copyFile(source, resolve(output, basename(asset)));
}

const html = await readFile(resolve(output, "index.html"), "utf8");
for (const [, asset] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (/^(?:https?:|data:|#)/.test(asset)) continue;
  await stat(resolve(output, asset));
}
console.log(`Production shell built to ${output} (${assets.length} assets).`);
