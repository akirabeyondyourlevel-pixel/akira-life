import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const read = file => fs.readFile(new URL(file, root), "utf8");

test("PWA assets resolve from a GitHub Pages repository subpath", async () => {
  const manifest = JSON.parse(await read("manifest.webmanifest"));
  const html = await read("index.html");
  const css = await read("style.css");
  const worker = await read("sw.js");
  const base = new URL("https://owner.github.io/akira-life/");

  assert.equal(new URL(manifest.start_url, base).pathname, "/akira-life/");
  assert.equal(new URL(manifest.scope, base).pathname, "/akira-life/");
  for (const icon of manifest.icons) {
    assert.ok(await fs.stat(new URL(icon.src, root)));
    assert.equal(new URL(icon.src, base).pathname.startsWith("/akira-life/"), true);
  }
  for (const [, asset] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:https?:|data:|#)/.test(asset)) continue;
    assert.ok(await fs.stat(new URL(asset, root)), `HTML asset missing: ${asset}`);
    assert.equal(new URL(asset, base).pathname.startsWith("/akira-life/"), true, `HTML asset escaped Pages subpath: ${asset}`);
  }
  for (const [, asset] of css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
    assert.ok(!/^https?:/.test(asset), `runtime external CSS asset: ${asset}`);
    assert.ok(await fs.stat(new URL(asset, root)), `CSS asset missing: ${asset}`);
  }
  assert.match(worker, /new URL\("\.\/core\.js", APP_ROOT\)/);
});

test("service worker precaches the subpath shell and falls back to the app offline", async () => {
  const workerSource = await read("sw.js");
  const handlers = {};
  const cacheEntries = new Map();
  const origin = "https://owner.github.io";
  const scope = `${origin}/akira-life/`;
  const cache = {
    put: async (key, response) => cacheEntries.set(typeof key === "string" ? key : key.url, response.clone())
  };
  const cacheNames = new Set(["akira-life-shell-v17", "akira-life-shell-v20", "other-app-cache"]);
  const caches = {
    open: async name => { cacheNames.add(name); return cache; },
    match: async key => cacheEntries.get(typeof key === "string" ? key : key.url),
    keys: async () => [...cacheNames],
    delete: async key => cacheNames.delete(key)
  };
  let offline = false;
  const self = {
    registration: { scope },
    location: { origin },
    clients: { claim: async () => {} },
    addEventListener: (name, handler) => { handlers[name] = handler; }
  };
  const context = {
    self, caches, URL, Response, console,
    fetch: async input => {
      if (offline) throw new Error("offline");
      const requestUrl = new URL(typeof input === "string" ? input : input.url);
      assert.equal(requestUrl.pathname.startsWith("/akira-life/"), true, "precache request must remain within Pages subpath");
      return new Response(`asset:${requestUrl.pathname}`, { status: 200 });
    }
  };
  vm.createContext(context);
  vm.runInContext(workerSource, context);

  let install;
  handlers.install({ waitUntil: promise => { install = promise; } });
  await install;
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/core.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/documents.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/contacts.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/family-tree.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/debts.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/receivables.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/calculator.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/notes.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/schedule.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/studio.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/portfolio.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/gallery.js")));\n  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/zip.min.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/universal-backup.js")));
  assert.ok([...cacheEntries.keys()].some(url => url.endsWith("/akira-life/RECOVERY_KIT.md")));

  let activate;
  handlers.activate({ waitUntil: promise => { activate = promise; } });
  await activate;
  assert.deepEqual(await caches.keys(), ["akira-life-shell-v20", "other-app-cache"]);
  offline = true;
  let navigation;
  handlers.fetch({
    request: { method: "GET", url: `${scope}notes`, mode: "navigate" },
    respondWith: promise => { navigation = promise; }
  });
  assert.equal(await (await navigation).text(), "asset:/akira-life/index.html");
});



test("Profile settings use modern action icons and back buttons use SVG controls", async () => {
 const app = await read("app.js"); const css = await read("style.css");
 assert.match(app, /const PROFILE_ICONS =/); assert.match(app, /profile-option-icon tone-theme/);
 assert.match(app, /profile-option-copy/); assert.match(css, /\.profile-option-icon/);
 assert.match(css, /\.profile-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});

test("Beranda bottom navigation returns to the home dashboard", async () => {
  const html = await read("index.html");
  const app = await read("app.js");
  assert.match(html, /<button class="nav-item active" data-tab="home"/);
  assert.match(html, /brand-mark/);
  assert.match(html, /class="nav-icon"/);
  assert.match(app, /module-icon-\$\{item\[1\]\}/);
  assert.match(app, /function appIcon\(name, className = ""\)/);
  assert.match(app, /document\.addEventListener\("click", event => \{[\s\S]*?target\.closest\('\[data-tab="home"\]'\)[\s\S]*?showHome\(\);[\s\S]*?\}, true\);/);
  assert.match(app, /function showHome\(skipDiscardConfirmation = false\)/);
  assert.match(app, /document\.getElementById\("main"\)\.classList\.remove\("hidden"\);[\s\S]*?document\.getElementById\("view"\)\.classList\.add\("hidden"\);/);
  assert.match(app, /button\.dataset\.tab === "home"/);
});

test("Android Back closes modal first, then returns from module to home", async () => {
  const app = await read("app.js");
  assert.match(app, /function installBackNavigation\(\)/);
  assert.match(app, /window\.addEventListener\("popstate"/);
  assert.match(app, /if \(!modal\.classList\.contains\("hidden"\)\)\s*\{\s*closeModal\(\);\s*return;/);
  assert.match(app, /if \(!view\.classList\.contains\("hidden"\)\)\s*\{[\s\S]*?showHome\(true\);/);
  assert.match(app, /history\.pushState\(\{ akiraLifeModal: true/);
  assert.match(app, /history\.replaceState\(\{ akiraLifeHome: true \}/);
  assert.match(app, /event\.key !== "Escape"/);
});
