const CACHE_PREFIX = "akira-life-shell-";
const CACHE_NAME = `${CACHE_PREFIX}v19`;
const APP_ROOT = new URL("./", self.registration.scope);
const APP_INDEX = new URL("./index.html", APP_ROOT).href;
const ASSETS = [
  APP_INDEX,
  new URL("./style.css", APP_ROOT).href,
  new URL("./core.js", APP_ROOT).href,
  new URL("./vault.js", APP_ROOT).href,
  new URL("./documents.js", APP_ROOT).href,
  new URL("./contacts.js", APP_ROOT).href,
  new URL("./family-tree.js", APP_ROOT).href,
  new URL("./debts.js", APP_ROOT).href,
  new URL("./receivables.js", APP_ROOT).href,
  new URL("./calculator.js", APP_ROOT).href,
  new URL("./notes.js", APP_ROOT).href,
  new URL("./schedule.js", APP_ROOT).href,
  new URL("./studio.js", APP_ROOT).href,
  new URL("./portfolio.js", APP_ROOT).href,
  new URL("./gallery.js", APP_ROOT).href,
  new URL("./zip.min.js", APP_ROOT).href,
  new URL("./universal-backup.js", APP_ROOT).href,
  new URL("./full-backup.js", APP_ROOT).href,
  new URL("./app.js", APP_ROOT).href,
  new URL("./manifest.webmanifest", APP_ROOT).href,
  new URL("./icon-192.png", APP_ROOT).href,
  new URL("./icon-512.png", APP_ROOT).href,
  new URL("./landscape.svg", APP_ROOT).href,
  new URL("./README.md", APP_ROOT).href,
  new URL("./ARCHITECTURE.md", APP_ROOT).href,
  new URL("./DATABASE_SCHEMA.md", APP_ROOT).href,
  new URL("./RECOVERY_GUIDE.md", APP_ROOT).href,
  new URL("./RECOVERY_KIT.md", APP_ROOT).href,
  ...[
    ".github/workflows/pages.yml", ".gitignore", "CHANGELOG.md", "DEVELOPMENT_PROGRESS.md",
    "TESTING.md", "package.json", "package-lock.json", "scripts/build.js",
    "tests/calculator.test.js", "tests/contacts.test.js", "tests/core.test.js", "tests/debts.test.js", "tests/documents.test.js", "tests/family-tree.test.js", "tests/full-backup.test.js", "tests/gallery.test.js", "tests/notes.test.js", "tests/portfolio.test.js", "tests/pwa.test.js", "tests/receivables.test.js", "tests/schedule.test.js", "tests/studio.test.js", "tests/universal-backup.test.js", "tests/vault.test.js",
    "app.js", "calculator.js", "contacts.js", "core.js", "debts.js", "documents.js",
    "family-tree.js", "gallery.js", "full-backup.js", "index.html", "notes.js",
    "portfolio.js", "receivables.js", "schedule.js", "studio.js", "style.css",
    "sw.js", "universal-backup.js", "vault.js", "zip.min.js", "ZIPJS-LICENSE.txt"
  ].map(path => new URL("./recovery-source/" + path, APP_ROOT).href),
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (const asset of ASSETS) {
      const response = await fetch(asset, { cache: "reload" });
      if (!response.ok) throw new Error(`Failed to precache ${asset}: ${response.status}`);
      await cache.put(asset, response);
    }
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  const scopePath = new URL(self.registration.scope).pathname;

  if (request.method !== "GET" || url.origin !== self.location.origin ||
      !url.pathname.startsWith(scopePath)) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => {
      const cached = await caches.match(APP_INDEX);
      if (cached) return cached;
      return new Response("AKIRA LIFE is unavailable offline.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }));
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
