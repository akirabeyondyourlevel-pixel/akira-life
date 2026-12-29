const MODULES = [
  ["Data Pribadi", "♙"], ["Dokumen", "▤"], ["Kontak", "♧"], ["Pohon Keluarga", "♣"],
  ["Utang", "▤"], ["Piutang", "▣"], ["Kalkulator", "⌗"], ["Catatan", "▧"],
  ["Jadwal", "▦"], ["AKIRA Studio", "✧"], ["Portofolio", "▱"], ["Galeri", "▧"]
];
const LEGACY_KEY = "akira-life-lite-v1";
const PRIVATE_MODULE = "Data Pribadi";
const storage = globalThis.AkiraCore;
const blank = () => ({
  records: {},
  settings: { name: "", banner: "default", hidden: [], order: MODULES.map(item => item[0]), dark: false, language: "id" },
  activity: []
});
let db = blank();
let activeModule = null;
let booting = false;
let isReady = false;

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function toast(message) {
  const element = document.getElementById("toast");
  element.textContent = message;
  element.classList.add("show");
  setTimeout(() => element.classList.remove("show"), 2800);
}

function reportError(error) {
  console.error("AKIRA LIFE operation failed", error);
  if (error?.name === "StorageQuotaError" || error?.name === "QuotaExceededError") {
    toast("Penyimpanan perangkat penuh. Hapus sebagian data/media lalu coba lagi.");
  } else if (error?.name === "VaultUnlockError") {
    toast(error.message);
  } else {
    toast(error?.message || "Operasi gagal. Data yang tersimpan tidak diubah.");
  }
}

function dateLabel() {
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "short", year: "numeric" }).format(new Date());
}

function updateHeader() {
  document.getElementById("greeting").textContent = `Halo${db.settings.name ? `, ${db.settings.name}` : ""} 👋`;
  document.getElementById("today").textContent = dateLabel();
  document.getElementById("summaryDate").textContent = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date());
  document.body.classList.toggle("dark", Boolean(db.settings.dark));
}

function allRecords() {
  return Object.entries(db.records)
    .filter(([module]) => module !== PRIVATE_MODULE)
    .flatMap(([module, rows]) => (rows || []).map(row => ({ ...row, module })));
}

function renderHome() {
  const grid = document.getElementById("moduleGrid");
  grid.replaceChildren();
  const order = db.settings.order?.length ? db.settings.order : MODULES.map(item => item[0]);
  order.filter(name => !db.settings.hidden.includes(name)).forEach(name => {
    const item = MODULES.find(candidate => candidate[0] === name);
    if (!item) return;
    const button = document.createElement("button");
    button.className = "module";
    button.innerHTML = `<span class="module-icon">${item[1]}</span><span>${esc(name)}</span>`;
    button.onclick = () => openModule(name);
    grid.append(button);
  });

  const today = new Date().toISOString().slice(0, 10);
  document.getElementById("scheduleCount").textContent = (db.records.Jadwal || []).filter(row => row.date === today).length;
  document.getElementById("reminderCount").textContent = (db.records.Pengingat || []).filter(row => row.date === today).length;
  document.getElementById("debtCount").textContent = (db.records.Utang || []).filter(row => row.status !== "Lunas").length;
  const recent = allRecords().sort((a, b) => b.created - a.created).slice(0, 4);
  document.getElementById("recentList").innerHTML = recent.length
    ? recent.map(row => `<div class="recent-item"><div><strong>${esc(row.title)}</strong><small>${esc(row.module)} · ${new Date(row.created).toLocaleDateString("id-ID")}</small></div></div>`).join("")
    : '<div class="empty">Belum ada aktivitas. Mulai tambahkan data.</div>';
}

async function reloadState() {
  db = await storage.loadApplicationState();
  db.settings = { ...blank().settings, ...db.settings };
  updateHeader();
  renderHome();
}

async function askForNewVaultPassphrase() {
  const passphrase = await requestSecret("Siapkan Personal Vault", "Kata sandi baru", { confirmation: true });
  if (passphrase === null) return false;
  const { recoveryCode } = await storage.vault.setup(passphrase);
  await showRecoveryCode(recoveryCode);
  return true;
}

