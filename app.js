const MODULES = [
  ["Data Pribadi", "♙"], ["Dokumen", "▤"], ["Kontak", "♧"], ["Pohon Keluarga", "♣"],
  ["Utang", "▤"], ["Piutang", "▣"], ["Kalkulator", "⌗"], ["Catatan", "▧"],
  ["Jadwal", "▦"], ["AKIRA Studio", "✧"], ["Portofolio", "▱"], ["Galeri", "▧"]
];
const LEGACY_KEY = "akira-life-lite-v1";
const PRIVATE_MODULE = "Data Pribadi";
const storage = globalThis.AkiraCore;
const vaultService = globalThis.AkiraVault && storage ? globalThis.AkiraVault.create(storage) : null;
const blank = () => ({
  records: {},
  settings: { name: "", banner: "default", hidden: [], order: MODULES.map(item => item[0]), dark: false, language: "id" },
  activity: []
});
let db = blank();
let activeModule = null;
let vaultRows = [];
let vaultConfig = null;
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

async function openVault() {
  try {
    if (!await ensureVaultUnlocked()) return;
    vaultConfig = await vaultService.config();
    vaultRows = await vaultService.list();
    activeModule = PRIVATE_MODULE;
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="backHome">←</button><h1>Personal Vault</h1></div>
      <div class="vault-toolbar">
        <input class="searchbox" id="vaultSearch" type="search" placeholder="Cari di Personal Vault..." aria-label="Cari data vault">
        <button class="secondary" id="vaultFavorites" aria-pressed="false">☆ Favorit</button>
      </div>
      <div class="vault-toolbar">
        <select class="searchbox" id="vaultCategoryFilter" aria-label="Filter kategori">
          <option value="">Semua kategori</option>${vaultConfig.categories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}
        </select>
        <button class="secondary" id="vaultCategories">Kategori & jenis</button>
      </div>
      <div class="action-row"><button class="primary" id="addVaultRecord">＋ Tambah data</button><button class="secondary" id="lockVaultView">Kunci Vault</button></div>
      <div id="vaultRecordsList"></div>`;
    document.getElementById("backHome").onclick = showHome;
    document.getElementById("vaultSearch").oninput = drawVaultRows;
    document.getElementById("vaultCategoryFilter").onchange = drawVaultRows;
    document.getElementById("vaultFavorites").onclick = event => {
      const button = event.currentTarget;
      const enabled = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(enabled));
      button.classList.toggle("selected", enabled);
      button.textContent = enabled ? "★ Favorit" : "☆ Favorit";
      drawVaultRows();
    };
    document.getElementById("addVaultRecord").onclick = () => void editVaultRecord();
    document.getElementById("vaultCategories").onclick = () => void manageVaultCategories();
    document.getElementById("lockVaultView").onclick = () => lockPersonalVault();
    document.getElementById("vaultRecordsList").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-vault-action]");
      if (!button) return;
      const { vaultAction: action, recordId } = button.dataset;
      if (action === "detail") void showVaultDetail(recordId);
      if (action === "edit") void editVaultRecord(recordId);
      if (action === "delete") void deleteVaultRecord(recordId);
      if (action === "favorite") void changeVaultFavorite(recordId);
      if (action === "copy") void copyVaultRecord(recordId);
    };
    drawVaultRows();
  } catch (error) {
    reportError(error);
  }
}

function drawVaultRows() {
  const list = document.getElementById("vaultRecordsList");
  if (!list) return;
  const query = document.getElementById("vaultSearch").value.trim().toLocaleLowerCase();
  const categoryId = document.getElementById("vaultCategoryFilter").value;
  const favoritesOnly = document.getElementById("vaultFavorites").getAttribute("aria-pressed") === "true";
  const rows = vaultRows.filter(row => {
    if (favoritesOnly && !row.favorite) return false;
    if (categoryId && row.categoryId !== categoryId) return false;
    if (!query) return true;
    const category = vaultConfig.categories.find(item => item.id === row.categoryId)?.name || "";
    const type = vaultConfig.types.find(item => item.id === row.typeId)?.name || "";
    return `${row.title} ${category} ${type} ${Object.values(row.fields || {}).join(" ")}`.toLocaleLowerCase().includes(query);
  });
  if (!rows.length) {
    list.innerHTML = `<div class="card empty">${vaultRows.length ? "Tidak ada data yang cocok." : "Belum ada data. Tambahkan informasi pertama ke Personal Vault."}</div>`;
    return;
  }
  list.innerHTML = rows.map(row => {
    const category = vaultConfig.categories.find(item => item.id === row.categoryId)?.name || "Lainnya";
    const type = vaultConfig.types.find(item => item.id === row.typeId)?.name || "Data lama";
    return `<article class="card vault-record">
      <button class="vault-record-title" data-vault-action="detail" data-record-id="${esc(row.id)}"><strong>${esc(row.title)}</strong><small>${esc(category)} · ${esc(type)}</small></button>
      <div class="record-actions">
        <button class="mini" data-vault-action="favorite" data-record-id="${esc(row.id)}" aria-label="${row.favorite ? "Hapus dari favorit" : "Tambahkan ke favorit"}">${row.favorite ? "★" : "☆"}</button>
        <button class="mini" data-vault-action="copy" data-record-id="${esc(row.id)}">Salin</button>
        <button class="mini" data-vault-action="edit" data-record-id="${esc(row.id)}">Edit</button>
        <button class="mini danger" data-vault-action="delete" data-record-id="${esc(row.id)}">Hapus</button>
      </div>
    </article>`;
  }).join("");
}

async function refreshVault() {
  vaultConfig = await vaultService.config();
  vaultRows = await vaultService.list();
  const filter = document.getElementById("vaultCategoryFilter");
  if (filter) {
    const selected = filter.value;
    filter.innerHTML = `<option value="">Semua kategori</option>${vaultConfig.categories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}`;
    if (vaultConfig.categories.some(category => category.id === selected)) filter.value = selected;
  }
}

function vaultFieldHtml(field, value = "") {
  const safeValue = esc(value);
  const fieldId = `vault-field-${esc(field.key)}`;
  const label = `<label for="${fieldId}">${esc(field.label)}${field.required ? " *" : ""}</label>`;
  if (field.type === "textarea") return `<div class="field">${label}<textarea id="${fieldId}" name="${esc(field.key)}" maxlength="20000" ${field.required ? "required" : ""}>${safeValue}</textarea></div>`;
  return `<div class="field">${label}<input id="${fieldId}" name="${esc(field.key)}" type="${esc(field.type)}" value="${safeValue}" maxlength="20000" ${field.type === "password" ? 'autocomplete="new-password"' : ""} ${field.required ? "required" : ""}></div>`;
}

async function editVaultRecord(recordId) {
  try {
    const old = recordId ? await vaultService.get(recordId) : null;
    let categoryId = old?.categoryId || vaultConfig.categories[0]?.id;
    let typeId = old?.typeId || vaultConfig.types.find(type => type.categoryId === categoryId)?.id;
    let values = { ...(old?.fields || {}) };
    const renderForm = () => {
      const types = vaultConfig.types.filter(type => type.categoryId === categoryId);
      if (!types.some(type => type.id === typeId)) typeId = types[0]?.id;
      const type = types.find(item => item.id === typeId);
      document.getElementById("modalTitle").textContent = old ? "Edit data Vault" : "Tambah ke Personal Vault";
      document.getElementById("modalBody").innerHTML = `<form id="vaultRecordForm">
        <div class="field"><label for="vaultCategory">Kategori</label><select id="vaultCategory">${vaultConfig.categories.map(item => `<option value="${esc(item.id)}" ${item.id === categoryId ? "selected" : ""}>${esc(item.name)}</option>`).join("")}</select></div>
        <div class="field"><label for="vaultType">Jenis data</label><select id="vaultType">${types.map(item => `<option value="${esc(item.id)}" ${item.id === typeId ? "selected" : ""}>${esc(item.name)}</option>`).join("")}</select></div>
        ${type ? type.fields.map(field => vaultFieldHtml(field, values[field.key] || "")).join("") : '<p class="empty">Tambahkan jenis data untuk kategori ini terlebih dahulu.</p>'}
        <div class="action-row"><button class="primary" type="submit">Simpan data terenkripsi</button><button class="secondary" type="button" id="cancelVaultEdit">Batal</button></div>
      </form>`;
      document.getElementById("vaultCategory").onchange = event => {
        const formData = new FormData(document.getElementById("vaultRecordForm"));
        values = Object.fromEntries(formData.entries());
        categoryId = event.target.value;
        typeId = vaultConfig.types.find(item => item.categoryId === categoryId)?.id;
        renderForm();
      };
      document.getElementById("vaultType").onchange = event => {
        const formData = new FormData(document.getElementById("vaultRecordForm"));
        values = Object.fromEntries(formData.entries());
        typeId = event.target.value;
        renderForm();
      };
      document.getElementById("cancelVaultEdit").onclick = closeModal;
      document.getElementById("vaultRecordForm").onsubmit = async event => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const fields = Object.fromEntries(formData.entries());
        try {
          await vaultService.save({ id: old?.id, categoryId, typeId, fields, favorite: old?.favorite });
          await refreshVault();
          closeModal();
          drawVaultRows();
          renderHome();
          toast("Data Personal Vault tersimpan terenkripsi.");
        } catch (error) {
          reportError(error);
        }
      };
    };
    renderForm();
    openModal();
  } catch (error) {
    reportError(error);
  }
}

async function showVaultDetail(recordId) {
  try {
    const record = await vaultService.get(recordId);
    if (!record) return;
    const type = vaultConfig.types.find(item => item.id === record.typeId);
    const description = await vaultService.describe(record);
    const fields = (type?.fields || []).filter(field => field.key !== "title").map(field => {
      const value = record.fields?.[field.key] || "";
      if (!value) return "";
      const display = field.type === "password" ? "••••••••" : esc(value).replace(/\n/g, "<br>");
      return `<div class="vault-detail-field"><strong>${esc(field.label)}</strong><div data-secret-key="${field.type === "password" ? esc(field.key) : ""}" data-visible="false">${display}</div>${field.type === "password" ? `<button type="button" class="text-btn" data-vault-reveal>Perlihatkan</button>` : ""}</div>`;
    }).filter(Boolean).join("");
    document.getElementById("modalTitle").textContent = record.title;
    document.getElementById("modalBody").innerHTML = `<p class="muted">${esc(description.category)} · ${esc(description.type)}</p>${fields || '<p class="empty">Tidak ada detail tambahan.</p>'}<div class="action-row"><button class="primary" id="copyVaultDetail">Salin informasi</button><button class="secondary" id="closeVaultDetail">Tutup</button></div>`;
    document.querySelectorAll("[data-vault-reveal]").forEach(button => {
      button.onclick = () => {
        const value = button.previousElementSibling;
        const visible = value.dataset.visible !== "true";
        const key = value.dataset.secretKey;
        value.textContent = visible ? record.fields[key] : "••••••••";
        value.dataset.visible = String(visible);
        button.textContent = visible ? "Sembunyikan" : "Perlihatkan";
      };
    });
    document.getElementById("copyVaultDetail").onclick = () => void copyVaultRecord(recordId);
    document.getElementById("closeVaultDetail").onclick = closeModal;
    openModal();
  } catch (error) {
    reportError(error);
  }
}

async function copyVaultRecord(recordId) {
  try {
    const record = await vaultService.get(recordId);
    if (!record) return;
    const { category, type } = await vaultService.describe(record);
    const text = await vaultService.formatForCopy(record, category, type);
    let clipboardError;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        toast("Informasi disalin ke clipboard.");
        return;
      } catch (error) {
        clipboardError = error;
      }
    }
    const temporary = document.createElement("textarea");
    temporary.value = text;
    temporary.setAttribute("readonly", "");
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.append(temporary);
    temporary.select();
    let copied;
    try {
      copied = document.execCommand("copy");
    } finally {
      temporary.value = "";
      temporary.remove();
    }
    if (!copied) throw clipboardError || new Error("Browser tidak mengizinkan penyalinan ke clipboard.");
    toast("Informasi disalin ke clipboard.");
  } catch (error) {
    reportError(error);
  }
}

async function changeVaultFavorite(recordId) {
  try {
    await vaultService.toggleFavorite(recordId);
    await refreshVault();
    drawVaultRows();
  } catch (error) {
    reportError(error);
  }
}

async function deleteVaultRecord(recordId) {
  if (!confirm("Hapus informasi ini secara permanen?")) return;
  try {
    await vaultService.delete(recordId);
    await refreshVault();
    drawVaultRows();
    renderHome();
    toast("Informasi Vault dihapus.");
  } catch (error) {
    reportError(error);
  }
}

async function manageVaultCategories() {
  try {
    vaultConfig = await vaultService.config();
    document.getElementById("modalTitle").textContent = "Kategori & jenis data";
    document.getElementById("modalBody").innerHTML = `<div class="vault-config-list">
      <strong>Kategori</strong><p>${vaultConfig.categories.map(category => esc(category.name)).join(" · ")}</p>
      <strong>Jenis data</strong><p>${vaultConfig.types.map(type => `${esc(type.name)} (${esc(vaultConfig.categories.find(category => category.id === type.categoryId)?.name || "")})`).join(" · ")}</p>
    </div>
    <form id="newVaultCategoryForm"><h3>Kategori baru</h3><div class="field"><label for="newVaultCategory">Nama kategori</label><input id="newVaultCategory" maxlength="60" required></div><button class="secondary" type="submit">Buat kategori</button></form>
    <form id="newVaultTypeForm"><h3>Jenis data baru</h3>
      <div class="field"><label for="newVaultTypeCategory">Kategori</label><select id="newVaultTypeCategory">${vaultConfig.categories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}</select></div>
      <div class="field"><label for="newVaultTypeName">Nama jenis data</label><input id="newVaultTypeName" maxlength="60" required></div>
      <div class="field"><label for="newVaultTypeFields">Field tambahan</label><textarea id="newVaultTypeFields" placeholder="Contoh: Nomor akun, Nama pemilik, Catatan"></textarea><small class="muted">Pisahkan nama field dengan koma atau baris baru. Nama/judul ditambahkan otomatis.</small></div>
      <button class="secondary" type="submit">Buat jenis data</button>
    </form><div class="action-row"><button class="primary" id="closeVaultConfig">Selesai</button></div>`;
    document.getElementById("newVaultCategoryForm").onsubmit = async event => {
      event.preventDefault();
      try {
        await vaultService.createCategory(document.getElementById("newVaultCategory").value);
        await refreshVault();
        toast("Kategori dibuat.");
        await manageVaultCategories();
      } catch (error) {
        reportError(error);
      }
    };
    document.getElementById("newVaultTypeForm").onsubmit = async event => {
      event.preventDefault();
      try {
        const labels = document.getElementById("newVaultTypeFields").value.split(/[,\n]/).map(value => value.trim()).filter(Boolean);
        await vaultService.createType(
          document.getElementById("newVaultTypeCategory").value,
          document.getElementById("newVaultTypeName").value,
          labels
        );
        await refreshVault();
        toast("Jenis data dibuat.");
        await manageVaultCategories();
      } catch (error) {
        reportError(error);
      }
    };
    document.getElementById("closeVaultConfig").onclick = closeModal;
    openModal();
  } catch (error) {
    reportError(error);
  }
}

async function openModule(name) {
  if (!isReady) return;
  try {
    if (name === PRIVATE_MODULE) {
      await openVault();
      return;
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
  document.getElementById("modalBody").replaceChildren();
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
      if (button.dataset.module === PRIVATE_MODULE) {
        void openVault().then(() => {
          if (activeModule === PRIVATE_MODULE) void editVaultRecord();
        });
      }
      else void editRecord(button.dataset.module);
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
  vaultRows = [];
  vaultConfig = null;
  if (activeModule === PRIVATE_MODULE) {
    closeModal();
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
