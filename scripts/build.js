import { mkdir, copyFile, readFile, stat } from "node:fs/promises";
import { resolve, basename } from "node:path";

const root = resolve(import.meta.dirname, "..");
const output = resolve(root, "dist");
const assets = [
  "index.html", "style.css", "core.js", "vault.js", "documents.js", "contacts.js",
  "family-tree.js", "debts.js", "receivables.js", "calculator.js", "notes.js",
  "schedule.js", "studio.js", "portfolio.js", "gallery.js", "zip.min.js", "universal-backup.js", "full-backup.js",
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

const recoveryFiles = [
  "recovery-source-pages.yml", ".gitignore", "ARCHITECTURE.md", "CHANGELOG.md",
  "DATABASE_SCHEMA.md", "DEVELOPMENT_PROGRESS.md", "README.md", "RECOVERY_GUIDE.md",
  "RECOVERY_KIT.md", "TESTING.md", "app.js", "calculator.js", "contacts.js", "core.js",
  "debts.js", "documents.js", "family-tree.js", "gallery.js", "full-backup.js",
  "index.html", "landscape.svg", "manifest.webmanifest", "notes.js", "package.json",
  "package-lock.json", "portfolio.js", "receivables.js", "schedule.js", "studio.js",
  "style.css", "sw.js", "universal-backup.js", "vault.js", "icon-192.png", "icon-512.png",
  "scripts/build.js", "zip.min.js", "ZIPJS-LICENSE.txt", "tests/calculator.test.js", "tests/contacts.test.js", "tests/core.test.js", "tests/debts.test.js", "tests/documents.test.js", "tests/family-tree.test.js", "tests/full-backup.test.js", "tests/gallery.test.js", "tests/notes.test.js", "tests/portfolio.test.js", "tests/pwa.test.js", "tests/receivables.test.js", "tests/schedule.test.js", "tests/studio.test.js", "tests/universal-backup.test.js", "tests/vault.test.js"
];
for (const path of recoveryFiles) {
  const destination = resolve(output, "recovery-source", path);
  await mkdir(resolve(destination, ".."), { recursive: true });
  const sourcePath = path === "recovery-source-pages.yml" ? ".github/workflows/pages.yml" : path;
  await copyFile(resolve(root, sourcePath), destination);
}
console.log(`Production shell built to ${output} (${assets.length} assets + ${recoveryFiles.length} recovery source files).`);