function requestSecret(title, label, options = {}) {
  return new Promise(resolve => {
    document.getElementById("modalTitle").textContent = title;
    const body = document.getElementById("modalBody");
    body.replaceChildren();
    const form = document.createElement("form");
    const field = document.createElement("div");
    field.className = "field";
    const passwordLabel = document.createElement("label");
    passwordLabel.textContent = label;
    const input = document.createElement("input");
    input.type = "password";
    input.autocomplete = options.confirmation ? "new-password" : "current-password";
    input.required = true;
    input.minLength = options.minLength || 10;
    input.maxLength = 1024;
    passwordLabel.htmlFor = "secretInput";
    input.id = "secretInput";
    field.append(passwordLabel, input);
    form.append(field);
    let confirmationInput;
    if (options.confirmation) {
      const confirmField = document.createElement("div");
      confirmField.className = "field";
      const confirmLabel = document.createElement("label");
      confirmLabel.textContent = "Ulangi kata sandi";
      confirmationInput = document.createElement("input");
      confirmationInput.type = "password";
      confirmationInput.autocomplete = "new-password";
      confirmationInput.required = true;
      confirmationInput.minLength = input.minLength;
      confirmationInput.maxLength = 1024;
      confirmationInput.id = "secretConfirmation";
      confirmLabel.htmlFor = confirmationInput.id;
      confirmField.append(confirmLabel, confirmationInput);
      form.append(confirmField);
    }
    const actions = document.createElement("div");
    actions.className = "action-row";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "secondary";
    cancel.textContent = "Batal";
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "primary";
    submit.textContent = "Lanjutkan";
    actions.append(cancel, submit);
    form.append(actions);

    const closeButton = document.getElementById("closeModal");
    const modal = document.getElementById("modal");
    const oldCloseHandler = closeButton.onclick;
    const oldModalHandler = modal.onclick;
    let finished = false;
    const finish = value => {
      if (finished) return;
      finished = true;
      input.value = "";
      if (confirmationInput) confirmationInput.value = "";
      body.replaceChildren();
      closeModal();
      closeButton.onclick = oldCloseHandler;
      modal.onclick = oldModalHandler;
      resolve(value);
    };
    cancel.onclick = () => finish(null);
    closeButton.onclick = () => finish(null);
    modal.onclick = event => {
      if (event.target.id === "modal") finish(null);
    };
    form.onsubmit = event => {
      event.preventDefault();
      if (options.confirmation && input.value !== confirmationInput.value) {
        toast("Kata sandi tidak cocok.");
        return;
      }
      finish(input.value);
    };
    body.append(form);
    openModal();
    input.focus();
  });
}

function showRecoveryCode(recoveryCode) {
  return new Promise(resolve => {
    document.getElementById("modalTitle").textContent = "Simpan kunci pemulihan Vault";
    document.getElementById("modalBody").replaceChildren();
    const warning = document.createElement("p");
    warning.className = "muted";
    warning.textContent = "Kunci ini hanya ditampilkan sekali. Simpan di tempat offline yang aman; kehilangan kata sandi dan kunci pemulihan membuat data tidak dapat dipulihkan.";
    const value = document.createElement("textarea");
    value.className = "searchbox";
    value.readOnly = true;
    value.rows = 3;
    value.value = recoveryCode;
    const actions = document.createElement("div");
    actions.className = "action-row";
    const copy = document.createElement("button");
    copy.className = "secondary";
    copy.textContent = "Salin kunci";
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(recoveryCode);
        toast("Kunci pemulihan disalin.");
      } catch (error) {
        value.select();
        reportError(error);
      }
    };
    const done = document.createElement("button");
    done.className = "primary";
    done.textContent = "Saya sudah menyimpannya";
    const closeButton = document.getElementById("closeModal");
    const modal = document.getElementById("modal");
    const oldCloseHandler = closeButton.onclick;
    const oldModalHandler = modal.onclick;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      value.value = "";
      document.getElementById("modalBody").replaceChildren();
      closeModal();
      closeButton.onclick = oldCloseHandler;
      modal.onclick = oldModalHandler;
      resolve();
    };
    done.onclick = finish;
    closeButton.onclick = () => toast("Simpan kunci pemulihan sebelum melanjutkan.");
    modal.onclick = event => {
      if (event.target.id === "modal") toast("Simpan kunci pemulihan sebelum melanjutkan.");
    };
    actions.append(copy, done);
    document.getElementById("modalBody").append(warning, value, actions);
    openModal();
  });
}

async function ensureVaultUnlocked() {
  const status = await storage.vault.status();
  if (!status.configured) return askForNewVaultPassphrase();
  if (status.unlocked) return true;
  const passphrase = await requestSecret("Buka Personal Vault", "Kata sandi vault");
  if (passphrase === null) return false;
  await storage.vault.unlock(passphrase);
  return true;
}

async function migrateLegacyData() {
  if (await storage.migration.isLegacyComplete()) {
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch (error) {
      console.error("Legacy plaintext copy could not be removed", error);
      toast("Data sudah dimigrasikan, tetapi salinan lama di browser belum terhapus.");
    }
    return;
  }
  let legacy = null;
  let hadLegacy = false;
  const legacyText = localStorage.getItem(LEGACY_KEY);
  if (legacyText !== null) {
    hadLegacy = true;
    try {
      legacy = JSON.parse(legacyText);
    } catch (error) {
      throw new Error("Data lama AKIRA LIFE tidak dapat dibaca. Salinan lama tetap tersimpan; jangan hapus data browser.", { cause: error });
    }
    if (!legacy || typeof legacy !== "object" || !legacy.records || typeof legacy.records !== "object") {
      throw new Error("Format data lama tidak valid. Data sumber tetap tersimpan dan belum diubah.");
    }
    if ((legacy.records[PRIVATE_MODULE] || []).length) {
      const unlocked = await ensureVaultUnlocked();
      if (!unlocked) throw new Error("Migrasi data Personal Vault dibatalkan. Data lama belum dihapus.");
    }
  }
  const result = await storage.migrateLegacy(legacy);
  await storage.loadApplicationState();
  if (hadLegacy && (result.migrated || result.alreadyComplete)) {
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch (error) {
      console.error("Legacy plaintext copy could not be removed", error);
      toast("Data sudah dimigrasikan, tetapi salinan lama di browser belum terhapus.");
    }
  }
  if (storage.vault.isUnlocked()) storage.vault.lock();
}

function showBootError(error) {
  const view = document.getElementById("view");
  document.getElementById("main").classList.add("hidden");
  view.classList.remove("hidden");
  view.replaceChildren();
  const panel = document.createElement("section");
  panel.className = "card";
  const heading = document.createElement("h1");
  heading.textContent = "Penyimpanan belum siap";
  const detail = document.createElement("p");
  detail.textContent = error?.message || "Database tidak dapat dibuka.";
  const retry = document.createElement("button");
  retry.className = "primary";
  retry.textContent = "Coba lagi";
  retry.onclick = start;
  panel.append(heading, detail, retry);
  view.append(panel);
}

async function initialize() {
  if (booting) return;
  booting = true;
  const root = document.getElementById("appRoot");
  root.inert = true;
  root.setAttribute("aria-busy", "true");
  try {
    if (!storage) throw new Error("Core System tidak termuat. Muat ulang aplikasi atau periksa aset PWA.");
    await storage.open();
    await migrateLegacyData();
    await reloadState();
    isReady = true;
    activeModule = null;
    document.getElementById("main").classList.remove("hidden");
    document.getElementById("view").classList.add("hidden");
    root.inert = false;
    root.removeAttribute("aria-busy");
  } catch (error) {
    showBootError(error);
    reportError(error);
  } finally {
    booting = false;
  }
}

function start() {
  void initialize();
}

function showHome() {
  activeModule = null;
  document.getElementById("main").classList.remove("hidden");
  document.getElementById("view").classList.add("hidden");
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.tab === "home"));
}

async function openModule(name) {
  if (!isReady) return;
  try {
    if (name === PRIVATE_MODULE) {
      if (!await ensureVaultUnlocked()) return;
      db.records[name] = await storage.records.list(name);
    }
    activeModule = name;
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="backHome">←</button><h1>${esc(name)}</h1></div>
      <div class="action-row"><input class="searchbox" id="moduleSearch" placeholder="Cari ${esc(name.toLowerCase())}..."><button class="primary" id="addRecord">＋ Tambah</button></div>
      <div id="recordsList">${recordMarkup(db.records[name] || [])}</div>`;
    document.getElementById("backHome").onclick = showHome;
    document.getElementById("addRecord").onclick = () => editRecord(name);
    const recordsList = document.getElementById("recordsList");
    recordsList.onclick = event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-record-action]");
      if (!button) return;
      if (button.dataset.recordAction === "edit") void editRecord(name, button.dataset.recordId);
      if (button.dataset.recordAction === "delete") void deleteRecord(name, button.dataset.recordId);
    };
    document.getElementById("moduleSearch").oninput = event => {
      const query = event.target.value.toLocaleLowerCase();
      const rows = (db.records[name] || []).filter(row => `${row.title} ${row.body || ""}`.toLocaleLowerCase().includes(query));
      recordsList.innerHTML = recordMarkup(rows);
    };
  } catch (error) {
    reportError(error);
  }
}

function recordMarkup(rows) {
  if (!rows.length) return '<div class="card empty">Belum ada data. Tekan Tambah untuk membuat data pertama.</div>';
  return rows.map(row => `<article class="card record"><div><strong>${esc(row.title)}</strong><small>${esc(row.body || "")}${row.date ? ` · ${esc(row.date)}` : ""}${row.amount ? ` · Rp ${Number(row.amount).toLocaleString("id-ID")}` : ""}</small></div><div class="record-actions"><button class="mini" data-record-action="edit" data-record-id="${esc(row.id)}">Edit</button><button class="mini danger" data-record-action="delete" data-record-id="${esc(row.id)}">Hapus</button></div></article>`).join("");
}

async function editRecord(name, id) {
  try {
    if (name === PRIVATE_MODULE) {
      if (!await ensureVaultUnlocked()) return;
      db.records[name] = await storage.records.list(name);
    }
    const old = (db.records[name] || []).find(row => row.id === id) || {};
    document.getElementById("modalTitle").textContent = old.id ? "Edit data" : `Tambah ${name}`;
    document.getElementById("modalBody").innerHTML = `<form id="recordForm">
      <div class="field"><label>Judul / Nama</label><input name="title" required maxlength="120" value="${esc(old.title || "")}" placeholder="Masukkan judul atau nama"></div>
      <div class="field"><label>Detail / Catatan</label><textarea name="body" placeholder="Tambahkan informasi">${esc(old.body || "")}</textarea></div>
      <div class="field"><label>Tanggal (opsional)</label><input type="date" name="date" value="${esc(old.date || "")}"></div>
      <div class="field"><label>Nominal (opsional)</label><input type="number" min="0" name="amount" value="${esc(old.amount || "")}" placeholder="0"></div>
      <div class="field"><label>Status</label><select name="status"><option ${old.status !== "Lunas" ? "selected" : ""}>Belum Lunas</option><option ${old.status === "Lunas" ? "selected" : ""}>Lunas</option></select></div>
      <button class="primary" style="width:100%;margin-top:8px">Simpan</button></form>`;
    openModal();
    document.getElementById("recordForm").onsubmit = async event => {
      event.preventDefault();
      const form = new FormData(event.target);
      const now = Date.now();
      const row = {
        id: old.id || crypto.randomUUID(),
        module: name,
        title: form.get("title").trim(),
        body: form.get("body").trim(),
        date: form.get("date"),
        amount: form.get("amount"),
        status: form.get("status"),
        created: old.created || now
      };
      try {
        await storage.records.put(row, { activity: true });
        db.records[name] ||= [];
        db.records[name] = old.id ? db.records[name].map(item => item.id === old.id ? row : item) : [row, ...db.records[name]];
        db.activity.unshift({ title: name === PRIVATE_MODULE ? "Data pribadi diperbarui" : row.title, module: name, created: now });
        renderHome();
        closeModal();
        await openModule(name);
        toast("Data berhasil disimpan");
      } catch (error) {
        reportError(error);
      }
    };
  } catch (error) {
    reportError(error);
  }
}

async function deleteRecord(name, id) {
  if (!confirm("Hapus data ini secara permanen?")) return;
  try {
    const deleted = await storage.records.delete(id, name);
    if (!deleted) return;
    db.records[name] = (db.records[name] || []).filter(row => row.id !== id);
    renderHome();
    await openModule(name);
    toast("Data dihapus");
  } catch (error) {
    reportError(error);
  }
}

function openModal() {
  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

document.getElementById("closeModal").onclick = closeModal;
document.getElementById("modal").onclick = event => {
  if (event.target.id === "modal") closeModal();
};

document.getElementById("quickAdd").onclick = () => {
  const options = MODULES.map(item => `<button class="profile-option" data-module="${esc(item[0])}">${item[1]} ${esc(item[0])}</button>`).join("");
  document.getElementById("modalTitle").textContent = "Tambah ke menu";
  document.getElementById("modalBody").innerHTML = `<div class="profile-grid">${options}</div>`;
  openModal();
  document.querySelectorAll("[data-module]").forEach(button => {
    button.onclick = () => {
      closeModal();
      void editRecord(button.dataset.module);
    };
  });
};

document.querySelectorAll("[data-open]").forEach(button => {
  button.onclick = () => void openModule(button.dataset.open);
});

async function saveSettings() {
  await storage.saveSettings(db.settings);
  renderHome();
}

async function customize() {
  document.getElementById("modalTitle").textContent = "Atur Beranda";
  document.getElementById("modalBody").innerHTML = `<div class="field"><label>Nama sapaan</label><input id="nameSetting" value="${esc(db.settings.name)}" placeholder="Nama kamu"></div>
    <p class="muted">Pilih menu yang ingin ditampilkan.</p>${MODULES.map(item => `<label style="display:flex;gap:10px;padding:9px 0"><input type="checkbox" data-visible="${esc(item[0])}" ${!db.settings.hidden.includes(item[0]) ? "checked" : ""}> ${esc(item[0])}</label>`).join("")}
    <button class="primary" id="saveCustomize" style="width:100%;margin-top:15px">Simpan pengaturan</button>`;
  openModal();
  document.getElementById("saveCustomize").onclick = async () => {
    const previous = structuredClone(db.settings);
    db.settings.name = document.getElementById("nameSetting").value.trim();
    db.settings.hidden = [...document.querySelectorAll("[data-visible]:not(:checked)")].map(item => item.dataset.visible);
    try {
      await saveSettings();
      updateHeader();
      closeModal();
      toast("Beranda diperbarui");
    } catch (error) {
      db.settings = previous;
      reportError(error);
    }
  };
}

document.getElementById("customizeBtn").onclick = () => void customize();
document.getElementById("profileBtn").onclick = profile;
document.querySelector('[data-tab="profile"]').onclick = profile;

function profile() {
  document.getElementById("main").classList.add("hidden");
  const view = document.getElementById("view");
  view.classList.remove("hidden");
  view.innerHTML = `<div class="view-title"><button class="back" id="profileBack">←</button><h1>Profil & Pengaturan</h1></div>
    <div class="card"><h2>AKIRA LIFE</h2><p class="muted">Ruang pribadi untuk mengelola kehidupan sehari-hari.</p></div>
    <div class="profile-grid">
      <button class="profile-option" id="themeToggle"><strong>☼ Tema</strong><small>Ganti Light / Dark Mode</small></button>
      <button class="profile-option" id="backupProfile"><strong>⇧ Backup terenkripsi</strong><small>Ekspor seluruh database dan media</small></button>
      <button class="profile-option" id="restoreProfile"><strong>↧ Pulihkan data</strong><small>Impor backup AKIRA LIFE atau JSON lama</small></button>
      <button class="profile-option" id="editName"><strong>♙ Nama pengguna</strong><small>Atur sapaan beranda</small></button>
      <button class="profile-option" id="lockVault"><strong>▣ Kunci Personal Vault</strong><small>Kunci dan kosongkan data vault dari tampilan</small></button>
      <button class="profile-option" id="recoverVault"><strong>↻ Pulihkan akses Vault</strong><small>Ganti kata sandi menggunakan kunci pemulihan</small></button>
    </div>
    <div class="card"><h2>Penyimpanan lokal</h2><p class="muted">Database dan media tersimpan di IndexedDB pada perangkat ini. Data tidak disinkronkan ke server.</p><p class="muted" id="storageEstimate">Memeriksa penggunaan penyimpanan…</p></div>`;
  document.getElementById("profileBack").onclick = showHome;
  document.getElementById("themeToggle").onclick = async () => {
    const previous = db.settings.dark;
    db.settings.dark = !previous;
    document.body.classList.toggle("dark", db.settings.dark);
    try {
      await saveSettings();
    } catch (error) {
      db.settings.dark = previous;
      document.body.classList.toggle("dark", previous);
      reportError(error);
    }
  };
  document.getElementById("backupProfile").onclick = backup;
  document.getElementById("restoreProfile").onclick = () => document.getElementById("restoreFile").click();
  document.getElementById("editName").onclick = () => void customize();
  document.getElementById("lockVault").onclick = lockPersonalVault;
  document.getElementById("recoverVault").onclick = resetVaultPassword;
  void updateStorageEstimate();
}

async function updateStorageEstimate() {
  try {
    const estimate = await storage.estimate();
    const label = document.getElementById("storageEstimate");
    if (!label || !estimate) return;
    const used = Math.round((estimate.usage || 0) / 1024 / 1024);
    const quota = Math.round((estimate.quota || 0) / 1024 / 1024);
    label.textContent = quota ? `Terpakai sekitar ${used} MB dari kuota browser ${quota} MB.` : `Terpakai sekitar ${used} MB.`;
  } catch (error) {
    reportError(error);
  }
}

function lockPersonalVault(showMessage = true) {
  if (!storage) return;
  storage.vault.lock();
  db.records[PRIVATE_MODULE] = [];
  if (activeModule === PRIVATE_MODULE) {
    const view = document.getElementById("view");
    view.replaceChildren();
    view.classList.add("hidden");
    document.getElementById("main").classList.remove("hidden");
    activeModule = null;
  }
  renderHome();
  if (showMessage) toast("Personal Vault dikunci.");
}

async function resetVaultPassword() {
  const recoveryCode = await requestSecret("Pulihkan akses Vault", "Kunci pemulihan", { minLength: 20 });
  if (recoveryCode === null) return;
  const passphrase = await requestSecret("Atur kata sandi baru", "Kata sandi baru", { confirmation: true });
  if (passphrase === null) return;
  try {
    await storage.vault.resetPassphrase(recoveryCode, passphrase);
    db.records[PRIVATE_MODULE] = await storage.records.list(PRIVATE_MODULE);
    toast("Kata sandi Personal Vault diperbarui.");
  } catch (error) {
    reportError(error);
  }
}

async function backup() {
  const passphrase = await requestSecret("Enkripsi backup", "Kata sandi backup", { confirmation: true });
  if (passphrase === null) return;
  try {
    const blob = await storage.backup.create(passphrase);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `akira-life-backup-${new Date().toISOString().slice(0, 10)}.akirabackup`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    toast("Backup terenkripsi berhasil dibuat.");
  } catch (error) {
    reportError(error);
  }
}

async function restore(event) {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  try {
    const legacyJson = file.name.toLowerCase().endsWith(".json") || file.type === "application/json";
    if (legacyJson) {
      const parsed = JSON.parse(await file.text());
      const prepared = await storage.backup.prepareLegacyRestore(parsed);
      if (!confirm("Backup JSON lama hanya berisi record, pengaturan, dan aktivitas generik; media serta store khusus yang sudah ada tidak diganti. Lanjutkan?")) return;
      if (prepared.records[PRIVATE_MODULE]?.length && !await ensureVaultUnlocked()) return;
      await storage.backup.restoreLegacy(prepared);
      await reloadState();
      toast("Data JSON lama berhasil dipulihkan.");
      return;
    }

    const passphrase = await requestSecret("Pulihkan backup", "Kata sandi backup");
    if (passphrase === null) return;
    const prepared = await storage.backup.prepareRestore(file, passphrase);
    if (!confirm("Pulihkan seluruh database dan media? Semua data lokal saat ini akan diganti.")) return;
    await storage.backup.restore(prepared);
    await reloadState();
    toast("Seluruh database dan media berhasil dipulihkan.");
  } catch (error) {
    reportError(error);
  } finally {
    input.value = "";
  }
}

document.getElementById("backupBtn").onclick = backup;
document.getElementById("restoreBtn").onclick = () => document.getElementById("restoreFile").click();
document.getElementById("restoreFile").onchange = event => void restore(event);
document.querySelector('[data-tab="activity"]').onclick = () => void openModule("Aktivitas");
document.querySelector('[data-tab="search"]').onclick = () => {
  document.getElementById("main").classList.add("hidden");
  const view = document.getElementById("view");
  view.classList.remove("hidden");
  view.innerHTML = `<div class="view-title"><button class="back" id="searchBack">←</button><h1>Pencarian</h1></div><input class="searchbox" id="globalSearch" placeholder="Cari di seluruh AKIRA LIFE..."><div id="searchResults"></div>`;
  document.getElementById("searchBack").onclick = showHome;
  document.getElementById("globalSearch").oninput = async event => {
    const query = event.target.value;
    const results = document.getElementById("searchResults");
    if (!query.trim()) {
      results.replaceChildren();
      return;
    }
    try {
      const matches = await storage.search(query);
      results.innerHTML = matches.map(item => `<article class="card"><strong>${esc(item.title)}</strong><small class="muted"> · ${esc(item.module || item.store)}</small><p class="muted">${esc(item.body || "")}</p></article>`).join("");
    } catch (error) {
      reportError(error);
    }
  };
};
document.querySelectorAll(".nav-item").forEach(button => {
  if (!["home", "activity", "search", "profile"].includes(button.dataset.tab)) button.onclick = showHome;
});

document.getElementById("today").textContent = dateLabel();
document.getElementById("summaryDate").textContent = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date());
window.addEventListener("pagehide", () => lockPersonalVault(false));
start();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(error => console.error("Service worker registration failed", error)));
}
