const MODULES = [
  ["Data Pribadi", "personal"], ["Dokumen", "documents"], ["Kontak", "contacts"], ["Pohon Keluarga", "family"],
  ["Utang", "debt"], ["Piutang", "receivable"], ["Kalkulator", "calculator"], ["Catatan", "notes"],
  ["Jadwal", "schedule"], ["AKIRA Studio", "studio"], ["Portofolio", "portfolio"], ["Galeri", "gallery"]
];
const ICONS = {"personal":"<rect x=\"4\" y=\"5\" width=\"16\" height=\"14\" rx=\"3\"/><path d=\"M8 5V4a4 4 0 0 1 8 0v1M8 12h8M8 15h5\"/>","documents":"<path d=\"M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z\"/><path d=\"M14 3.5V8h4M9 12h6M9 16h6\"/>","contacts":"<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3.5 19a5.5 5.5 0 0 1 11 0M16 6.5a2.5 2.5 0 0 1 0 5M17 14a4.5 4.5 0 0 1 3.5 4.4\"/>","family":"<circle cx=\"12\" cy=\"5\" r=\"2.5\"/><circle cx=\"5\" cy=\"18\" r=\"2.5\"/><circle cx=\"19\" cy=\"18\" r=\"2.5\"/><path d=\"M12 7.5v4M5 15.5v-4h14v4M12 11.5v3\"/>","debt":"<rect x=\"3\" y=\"6\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"M3 10h18M7 15h4M16 3l3 3-3 3\"/>","receivable":"<rect x=\"3\" y=\"6\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"M3 10h18M7 15h4M16 9l-3-3 3-3\"/>","calculator":"<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"3\"/><rect x=\"8\" y=\"6\" width=\"8\" height=\"3\" rx=\"1\"/><path d=\"M8 13h2m4 0h2M8 17h2m4 0h2\"/>","notes":"<path d=\"M6 3.5h12A1.5 1.5 0 0 1 19.5 5v14a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5Z\"/><path d=\"M8 8h8M8 12h8M8 16h5\"/>","schedule":"<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"16\" rx=\"2.5\"/><path d=\"M7.5 3v4M16.5 3v4M3.5 9.5h17M8 13h3m2 0h3m-8 4h3\"/>","studio":"<path d=\"m12 2 2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2Z\"/><path d=\"m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z\"/>","portfolio":"<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2.5\"/><path d=\"M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M3 12h18M10 12v2h4v-2\"/>","gallery":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2.5\"/><circle cx=\"8.5\" cy=\"9\" r=\"1.5\"/><path d=\"m4 17 5-5 3.5 3 2.5-2 5 4\"/>","home":"<path d=\"m3 10 9-7 9 7v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20V10Z\"/><path d=\"M9 21v-7h6v7\"/>","activity":"<path d=\"M3 12h4l2.2-6 4.6 12 2.2-6H21\"/><circle cx=\"12\" cy=\"12\" r=\"9\"/>","search":"<circle cx=\"10.8\" cy=\"10.8\" r=\"6.8\"/><path d=\"m16 16 5 5\"/>","profile":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21a8 8 0 0 1 16 0\"/>"};
function appIcon(name, className = "") {
  const paths = ICONS[name] || "";
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}
const LEGACY_KEY = "akira-life-lite-v1";
const PRIVATE_MODULE = "Data Pribadi";
const PROFILE_ICONS = {"theme":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42\"/>","backup":"<path d=\"M12 16V3m-5 5 5-5 5 5\"/><path d=\"M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5\"/>","restore":"<path d=\"M12 3v13m-5-5 5 5 5-5\"/><path d=\"M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4\"/>","archive":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2.5\"/><path d=\"M3 9h18M10 13h4\"/>","user":"<circle cx=\"12\" cy=\"8\" r=\"3.5\"/><path d=\"M4.5 20a7.5 7.5 0 0 1 15 0\"/>","lock":"<rect x=\"4\" y=\"10\" width=\"16\" height=\"11\" rx=\"2.5\"/><path d=\"M8 10V7a4 4 0 0 1 8 0v3m-4 5v2\"/>","key":"<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"m11 12 8-8 2 2-2 2 2 2-3 3-2-2-2 2\"/>"};
function profileIcon(name) { return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${PROFILE_ICONS[name] || ""}</svg>`; }
const storage = globalThis.AkiraCore;
const vaultService = globalThis.AkiraVault && storage ? globalThis.AkiraVault.create(storage) : null;
const documentsService = globalThis.AkiraDocuments && storage ? globalThis.AkiraDocuments.create(storage) : null;
const contactsService = globalThis.AkiraContacts && storage ? globalThis.AkiraContacts.create(storage) : null;
const familyTreeService = globalThis.AkiraFamilyTree && storage ? globalThis.AkiraFamilyTree.create(storage) : null;
const debtsService = globalThis.AkiraDebts && storage ? globalThis.AkiraDebts.create(storage) : null;
const receivablesService = globalThis.AkiraReceivables && storage ? globalThis.AkiraReceivables.create(storage) : null;
const calculatorService = globalThis.AkiraCalculator && storage ? globalThis.AkiraCalculator.create(storage) : null;
const notesService = globalThis.AkiraNotes && storage ? globalThis.AkiraNotes.create(storage) : null;
const scheduleService = globalThis.AkiraSchedule && storage ? globalThis.AkiraSchedule.create(storage) : null;
const studioService = globalThis.AkiraStudio && storage ? globalThis.AkiraStudio.create(storage, scheduleService) : null;
const portfolioService = globalThis.AkiraPortfolio && storage ? globalThis.AkiraPortfolio.create(storage) : null;
const galleryService = globalThis.AkiraGallery && storage ? globalThis.AkiraGallery.create(storage) : null;
const universalBackupService = globalThis.AkiraUniversalBackup && storage && galleryService
  ? globalThis.AkiraUniversalBackup.create(storage, galleryService)
  : null;
const fullBackupService = globalThis.AkiraFullBackup && storage ? globalThis.AkiraFullBackup.create(storage) : null;
const LEDGER_CONFIGS = {
  debt: { service: debtsService, title: "Utang", personField: "lenderName", dateField: "loanDate", partyLabel: "Pemberi pinjaman", amountLabel: "Jumlah utang awal", startDateLabel: "Tanggal pinjaman", startDateHelp: "Tanggal pinjaman", dashboardId: "debtDashboard", idOption: "debtId" },
  receivable: { service: receivablesService, title: "Piutang", personField: "borrowerName", dateField: "lentDate", partyLabel: "Peminjam", amountLabel: "Nominal awal", startDateLabel: "Tanggal uang dipinjamkan", dashboardId: "receivableDashboard" }
};
const ledgerState = {
  debt: { statusFilter: "", sortBy: "dueDate", sortDirection: "asc" },
  receivable: { statusFilter: "", sortBy: "dueDate", sortDirection: "asc" }
};
const blank = () => ({
  records: {},
  settings: { name: "", banner: "default", hidden: [], order: MODULES.map(item => item[0]), dark: false, language: "id" },
  activity: []
});
let db = blank();
let activeModule = null;
let vaultRows = [];
let vaultConfig = null;
let documentRows = [];
let documentCategories = [];
let documentFolders = [];
let documentViewMode = "list";
let documentSortBy = "uploadedAt";
let documentSortDirection = "desc";
let activeDocumentUrl = null;
let contactRows = [];
let contactCategories = [];
let contactViewMode = "grid";
let contactSortBy = "name";
let contactSortDirection = "asc";
let activeContactUrl = null;
let contactListUrls = [];
let familyMembers = [];
let familyAllMembers = [];
let familyRelations = [];
let familyTreeScale = 1;
let familyTreeLimit = 160;
let familyTreePhotoUrls = [];
let activeFamilyPhotoUrl = null;
let familyTreeFocusId = "";
let familyTreeQuery = "";
let debtDashboardRevision = 0;
let receivableDashboardRevision = 0;
let calculatorTab = "calculator";
let calculatorExpression = "";
let calculatorResult = null;
let calculatorHistoryLimit = 50;
let noteRows = [];
let noteCategories = [];
let noteFolders = [];
let noteSortBy = "updatedAt";
let noteSortDirection = "desc";
let noteEditorState = null;
let noteDashboardRevision = 0;
let scheduleCategories = [];
let scheduleCalendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let scheduleSelectedDate = scheduleDateKey(new Date());
let scheduleTab = "calendar";
let scheduleDashboardRevision = 0;
let scheduleReminderNotices = [];
let scheduleReminderChecking = false;
let scheduleReminderMonitorStarted = false;
const scheduleReminderSeen = new Set();
let studioBrandId = "";
let studioTab = "overview";
let studioQuery = "";
let studioProjectFilters = { status: "", sortBy: "updatedAt" };
let studioTaskFilters = { brandId: "", status: "", priority: "", projectId: "", dueBefore: "", sortBy: "deadline" };
let studioUrls = [];
let activeStudioModalUrl = null;
let portfolioRows = [];
let portfolioCategories = [];
let portfolioViewMode = "grid";
let portfolioUrls = [];
let portfolioDashboardRevision = 0;
let galleryItems = [];
let galleryAlbums = [];
let galleryUrls = [];
let gallerySelection = new Set();
let galleryViewMode = "grid";
let gallerySortBy = "newest";
let galleryDashboardRevision = 0;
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
    button.innerHTML = `<span class="module-icon module-icon-${item[1]}">${appIcon(item[1])}</span><span>${esc(name)}</span>`;
    button.onclick = () => openModule(name);
    grid.append(button);
  });

  const today = scheduleDateKey(new Date());
  document.getElementById("scheduleCount").textContent = "…";
  document.getElementById("reminderCount").textContent = "…";
  document.getElementById("debtCount").textContent = "…";
  const recent = allRecords().sort((a, b) => b.created - a.created).slice(0, 4);
  document.getElementById("recentList").innerHTML = recent.length
    ? recent.map(row => `<div class="recent-item"><div><strong>${esc(row.title)}</strong><small>${esc(row.module)} · ${new Date(row.created).toLocaleDateString("id-ID")}</small></div></div>`).join("")
    : '<div class="empty">Belum ada aktivitas. Mulai tambahkan data.</div>';
  void renderDebtDashboard();
  void renderReceivableDashboard();
  void renderNotesDashboard();
  void renderScheduleDashboard();
  void renderStudioDashboard();
  void renderPortfolioDashboard();
  void renderGalleryDashboard();
}

function formatRupiah(value) {
  return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value || 0)}`;
}

function renderDebtStatus(status) {
  const labels = { unpaid: "Belum dibayar", partial: "Sebagian dibayar", paid: "Lunas", overdue: "Terlambat" };
  return labels[status] || "Belum lunas";
}

function renderLedgerStatus(status, type) {
  if (type === "debt") return renderDebtStatus(status).replace("Belum dibayar", "Belum lunas");
  return renderDebtStatus(status);
}

async function renderLedgerDashboard(type) {
  const config = LEDGER_CONFIGS[type];
  const container = document.getElementById(config.dashboardId);
  if (!container || !config.service) return;
  const revision = type === "debt" ? ++debtDashboardRevision : ++receivableDashboardRevision;
  const isCurrent = () => revision === (type === "debt" ? debtDashboardRevision : receivableDashboardRevision);
  try {
    const summary = await config.service.dashboard();
    if (!isCurrent() || !document.getElementById(config.dashboardId)) return;
    if (type === "debt") document.getElementById("debtCount").textContent = summary.activeCount;
    const recent = summary.recentPayments.length
      ? `<div class="debt-dashboard-recent"><strong>Pembayaran terbaru</strong>${summary.recentPayments.slice(0, 3).map(payment => `<button class="debt-recent-payment" data-ledger-dashboard-id="${esc(payment.accountId)}" data-ledger-type="${type}"><span>${esc(payment[config.personField])}</span><strong>${formatRupiah(payment.amount)}</strong><small>${formatDocumentDate(payment.date)}</small></button>`).join("")}</div>`
      : '<p class="muted debt-dashboard-empty">Belum ada pembayaran.</p>';
    const subject = type === "debt" ? "utang" : "piutang";
    container.innerHTML = `<div class="section-head"><h2>Ringkasan ${config.title}</h2><button class="text-btn" data-ledger-dashboard-open="${type}">Lihat semua</button></div>
      <div class="debt-dashboard-totals">
        <div><small>Total ${subject} awal</small><strong>${formatRupiah(summary.totalInitial)}</strong></div>
        <div><small>${type === "debt" ? "Total dibayar" : "Total diterima"}</small><strong>${formatRupiah(summary.totalPaid)}</strong></div>
        <div><small>Sisa ${subject}</small><strong>${formatRupiah(summary.totalRemaining)}</strong></div>
        <div><small>${config.title} aktif</small><strong>${summary.activeCount}</strong></div>
      </div>
      <div class="debt-dashboard-alerts"><span class="debt-status-chip debt-status-soon">${summary.dueSoonCount} mendekati jatuh tempo</span><span class="debt-status-chip debt-status-overdue">${summary.overdueCount} terlambat</span></div>
      ${recent}`;
    container.onclick = event => {
      if (!(event.target instanceof Element)) return;
      const open = event.target.closest("[data-ledger-dashboard-open]");
      if (open) void openLedger(open.dataset.ledgerDashboardOpen);
      const payment = event.target.closest("[data-ledger-dashboard-id]");
      if (payment) void openLedger(payment.dataset.ledgerType, { id: payment.dataset.ledgerDashboardId });
    };
  } catch (error) {
    if (!isCurrent()) return;
    reportError(error);
    container.innerHTML = `<div class="section-head"><h2>Ringkasan ${config.title}</h2></div><p class="error-state">Ringkasan ${config.title.toLocaleLowerCase()} tidak dapat dimuat. ${esc(error?.message || "")}</p>`;
  }
}

function renderDebtDashboard() {
  return renderLedgerDashboard("debt");
}

function renderReceivableDashboard() {
  return renderLedgerDashboard("receivable");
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
  void initialize().then(() => {
    if (isReady) startScheduleReminderMonitor();
  });
}

function showHome(skipDiscardConfirmation = false) {
  if (!skipDiscardConfirmation && !confirmNoteDiscard()) return;
  if (typeof history !== "undefined" && history.state?.akiraLifeRoute) {
    history.replaceState({ akiraLifeHome: true }, "", location.href);
  }
  leaveGallery();
  clearContactListUrls();
  clearFamilyTreePhotoUrls();
  clearStudioUrls();
  clearPortfolioUrls();
  activeModule = null;
  document.getElementById("main").classList.remove("hidden");
  document.getElementById("view").classList.add("hidden");
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.tab === "home"));
  void renderStudioDashboard();
}

async function openVault() {
  try {
    if (!await ensureVaultUnlocked()) return;
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    vaultConfig = await vaultService.config();
    vaultRows = await vaultService.list();
    activeModule = PRIVATE_MODULE;
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="backHome"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Personal Vault</h1></div>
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

function formatFileSize(bytes) {
  const size = Number(bytes);
  if (!Number.isFinite(size) || size < 0) return "Ukuran tidak diketahui";
  if (size < 1024) return `${size} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = size / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }
  return `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(value)} ${units[unitIndex]}`;
}

function formatDocumentDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Tanggal tidak diketahui" :
    new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function documentFolderPath(folder) {
  const names = [folder.name];
  let parentId = folder.parentId;
  const visited = new Set([folder.id]);
  while (parentId && !visited.has(parentId)) {
    visited.add(parentId);
    const parent = documentFolders.find(item => item.id === parentId);
    if (!parent) break;
    names.unshift(parent.name);
    parentId = parent.parentId;
  }
  return names.join(" / ");
}

async function refreshDocuments() {
  [documentCategories, documentFolders, documentRows] = await Promise.all([
    documentsService.categories(),
    documentsService.folders(),
    documentsService.list({ sortBy: documentSortBy, direction: documentSortDirection })
  ]);
  const categoryFilter = document.getElementById("documentsCategoryFilter");
  if (categoryFilter) {
    const selected = categoryFilter.value;
    categoryFilter.innerHTML = `<option value="">Semua kategori</option>${documentCategories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}`;
    if (documentCategories.some(category => category.id === selected)) categoryFilter.value = selected;
  }
  const folderFilter = document.getElementById("documentsFolderFilter");
  if (folderFilter) {
    const selected = folderFilter.value;
    folderFilter.innerHTML = `<option value="">Semua folder</option><option value="__root__">Tanpa folder</option>${documentFolders.map(folder => `<option value="${esc(folder.id)}">${esc(documentFolderPath(folder))}</option>`).join("")}`;
    if (selected === "__root__" || documentFolders.some(folder => folder.id === selected)) folderFilter.value = selected;
  }
}

function documentCategoryOptions(selected = "") {
  return `<option value="">Tanpa kategori</option>${documentCategories.map(category =>
    `<option value="${esc(category.id)}" ${category.id === selected ? "selected" : ""}>${esc(category.name)}</option>`
  ).join("")}`;
}

function documentFolderOptions(selected = "", includeRoot = true) {
  return `${includeRoot ? '<option value="">Tanpa folder</option>' : ""}${documentFolders.map(folder =>
    `<option value="${esc(folder.id)}" ${folder.id === selected ? "selected" : ""}>${esc(documentFolderPath(folder))}</option>`
  ).join("")}`;
}

async function openDocuments(options = {}) {
  if (!isReady) return;
  try {
    if (!documentsService) throw new Error("Core System dokumen tidak tersedia.");
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    await refreshDocuments();
    activeModule = "Dokumen";
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="documentsBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Dokumen</h1></div>
      <div class="documents-toolbar">
        <input class="searchbox" id="documentsSearch" type="search" placeholder="Cari nama atau kategori…" aria-label="Cari dokumen">
        <select class="searchbox" id="documentsCategoryFilter" aria-label="Filter kategori"><option value="">Semua kategori</option>${documentCategories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}</select>
        <select class="searchbox" id="documentsFolderFilter" aria-label="Filter folder"><option value="">Semua folder</option><option value="__root__">Tanpa folder</option>${documentFolders.map(folder => `<option value="${esc(folder.id)}">${esc(documentFolderPath(folder))}</option>`).join("")}</select>
      </div>
      <div class="documents-toolbar document-actions-toolbar">
        <label class="sort-control">Urutkan<select class="searchbox" id="documentsSort"><option value="uploadedAt">Tanggal upload</option><option value="name">Nama</option><option value="size">Ukuran</option></select></label>
        <button class="secondary" id="documentsDirection" aria-label="Urutan menurun">↓</button>
        <div class="view-toggle" aria-label="Tampilan dokumen">
          <button class="mini ${documentViewMode === "grid" ? "selected" : ""}" data-doc-view="grid" aria-pressed="${documentViewMode === "grid"}">▦ Grid</button>
          <button class="mini ${documentViewMode === "list" ? "selected" : ""}" data-doc-view="list" aria-pressed="${documentViewMode === "list"}">☷ List</button>
        </div>
      </div>
      <div class="action-row document-main-actions">
        <button class="primary" id="uploadDocument">＋ Upload dokumen</button>
        <button class="secondary" id="manageDocumentFolders">Folder</button>
        <button class="secondary" id="manageDocumentCategories">Kategori</button>
      </div>
      <div id="documentsList" aria-live="polite"></div>`;
    document.getElementById("documentsBack").onclick = showHome;
    document.getElementById("documentsSearch").oninput = () => void drawDocuments();
    document.getElementById("documentsCategoryFilter").onchange = () => void drawDocuments();
    document.getElementById("documentsFolderFilter").onchange = () => void drawDocuments();
    document.getElementById("documentsSort").value = documentSortBy;
    document.getElementById("documentsSort").onchange = event => {
      documentSortBy = event.target.value;
      void drawDocuments();
    };
    document.getElementById("documentsDirection").textContent = documentSortDirection === "asc" ? "↑" : "↓";
    document.getElementById("documentsDirection").onclick = event => {
      documentSortDirection = documentSortDirection === "asc" ? "desc" : "asc";
      event.currentTarget.textContent = documentSortDirection === "asc" ? "↑" : "↓";
      void drawDocuments();
    };
    view.querySelectorAll("[data-doc-view]").forEach(button => {
      button.onclick = () => {
        documentViewMode = button.dataset.docView;
        view.querySelectorAll("[data-doc-view]").forEach(item => {
          const selected = item.dataset.docView === documentViewMode;
          item.classList.toggle("selected", selected);
          item.setAttribute("aria-pressed", String(selected));
        });
        void drawDocuments();
      };
    });
    document.getElementById("uploadDocument").onclick = () => void openDocumentUpload();
    document.getElementById("manageDocumentFolders").onclick = () => void manageDocumentMetadata("folders");
    document.getElementById("manageDocumentCategories").onclick = () => void manageDocumentMetadata("categories");
    document.getElementById("documentsList").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-document-action]");
      if (!button) return;
      const { documentAction: action, documentId } = button.dataset;
      if (action === "upload") void openDocumentUpload();
      if (action === "detail") void showDocumentDetail(documentId);
      if (action === "preview") void showDocumentPreview(documentId);
      if (action === "download") void downloadDocument(documentId);
      if (action === "edit") void editDocumentInfo(documentId);
      if (action === "delete") void deleteDocument(documentId);
    };
    await drawDocuments();
    if (options.documentId) await showDocumentDetail(options.documentId);
  } catch (error) {
    reportError(error);
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    view.innerHTML = `<div class="card error-state"><strong>Dokumen belum dapat dibuka</strong><p>${esc(error?.message || "Terjadi kesalahan saat membaca dokumen.")}</p><button class="primary" id="retryDocuments">Coba lagi</button></div>`;
    document.getElementById("retryDocuments").onclick = () => void openDocuments(options);
  }
}

async function drawDocuments() {
  const list = document.getElementById("documentsList");
  if (!list) return;
  try {
    const rows = await documentsService.list({
      query: document.getElementById("documentsSearch").value,
      categoryId: document.getElementById("documentsCategoryFilter").value,
      folderId: document.getElementById("documentsFolderFilter").value,
      sortBy: documentSortBy,
      direction: documentSortDirection
    });
    documentRows = rows;
    if (!rows.length) {
      const hasAnyDocuments = (await documentsService.list()).length > 0;
      list.innerHTML = `<div class="card empty-state"><span class="empty-state-icon">▤</span><strong>${hasAnyDocuments ? "Tidak ada dokumen yang cocok" : "Belum ada dokumen"}</strong><p>${hasAnyDocuments ? "Ubah pencarian atau filter, atau pilih Upload dokumen." : "Upload PDF, Office, teks, atau gambar untuk menyimpan dokumen di perangkat ini."}</p>${hasAnyDocuments ? "" : '<button class="primary" data-document-action="upload">Upload dokumen</button>'}</div>`;
      return;
    }
    const articles = rows.map(item => `<article class="card document-card">
      <button class="document-name" data-document-action="detail" data-document-id="${esc(item.id)}">
        <span class="document-file-icon document-ext-${esc(item.extension)}">${esc(item.extension.toUpperCase())}</span>
        <span class="document-name-text"><strong>${esc(item.name)}</strong><small>${esc(item.categoryName || "Tanpa kategori")} · ${esc(item.folderName || "Tanpa folder")}</small></span>
      </button>
      <div class="document-meta"><span>${formatFileSize(item.size)}</span><span>${esc(item.extension.toUpperCase())}</span><span>${formatDocumentDate(item.uploadedAt || item.createdAt)}</span></div>
      <div class="document-card-actions">
        <button class="mini" data-document-action="preview" data-document-id="${esc(item.id)}">Pratinjau</button>
        <button class="mini" data-document-action="download" data-document-id="${esc(item.id)}">Unduh</button>
        <button class="mini" data-document-action="edit" data-document-id="${esc(item.id)}">Edit</button>
        <button class="mini danger" data-document-action="delete" data-document-id="${esc(item.id)}">Hapus</button>
      </div>
    </article>`).join("");
    list.innerHTML = documentViewMode === "grid" ? `<div class="document-grid">${articles}</div>` : `<div class="document-list">${articles}</div>`;
  } catch (error) {
    reportError(error);
    list.innerHTML = `<div class="card error-state"><strong>Dokumen gagal dimuat</strong><p>${esc(error?.message || "Penyimpanan tidak dapat dibaca.")}</p><button class="secondary" id="retryDocumentList">Coba lagi</button></div>`;
    document.getElementById("retryDocumentList").onclick = () => void drawDocuments();
  }
}

async function openDocumentUpload() {
  try {
    await refreshDocuments();
    const accepted = documentsService.EXTENSIONS.map(extension => `.${extension}`).join(",");
    document.getElementById("modalTitle").textContent = "Upload dokumen";
    document.getElementById("modalBody").innerHTML = `<form id="documentUploadForm">
      <p class="muted">File disimpan sebagai Blob di IndexedDB pada perangkat ini. Tidak ada unggah ke server.</p>
      <div class="field"><label for="documentFiles">Pilih file</label><input id="documentFiles" type="file" accept="${esc(accepted)}" multiple required></div>
      <div class="field"><label for="uploadCategory">Kategori</label><select id="uploadCategory">${documentCategoryOptions()}</select></div>
      <div class="field"><label for="uploadFolder">Folder</label><select id="uploadFolder">${documentFolderOptions()}</select></div>
      <div id="documentUploadStatus" class="muted" role="status"></div>
      <div class="action-row"><button class="primary" id="submitDocumentUpload" type="submit">Simpan di perangkat</button><button class="secondary" type="button" id="cancelDocumentUpload">Batal</button></div>
    </form>`;
    openModal();
    document.getElementById("cancelDocumentUpload").onclick = closeModal;
    document.getElementById("documentUploadForm").onsubmit = async event => {
      event.preventDefault();
      const files = [...document.getElementById("documentFiles").files];
      if (!files.length) return;
      const submit = document.getElementById("submitDocumentUpload");
      const status = document.getElementById("documentUploadStatus");
      submit.disabled = true;
      submit.textContent = "Menyimpan…";
      status.textContent = `Menyimpan ${files.length} file ke IndexedDB…`;
      const failures = [];
      let saved = 0;
      for (const file of files) {
        try {
          await documentsService.upload(file, {
            categoryId: document.getElementById("uploadCategory").value,
            folderId: document.getElementById("uploadFolder").value
          });
          saved++;
        } catch (error) {
          console.error("Document upload failed", { name: file.name, error });
          failures.push(`${file.name}: ${error?.message || "Upload gagal."}`);
        }
      }
      document.getElementById("documentFiles").value = "";
      try {
        await refreshDocuments();
        await drawDocuments();
        renderHome();
      } catch (error) {
        reportError(error);
      }
      submit.disabled = false;
      submit.textContent = "Simpan di perangkat";
      if (failures.length) {
        status.className = "document-upload-errors";
        status.textContent = `${saved} file tersimpan. ${failures.join(" | ")}`;
      } else {
        closeModal();
        toast(`${saved} dokumen tersimpan permanen di perangkat.`);
      }
    };
  } catch (error) {
    reportError(error);
  }
}

async function downloadDocument(documentId) {
  try {
    const file = await documentsService.getFile(documentId);
    if (!file) return;
    const blob = file.blob.type === file.mimeType ? file.blob : new Blob([file.blob], { type: file.mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.document.name;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    toast("Dokumen siap diunduh.");
  } catch (error) {
    reportError(error);
  }
}

async function showDocumentPreview(documentId) {
  try {
    closeModal();
    const file = await documentsService.preview(documentId);
    if (!file) throw new Error("Dokumen tidak ditemukan.");
    document.getElementById("modalTitle").textContent = file.document.name;
    const metadata = `<p class="muted">${esc(file.mimeType)} · ${formatFileSize(file.document.size)}</p>`;
    const actions = `<div class="action-row"><button class="primary" id="downloadPreviewDocument">Unduh dokumen</button><button class="secondary" id="closeDocumentPreview">Tutup</button></div>`;
    const body = document.getElementById("modalBody");
    body.innerHTML = metadata;
    if (file.kind === "text") {
      const previewText = document.createElement("pre");
      previewText.className = "document-text-preview";
      previewText.textContent = file.text;
      body.append(previewText);
      if (file.truncated) {
        const note = document.createElement("p");
        note.className = "muted";
        note.textContent = "Pratinjau dibatasi pada 1 MB pertama. Unduh untuk membaca seluruh file.";
        body.append(note);
      }
    } else if (file.kind === "image" || file.kind === "pdf") {
      const displayBlob = file.blob.type === file.mimeType ? file.blob : new Blob([file.blob], { type: file.mimeType });
      activeDocumentUrl = URL.createObjectURL(displayBlob);
      if (file.kind === "image") {
        const image = document.createElement("img");
        image.className = "document-image-preview";
        image.alt = file.document.name;
        image.src = activeDocumentUrl;
        image.onerror = () => {
          const errorMessage = document.getElementById("documentPreviewError");
          if (errorMessage) errorMessage.textContent = "Browser tidak dapat membaca gambar ini. Coba unduh untuk memeriksa file.";
        };
        body.append(image);
        const errorMessage = document.createElement("p");
        errorMessage.id = "documentPreviewError";
        errorMessage.className = "document-preview-error";
        body.append(errorMessage);
      } else {
        const frame = document.createElement("iframe");
        frame.className = "document-pdf-preview";
        frame.title = `Pratinjau ${file.document.name}`;
        frame.src = activeDocumentUrl;
        body.append(frame);
        const note = document.createElement("p");
        note.className = "muted";
        note.textContent = "Jika pratinjau PDF tidak muncul, unduh file untuk membukanya.";
        body.append(note);
      }
    } else {
      const note = document.createElement("p");
      note.className = "document-preview-unavailable";
      note.textContent = "Browser tidak dapat menampilkan pratinjau format ini. Dokumen tetap tersimpan; unduh untuk membukanya dengan aplikasi yang sesuai.";
      body.append(note);
    }
    body.insertAdjacentHTML("beforeend", actions);
    document.getElementById("downloadPreviewDocument").onclick = () => void downloadDocument(documentId);
    document.getElementById("closeDocumentPreview").onclick = closeModal;
    openModal();
  } catch (error) {
    reportError(error);
    closeModal();
    document.getElementById("modalTitle").textContent = "Pratinjau gagal";
    document.getElementById("modalBody").innerHTML = `<div class="error-state"><strong>Dokumen tidak dapat dipratinjau</strong><p>${esc(error?.message || "File tidak dapat dibaca.")}</p><button class="secondary" id="closePreviewError">Tutup</button></div>`;
    document.getElementById("closePreviewError").onclick = closeModal;
    openModal();
  }
}

async function showDocumentDetail(documentId) {
  try {
    const documentRecord = await documentsService.get(documentId);
    if (!documentRecord) throw new Error("Dokumen tidak ditemukan.");
    const category = documentCategories.find(item => item.id === documentRecord.categoryId)?.name || "Tanpa kategori";
    const folder = documentFolders.find(item => item.id === documentRecord.folderId);
    document.getElementById("modalTitle").textContent = documentRecord.name;
    document.getElementById("modalBody").innerHTML = `<div class="document-detail">
      <div><small>Format</small><strong>${esc(documentRecord.extension.toUpperCase())} · ${esc(documentRecord.mimeType)}</strong></div>
      <div><small>Ukuran</small><strong>${formatFileSize(documentRecord.size)}</strong></div>
      <div><small>Tanggal upload</small><strong>${formatDocumentDate(documentRecord.uploadedAt || documentRecord.createdAt)}</strong></div>
      <div><small>Kategori</small><strong>${esc(category)}</strong></div>
      <div><small>Folder</small><strong>${esc(folder ? documentFolderPath(folder) : "Tanpa folder")}</strong></div>
    </div><div class="action-row document-detail-actions">
      <button class="primary" id="previewDocumentDetail">Pratinjau</button>
      <button class="secondary" id="downloadDocumentDetail">Unduh</button>
      <button class="secondary" id="editDocumentDetail">Edit info</button>
      <button class="secondary" id="closeDocumentDetail">Tutup</button>
    </div>`;
    document.getElementById("previewDocumentDetail").onclick = () => void showDocumentPreview(documentId);
    document.getElementById("downloadDocumentDetail").onclick = () => void downloadDocument(documentId);
    document.getElementById("editDocumentDetail").onclick = () => void editDocumentInfo(documentId);
    document.getElementById("closeDocumentDetail").onclick = closeModal;
    openModal();
  } catch (error) {
    reportError(error);
  }
}

async function editDocumentInfo(documentId) {
  try {
    const documentRecord = await documentsService.get(documentId);
    if (!documentRecord) throw new Error("Dokumen tidak ditemukan.");
    document.getElementById("modalTitle").textContent = "Edit informasi dokumen";
    document.getElementById("modalBody").innerHTML = `<form id="editDocumentForm">
      <div class="field"><label for="editDocumentName">Nama file</label><input id="editDocumentName" maxlength="255" required value="${esc(documentRecord.name)}"><small class="muted">Ekstensi .${esc(documentRecord.extension)} dipertahankan.</small></div>
      <div class="field"><label for="editDocumentCategory">Kategori</label><select id="editDocumentCategory">${documentCategoryOptions(documentRecord.categoryId)}</select></div>
      <div class="field"><label for="editDocumentFolder">Folder</label><select id="editDocumentFolder">${documentFolderOptions(documentRecord.folderId)}</select></div>
      <div class="action-row"><button class="primary" type="submit">Simpan perubahan</button><button class="secondary" type="button" id="cancelDocumentEdit">Batal</button></div>
    </form>`;
    openModal();
    document.getElementById("cancelDocumentEdit").onclick = closeModal;
    document.getElementById("editDocumentForm").onsubmit = async event => {
      event.preventDefault();
      try {
        await documentsService.update(documentId, {
          name: document.getElementById("editDocumentName").value,
          categoryId: document.getElementById("editDocumentCategory").value,
          folderId: document.getElementById("editDocumentFolder").value
        });
        await refreshDocuments();
        closeModal();
        await drawDocuments();
        toast("Informasi dokumen diperbarui.");
      } catch (error) {
        reportError(error);
      }
    };
  } catch (error) {
    reportError(error);
  }
}

async function deleteDocument(documentId) {
  const item = documentRows.find(row => row.id === documentId);
  if (!confirm(`Hapus dokumen${item ? ` “${item.name}”` : ""} secara permanen? File Blob juga akan dihapus.`)) return;
  try {
    await documentsService.delete(documentId);
    await refreshDocuments();
    await drawDocuments();
    renderHome();
    toast("Dokumen dan file tersimpan dihapus.");
  } catch (error) {
    reportError(error);
  }
}

async function documentNameForm(title, label, value, onSave) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = `<form id="documentNameForm"><div class="field"><label for="documentNameInput">${esc(label)}</label><input id="documentNameInput" maxlength="255" required value="${esc(value)}"></div><div class="action-row"><button class="primary" type="submit">Simpan</button><button class="secondary" type="button" id="cancelDocumentName">Batal</button></div></form>`;
  openModal();
  document.getElementById("cancelDocumentName").onclick = closeModal;
  document.getElementById("documentNameForm").onsubmit = async event => {
    event.preventDefault();
    try {
      await onSave(document.getElementById("documentNameInput").value);
    } catch (error) {
      reportError(error);
    }
  };
}

async function manageDocumentMetadata(section = "folders") {
  try {
    await refreshDocuments();
    const categoryRows = documentCategories.map(category => `<div class="metadata-row"><span>${esc(category.name)}</span><span><button class="mini" data-category-rename="${esc(category.id)}">Ubah nama</button><button class="mini danger" data-category-delete="${esc(category.id)}">Hapus</button></span></div>`).join("") || '<p class="empty">Belum ada kategori.</p>';
    const folderRows = documentFolders.map(folder => `<div class="metadata-row"><span>${esc(documentFolderPath(folder))}</span><span><button class="mini" data-folder-rename="${esc(folder.id)}">Ubah nama</button><button class="mini danger" data-folder-delete="${esc(folder.id)}">Hapus</button></span></div>`).join("") || '<p class="empty">Belum ada folder.</p>';
    document.getElementById("modalTitle").textContent = "Kelola folder & kategori";
    document.getElementById("modalBody").innerHTML = `<section class="document-manager-section ${section === "categories" ? "manager-focus" : ""}">
      <h3>Kategori</h3>${categoryRows}
      <form id="newDocumentCategory"><div class="field"><label for="newDocumentCategoryName">Kategori baru</label><input id="newDocumentCategoryName" maxlength="100" required></div><button class="secondary" type="submit">Tambah kategori</button></form>
    </section>
    <section class="document-manager-section ${section === "folders" ? "manager-focus" : ""}">
      <h3>Folder</h3>${folderRows}
      <form id="newDocumentFolder"><div class="field"><label for="newDocumentFolderName">Folder baru</label><input id="newDocumentFolderName" maxlength="100" required></div>
        <div class="field"><label for="newDocumentFolderParent">Folder induk</label><select id="newDocumentFolderParent"><option value="">Folder utama</option>${documentFolders.map(folder => `<option value="${esc(folder.id)}">${esc(documentFolderPath(folder))}</option>`).join("")}</select></div>
        <button class="secondary" type="submit">Tambah folder</button>
      </form>
    </section><div class="action-row"><button class="primary" id="closeDocumentManager">Selesai</button></div>`;
    openModal();
    document.getElementById("closeDocumentManager").onclick = closeModal;
    document.getElementById("newDocumentCategory").onsubmit = async event => {
      event.preventDefault();
      try {
        await documentsService.createCategory(document.getElementById("newDocumentCategoryName").value);
        await refreshDocuments();
        await drawDocuments();
        toast("Kategori dokumen dibuat.");
        await manageDocumentMetadata("categories");
      } catch (error) {
        reportError(error);
      }
    };
    document.getElementById("newDocumentFolder").onsubmit = async event => {
      event.preventDefault();
      try {
        await documentsService.createFolder(
          document.getElementById("newDocumentFolderName").value,
          document.getElementById("newDocumentFolderParent").value
        );
        await refreshDocuments();
        await drawDocuments();
        toast("Folder dokumen dibuat.");
        await manageDocumentMetadata("folders");
      } catch (error) {
        reportError(error);
      }
    };
    document.getElementById("modalBody").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const categoryRename = event.target.closest("[data-category-rename]");
      const categoryDelete = event.target.closest("[data-category-delete]");
      const folderRename = event.target.closest("[data-folder-rename]");
      const folderDelete = event.target.closest("[data-folder-delete]");
      if (categoryRename) {
        const item = documentCategories.find(category => category.id === categoryRename.dataset.categoryRename);
        if (item) void documentNameForm("Ubah nama kategori", "Nama kategori", item.name, async name => {
          await documentsService.renameCategory(item.id, name);
          await refreshDocuments();
          await drawDocuments();
          await manageDocumentMetadata("categories");
        });
      }
      if (categoryDelete) {
        const category = documentCategories.find(item => item.id === categoryDelete.dataset.categoryDelete);
        if (category && confirm(`Hapus kategori “${category.name}”? Kategori yang masih digunakan tidak dapat dihapus.`)) {
          void documentsService.deleteCategory(category.id).then(async () => {
            await refreshDocuments();
            await drawDocuments();
            await manageDocumentMetadata("categories");
          }).catch(reportError);
        }
      }
      if (folderRename) {
        const item = documentFolders.find(folder => folder.id === folderRename.dataset.folderRename);
        if (item) void documentNameForm("Ubah nama folder", "Nama folder", item.name, async name => {
          await documentsService.renameFolder(item.id, name);
          closeModal();
          await refreshDocuments();
          await drawDocuments();
          await manageDocumentMetadata("folders");
        });
      }
      if (folderDelete) {
        const folder = documentFolders.find(item => item.id === folderDelete.dataset.folderDelete);
        if (folder && confirm(`Hapus folder “${documentFolderPath(folder)}”? Folder yang berisi dokumen atau subfolder tidak dapat dihapus.`)) {
          void documentsService.deleteFolder(folder.id).then(async () => {
            await refreshDocuments();
            await drawDocuments();
            await manageDocumentMetadata("folders");
          }).catch(reportError);
        }
      }
    };
  } catch (error) {
    reportError(error);
  }
}

function clearContactListUrls() {
  for (const url of contactListUrls) URL.revokeObjectURL(url);
  contactListUrls = [];
}

async function refreshContacts() {
  [contactCategories, contactRows] = await Promise.all([
    contactsService.categories(),
    contactsService.list({ sortBy: contactSortBy, direction: contactSortDirection })
  ]);
  const categoryFilter = document.getElementById("contactsCategoryFilter");
  if (categoryFilter) {
    const selected = categoryFilter.value;
    categoryFilter.innerHTML = `<option value="">Semua kategori</option>${contactCategories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}`;
    if (contactCategories.some(category => category.id === selected)) categoryFilter.value = selected;
  }
}

function contactCategoryOptions(selected = "", allLabel = "Tanpa kategori") {
  return `<option value="">${esc(allLabel)}</option>${contactCategories.map(category =>
    `<option value="${esc(category.id)}" ${category.id === selected ? "selected" : ""}>${esc(category.name)}</option>`
  ).join("")}`;
}

function contactInitials(name) {
  return String(name || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toLocaleUpperCase();
}

async function openContacts(options = {}) {
  if (!isReady) return;
  try {
    if (!contactsService) throw new Error("Core System kontak tidak tersedia.");
    clearFamilyTreePhotoUrls();
    clearContactListUrls();
    await refreshContacts();
    activeModule = "Kontak";
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="contactsBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Kontak</h1></div>
      <div class="contacts-toolbar">
        <input class="searchbox" id="contactsSearch" type="search" placeholder="Cari nama, telepon, email…" aria-label="Cari kontak">
        <select class="searchbox" id="contactsCategoryFilter" aria-label="Filter kategori"><option value="">Semua kategori</option>${contactCategories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}</select>
        <button class="secondary" id="contactsFavorites" aria-pressed="false">☆ Favorit</button>
      </div>
      <div class="contacts-toolbar contact-sort-toolbar">
        <label class="sort-control">Urutkan<select class="searchbox" id="contactsSort"><option value="name">Nama</option><option value="createdAt">Tanggal ditambahkan</option></select></label>
        <button class="secondary" id="contactsDirection" aria-label="Urutan menaik">↑</button>
        <div class="view-toggle" aria-label="Tampilan kontak"><button class="mini ${contactViewMode === "grid" ? "selected" : ""}" data-contact-view="grid" aria-pressed="${contactViewMode === "grid"}">▦ Grid</button><button class="mini ${contactViewMode === "list" ? "selected" : ""}" data-contact-view="list" aria-pressed="${contactViewMode === "list"}">☷ List</button></div>
      </div>
      <div class="action-row contacts-main-actions"><button class="primary" id="addContact">＋ Tambah kontak</button><button class="secondary" id="manageContactCategories">Kategori</button></div>
      <div id="contactsList" aria-live="polite"></div>`;
    document.getElementById("contactsBack").onclick = showHome;
    document.getElementById("contactsSearch").oninput = () => void drawContacts();
    document.getElementById("contactsCategoryFilter").onchange = () => void drawContacts();
    document.getElementById("contactsFavorites").onclick = event => {
      const button = event.currentTarget;
      const selected = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("selected", selected);
      button.textContent = selected ? "★ Favorit" : "☆ Favorit";
      void drawContacts();
    };
    document.getElementById("contactsSort").value = contactSortBy;
    document.getElementById("contactsSort").onchange = event => {
      contactSortBy = event.target.value;
      void drawContacts();
    };
    document.getElementById("contactsDirection").textContent = contactSortDirection === "asc" ? "↑" : "↓";
    document.getElementById("contactsDirection").onclick = event => {
      contactSortDirection = contactSortDirection === "asc" ? "desc" : "asc";
      event.currentTarget.textContent = contactSortDirection === "asc" ? "↑" : "↓";
      void drawContacts();
    };
    view.querySelectorAll("[data-contact-view]").forEach(button => {
      button.onclick = () => {
        contactViewMode = button.dataset.contactView;
        view.querySelectorAll("[data-contact-view]").forEach(item => {
          const selected = item.dataset.contactView === contactViewMode;
          item.classList.toggle("selected", selected);
          item.setAttribute("aria-pressed", String(selected));
        });
        void drawContacts();
      };
    });
    document.getElementById("addContact").onclick = () => void editContact();
    document.getElementById("manageContactCategories").onclick = () => void manageContactCategories();
    document.getElementById("contactsList").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-contact-action]");
      if (!button) return;
      const { contactAction: action, contactId } = button.dataset;
      if (action === "add") void editContact();
      if (action === "detail") void showContactDetail(contactId);
      if (action === "edit") void editContact(contactId);
      if (action === "delete") void deleteContact(contactId);
      if (action === "favorite") void toggleContactFavorite(contactId);
    };
    await drawContacts();
    if (options.contactId) await showContactDetail(options.contactId);
  } catch (error) {
    reportError(error);
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    view.innerHTML = `<div class="card error-state"><strong>Kontak belum dapat dibuka</strong><p>${esc(error?.message || "Terjadi kesalahan saat membaca kontak.")}</p><button class="primary" id="retryContacts">Coba lagi</button></div>`;
    document.getElementById("retryContacts").onclick = () => void openContacts(options);
  }
}

async function drawContacts() {
  const list = document.getElementById("contactsList");
  if (!list) return;
  clearContactListUrls();
  try {
    const rows = await contactsService.list({
      query: document.getElementById("contactsSearch").value,
      categoryId: document.getElementById("contactsCategoryFilter").value,
      favoritesOnly: document.getElementById("contactsFavorites").getAttribute("aria-pressed") === "true",
      sortBy: contactSortBy,
      direction: contactSortDirection
    });
    contactRows = rows;
    if (!rows.length) {
      const anyContacts = (await contactsService.list()).length > 0;
      list.innerHTML = `<div class="card empty-state"><span class="empty-state-icon">♧</span><strong>${anyContacts ? "Tidak ada kontak yang cocok" : "Belum ada kontak"}</strong><p>${anyContacts ? "Ubah kata pencarian atau filter kategori/favorit." : "Tambahkan kontak pertama untuk mulai mengelola relasi dan informasi penting."}</p>${anyContacts ? "" : '<button class="primary" data-contact-action="add">Tambah kontak</button>'}</div>`;
      return;
    }
    const cards = [];
    for (const contact of rows) {
      let avatar = `<span class="contact-initials">${esc(contactInitials(contact.name))}</span>`;
      if (contact.photoMediaId) {
        try {
          const photo = await contactsService.getPhoto(contact.id);
          if (photo) {
            const url = URL.createObjectURL(photo.blob.type === photo.mimeType ? photo.blob : new Blob([photo.blob], { type: photo.mimeType }));
            contactListUrls.push(url);
            avatar = `<img src="${url}" alt="" loading="lazy">`;
          }
        } catch (error) {
          console.error("Contact photo could not be displayed", { contactId: contact.id, error });
          avatar = `<span class="contact-photo-missing" title="${esc(error?.message || "Foto tidak tersedia")}">${esc(contactInitials(contact.name))}</span>`;
        }
      }
      cards.push(`<article class="card contact-card">
        <button class="contact-summary" data-contact-action="detail" data-contact-id="${esc(contact.id)}">
          <span class="contact-avatar">${avatar}</span>
          <span class="contact-summary-text"><strong>${esc(contact.name)}</strong><small>${esc(contact.categoryName || "Tanpa kategori")}</small>${contact.company ? `<small>${esc(contact.company)}</small>` : ""}</span>
        </button>
        ${contact.phone ? `<a class="contact-quick-link" href="${esc(contactsService.links(contact).phone)}">☎ ${esc(contact.phone)}</a>` : ""}
        <div class="contact-card-actions">
          <button class="mini" data-contact-action="favorite" data-contact-id="${esc(contact.id)}" aria-label="${contact.favorite ? "Hapus dari favorit" : "Tambahkan ke favorit"}">${contact.favorite ? "★ Favorit" : "☆ Favorit"}</button>
          <button class="mini" data-contact-action="edit" data-contact-id="${esc(contact.id)}">Edit</button>
          <button class="mini danger" data-contact-action="delete" data-contact-id="${esc(contact.id)}">Hapus</button>
        </div>
      </article>`);
    }
    list.innerHTML = contactViewMode === "grid" ? `<div class="contact-grid">${cards.join("")}</div>` : `<div class="contact-list">${cards.join("")}</div>`;
    list.querySelectorAll(".contact-avatar img").forEach(image => {
      image.onerror = () => {
        const fallback = document.createElement("span");
        fallback.className = "contact-photo-missing";
        fallback.textContent = image.closest(".contact-card").querySelector(".contact-summary-text strong").textContent.trim().split(/\s+/).slice(0, 2).map(name => name[0]).join("").toUpperCase();
        image.replaceWith(fallback);
      };
    });
  } catch (error) {
    reportError(error);
    list.innerHTML = `<div class="card error-state"><strong>Kontak gagal dimuat</strong><p>${esc(error?.message || "Penyimpanan kontak tidak dapat dibaca.")}</p><button class="secondary" id="retryContactList">Coba lagi</button></div>`;
    document.getElementById("retryContactList").onclick = () => void drawContacts();
  }
}

async function editContact(contactId) {
  try {
    const old = contactId ? await contactsService.get(contactId) : null;
    if (contactId && !old) throw new Error("Kontak tidak ditemukan.");
    if (activeContactUrl) URL.revokeObjectURL(activeContactUrl);
    activeContactUrl = null;
    let photoPreview = "";
    let photoError = "";
    if (old?.photoMediaId) {
      try {
        const photo = await contactsService.getPhoto(contactId);
        if (photo) {
          activeContactUrl = URL.createObjectURL(photo.blob.type === photo.mimeType ? photo.blob : new Blob([photo.blob], { type: photo.mimeType }));
          photoPreview = `<img src="${activeContactUrl}" alt="Foto ${esc(old.name)}">`;
        }
      } catch (error) {
        photoError = error?.message || "Foto lama tidak tersedia.";
      }
    }
    document.getElementById("modalTitle").textContent = old ? "Edit kontak" : "Tambah kontak";
    document.getElementById("modalBody").innerHTML = `<form id="contactForm">
      <div class="contact-photo-editor"><div class="contact-avatar contact-form-avatar" id="contactPhotoPreview">${photoPreview || `<span class="contact-initials">${esc(contactInitials(old?.name || "Kontak"))}</span>`}</div><div class="field"><label for="contactPhoto">Foto profil</label><input id="contactPhoto" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif"><small class="muted">Foto disimpan lokal di perangkat. Format PNG, JPEG, WebP, GIF, BMP, AVIF.</small>${photoError ? `<small class="document-upload-errors">${esc(photoError)}</small>` : ""}</div></div>
      ${old?.photoMediaId ? '<label class="contact-remove-photo"><input id="removeContactPhoto" type="checkbox"> Hapus foto saat disimpan</label>' : ""}
      <div class="field"><label for="contactName">Nama lengkap *</label><input id="contactName" name="name" maxlength="120" required value="${esc(old?.name || "")}" autocomplete="name"></div>
      <div class="field"><label for="contactPhone">Nomor telepon</label><input id="contactPhone" name="phone" type="tel" maxlength="40" value="${esc(old?.phone || "")}" autocomplete="tel"></div>
      <div class="field"><label for="contactEmail">Email</label><input id="contactEmail" name="email" type="email" maxlength="254" value="${esc(old?.email || "")}" autocomplete="email"></div>
      <div class="field"><label for="contactAddress">Alamat</label><textarea id="contactAddress" name="address" maxlength="2000" autocomplete="street-address">${esc(old?.address || "")}</textarea></div>
      <div class="field"><label for="contactBirthday">Tanggal lahir</label><input id="contactBirthday" name="birthday" type="date" value="${esc(old?.birthday || "")}"></div>
      <div class="field"><label for="contactCompany">Perusahaan atau pekerjaan</label><input id="contactCompany" name="company" maxlength="120" value="${esc(old?.company || "")}" autocomplete="organization"></div>
      <div class="field"><label for="contactCategory">Kategori</label><select id="contactCategory" name="categoryId">${contactCategoryOptions(old?.categoryId, "Tanpa kategori")}</select></div>
      <div class="field"><label for="contactNotes">Catatan tambahan</label><textarea id="contactNotes" name="notes" maxlength="20000">${esc(old?.notes || "")}</textarea></div>
      <label class="contact-favorite-input"><input id="contactFavorite" type="checkbox" ${old?.favorite ? "checked" : ""}> Simpan sebagai favorit</label>
      <div class="action-row"><button class="primary" type="submit">Simpan kontak</button><button class="secondary" type="button" id="cancelContactForm">Batal</button></div>
    </form>`;
    openModal();
    document.getElementById("cancelContactForm").onclick = closeModal;
    document.getElementById("contactPhoto").onchange = event => {
      const file = event.target.files[0];
      if (!file) return;
      if (activeContactUrl) URL.revokeObjectURL(activeContactUrl);
      activeContactUrl = URL.createObjectURL(file);
      document.getElementById("contactPhotoPreview").innerHTML = `<img src="${activeContactUrl}" alt="Pratinjau foto kontak">`;
      const removePhoto = document.getElementById("removeContactPhoto");
      if (removePhoto) removePhoto.checked = false;
    };
    document.getElementById("contactForm").onsubmit = async event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      try {
        const photo = document.getElementById("contactPhoto").files[0] || null;
        await contactsService.save({
          id: old?.id,
          name: form.get("name"),
          phone: form.get("phone"),
          email: form.get("email"),
          address: form.get("address"),
          birthday: form.get("birthday"),
          company: form.get("company"),
          categoryId: form.get("categoryId"),
          notes: form.get("notes"),
          favorite: document.getElementById("contactFavorite").checked,
          photo,
          removePhoto: document.getElementById("removeContactPhoto")?.checked || false
        });
        await refreshContacts();
        closeModal();
        await drawContacts();
        renderHome();
        toast(old ? "Kontak diperbarui." : "Kontak ditambahkan.");
      } catch (error) {
        reportError(error);
      }
    };
  } catch (error) {
    reportError(error);
  }
}

async function showContactDetail(contactId) {
  try {
    const contact = await contactsService.get(contactId);
    if (!contact) throw new Error("Kontak tidak ditemukan.");
    if (activeContactUrl) URL.revokeObjectURL(activeContactUrl);
    activeContactUrl = null;
    let photoMarkup = `<span class="contact-initials">${esc(contactInitials(contact.name))}</span>`;
    let photoError = "";
    if (contact.photoMediaId) {
      try {
        const photo = await contactsService.getPhoto(contactId);
        if (photo) {
          activeContactUrl = URL.createObjectURL(photo.blob.type === photo.mimeType ? photo.blob : new Blob([photo.blob], { type: photo.mimeType }));
          photoMarkup = `<img src="${activeContactUrl}" alt="Foto ${esc(contact.name)}">`;
        }
      } catch (error) {
        photoError = error?.message || "Foto tidak tersedia.";
      }
    }
    const links = contactsService.links(contact);
    const categoryName = contactCategories.find(category => category.id === contact.categoryId)?.name || "Tanpa kategori";
    const detail = [
      ["Nomor telepon", contact.phone],
      ["Email", contact.email],
      ["Alamat", contact.address],
      ["Tanggal lahir", contact.birthday ? formatDocumentDate(contact.birthday) : ""],
      ["Perusahaan / pekerjaan", contact.company],
      ["Kategori", categoryName],
      ["Catatan", contact.notes]
    ].filter(([, value]) => value).map(([label, value]) => `<div class="contact-detail-row"><small>${esc(label)}</small><p>${esc(value).replace(/\n/g, "<br>")}</p></div>`).join("");
    document.getElementById("modalTitle").textContent = contact.name;
    document.getElementById("modalBody").innerHTML = `<div class="contact-detail-header"><div class="contact-avatar contact-detail-avatar">${photoMarkup}</div><div><h3>${esc(contact.name)}</h3><span class="muted">${esc(categoryName)}${contact.favorite ? " · ★ Favorit" : ""}</span></div></div>
      ${photoError ? `<p class="document-upload-errors">${esc(photoError)}</p>` : ""}<div class="contact-detail-links">
        ${links.phone ? `<a class="secondary contact-link" href="${esc(links.phone)}">☎ Telepon</a>` : ""}
        ${links.whatsapp ? `<a class="secondary contact-link" href="${esc(links.whatsapp)}" target="_blank" rel="noopener noreferrer">◉ WhatsApp</a>` : ""}
        ${links.email ? `<a class="secondary contact-link" href="${esc(links.email)}">✉ Email</a>` : ""}
      </div><div class="contact-detail-fields">${detail || '<p class="empty">Belum ada informasi tambahan.</p>'}</div>
      <div class="action-row"><button class="primary" id="editContactDetail">Edit kontak</button><button class="secondary" id="closeContactDetail">Tutup</button></div>`;
    const image = document.querySelector("#modalBody .contact-detail-avatar img");
    if (image) image.onerror = () => {
      image.remove();
      document.querySelector("#modalBody .contact-detail-avatar").textContent = contactInitials(contact.name);
    };
    document.getElementById("editContactDetail").onclick = () => {
      closeModal();
      void editContact(contactId);
    };
    document.getElementById("closeContactDetail").onclick = closeModal;
    openModal();
  } catch (error) {
    reportError(error);
  }
}

async function deleteContact(contactId) {
  const contact = contactRows.find(item => item.id === contactId);
  if (!confirm(`Hapus kontak${contact ? ` “${contact.name}”` : ""}? Foto profil juga akan dihapus.`)) return;
  try {
    await contactsService.delete(contactId);
    await refreshContacts();
    await drawContacts();
    renderHome();
    toast("Kontak dihapus.");
  } catch (error) {
    reportError(error);
  }
}

async function toggleContactFavorite(contactId) {
  try {
    await contactsService.toggleFavorite(contactId);
    await refreshContacts();
    await drawContacts();
  } catch (error) {
    reportError(error);
  }
}

async function manageContactCategories() {
  try {
    await refreshContacts();
    const categoryRows = contactCategories.map(category => `<div class="metadata-row"><span>${esc(category.name)}</span><span><button class="mini" data-contact-category-rename="${esc(category.id)}">Ubah nama</button><button class="mini danger" data-contact-category-delete="${esc(category.id)}">Hapus</button></span></div>`).join("") || '<p class="empty">Belum ada kategori kontak.</p>';
    document.getElementById("modalTitle").textContent = "Kategori kontak";
    document.getElementById("modalBody").innerHTML = `<div class="contact-category-list">${categoryRows}</div>
      <form id="newContactCategory"><div class="field"><label for="newContactCategoryName">Kategori baru</label><input id="newContactCategoryName" maxlength="100" required></div><button class="secondary" type="submit">Tambah kategori</button></form>
      <div class="action-row"><button class="primary" id="closeContactCategories">Selesai</button></div>`;
    openModal();
    document.getElementById("closeContactCategories").onclick = closeModal;
    document.getElementById("newContactCategory").onsubmit = async event => {
      event.preventDefault();
      try {
        await contactsService.createCategory(document.getElementById("newContactCategoryName").value);
        await refreshContacts();
        await drawContacts();
        toast("Kategori kontak ditambahkan.");
        await manageContactCategories();
      } catch (error) {
        reportError(error);
      }
    };
    document.getElementById("modalBody").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const renameButton = event.target.closest("[data-contact-category-rename]");
      const deleteButton = event.target.closest("[data-contact-category-delete]");
      if (renameButton) {
        const category = contactCategories.find(item => item.id === renameButton.dataset.contactCategoryRename);
        if (category) void documentNameForm("Ubah kategori kontak", "Nama kategori", category.name, async name => {
          await contactsService.renameCategory(category.id, name);
          closeModal();
          await refreshContacts();
          await drawContacts();
          await manageContactCategories();
        });
      }
      if (deleteButton) {
        const category = contactCategories.find(item => item.id === deleteButton.dataset.contactCategoryDelete);
        if (category && confirm(`Hapus kategori “${category.name}”? Kategori yang digunakan kontak tidak dapat dihapus.`)) {
          void contactsService.deleteCategory(category.id).then(async () => {
            await refreshContacts();
            await drawContacts();
            await manageContactCategories();
          }).catch(reportError);
        }
      }
    };
  } catch (error) {
    reportError(error);
  }
}

function clearFamilyTreePhotoUrls() {
  for (const url of familyTreePhotoUrls) URL.revokeObjectURL(url);
  familyTreePhotoUrls = [];
}

function familyInitials(name) {
  return String(name || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toLocaleUpperCase();
}

function familyDateLabel(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function familyGenderLabel(gender) {
  return ({ male: "Laki-laki", female: "Perempuan", other: "Lainnya", unspecified: "Tidak disebutkan" })[gender] || "Tidak disebutkan";
}

function familyParentLabel(member) {
  return member?.gender === "male" ? "Ayah" : member?.gender === "female" ? "Ibu" : "Orang tua";
}

async function refreshFamilyTree() {
  const result = await familyTreeService.list();
  familyAllMembers = result.members;
  familyMembers = familyAllMembers;
  familyRelations = result.relations;
}

async function familyConnectionRows(memberId) {
  const connections = await familyTreeService.relationships(memberId);
  return connections.map(({ person, role }) => ({
    person,
    label: role === "parent" ? familyParentLabel(person) :
      role === "spouse" ? "Suami / istri" :
      role === "child" ? "Anak" :
      role === "sibling" ? "Saudara kandung" :
      role === "grandparent" ? person.gender === "male" ? "Kakek" : person.gender === "female" ? "Nenek" : "Kakek / nenek" :
      "Cucu"
  }));
}

async function openFamilyTree(options = {}) {
  if (!isReady) return;
  try {
    if (!familyTreeService) throw new Error("Core System keluarga tidak tersedia.");
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    await refreshFamilyTree();
    familyTreeFocusId = options.memberId || "";
    familyTreeQuery = "";
    if (familyTreeFocusId) {
      familyTreeQuery = familyMembers.find(member => member.id === familyTreeFocusId)?.name || "";
      familyTreeLimit = Math.max(familyTreeLimit, 160);
    }
    activeModule = "Pohon Keluarga";
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="familyTreeBack" aria-label="Kembali"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Pohon Keluarga</h1></div>
      <div class="family-tree-toolbar">
        <input class="searchbox" id="familyTreeSearch" type="search" placeholder="Cari nama, tempat lahir, catatan…" aria-label="Cari anggota keluarga" value="${esc(familyTreeQuery)}">
        <select class="searchbox" id="familyTreeStatus" aria-label="Filter status"><option value="">Semua status</option><option value="alive">Masih hidup</option><option value="deceased">Telah meninggal</option></select>
        <select class="searchbox" id="familyTreeGender" aria-label="Filter jenis kelamin"><option value="">Semua jenis kelamin</option><option value="male">Laki-laki</option><option value="female">Perempuan</option><option value="other">Lainnya</option><option value="unspecified">Tidak disebutkan</option></select>
      </div>
      <div class="family-tree-toolbar family-tree-actions">
        <button class="primary" id="addFamilyMember">＋ Tambah anggota</button>
        <button class="secondary" id="familyTreeZoomOut" aria-label="Perkecil pohon">−</button>
        <span id="familyTreeZoomLabel" class="muted">${Math.round(familyTreeScale * 100)}%</span>
        <button class="secondary" id="familyTreeZoomIn" aria-label="Perbesar pohon">＋</button>
        <button class="secondary" id="familyTreeReset">Reset posisi</button>
      </div>
      <div id="familyTreeStatusMessage" class="muted family-tree-status" role="status"></div>
      <div id="familyTreeCanvas" class="family-tree-viewport" aria-label="Visualisasi pohon keluarga"></div>
      <div id="familyTreeSearchResults"></div>`;
    document.getElementById("familyTreeBack").onclick = showHome;
    document.getElementById("familyTreeSearch").oninput = event => {
      familyTreeQuery = event.target.value;
      familyTreeFocusId = "";
      void drawFamilyTree();
    };
    document.getElementById("familyTreeStatus").onchange = () => void drawFamilyTree();
    document.getElementById("familyTreeGender").onchange = () => void drawFamilyTree();
    document.getElementById("addFamilyMember").onclick = () => void editFamilyMember();
    document.getElementById("familyTreeZoomOut").onclick = () => void setFamilyTreeZoom(familyTreeScale - 0.1);
    document.getElementById("familyTreeZoomIn").onclick = () => void setFamilyTreeZoom(familyTreeScale + 0.1);
    document.getElementById("familyTreeReset").onclick = async () => {
      familyTreeScale = 1;
      familyTreeFocusId = "";
      document.getElementById("familyTreeZoomLabel").textContent = "100%";
      await drawFamilyTree({ resetPosition: true });
      document.getElementById("familyTreeCanvas").scrollTo(0, 0);
    };
    view.onclick = event => {
      if (!(event.target instanceof Element)) return;
      const action = event.target.closest("[data-family-action]");
      if (action) {
        const { familyAction, familyId } = action.dataset;
        if (familyAction === "add") void editFamilyMember();
        if (familyAction === "detail") void showFamilyDetail(familyId);
        if (familyAction === "load-more") {
          familyTreeLimit += 160;
          void drawFamilyTree();
        }
        return;
      }
      const result = event.target.closest("[data-family-member]");
      if (result) void showFamilyDetail(result.dataset.familyMember);
    };
    await drawFamilyTree();
  } catch (error) {
    reportError(error);
    const view = document.getElementById("view");
    document.getElementById("main").classList.add("hidden");
    view.classList.remove("hidden");
    view.innerHTML = `<div class="card error-state"><strong>Pohon keluarga belum dapat dibuka</strong><p>${esc(error?.message || "Terjadi kesalahan saat membaca data keluarga.")}</p><button class="primary" id="retryFamilyTree">Coba lagi</button></div>`;
    document.getElementById("retryFamilyTree").onclick = () => void openFamilyTree(options);
  }
}

async function setFamilyTreeZoom(scale) {
  const viewport = document.getElementById("familyTreeCanvas");
  const oldScale = familyTreeScale;
  const oldLeft = viewport?.scrollLeft || 0;
  const oldTop = viewport?.scrollTop || 0;
  familyTreeScale = Math.min(1.7, Math.max(0.5, Math.round(scale * 10) / 10));
  await drawFamilyTree({ preservePosition: true });
  const updatedViewport = document.getElementById("familyTreeCanvas");
  if (viewport && updatedViewport) {
    updatedViewport.scrollLeft = oldLeft * familyTreeScale / oldScale;
    updatedViewport.scrollTop = oldTop * familyTreeScale / oldScale;
  }
}

async function drawFamilyTree(options = {}) {
  const viewport = document.getElementById("familyTreeCanvas");
  if (!viewport) return;
  clearFamilyTreePhotoUrls();
  try {
    await refreshFamilyTree();
    const query = familyTreeQuery.toLocaleLowerCase();
    const selectedStatus = document.getElementById("familyTreeStatus").value;
    const selectedGender = document.getElementById("familyTreeGender").value;
    familyMembers = familyAllMembers.filter(member =>
      (!selectedStatus || member.status === selectedStatus) &&
      (!selectedGender || member.gender === selectedGender)
    );
    const status = document.getElementById("familyTreeStatusMessage");
    const resultBox = document.getElementById("familyTreeSearchResults");
    const memberIds = new Set(familyMembers.map(member => member.id));
    const visibleRelations = familyRelations.filter(relation => memberIds.has(relation.fromId) && memberIds.has(relation.toId));
    if (!familyMembers.length) {
      const hasAny = familyAllMembers.length > 0;
      viewport.innerHTML = `<div class="card empty-state"><span class="empty-state-icon">♣</span><strong>${hasAny ? "Tidak ada anggota yang cocok" : "Pohon keluarga masih kosong"}</strong><p>${hasAny ? "Ubah pencarian atau filter untuk melihat anggota keluarga lainnya." : "Mulai dengan menambahkan anggota. Hubungan dan generasi dapat dilengkapi setelahnya."}</p>${hasAny ? "" : '<button class="primary" data-family-action="add">Tambah anggota</button>'}</div>`;
      resultBox.replaceChildren();
      status.textContent = "";
      return;
    }
    const layout = familyTreeService.layout(familyAllMembers, familyRelations);
    const ordered = [...familyMembers].sort((left, right) => {
      const a = layout.positions.get(left.id);
      const b = layout.positions.get(right.id);
      return a.generation - b.generation || a.x - b.x;
    });
    const visibleIds = new Set(ordered.slice(0, familyTreeLimit).map(member => member.id));
    const matchingMembers = familyTreeQuery
      ? ordered.filter(member => `${member.name} ${member.birthPlace || ""} ${member.notes || ""}`.toLocaleLowerCase().includes(query))
      : [];
    const matchIds = matchingMembers.slice(0, 24).map(member => member.id);
    for (const id of matchIds) visibleIds.add(id);
    if (familyTreeFocusId && memberIds.has(familyTreeFocusId)) visibleIds.add(familyTreeFocusId);
    const visibleMembers = ordered.filter(member => visibleIds.has(member.id));
    const edges = visibleRelations.filter(relation => visibleIds.has(relation.fromId) && visibleIds.has(relation.toId));
    const edgeSvg = edges.map(relation => {
      const from = layout.positions.get(relation.fromId);
      const to = layout.positions.get(relation.toId);
      if (relation.type === "spouse") {
        const x1 = from.x + layout.cardWidth / 2;
        const y1 = from.y + layout.cardHeight / 2;
        const x2 = to.x + layout.cardWidth / 2;
        const y2 = to.y + layout.cardHeight / 2;
        const fromLeft = x1 <= x2;
        const startX = x1 + (fromLeft ? layout.cardWidth / 2 : -layout.cardWidth / 2);
        const endX = x2 + (fromLeft ? -layout.cardWidth / 2 : layout.cardWidth / 2);
        const controlX = (startX + endX) / 2;
        return `<path class="family-edge family-edge-spouse" d="M ${startX} ${y1} C ${controlX} ${y1}, ${controlX} ${y2}, ${endX} ${y2}"><title>Pasangan</title></path>`;
      }
      const x1 = from.x + layout.cardWidth / 2;
      const y1 = from.y + layout.cardHeight;
      const x2 = to.x + layout.cardWidth / 2;
      const y2 = to.y;
      const middle = y1 + (y2 - y1) / 2;
      return `<path class="family-edge family-edge-parent" d="M ${x1} ${y1} C ${x1} ${middle}, ${x2} ${middle}, ${x2} ${y2}"><title>Orang tua dan anak</title></path>`;
    }).join("");
    const cards = await Promise.all(visibleMembers.map(async member => {
      const position = layout.positions.get(member.id);
      let avatar = `<span>${esc(familyInitials(member.name))}</span>`;
      if (member.photoMediaId) {
        try {
          const photo = await familyTreeService.getPhoto(member.id);
          if (photo) {
            const url = URL.createObjectURL(photo.blob.type === photo.mimeType ? photo.blob : new Blob([photo.blob], { type: photo.mimeType }));
            familyTreePhotoUrls.push(url);
            avatar = `<img src="${url}" alt="" loading="lazy">`;
          }
        } catch (error) {
          console.error("Family member photo could not be displayed", { memberId: member.id, error });
          avatar = `<span title="${esc(error?.message || "Foto tidak tersedia")}">${esc(familyInitials(member.name))}</span>`;
        }
      }
      return `<button class="family-person-card ${matchIds.includes(member.id) || member.id === familyTreeFocusId ? "family-person-highlight" : ""} ${member.status === "deceased" ? "family-person-deceased" : ""}" data-family-action="detail" data-family-id="${esc(member.id)}" style="left:${position.x}px;top:${position.y}px" title="${esc(member.name)}">
        <span class="family-person-avatar">${avatar}</span><span class="family-person-text"><strong>${esc(member.name)}</strong><small>${familyGenderLabel(member.gender)}${member.birthDate ? ` · ${familyDateLabel(member.birthDate)}` : ""}</small>${member.status === "deceased" ? '<small class="family-deceased-label">Telah meninggal</small>' : ""}</span>
      </button>`;
    }));
    const zoomLabel = document.getElementById("familyTreeZoomLabel");
    if (zoomLabel) zoomLabel.textContent = `${Math.round(familyTreeScale * 100)}%`;
    viewport.innerHTML = `<div class="family-tree-stage" style="width:${Math.ceil(layout.width * familyTreeScale)}px;height:${Math.ceil(layout.height * familyTreeScale)}px">
      <div class="family-tree-canvas" style="width:${layout.width}px;height:${layout.height}px;transform:scale(${familyTreeScale})">
        <svg class="family-tree-edges" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}" aria-hidden="true">${edgeSvg}</svg>
        ${cards.join("")}
      </div>
    </div>${ordered.length > visibleIds.size ? `<button class="secondary family-tree-load-more" data-family-action="load-more">Tampilkan lebih banyak anggota (${visibleIds.size} dari ${ordered.length})</button>` : ""}`;
    viewport.querySelectorAll(".family-person-avatar img").forEach(image => {
      image.onerror = () => {
        const fallback = document.createElement("span");
        fallback.textContent = image.closest(".family-person-card").querySelector(".family-person-text strong").textContent.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toLocaleUpperCase();
        image.replaceWith(fallback);
      };
    });
    status.textContent = `${familyMembers.length} anggota · ${visibleRelations.length} hubungan · ${visibleIds.size} ditampilkan${familyTreeQuery ? ` · ${matchingMembers.length} hasil pencarian` : ""}`;
    if (familyTreeQuery) {
      resultBox.innerHTML = matchingMembers.length
        ? `<div class="family-search-results"><strong>Hasil pencarian</strong>${matchingMembers.slice(0, 20).map(member => `<button class="mini" data-family-member="${esc(member.id)}">${esc(member.name)}${member.birthDate ? ` · ${esc(familyDateLabel(member.birthDate))}` : ""}</button>`).join("")}</div>`
        : '<p class="empty">Tidak ada anggota yang cocok.</p>';
    } else resultBox.replaceChildren();
    const focused = familyTreeFocusId || matchIds[0];
    if (!options.preservePosition && !options.resetPosition && focused && visibleIds.has(focused)) {
      const position = layout.positions.get(focused);
      viewport.scrollLeft = Math.max(0, position.x * familyTreeScale - viewport.clientWidth / 2);
      viewport.scrollTop = Math.max(0, position.y * familyTreeScale - viewport.clientHeight / 2);
    }
    viewport.onpointerdown = event => {
      if (event.target.closest(".family-person-card")) return;
      viewport.setPointerCapture(event.pointerId);
      const startX = event.clientX;
      const startY = event.clientY;
      const startLeft = viewport.scrollLeft;
      const startTop = viewport.scrollTop;
      const move = pointerEvent => {
        viewport.scrollLeft = startLeft - (pointerEvent.clientX - startX);
        viewport.scrollTop = startTop - (pointerEvent.clientY - startY);
      };
      const done = () => {
        viewport.removeEventListener("pointermove", move);
        viewport.removeEventListener("pointerup", done);
        viewport.removeEventListener("pointercancel", done);
        viewport.classList.remove("family-tree-panning");
      };
      viewport.classList.add("family-tree-panning");
      viewport.addEventListener("pointermove", move);
      viewport.addEventListener("pointerup", done, { once: true });
      viewport.addEventListener("pointercancel", done, { once: true });
    };
  } catch (error) {
    reportError(error);
    viewport.innerHTML = `<div class="card error-state"><strong>Pohon keluarga gagal dimuat</strong><p>${esc(error?.message || "Penyimpanan tidak dapat dibaca.")}</p><button class="secondary" id="retryFamilyTreeDraw">Coba lagi</button></div>`;
    document.getElementById("retryFamilyTreeDraw").onclick = () => void drawFamilyTree();
  }
}

async function editFamilyMember(memberId) {
  try {
    const old = memberId ? await familyTreeService.get(memberId) : null;
    if (memberId && !old) throw new Error("Anggota keluarga tidak ditemukan.");
    if (activeFamilyPhotoUrl) URL.revokeObjectURL(activeFamilyPhotoUrl);
    activeFamilyPhotoUrl = null;
    let preview = "";
    let photoError = "";
    if (old?.photoMediaId) {
      try {
        const photo = await familyTreeService.getPhoto(memberId);
        if (photo) {
          activeFamilyPhotoUrl = URL.createObjectURL(photo.blob.type === photo.mimeType ? photo.blob : new Blob([photo.blob], { type: photo.mimeType }));
          preview = `<img src="${activeFamilyPhotoUrl}" alt="Foto ${esc(old.name)}">`;
        }
      } catch (error) {
        photoError = error?.message || "Foto tidak tersedia.";
      }
    }
    document.getElementById("modalTitle").textContent = old ? "Edit anggota keluarga" : "Tambah anggota keluarga";
    document.getElementById("modalBody").innerHTML = `<form id="familyMemberForm">
      <div class="family-photo-editor"><div class="family-member-avatar family-form-avatar" id="familyPhotoPreview">${preview || `<span>${esc(familyInitials(old?.name || "Keluarga"))}</span>`}</div><div class="field"><label for="familyPhoto">Foto profil</label><input id="familyPhoto" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif"><small class="muted">Foto disimpan lokal sebagai Blob. PNG, JPEG, WebP, GIF, BMP, atau AVIF.</small>${photoError ? `<small class="document-upload-errors">${esc(photoError)}</small>` : ""}</div></div>
      ${old?.photoMediaId ? '<label class="family-remove-photo"><input id="removeFamilyPhoto" type="checkbox"> Hapus foto saat disimpan</label>' : ""}
      <div class="field"><label for="familyName">Nama lengkap *</label><input id="familyName" maxlength="120" required value="${esc(old?.name || "")}" autocomplete="name"></div>
      <div class="field"><label for="familyGender">Jenis kelamin</label><select id="familyGender"><option value="unspecified">Tidak disebutkan</option><option value="male">Laki-laki</option><option value="female">Perempuan</option><option value="other">Lainnya</option></select></div>
      <div class="field"><label for="familyBirthDate">Tanggal lahir</label><input id="familyBirthDate" type="date" value="${esc(old?.birthDate || "")}"></div>
      <div class="field"><label for="familyDeathDate">Tanggal meninggal (opsional)</label><input id="familyDeathDate" type="date" value="${esc(old?.deathDate || "")}"></div>
      <div class="field"><label for="familyBirthPlace">Tempat lahir</label><input id="familyBirthPlace" maxlength="160" value="${esc(old?.birthPlace || "")}"></div>
      <div class="field"><label for="familyStatus">Status hidup</label><select id="familyStatus"><option value="alive">Masih hidup</option><option value="deceased">Telah meninggal</option></select></div>
      <div class="field"><label for="familyNotes">Catatan</label><textarea id="familyNotes" maxlength="20000">${esc(old?.notes || "")}</textarea></div>
      <div class="action-row"><button class="primary" type="submit">Simpan anggota</button><button class="secondary" type="button" id="cancelFamilyMember">Batal</button></div>
    </form>`;
    document.getElementById("familyGender").value = old?.gender || "unspecified";
    document.getElementById("familyStatus").value = old?.status || "alive";
    openModal();
    document.getElementById("cancelFamilyMember").onclick = closeModal;
    document.getElementById("familyPhoto").onchange = event => {
      const file = event.target.files[0];
      if (!file) return;
      if (activeFamilyPhotoUrl) URL.revokeObjectURL(activeFamilyPhotoUrl);
      activeFamilyPhotoUrl = URL.createObjectURL(file);
      document.getElementById("familyPhotoPreview").innerHTML = `<img src="${activeFamilyPhotoUrl}" alt="Pratinjau foto anggota">`;
      const removePhoto = document.getElementById("removeFamilyPhoto");
      if (removePhoto) removePhoto.checked = false;
    };
    document.getElementById("familyDeathDate").onchange = event => {
      if (event.target.value) document.getElementById("familyStatus").value = "deceased";
    };
    document.getElementById("familyMemberForm").onsubmit = async event => {
      event.preventDefault();
      try {
        await familyTreeService.save({
          id: old?.id,
          name: document.getElementById("familyName").value,
          gender: document.getElementById("familyGender").value,
          birthDate: document.getElementById("familyBirthDate").value,
          deathDate: document.getElementById("familyDeathDate").value,
          birthPlace: document.getElementById("familyBirthPlace").value,
          status: document.getElementById("familyStatus").value,
          notes: document.getElementById("familyNotes").value,
          photo: document.getElementById("familyPhoto").files[0] || null,
          removePhoto: document.getElementById("removeFamilyPhoto")?.checked || false
        });
        await refreshFamilyTree();
        closeModal();
        await drawFamilyTree();
        renderHome();
        toast(old ? "Data anggota diperbarui." : "Anggota keluarga ditambahkan.");
      } catch (error) {
        reportError(error);
      }
    };
  } catch (error) {
    reportError(error);
  }
}

async function showFamilyDetail(memberId) {
  try {
    const member = await familyTreeService.get(memberId);
    if (!member) throw new Error("Anggota keluarga tidak ditemukan.");
    if (activeFamilyPhotoUrl) URL.revokeObjectURL(activeFamilyPhotoUrl);
    activeFamilyPhotoUrl = null;
    let photoMarkup = `<span>${esc(familyInitials(member.name))}</span>`;
    let photoError = "";
    if (member.photoMediaId) {
      try {
        const photo = await familyTreeService.getPhoto(memberId);
        if (photo) {
          activeFamilyPhotoUrl = URL.createObjectURL(photo.blob.type === photo.mimeType ? photo.blob : new Blob([photo.blob], { type: photo.mimeType }));
          photoMarkup = `<img src="${activeFamilyPhotoUrl}" alt="Foto ${esc(member.name)}">`;
        }
      } catch (error) {
        photoError = error?.message || "Foto tidak tersedia.";
      }
    }
    const details = [
      ["Jenis kelamin", familyGenderLabel(member.gender)],
      ["Status hidup", member.status === "deceased" ? "Telah meninggal" : "Masih hidup"],
      ["Tanggal lahir", familyDateLabel(member.birthDate)],
      ["Tanggal meninggal", familyDateLabel(member.deathDate)],
      ["Tempat lahir", member.birthPlace],
      ["ID anggota", member.id],
      ["Catatan", member.notes]
    ].filter(([, value]) => value).map(([label, value]) => `<div class="family-detail-row"><small>${esc(label)}</small><p>${esc(value).replace(/\n/g, "<br>")}</p></div>`).join("");
    const relatives = await familyConnectionRows(memberId);
    document.getElementById("modalTitle").textContent = member.name;
    document.getElementById("modalBody").innerHTML = `<div class="family-detail-header"><div class="family-member-avatar family-detail-avatar">${photoMarkup}</div><div><h3>${esc(member.name)}</h3><span class="muted">${member.status === "deceased" ? "Telah meninggal" : "Masih hidup"}${member.birthDate ? ` · Lahir ${esc(familyDateLabel(member.birthDate))}` : ""}</span></div></div>
      ${photoError ? `<p class="document-upload-errors">${esc(photoError)}</p>` : ""}
      <div class="family-detail-fields">${details || '<p class="empty">Belum ada detail tambahan.</p>'}</div>
      <section class="family-detail-relatives"><h3>Hubungan keluarga</h3>${relatives.length ? relatives.map(row => `<button class="family-relative-link" data-family-member="${esc(row.person.id)}"><small>${esc(row.label)}</small><strong>${esc(row.person.name)}</strong></button>`).join("") : '<p class="empty">Hubungan belum ditambahkan.</p>'}</section>
      <div class="action-row"><button class="primary" id="editFamilyDetail">Edit anggota</button><button class="secondary" id="manageFamilyRelations">Hubungan</button><button class="secondary" id="closeFamilyDetail">Tutup</button></div>
      <div class="action-row"><button class="secondary danger" id="deleteFamilyDetail">Hapus anggota</button></div>`;
    const image = document.querySelector("#modalBody .family-detail-avatar img");
    if (image) image.onerror = () => {
      image.remove();
      document.querySelector("#modalBody .family-detail-avatar").textContent = familyInitials(member.name);
    };
    document.getElementById("editFamilyDetail").onclick = () => {
      closeModal();
      void editFamilyMember(memberId);
    };
    document.getElementById("manageFamilyRelations").onclick = () => void manageFamilyRelations(memberId);
    document.getElementById("closeFamilyDetail").onclick = closeModal;
    document.getElementById("deleteFamilyDetail").onclick = () => void deleteFamilyMember(memberId);
    document.getElementById("modalBody").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const relative = event.target.closest("[data-family-member]");
      if (!relative) return;
      closeModal();
      void showFamilyDetail(relative.dataset.familyMember);
    };
    openModal();
  } catch (error) {
    reportError(error);
  }
}

async function manageFamilyRelations(memberId, editRelationId = "") {
  try {
    const member = await familyTreeService.get(memberId);
    if (!member) throw new Error("Anggota keluarga tidak ditemukan.");
    await refreshFamilyTree();
    const relatedRows = familyRelations.filter(relation => relation.fromId === memberId || relation.toId === memberId);
    const people = new Map(familyAllMembers.map(person => [person.id, person]));
    const relationTitle = relation => relation.type === "spouse"
      ? "Pasangan"
      : relation.fromId === memberId ? "Anak" : familyParentLabel(people.get(relation.fromId));
    const relationTarget = relation => relation.fromId === memberId ? relation.toId : relation.fromId;
    const rows = relatedRows.map(relation => `<div class="family-relation-row"><div><small>${esc(relationTitle(relation))}</small><strong>${esc(people.get(relationTarget(relation))?.name || "Anggota tidak ditemukan")}</strong></div><span><button class="mini" data-family-relation-edit="${esc(relation.id)}">Edit</button><button class="mini danger" data-family-relation-delete="${esc(relation.id)}">Hapus</button></span></div>`).join("") || '<p class="empty">Belum ada hubungan langsung.</p>';
    const editing = editRelationId ? relatedRows.find(relation => relation.id === editRelationId) : null;
    if (editRelationId && !editing) throw new Error("Hubungan keluarga tidak ditemukan.");
    let kind = editing ? editing.type === "spouse" ? "spouse" : editing.fromId === memberId ? "child" : "parent" : "parent";
    let relatedId = editing ? relationTarget(editing) : "";
    const render = () => {
      const options = familyAllMembers.filter(person => person.id !== memberId)
        .map(person => `<option value="${esc(person.id)}" ${person.id === relatedId ? "selected" : ""}>${esc(person.name)} · ${esc(familyGenderLabel(person.gender))}</option>`).join("");
      document.getElementById("modalTitle").textContent = `Hubungan · ${member.name}`;
      document.getElementById("modalBody").innerHTML = `<div class="family-relation-list">${rows}</div>
        <form id="familyRelationForm"><h3>${editing ? "Edit hubungan" : "Tambah hubungan"}</h3>
          <div class="field"><label for="familyRelationKind">Jenis hubungan</label><select id="familyRelationKind"><option value="parent">Ayah / ibu / orang tua dari anggota ini</option><option value="child">Anak dari anggota ini</option><option value="spouse">Suami / istri / pasangan</option></select></div>
          <div class="field"><label for="familyRelatedMember">Pilih anggota keluarga</label><select id="familyRelatedMember" required><option value="">Pilih anggota</option>${options}</select></div>
          <div class="action-row"><button class="primary" type="submit">${editing ? "Simpan perubahan" : "Tambahkan hubungan"}</button>${editing ? '<button class="secondary" type="button" id="cancelFamilyRelationEdit">Batal edit</button>' : ""}</div>
        </form><div class="action-row"><button class="secondary" id="closeFamilyRelations">Selesai</button></div>`;
      document.getElementById("familyRelationKind").value = kind;
      document.getElementById("familyRelationKind").onchange = event => { kind = event.target.value; };
      document.getElementById("familyRelatedMember").onchange = event => { relatedId = event.target.value; };
      document.getElementById("closeFamilyRelations").onclick = () => void showFamilyDetail(memberId);
      document.getElementById("cancelFamilyRelationEdit")?.addEventListener("click", () => void manageFamilyRelations(memberId));
      document.getElementById("familyRelationForm").onsubmit = async event => {
        event.preventDefault();
        try {
          await familyTreeService.saveRelation({ id: editing?.id, memberId, relatedId, kind });
          await refreshFamilyTree();
          await drawFamilyTree();
          toast("Hubungan keluarga tersimpan.");
          await manageFamilyRelations(memberId);
        } catch (error) {
          reportError(error);
        }
      };
      document.getElementById("modalBody").onclick = event => {
        if (!(event.target instanceof Element)) return;
        const edit = event.target.closest("[data-family-relation-edit]");
        const remove = event.target.closest("[data-family-relation-delete]");
        if (edit) void manageFamilyRelations(memberId, edit.dataset.familyRelationEdit);
        if (remove) {
          const relation = relatedRows.find(item => item.id === remove.dataset.familyRelationDelete);
          if (relation && confirm(`Hapus hubungan dengan ${people.get(relationTarget(relation))?.name || "anggota ini"}?`)) {
            void familyTreeService.removeRelation(relation.id).then(async () => {
              await refreshFamilyTree();
              await drawFamilyTree();
              await manageFamilyRelations(memberId);
            }).catch(reportError);
          }
        }
      };
    };
    render();
    openModal();
  } catch (error) {
    reportError(error);
  }
}

async function deleteFamilyMember(memberId) {
  const member = await familyTreeService.get(memberId);
  if (!member) return;
  const relationCount = familyRelations.filter(relation => relation.fromId === memberId || relation.toId === memberId).length;
  if (!confirm(`Hapus ${member.name}${relationCount ? ` dan ${relationCount} hubungan keluarga` : ""}? Foto profil juga akan dihapus.`)) return;
  try {
    await familyTreeService.delete(memberId);
    closeModal();
    await refreshFamilyTree();
    await drawFamilyTree();
    renderHome();
    toast("Anggota keluarga dan seluruh hubungannya dihapus.");
  } catch (error) {
    reportError(error);
  }
}

function currentDateInput() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

async function openLedger(type, options = {}) {
  if (!isReady) return;
  const config = LEDGER_CONFIGS[type];
  const state = ledgerState[type];
  const prefix = type === "debt" ? "debt" : "receivable";
  if (!config || !state) throw new TypeError("Modul keuangan tidak dikenal.");
  try {
    if (!config.service) throw new Error(`Core System ${config.title.toLocaleLowerCase()} tidak tersedia.`);
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    activeModule = config.title;
    state.statusFilter = "";
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="${prefix}Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>${config.title}</h1></div>
      <div id="${prefix}ModuleSummary" class="debt-module-summary"></div>
      <div class="debt-toolbar">
        <input class="searchbox" id="${prefix}Search" type="search" placeholder="Cari nama atau keterangan…" aria-label="Cari ${config.title.toLocaleLowerCase()}">
        <select class="searchbox" id="${prefix}StatusFilter" aria-label="Filter status">
          <option value="">Semua status</option><option value="unpaid">Belum dibayar</option><option value="partial">Sebagian dibayar</option><option value="paid">Lunas</option><option value="overdue">Terlambat</option>
        </select>
      </div>
      <div class="debt-toolbar debt-sort-toolbar">
        <label class="sort-control">Urutkan<select class="searchbox" id="${prefix}Sort"><option value="dueDate">Jatuh tempo</option><option value="amount">Nominal</option></select></label>
        <button class="secondary" id="${prefix}Direction" aria-label="Urutan menaik">↑</button>
      </div>
      <div class="action-row debt-main-actions"><button class="primary" id="add${prefix}">＋ Catat ${config.title.toLocaleLowerCase()}</button></div>
      <div id="${prefix}List" aria-live="polite"></div>`;
    document.getElementById(`${prefix}Back`).onclick = showHome;
    document.getElementById(`${prefix}Search`).oninput = () => void drawLedger(type);
    document.getElementById(`${prefix}StatusFilter`).onchange = event => {
      state.statusFilter = event.target.value;
      void drawLedger(type);
    };
    document.getElementById(`${prefix}Sort`).value = state.sortBy;
    document.getElementById(`${prefix}Sort`).onchange = event => {
      state.sortBy = event.target.value;
      void drawLedger(type);
    };
    const direction = document.getElementById(`${prefix}Direction`);
    direction.textContent = state.sortDirection === "asc" ? "↑" : "↓";
    direction.onclick = event => {
      state.sortDirection = state.sortDirection === "asc" ? "desc" : "asc";
      event.currentTarget.textContent = state.sortDirection === "asc" ? "↑" : "↓";
      void drawLedger(type);
    };
    document.getElementById(`add${prefix}`).onclick = () => void editLedger(type);
    view.onclick = event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-ledger-action]");
      if (!button || button.dataset.ledgerType !== type) return;
      const { ledgerAction, ledgerId } = button.dataset;
      if (ledgerAction === "add") void editLedger(type);
      if (ledgerAction === "detail") void showLedgerDetail(type, ledgerId);
      if (ledgerAction === "payment") void recordLedgerPayment(type, ledgerId);
      if (ledgerAction === "edit") void editLedger(type, ledgerId);
      if (ledgerAction === "delete") void deleteLedger(type, ledgerId);
    };
    await renderLedgerModuleSummary(type);
    await drawLedger(type);
    if (options.id) await showLedgerDetail(type, options.id);
  } catch (error) {
    reportError(error);
    const view = document.getElementById("view");
    document.getElementById("main").classList.add("hidden");
    view.classList.remove("hidden");
    view.innerHTML = `<div class="card error-state"><strong>${config.title} belum dapat dibuka</strong><p>${esc(error?.message || "Terjadi kesalahan saat membaca data.")}</p><button class="primary" id="retryLedger">Coba lagi</button></div>`;
    document.getElementById("retryLedger").onclick = () => void openLedger(type, options);
  }
}

function openDebts(options = {}) {
  return openLedger("debt", { id: options.debtId });
}

function openReceivables(options = {}) {
  return openLedger("receivable", { id: options.receivableId });
}

async function renderLedgerModuleSummary(type) {
  const config = LEDGER_CONFIGS[type];
  const element = document.getElementById(`${type === "debt" ? "debt" : "receivable"}ModuleSummary`);
  if (!element) return;
  const summary = await config.service.dashboard();
  const name = config.title.toLocaleLowerCase();
  element.innerHTML = `<div class="debt-module-summary-grid">
      <div><small>${config.title} awal</small><strong>${formatRupiah(summary.totalInitial)}</strong></div>
      <div><small>${type === "debt" ? "Sudah dibayar" : "Sudah diterima"}</small><strong>${formatRupiah(summary.totalPaid)}</strong></div>
      <div><small>Sisa ${name}</small><strong>${formatRupiah(summary.totalRemaining)}</strong></div>
      <div><small>Aktif</small><strong>${summary.activeCount}</strong></div>
    </div><div class="debt-dashboard-alerts"><span class="debt-status-chip debt-status-soon">${summary.dueSoonCount} mendekati jatuh tempo</span><span class="debt-status-chip debt-status-overdue">${summary.overdueCount} terlambat</span></div>`;
}

async function drawLedger(type) {
  const config = LEDGER_CONFIGS[type];
  const state = ledgerState[type];
  const prefix = type === "debt" ? "debt" : "receivable";
  const list = document.getElementById(`${prefix}List`);
  if (!list) return;
  try {
    const rows = await config.service.list({
      query: document.getElementById(`${prefix}Search`).value,
      status: state.statusFilter,
      sortBy: state.sortBy,
      direction: state.sortDirection
    });
    if (!rows.length) {
      const allAccounts = await config.service.list();
      const emptyTitle = allAccounts.length ? `Tidak ada ${config.title.toLocaleLowerCase()} yang cocok` : `Belum ada catatan ${config.title.toLocaleLowerCase()}`;
      const emptyCopy = allAccounts.length ? "Ubah kata pencarian atau filter status." : `Catat ${config.title.toLocaleLowerCase()} dan pembayaran agar saldo serta jatuh tempo mudah dipantau.`;
      list.innerHTML = `<div class="card empty-state"><span class="empty-state-icon">▤</span><strong>${emptyTitle}</strong><p>${emptyCopy}</p>${allAccounts.length ? "" : `<button class="primary" data-ledger-action="add" data-ledger-type="${type}">Catat pertama</button>`}</div>`;
      return;
    }
    list.innerHTML = `<div class="debt-list">${rows.map(account => {
      const label = renderLedgerStatus(account.displayStatus, type);
      return `<article class="card debt-card">
        <button class="debt-card-main" data-ledger-action="detail" data-ledger-type="${type}" data-ledger-id="${esc(account.id)}">
          <span class="debt-card-heading"><strong>${esc(account[config.personField])}</strong><span class="debt-status-chip debt-status-${esc(account.displayStatus)}">${esc(label)}</span></span>
          <span class="debt-card-amount"><strong>${formatRupiah(account.remainingAmount)}</strong><small>dari ${formatRupiah(account.initialAmount)}</small></span>
          <span class="debt-card-meta"><small>Jatuh tempo ${formatDocumentDate(account.dueDate)}</small>${account.phone ? `<small>${esc(account.phone)}</small>` : ""}</span>
        </button>
        <div class="debt-card-actions"><button class="mini" data-ledger-action="detail" data-ledger-type="${type}" data-ledger-id="${esc(account.id)}">Detail</button>${account.remainingAmount ? `<button class="mini" data-ledger-action="payment" data-ledger-type="${type}" data-ledger-id="${esc(account.id)}">Bayar</button>` : ""}<button class="mini" data-ledger-action="edit" data-ledger-type="${type}" data-ledger-id="${esc(account.id)}">Edit</button><button class="mini danger" data-ledger-action="delete" data-ledger-type="${type}" data-ledger-id="${esc(account.id)}">Hapus</button></div>
      </article>`;
    }).join("")}</div>`;
  } catch (error) {
    reportError(error);
    list.innerHTML = `<div class="card error-state"><strong>Daftar ${config.title.toLocaleLowerCase()} gagal dimuat</strong><p>${esc(error?.message || "Penyimpanan tidak dapat dibaca.")}</p><button class="secondary" id="retryLedgerList">Coba lagi</button></div>`;
    document.getElementById("retryLedgerList").onclick = () => void drawLedger(type);
  }
}

async function editLedger(type, accountId) {
  const config = LEDGER_CONFIGS[type];
  const prefix = type === "debt" ? "debt" : "receivable";
  try {
    const old = accountId ? await config.service.get(accountId) : null;
    if (accountId && !old) throw new Error(`${config.title} tidak ditemukan.`);
    document.getElementById("modalTitle").textContent = old ? `Edit ${config.title.toLocaleLowerCase()}` : `Catat ${config.title.toLocaleLowerCase()}`;
    document.getElementById("modalBody").innerHTML = `<form id="${prefix}Form">
      ${old?.payments.length ? `<p class="muted">Riwayat ${old.payments.length} pembayaran tetap tersimpan. ${config.amountLabel} tidak boleh kurang dari ${formatRupiah(old.paidAmount)} yang sudah ${type === "debt" ? "dibayar" : "diterima"}.</p>` : ""}
      <div class="field"><label for="${prefix}Name">${config.partyLabel} *</label><input id="${prefix}Name" maxlength="160" required value="${esc(old?.[config.personField] || "")}" autocomplete="name"></div>
      <div class="field"><label for="${prefix}Phone">Nomor telepon (opsional)</label><input id="${prefix}Phone" type="tel" maxlength="40" value="${esc(old?.phone || "")}" autocomplete="tel"></div>
      <div class="field"><label for="${prefix}Amount">${config.amountLabel} (Rp) *</label><input id="${prefix}Amount" type="number" min="1" step="1" inputmode="numeric" required value="${old?.initialAmount ?? ""}"></div>
      <div class="field"><label for="${prefix}StartDate">${config.startDateLabel} *</label><input id="${prefix}StartDate" type="date" required value="${esc(old?.[config.dateField] || currentDateInput())}"></div>
      <div class="field"><label for="${prefix}DueDate">Tanggal jatuh tempo *</label><input id="${prefix}DueDate" type="date" required value="${esc(old?.dueDate || "")}"></div>
      <div class="field"><label for="${prefix}Description">Keterangan / tujuan</label><textarea id="${prefix}Description" maxlength="2000">${esc(old?.description || "")}</textarea></div>
      <div class="field"><label for="${prefix}Notes">Catatan tambahan</label><textarea id="${prefix}Notes" maxlength="20000">${esc(old?.notes || "")}</textarea></div>
      <div class="action-row"><button class="primary" type="submit">Simpan ${config.title.toLocaleLowerCase()}</button><button class="secondary" type="button" id="cancel${prefix}Form">Batal</button></div>
    </form>`;
    openModal();
    document.getElementById(`cancel${prefix}Form`).onclick = closeModal;
    document.getElementById(`${prefix}Form`).onsubmit = async event => {
      event.preventDefault();
      const submit = event.currentTarget.querySelector('[type="submit"]');
      submit.disabled = true;
      try {
        await config.service.save({
          id: old?.id,
          [config.personField]: document.getElementById(`${prefix}Name`).value,
          phone: document.getElementById(`${prefix}Phone`).value,
          initialAmount: document.getElementById(`${prefix}Amount`).value,
          [config.dateField]: document.getElementById(`${prefix}StartDate`).value,
          dueDate: document.getElementById(`${prefix}DueDate`).value,
          description: document.getElementById(`${prefix}Description`).value,
          notes: document.getElementById(`${prefix}Notes`).value
        });
        closeModal();
        await renderLedgerModuleSummary(type);
        await drawLedger(type);
        renderHome();
        toast(old ? `Data ${config.title.toLocaleLowerCase()} diperbarui.` : `${config.title} dicatat.`);
      } catch (error) {
        submit.disabled = false;
        reportError(error);
      }
    };
  } catch (error) {
    reportError(error);
  }
}

function editDebt(debtId) {
  return editLedger("debt", debtId);
}

function editReceivable(receivableId) {
  return editLedger("receivable", receivableId);
}

async function showLedgerDetail(type, accountId) {
  const config = LEDGER_CONFIGS[type];
  try {
    const account = await config.service.get(accountId);
    if (!account) throw new Error(`${config.title} tidak ditemukan.`);
    const history = account.payments.length
      ? `<div class="debt-payment-history">${account.payments.map(payment => `<article class="debt-payment-row"><div><strong>${formatRupiah(payment.amount)}</strong><small>${formatDocumentDate(payment.date)}</small></div><p>${esc(payment.notes || "Tanpa catatan")}</p></article>`).join("")}</div>`
      : '<p class="empty">Belum ada pembayaran.</p>';
    document.getElementById("modalTitle").textContent = account[config.personField];
    document.getElementById("modalBody").innerHTML = `<div class="debt-detail-status"><span class="debt-status-chip debt-status-${esc(account.displayStatus)}">${esc(renderLedgerStatus(account.displayStatus, type))}</span></div>
      <div class="debt-detail-summary"><div><small>${config.title} awal</small><strong>${formatRupiah(account.initialAmount)}</strong></div><div><small>${type === "debt" ? "Sudah dibayar" : "Sudah diterima"}</small><strong>${formatRupiah(account.paidAmount)}</strong></div><div><small>Sisa ${config.title.toLocaleLowerCase()}</small><strong>${formatRupiah(account.remainingAmount)}</strong></div></div>
      <div class="debt-detail-fields">
        <div class="debt-detail-row"><small>${config.partyLabel}</small><p>${esc(account[config.personField])}</p></div>
        ${account.phone ? `<div class="debt-detail-row"><small>Nomor telepon</small><p><a href="tel:${esc(account.phone.replace(/[^\d+*#,;]/g, ""))}">${esc(account.phone)}</a></p></div>` : ""}
        <div class="debt-detail-row"><small>${config.startDateLabel}</small><p>${formatDocumentDate(account[config.dateField])}</p></div>
        <div class="debt-detail-row"><small>Tanggal jatuh tempo</small><p>${formatDocumentDate(account.dueDate)}</p></div>
        ${account.description ? `<div class="debt-detail-row"><small>Keterangan / tujuan</small><p>${esc(account.description).replace(/\n/g, "<br>")}</p></div>` : ""}
        ${account.notes ? `<div class="debt-detail-row"><small>Catatan</small><p>${esc(account.notes).replace(/\n/g, "<br>")}</p></div>` : ""}
      </div>
      <section class="debt-history"><h3>Riwayat pembayaran (${account.payments.length})</h3>${history}</section>
      <div class="action-row">${account.remainingAmount ? `<button class="primary" id="record${type}Payment">Catat pembayaran</button>` : ""}<button class="secondary" id="edit${type}Detail">Edit</button><button class="secondary" id="close${type}Detail">Tutup</button></div>
      <div class="action-row"><button class="secondary danger" id="delete${type}Detail">Hapus ${config.title.toLocaleLowerCase()}</button></div>`;
    document.getElementById(`record${type}Payment`)?.addEventListener("click", () => void recordLedgerPayment(type, accountId));
    document.getElementById(`edit${type}Detail`).onclick = () => {
      closeModal();
      void editLedger(type, accountId);
    };
    document.getElementById(`close${type}Detail`).onclick = closeModal;
    document.getElementById(`delete${type}Detail`).onclick = () => void deleteLedger(type, accountId);
    openModal();
  } catch (error) {
    reportError(error);
  }
}

async function recordLedgerPayment(type, accountId) {
  const config = LEDGER_CONFIGS[type];
  try {
    const account = await config.service.get(accountId);
    if (!account || account.remainingAmount <= 0) throw new Error(`${config.title} ini sudah lunas atau tidak ditemukan.`);
    const prefix = type === "debt" ? "debt" : "receivable";
    document.getElementById("modalTitle").textContent = `Pembayaran · ${account[config.personField]}`;
    document.getElementById("modalBody").innerHTML = `<p class="muted">Sisa ${config.title.toLocaleLowerCase()} saat ini: <strong>${formatRupiah(account.remainingAmount)}</strong></p>
      <form id="${prefix}PaymentForm">
        <div class="field"><label for="${prefix}PaymentAmount">Nominal pembayaran (Rp) *</label><input id="${prefix}PaymentAmount" type="number" min="1" max="${account.remainingAmount}" step="1" inputmode="numeric" required value="${account.remainingAmount}"></div>
        <div class="field"><label for="${prefix}PaymentDate">Tanggal pembayaran *</label><input id="${prefix}PaymentDate" type="date" required value="${currentDateInput()}"></div>
        <div class="field"><label for="${prefix}PaymentNotes">Catatan pembayaran</label><textarea id="${prefix}PaymentNotes" maxlength="2000"></textarea></div>
        <div class="action-row"><button class="primary" type="submit">Simpan pembayaran</button><button class="secondary" type="button" id="cancel${prefix}Payment">Batal</button></div>
      </form>`;
    openModal();
    document.getElementById(`cancel${prefix}Payment`).onclick = () => void showLedgerDetail(type, accountId);
    document.getElementById(`${prefix}PaymentForm`).onsubmit = async event => {
      event.preventDefault();
      const submit = event.currentTarget.querySelector('[type="submit"]');
      const paymentAmount = Number(document.getElementById(`${prefix}PaymentAmount`).value);
      if (!Number.isSafeInteger(paymentAmount) || paymentAmount <= 0 || paymentAmount > account.remainingAmount) {
        reportError(new TypeError(`Nominal pembayaran harus positif dan tidak boleh melebihi sisa ${config.title.toLocaleLowerCase()}.`));
        return;
      }
      const settlesAccount = paymentAmount === account.remainingAmount;
      if (!confirm(`Konfirmasi pembayaran ${formatRupiah(paymentAmount)}${settlesAccount ? ` dan pelunasan seluruh sisa ${config.title.toLocaleLowerCase()}` : ""}?`)) return;
      submit.disabled = true;
      try {
        await config.service.addPayment({
          accountId,
          amount: paymentAmount,
          date: document.getElementById(`${prefix}PaymentDate`).value,
          notes: document.getElementById(`${prefix}PaymentNotes`).value
        });
        await renderLedgerModuleSummary(type);
        await drawLedger(type);
        renderHome();
        toast(settlesAccount ? `Pembayaran dicatat; ${config.title.toLocaleLowerCase()} lunas.` : "Pembayaran dicatat.");
        await showLedgerDetail(type, accountId);
      } catch (error) {
        submit.disabled = false;
        reportError(error);
      }
    };
  } catch (error) {
    reportError(error);
  }
}

async function deleteLedger(type, accountId) {
  const config = LEDGER_CONFIGS[type];
  try {
    const account = await config.service.get(accountId);
    if (!account) return;
    const confirmation = account.payments.length
      ? `Hapus ${config.title.toLocaleLowerCase()} ${account[config.personField]} dan seluruh ${account.payments.length} riwayat pembayarannya?`
      : `Hapus ${config.title.toLocaleLowerCase()} ${account[config.personField]}?`;
    if (!confirm(confirmation)) return;
    await config.service.delete(accountId);
    closeModal();
    await renderLedgerModuleSummary(type);
    await drawLedger(type);
    renderHome();
    toast(`${config.title} dan riwayat pembayarannya dihapus.`);
  } catch (error) {
    reportError(error);
  }
}

function formatCalculatorNumber(value) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 12 }).format(value);
}

async function copyCalculatorText(text, label = "Hasil") {
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard tidak tersedia di browser ini.");
    await navigator.clipboard.writeText(String(text));
    toast(`${label} disalin.`);
  } catch (error) {
    reportError(error);
  }
}

async function openCalculator(options = {}) {
  if (!isReady) return;
  try {
    if (!calculatorService) throw new Error("Core System kalkulator tidak tersedia.");
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    activeModule = "Kalkulator";
    calculatorTab = ["calculator", "finance", "convert", "history"].includes(options.tab) ? options.tab : "calculator";
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="calculatorBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Kalkulator</h1></div>
      <div class="calculator-tabs" role="tablist" aria-label="Fitur kalkulator">
        <button type="button" role="tab" data-calculator-tab="calculator">Kalkulator</button>
        <button type="button" role="tab" data-calculator-tab="finance">Keuangan</button>
        <button type="button" role="tab" data-calculator-tab="convert">Konversi</button>
        <button type="button" role="tab" data-calculator-tab="history">Riwayat</button>
      </div>
      <div id="calculatorPanel" aria-live="polite"></div>`;
    document.getElementById("calculatorBack").onclick = showHome;
    view.querySelectorAll("[data-calculator-tab]").forEach(button => {
      button.onclick = () => void renderCalculatorTab(button.dataset.calculatorTab);
    });
    await renderCalculatorTab(calculatorTab);
  } catch (error) {
    reportError(error);
    const view = document.getElementById("view");
    document.getElementById("main").classList.add("hidden");
    view.classList.remove("hidden");
    view.innerHTML = `<div class="card error-state"><strong>Kalkulator belum dapat dibuka</strong><p>${esc(error?.message || "Terjadi kesalahan saat membaca riwayat.")}</p><button class="primary" id="retryCalculator">Coba lagi</button></div>`;
    document.getElementById("retryCalculator").onclick = () => void openCalculator(options);
  }
}

async function renderCalculatorTab(tab) {
  calculatorTab = tab;
  document.querySelectorAll("[data-calculator-tab]").forEach(button => {
    const selected = button.dataset.calculatorTab === tab;
    button.setAttribute("aria-selected", String(selected));
    button.classList.toggle("active", selected);
  });
  const panel = document.getElementById("calculatorPanel");
  if (!panel) return;
  if (tab === "calculator") renderBasicCalculator(panel);
  else if (tab === "finance") renderFinanceCalculator(panel);
  else if (tab === "convert") renderUnitConverter(panel);
  else await renderCalculatorHistory(panel);
}

function renderBasicCalculator(panel) {
  const keys = [
    ["AC", "clear"], ["⌫", "backspace"], ["%", "%"], ["÷", "/"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["×", "*"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["−", "-"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["+", "+"],
    ["(", "("], ["0", "0"], [")", ")"], [".", "."],
    ["±", "sign"], ["=", "equals"]
  ];
  panel.innerHTML = `<section class="calculator-card">
    <label class="sr-only" for="calculatorExpression">Ekspresi matematika</label>
    <input class="calculator-display" id="calculatorExpression" type="text" inputmode="none" readonly aria-readonly="true" autocomplete="off" spellcheck="false" placeholder="0" value="${esc(calculatorExpression)}">
    <div class="calculator-result-row"><output id="calculatorResult">${calculatorResult === null ? "" : formatCalculatorNumber(calculatorResult)}</output><button type="button" class="mini" id="copyCalculatorResult" ${calculatorResult === null ? "disabled" : ""}>Salin hasil</button></div>
    <p class="calculator-help" id="calculatorMessage">Gunakan +, −, ×, ÷, %, desimal, dan tanda kurung.</p>
    <div class="calculator-keypad">${keys.map(([label, key]) => `<button type="button" class="calculator-key ${["clear", "backspace", "equals"].includes(key) ? `calculator-key-${key}` : ""}" data-calculator-key="${key}" aria-label="${label === "⌫" ? "Hapus satu karakter" : label}">${label}</button>`).join("")}</div>
  </section>`;
  const input = document.getElementById("calculatorExpression");
  input.oninput = () => {
    calculatorExpression = input.value;
    calculatorResult = null;
    document.getElementById("calculatorResult").textContent = "";
    document.getElementById("copyCalculatorResult").disabled = true;
  };
  input.onkeydown = event => {
    if (event.key === "Enter") {
      event.preventDefault();
      void calculateExpression();
    }
  };
  panel.querySelector(".calculator-keypad").onclick = event => {
    const button = event.target.closest("[data-calculator-key]");
    if (!button) return;
    const key = button.dataset.calculatorKey;
    if (key === "clear") {
      calculatorExpression = "";
      calculatorResult = null;
    } else if (key === "backspace") {
      calculatorExpression = calculatorExpression.slice(0, -1);
      calculatorResult = null;
    } else if (key === "equals") {
      void calculateExpression();
      return;
    } else if (key === "sign") {
      if (calculatorResult !== null) calculatorExpression = String(calculatorResult);
      if (calculatorExpression.startsWith("-(") && calculatorExpression.endsWith(")")) {
        calculatorExpression = calculatorExpression.slice(2, -1);
      } else if (calculatorExpression.startsWith("-")) {
        calculatorExpression = calculatorExpression.slice(1);
      } else {
        calculatorExpression = /[+\-*/()%]/.test(calculatorExpression)
          ? `-(${calculatorExpression})`
          : `-${calculatorExpression}`;
      }
      calculatorResult = null;
    } else {
      if (calculatorResult !== null) {
        calculatorExpression = /^(?:\d|\.$|\()/.test(key) ? "" : String(calculatorResult);
      }
      calculatorExpression += key;
      calculatorResult = null;
    }
    input.value = calculatorExpression;
    document.getElementById("calculatorResult").textContent = "";
    document.getElementById("copyCalculatorResult").disabled = true;
    document.getElementById("calculatorMessage").textContent = "Gunakan +, −, ×, ÷, %, desimal, dan tanda kurung.";
    // Keep focus on the activated keypad button; focusing a text control on Android
    // can invoke the system IME even when inputmode="none" is inconsistently handled.
  };
  document.getElementById("copyCalculatorResult").onclick = () => {
    if (calculatorResult !== null) void copyCalculatorText(calculatorResult, "Hasil");
  };
}

async function calculateExpression() {
  const input = document.getElementById("calculatorExpression");
  if (!input) return;
  calculatorExpression = input.value;
  try {
    const result = calculatorService.evaluate(calculatorExpression);
    calculatorResult = result;
    document.getElementById("calculatorResult").textContent = formatCalculatorNumber(result);
    document.getElementById("copyCalculatorResult").disabled = false;
    document.getElementById("calculatorMessage").textContent = "Perhitungan berhasil.";
    try {
      await calculatorService.addHistory({ expression: calculatorExpression, result, type: "expression" });
    } catch (error) {
      document.getElementById("calculatorMessage").textContent = `Hasil dihitung, tetapi riwayat gagal disimpan: ${error.message}`;
      reportError(error);
    }
  } catch (error) {
    calculatorResult = null;
    document.getElementById("calculatorResult").textContent = "—";
    document.getElementById("copyCalculatorResult").disabled = true;
    document.getElementById("calculatorMessage").textContent = error.message;
  }
}

const FINANCE_CALCULATIONS = {
  change: { label: "Persentase kenaikan/penurunan", fields: [["before", "Nilai awal"], ["after", "Nilai akhir"]] },
  discount: { label: "Diskon harga", fields: [["price", "Harga awal (Rp)"], ["rate", "Diskon (%)"]] },
  surcharge: { label: "Pajak dan biaya tambahan", fields: [["base", "Harga dasar (Rp)"], ["rate", "Pajak/biaya (%)"]] },
  profit: { label: "Margin dan markup keuntungan", fields: [["cost", "Modal (Rp)"], ["sale", "Harga jual (Rp)"]] },
  installment: { label: "Cicilan sederhana", fields: [["principal", "Pokok pinjaman (Rp)"], ["annualRate", "Bunga tahunan (%)"], ["months", "Tenor (bulan)"]] },
  difference: { label: "Selisih angka", fields: [["first", "Angka pertama"], ["second", "Angka kedua"]] }
};

function renderFinanceCalculator(panel) {
  panel.innerHTML = `<section class="calculator-tool card"><div class="field"><label for="financeType">Jenis perhitungan</label><select id="financeType">${Object.entries(FINANCE_CALCULATIONS).map(([key, value]) => `<option value="${key}">${value.label}</option>`).join("")}</select></div><form id="financeForm"><div id="financeFields"></div><button class="primary" type="submit">Hitung</button></form><div id="financeOutput" class="calculator-output" aria-live="polite"></div></section>`;
  const typeSelect = document.getElementById("financeType");
  const drawFields = () => {
    const fields = FINANCE_CALCULATIONS[typeSelect.value].fields;
    document.getElementById("financeFields").innerHTML = fields.map(([name, label]) => `<div class="field"><label for="finance-${name}">${label}</label><input id="finance-${name}" name="${name}" type="number" step="any" inputmode="decimal" required></div>`).join("");
    document.getElementById("financeOutput").replaceChildren();
  };
  typeSelect.onchange = drawFields;
  drawFields();
  document.getElementById("financeForm").onsubmit = async event => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    try {
      const calculation = calculatorService.calculateFinance(typeSelect.value, values);
      const formatted = formatCalculatorNumber(calculation.result);
      const resultLabel = typeSelect.value === "change" ? `${formatted}%`
        : ["discount", "surcharge", "profit", "installment"].includes(typeSelect.value) ? `Rp ${formatted}`
          : formatted;
      const output = document.getElementById("financeOutput");
      output.innerHTML = `<strong>${esc(resultLabel)}</strong><p>${esc(calculation.details)}</p><button type="button" class="mini" id="copyFinanceResult">Salin hasil</button>`;
      document.getElementById("copyFinanceResult").onclick = () => void copyCalculatorText(resultLabel, "Hasil");
      await calculatorService.addHistory({ ...calculation, resultLabel, type: `finance-${typeSelect.value}` });
    } catch (error) {
      reportError(error);
      document.getElementById("financeOutput").innerHTML = `<p class="error-state">${esc(error.message)}</p>`;
    }
  };
}

function renderUnitConverter(panel) {
  const categories = calculatorService.conversionCategories();
  panel.innerHTML = `<section class="calculator-tool card"><form id="converterForm">
    <div class="field"><label for="conversionCategory">Kategori satuan</label><select id="conversionCategory">${Object.entries(categories).map(([key, value]) => `<option value="${key}">${esc(value.label)}</option>`).join("")}</select></div>
    <div class="field"><label for="conversionValue">Nilai</label><input id="conversionValue" type="number" step="any" inputmode="decimal" required></div>
    <div id="conversionUnits"></div>
    <button class="primary" type="submit">Konversi</button>
    </form><div id="conversionOutput" class="calculator-output" aria-live="polite"></div></section>`;
  const categorySelect = document.getElementById("conversionCategory");
  const drawUnits = () => {
    const category = categorySelect.value;
    const unitList = categories[category].units;
    const controls = category === "currency"
      ? `<div class="field"><label for="currencyFrom">Mata uang asal (kode/nama)</label><input id="currencyFrom" maxlength="20" required placeholder="IDR"></div>
        <div class="field"><label for="currencyTo">Mata uang tujuan (kode/nama)</label><input id="currencyTo" maxlength="20" required placeholder="USD"></div>
        <div class="field"><label for="currencyRate">Kurs manual (1 satuan asal = berapa satuan tujuan)</label><input id="currencyRate" type="number" min="0.0000000001" step="any" inputmode="decimal" required></div>`
      : `<div class="converter-unit-row">
          <div class="field"><label for="conversionFrom">Dari</label><select id="conversionFrom">${Object.entries(unitList).map(([key, label]) => `<option value="${esc(key)}">${esc(label)} (${esc(key)})</option>`).join("")}</select></div>
          <div class="field"><label for="conversionTo">Ke</label><select id="conversionTo">${Object.entries(unitList).map(([key, label]) => `<option value="${esc(key)}">${esc(label)} (${esc(key)})</option>`).join("")}</select></div>
        </div>`;
    document.getElementById("conversionUnits").innerHTML = controls;
    document.getElementById("conversionOutput").replaceChildren();
  };
  categorySelect.onchange = drawUnits;
  drawUnits();
  document.getElementById("converterForm").onsubmit = async event => {
    event.preventDefault();
    const category = categorySelect.value;
    const input = { category, value: document.getElementById("conversionValue").value };
    if (category === "currency") {
      input.fromCurrency = document.getElementById("currencyFrom").value;
      input.toCurrency = document.getElementById("currencyTo").value;
      input.rate = document.getElementById("currencyRate").value;
    } else {
      input.from = document.getElementById("conversionFrom").value;
      input.to = document.getElementById("conversionTo").value;
    }
    try {
      const converted = calculatorService.convert(input);
      const formatted = `${formatCalculatorNumber(converted.value)} ${converted.toLabel}`;
      const output = document.getElementById("conversionOutput");
      output.innerHTML = `<strong>${esc(formatted)}</strong><p>${esc(converted.explanation)}</p><button type="button" class="mini" id="copyConversionResult">Salin hasil</button>`;
      document.getElementById("copyConversionResult").onclick = () => void copyCalculatorText(formatted, "Hasil konversi");
      await calculatorService.addHistory({ expression: converted.expression, result: converted.value, resultLabel: formatted, details: converted.explanation, type: `conversion-${category}` });
    } catch (error) {
      reportError(error);
      document.getElementById("conversionOutput").innerHTML = `<p class="error-state">${esc(error.message)}</p>`;
    }
  };
}

async function renderCalculatorHistory(panel) {
  try {
    const rows = await calculatorService.history();
    const visible = rows.slice(0, calculatorHistoryLimit);
    panel.innerHTML = `<section class="calculator-history">
      <div class="section-head"><h2>Riwayat perhitungan (${rows.length})</h2><button type="button" class="secondary danger" id="clearCalculatorHistory" ${rows.length ? "" : "disabled"}>Hapus semua</button></div>
      ${visible.length ? visible.map(row => `<article class="card calculator-history-item"><div><strong>${esc(row.expression)}</strong><small>${esc(new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(row.createdAt)))}</small>${row.details ? `<p>${esc(row.details)}</p>` : ""}<b>${esc(row.resultLabel || formatCalculatorNumber(row.result))}</b></div><div class="calculator-history-actions"><button type="button" class="mini" data-calculator-copy="${esc(row.resultLabel || row.result)}">Salin</button><button type="button" class="mini danger" data-calculator-delete="${esc(row.id)}">Hapus</button></div></article>`).join("") : '<div class="card empty-state"><span class="empty-state-icon">⌗</span><strong>Belum ada riwayat</strong><p>Hasil kalkulator, kalkulasi keuangan, dan konversi akan tersimpan di perangkat ini.</p></div>'}
      ${rows.length > visible.length ? '<button type="button" class="secondary calculator-load-more" id="loadMoreCalculatorHistory">Tampilkan 50 lainnya</button>' : ""}
    </section>`;
    document.getElementById("clearCalculatorHistory").onclick = async () => {
      if (!confirm(`Hapus seluruh ${rows.length} riwayat kalkulasi?`)) return;
      try {
        await calculatorService.clearHistory();
        calculatorHistoryLimit = 50;
        await renderCalculatorHistory(panel);
        toast("Seluruh riwayat kalkulator dihapus.");
      } catch (error) {
        reportError(error);
      }
    };
    document.getElementById("loadMoreCalculatorHistory")?.addEventListener("click", () => {
      calculatorHistoryLimit += 50;
      void renderCalculatorHistory(panel);
    });
    panel.querySelectorAll("[data-calculator-copy]").forEach(button => {
      button.onclick = () => void copyCalculatorText(button.dataset.calculatorCopy, "Hasil");
    });
    panel.querySelectorAll("[data-calculator-delete]").forEach(button => {
      button.onclick = async () => {
        if (!confirm("Hapus riwayat perhitungan ini?")) return;
        try {
          await calculatorService.deleteHistory(button.dataset.calculatorDelete);
          await renderCalculatorHistory(panel);
          toast("Riwayat perhitungan dihapus.");
        } catch (error) {
          reportError(error);
        }
      };
    });
  } catch (error) {
    reportError(error);
    panel.innerHTML = `<div class="card error-state"><strong>Riwayat tidak dapat dimuat</strong><p>${esc(error.message)}</p><button type="button" class="secondary" id="retryCalculatorHistory">Coba lagi</button></div>`;
    document.getElementById("retryCalculatorHistory").onclick = () => void renderCalculatorHistory(panel);
  }
}

function scheduleDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function scheduleAddDays(dateKey, days) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  date.setDate(date.getDate() + days);
  return scheduleDateKey(date);
}

function scheduleDateLabel(dateKey, options = {}) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: options.weekday ? "long" : undefined,
    day: "numeric",
    month: options.short ? "short" : "long",
    year: options.year ? "numeric" : undefined
  }).format(date);
}

function scheduleTimeLabel(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(date)
    : "Waktu tidak tersedia";
}

function scheduleMonthLabel(date) {
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(date);
}

async function renderScheduleDashboard() {
  const container = document.getElementById("scheduleDashboard");
  if (!container || !scheduleService) return;
  const revision = ++scheduleDashboardRevision;
  const today = scheduleDateKey(new Date());
  try {
    const [todayRows, upcoming] = await Promise.all([
      scheduleService.list({ from: today, to: today, sortBy: "startAt" }),
      scheduleService.list({ from: today, to: scheduleAddDays(today, 7), status: "upcoming", sortBy: "startAt" })
    ]);
    if (revision !== scheduleDashboardRevision || !document.getElementById("scheduleDashboard")) return;
    document.getElementById("scheduleCount").textContent = String(todayRows.length);
    document.getElementById("reminderCount").textContent = String(todayRows.filter(row => row.reminderMinutes > 0 && !row.completed).length);
    container.innerHTML = `<div class="section-head"><h2>Jadwal mendatang</h2><button class="text-btn" data-schedule-dashboard-open>Lihat semua</button></div>
      ${upcoming.length
        ? `<div class="schedule-dashboard-list">${upcoming.slice(0, 4).map(row => `<button class="schedule-dashboard-item" data-schedule-dashboard-id="${esc(row.id)}" data-schedule-dashboard-date="${esc(row.occurrenceDate)}"><strong>${esc(row.title)}</strong><small>${scheduleDateLabel(row.occurrenceDate, { short: true })} · ${scheduleTimeLabel(row.startAt)}${row.categoryName ? ` · ${esc(row.categoryName)}` : ""}</small></button>`).join("")}</div>`
        : '<p class="muted">Belum ada jadwal mendatang dalam 7 hari.</p>'}
      <button class="secondary schedule-dashboard-add" data-schedule-dashboard-add>＋ Tambah jadwal</button>`;
    container.onclick = event => {
      if (!(event.target instanceof Element)) return;
      const row = event.target.closest("[data-schedule-dashboard-id]");
      if (row) void openSchedule({ scheduleId: row.dataset.scheduleDashboardId, date: row.dataset.scheduleDashboardDate });
      if (event.target.closest("[data-schedule-dashboard-open]")) void openSchedule();
      if (event.target.closest("[data-schedule-dashboard-add]")) void openSchedule({ newSchedule: true });
    };
  } catch (error) {
    if (revision !== scheduleDashboardRevision) return;
    reportError(error);
    container.innerHTML = `<div class="section-head"><h2>Jadwal mendatang</h2></div><p class="error-state">Agenda tidak dapat dimuat. ${esc(error?.message || "")}</p><button class="secondary" data-schedule-dashboard-retry>Coba lagi</button>`;
    container.querySelector("[data-schedule-dashboard-retry]").onclick = () => void renderScheduleDashboard();
  }
}

function scheduleCategoryOptions(selected = "") {
  return `<option value="">Tanpa kategori</option>${scheduleCategories.map(category =>
    `<option value="${esc(category.id)}" ${category.id === selected ? "selected" : ""}>${esc(category.name)}</option>`
  ).join("")}`;
}

function scheduleStatusValue() {
  return document.getElementById("scheduleStatusFilter")?.value || "all";
}

function scheduleQueryOptions(from, to, sortBy = "startAt") {
  const status = scheduleStatusValue();
  return {
    from,
    to,
    query: document.getElementById("scheduleSearch")?.value || "",
    categoryId: document.getElementById("scheduleCategoryFilter")?.value || "",
    status: status === "all" ? undefined : status,
    sortBy
  };
}

function scheduleEventMarkup(rows, emptyMessage) {
  if (!rows.length) return `<div class="card empty-state"><span class="empty-state-icon">▦</span><strong>${esc(emptyMessage)}</strong><p>Jadwal yang sesuai akan muncul di sini.</p></div>`;
  return `<div class="schedule-event-list">${rows.map(row => {
    const color = scheduleService.COLORS[row.color] || scheduleService.COLORS.cream;
    const recurring = row.repeat?.frequency && row.repeat.frequency !== "none";
    return `<article class="card schedule-event-card ${row.completed ? "is-completed" : ""}" style="--schedule-accent:${color}">
      <button class="schedule-event-main" data-schedule-action="detail" data-schedule-id="${esc(row.id)}" data-schedule-date="${esc(row.occurrenceDate)}">
        <span class="schedule-event-accent" aria-hidden="true"></span><span class="schedule-event-content">
          <strong>${esc(row.title)}</strong><span>${scheduleTimeLabel(row.startAt)}–${scheduleTimeLabel(row.endAt)}${row.location ? ` · ${esc(row.location)}` : ""}</span>
          <small>${esc(row.categoryName || "Tanpa kategori")}${recurring ? " · Berulang" : ""}${row.completed ? " · Selesai" : ""}</small>
        </span>
      </button>
      <button class="mini schedule-complete" data-schedule-action="complete" data-schedule-id="${esc(row.id)}" data-schedule-date="${esc(row.occurrenceDate)}" data-completed="${row.completed}" aria-label="${row.completed ? "Tandai belum selesai" : "Tandai selesai"}">${row.completed ? "↶ Belum selesai" : "✓ Selesai"}</button>
    </article>`;
  }).join("")}</div>`;
}

async function openSchedule(options = {}) {
  if (!isReady) return;
  if (!confirmNoteDiscard()) return;
  try {
    if (!scheduleService) throw new Error("Core System jadwal tidak tersedia.");
    scheduleCategories = await scheduleService.categories();
    const requestedSchedule = options.scheduleId ? await scheduleService.get(options.scheduleId) : null;
    const selected = options.date || requestedSchedule?.date || scheduleDateKey(new Date());
    scheduleSelectedDate = selected;
    const [year, month] = selected.split("-").map(Number);
    scheduleCalendarMonth = new Date(year, month - 1, 1);
    scheduleTab = "calendar";
    activeModule = "Jadwal";
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="scheduleBack" aria-label="Kembali ke beranda"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Jadwal</h1></div>
      <section class="schedule-notice" id="schedulePermissionNotice" role="status"></section>
      <div class="schedule-toolbar">
        <input class="searchbox" id="scheduleSearch" type="search" placeholder="Cari judul, deskripsi, lokasi, kategori…" aria-label="Cari jadwal">
        <select class="searchbox" id="scheduleCategoryFilter" aria-label="Filter kategori"><option value="">Semua kategori</option>${scheduleCategories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}</select>
        <select class="searchbox" id="scheduleStatusFilter" aria-label="Filter status"><option value="all">Semua status</option><option value="pending">Belum selesai</option><option value="completed">Selesai</option></select>
        <label class="schedule-date-filter">Tanggal<input class="searchbox" id="scheduleDateFilter" type="date" value="${esc(scheduleSelectedDate)}"></label>
      </div>
      <div class="schedule-toolbar schedule-sort-toolbar">
        <label class="sort-control">Urutkan<select class="searchbox" id="scheduleSort"><option value="startAt">Waktu terdekat</option><option value="createdNewest">Terbaru ditambahkan</option><option value="createdOldest">Terlama ditambahkan</option></select></label>
        <button class="secondary" id="manageScheduleCategories">Kategori</button>
        <button class="primary" id="newSchedule">＋ Jadwal baru</button>
      </div>
      <div class="schedule-tabs" role="tablist" aria-label="Tampilan jadwal">
        <button type="button" role="tab" data-schedule-tab="calendar" aria-selected="true">Kalender & agenda</button>
        <button type="button" role="tab" data-schedule-tab="upcoming" aria-selected="false">Mendatang</button>
      </div>
      <section id="scheduleCalendarPanel" class="schedule-calendar-panel">
        <div class="schedule-month-nav"><button class="secondary" id="schedulePrevMonth" aria-label="Bulan sebelumnya">‹</button><h2 id="scheduleMonthTitle"></h2><button class="secondary" id="scheduleNextMonth" aria-label="Bulan berikutnya">›</button></div>
        <div id="scheduleCalendar" aria-label="Kalender bulanan"></div>
        <section class="schedule-agenda"><div class="section-head"><h2 id="scheduleAgendaTitle">Agenda harian</h2></div><div id="scheduleAgendaList" aria-live="polite"></div></section>
      </section>
      <section id="scheduleUpcomingPanel" class="schedule-upcoming-panel hidden"><div class="section-head"><h2>Agenda 30 hari</h2></div><div id="scheduleUpcomingList" aria-live="polite"></div></section>`;
    document.getElementById("scheduleBack").onclick = showHome;
    document.getElementById("scheduleSearch").oninput = () => void drawSchedulePage();
    document.getElementById("scheduleCategoryFilter").onchange = () => void drawSchedulePage();
    document.getElementById("scheduleStatusFilter").onchange = () => void drawSchedulePage();
    document.getElementById("scheduleDateFilter").onchange = event => {
      if (event.target.value) {
        scheduleSelectedDate = event.target.value;
        const [filterYear, filterMonth] = scheduleSelectedDate.split("-").map(Number);
        scheduleCalendarMonth = new Date(filterYear, filterMonth - 1, 1);
        void drawSchedulePage();
      }
    };
    document.getElementById("scheduleSort").onchange = () => void drawSchedulePage();
    document.getElementById("schedulePrevMonth").onclick = () => {
      const shifted = scheduleService.shiftMonth(scheduleDateKey(scheduleCalendarMonth), -1).split("-").map(Number);
      scheduleCalendarMonth = new Date(shifted[0], shifted[1] - 1, 1);
      scheduleSelectedDate = scheduleDateKey(scheduleCalendarMonth);
      document.getElementById("scheduleDateFilter").value = scheduleSelectedDate;
      void drawSchedulePage();
    };
    document.getElementById("scheduleNextMonth").onclick = () => {
      const shifted = scheduleService.shiftMonth(scheduleDateKey(scheduleCalendarMonth), 1).split("-").map(Number);
      scheduleCalendarMonth = new Date(shifted[0], shifted[1] - 1, 1);
      scheduleSelectedDate = scheduleDateKey(scheduleCalendarMonth);
      document.getElementById("scheduleDateFilter").value = scheduleSelectedDate;
      void drawSchedulePage();
    };
    view.querySelectorAll("[data-schedule-tab]").forEach(button => {
      button.onclick = () => {
        scheduleTab = button.dataset.scheduleTab;
        view.querySelectorAll("[data-schedule-tab]").forEach(tab => {
          const selected = tab.dataset.scheduleTab === scheduleTab;
          tab.setAttribute("aria-selected", String(selected));
          tab.classList.toggle("active", selected);
        });
        document.getElementById("scheduleCalendarPanel").classList.toggle("hidden", scheduleTab !== "calendar");
        document.getElementById("scheduleUpcomingPanel").classList.toggle("hidden", scheduleTab !== "upcoming");
      };
    });
    document.getElementById("newSchedule").onclick = () => void openScheduleForm();
    document.getElementById("manageScheduleCategories").onclick = () => void manageScheduleCategories();
    document.getElementById("scheduleCalendar").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const day = event.target.closest("[data-schedule-date]");
      if (!day) return;
      scheduleSelectedDate = day.dataset.scheduleDate;
      document.getElementById("scheduleDateFilter").value = scheduleSelectedDate;
      void drawSchedulePage();
    };
    for (const id of ["scheduleAgendaList", "scheduleUpcomingList"]) {
      document.getElementById(id).onclick = event => {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest("[data-schedule-action]");
        if (!button) return;
        void handleScheduleAction(button.dataset.scheduleAction, button.dataset.scheduleId, button.dataset.scheduleDate, button.dataset.completed === "true");
      };
    }
    renderSchedulePermissionNotice();
    await drawSchedulePage();
    if (options.newSchedule) await openScheduleForm();
    else if (options.scheduleId) await showScheduleDetail(options.scheduleId, selected);
  } catch (error) {
    reportError(error);
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    view.innerHTML = `<div class="card error-state"><strong>Jadwal belum dapat dibuka</strong><p>${esc(error?.message || "Terjadi kesalahan saat membaca jadwal.")}</p><button class="primary" id="retrySchedule">Coba lagi</button></div>`;
    document.getElementById("retrySchedule").onclick = () => void openSchedule(options);
  }
}

async function drawSchedulePage() {
  const calendar = document.getElementById("scheduleCalendar");
  if (!calendar || !scheduleService) return;
  const agendaList = document.getElementById("scheduleAgendaList");
  const upcomingList = document.getElementById("scheduleUpcomingList");
  agendaList.innerHTML = '<div class="card schedule-loading" role="status">Memuat agenda…</div>';
  upcomingList.innerHTML = '<div class="card schedule-loading" role="status">Memuat jadwal mendatang…</div>';
  try {
    const year = scheduleCalendarMonth.getFullYear();
    const month = scheduleCalendarMonth.getMonth();
    const calendarDays = scheduleService.calendarGrid(year, month);
    const gridStart = calendarDays[0].date;
    const gridEnd = calendarDays.at(-1).date;
    const options = scheduleQueryOptions(gridStart, gridEnd);
    const monthRows = await scheduleService.list(options);
    const selectedRows = monthRows.filter(row => row.occurrenceDate === scheduleSelectedDate);
    const status = scheduleStatusValue();
    const upcomingRows = await scheduleService.list({
      ...scheduleQueryOptions(scheduleSelectedDate, scheduleAddDays(scheduleSelectedDate, 30), document.getElementById("scheduleSort")?.value || "startAt"),
      status: status === "all" ? "upcoming" : status
    });
    const weekdayLabels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
    const rowsByDate = new Map();
    for (const row of monthRows) {
      const dayRows = rowsByDate.get(row.occurrenceDate) || [];
      dayRows.push(row);
      rowsByDate.set(row.occurrenceDate, dayRows);
    }
    const days = weekdayLabels.map(day => `<span class="schedule-weekday">${day}</span>`).join("") +
      calendarDays.map(({ date, day, inMonth }) => {
        const events = rowsByDate.get(date) || [];
        return `<button type="button" class="schedule-calendar-day ${!inMonth ? "outside-month" : ""} ${date === scheduleSelectedDate ? "selected" : ""} ${date === scheduleDateKey(new Date()) ? "is-today" : ""} ${events.length ? "has-events" : ""}" data-schedule-date="${date}" aria-pressed="${date === scheduleSelectedDate}" aria-label="${esc(scheduleDateLabel(date, { weekday: true, year: true }))}${events.length ? `, ${events.length} agenda` : ""}">
          <span>${day}</span>${events.length ? `<i aria-hidden="true">${Math.min(events.length, 9)}</i>` : ""}
        </button>`;
      }).join("");
    calendar.innerHTML = `<div class="schedule-calendar-grid">${days}</div>`;
    document.getElementById("scheduleMonthTitle").textContent = scheduleMonthLabel(scheduleCalendarMonth);
    document.getElementById("scheduleAgendaTitle").textContent = `Agenda · ${scheduleDateLabel(scheduleSelectedDate, { weekday: true })}`;
    agendaList.innerHTML = scheduleEventMarkup(selectedRows, "Tidak ada jadwal pada tanggal ini");
    upcomingList.innerHTML = scheduleEventMarkup(upcomingRows, "Tidak ada jadwal mendatang");
  } catch (error) {
    reportError(error);
    calendar.innerHTML = `<div class="card error-state"><strong>Kalender tidak dapat dimuat</strong><p>${esc(error?.message || "")}</p><button class="secondary" id="retrySchedulePage">Coba lagi</button></div>`;
    agendaList.replaceChildren();
    upcomingList.replaceChildren();
    document.getElementById("retrySchedulePage").onclick = () => void drawSchedulePage();
  }
}

function renderSchedulePermissionNotice() {
  const notice = document.getElementById("schedulePermissionNotice");
  if (!notice) return;
  const available = typeof globalThis.Notification !== "undefined";
  const permission = available ? globalThis.Notification.permission : "unsupported";
  const message = permission === "granted"
    ? "Notifikasi sistem diizinkan. Pengingat juga tersedia di dalam aplikasi."
    : permission === "denied"
      ? "Izin notifikasi ditolak; pengingat akan muncul di dalam aplikasi saat AKIRA LIFE berjalan."
      : permission === "unsupported"
        ? "Browser ini tidak mendukung notifikasi sistem; pengingat tersedia di dalam aplikasi saat AKIRA LIFE berjalan."
        : "Notifikasi sistem belum diaktifkan. Pengingat di dalam aplikasi tetap tersedia.";
  notice.innerHTML = `<div><strong>Pengingat</strong><p>${message}</p><small>Pengingat otomatis hanya diperiksa saat AKIRA LIFE berjalan. Browser dapat menunda timer dan tidak menjamin pengingat saat aplikasi atau browser ditutup.</small></div>
    ${available && permission === "default" ? '<button type="button" class="secondary" id="requestScheduleNotification">Aktifkan notifikasi</button>' : ""}`;
  const request = document.getElementById("requestScheduleNotification");
  if (request) request.onclick = async () => {
    try {
      const result = await scheduleService.requestNotificationPermission(globalThis.Notification);
      renderSchedulePermissionNotice();
      toast(result === "granted" ? "Notifikasi diizinkan." : "Notifikasi tidak diizinkan; pengingat dalam aplikasi tetap aktif.");
      if (result === "granted") void checkScheduleReminders();
    } catch (error) {
      reportError(error);
      renderSchedulePermissionNotice();
    }
  };
}

async function openScheduleForm(scheduleId = "") {
  try {
    const old = scheduleId ? await scheduleService.get(scheduleId) : null;
    if (scheduleId && !old) throw new Error("Jadwal yang akan diedit tidak ditemukan.");
    const repeat = old?.repeat || { frequency: "none", interval: 1, unit: "days", until: "" };
    const reminders = [0, 5, 10, 15, 30, 60, 1440];
    const reminder = old?.reminderMinutes ?? 10;
    const customReminder = !reminders.includes(reminder);
    document.getElementById("modalTitle").textContent = old ? "Edit jadwal" : "Tambah jadwal";
    document.getElementById("modalBody").innerHTML = `<form id="scheduleForm">
      <div class="field"><label for="scheduleTitleInput">Judul</label><input id="scheduleTitleInput" maxlength="160" required value="${esc(old?.title || "")}" placeholder="Nama agenda"></div>
      <div class="schedule-form-grid">
        <div class="field"><label for="scheduleDateInput">Tanggal</label><input id="scheduleDateInput" type="date" required value="${esc(old?.date || scheduleSelectedDate)}"></div>
        <div class="field"><label for="scheduleCategoryInput">Kategori</label><select id="scheduleCategoryInput">${scheduleCategoryOptions(old?.categoryId || "")}</select></div>
        <div class="field"><label for="scheduleStartInput">Mulai</label><input id="scheduleStartInput" type="time" required value="${esc(old?.startTime || "09:00")}"></div>
        <div class="field"><label for="scheduleEndInput">Selesai</label><input id="scheduleEndInput" type="time" required value="${esc(old?.endTime || "10:00")}"></div>
      </div>
      <div class="field"><label for="scheduleLocationInput">Lokasi (opsional)</label><input id="scheduleLocationInput" maxlength="200" value="${esc(old?.location || "")}" placeholder="Lokasi atau tautan"></div>
      <div class="field"><label for="scheduleDescriptionInput">Deskripsi</label><textarea id="scheduleDescriptionInput" maxlength="10000" placeholder="Catatan agenda">${esc(old?.description || "")}</textarea></div>
      <div class="schedule-form-grid">
        <div class="field"><label for="scheduleColorInput">Warna / label</label><select id="scheduleColorInput">${Object.entries(scheduleService.COLORS).map(([key]) => `<option value="${key}" ${key === (old?.color || "cream") ? "selected" : ""}>${key === "cream" ? "Netral" : key === "terracotta" ? "Terracotta" : key === "sage" ? "Sage" : key === "blue" ? "Biru" : key === "lavender" ? "Lavender" : "Amber"}</option>`).join("")}</select></div>
        <div class="field"><label for="scheduleRepeatInput">Pengulangan</label><select id="scheduleRepeatInput">
          <option value="none" ${repeat.frequency === "none" ? "selected" : ""}>Tidak berulang</option><option value="daily" ${repeat.frequency === "daily" ? "selected" : ""}>Harian</option>
          <option value="weekly" ${repeat.frequency === "weekly" ? "selected" : ""}>Mingguan</option><option value="monthly" ${repeat.frequency === "monthly" ? "selected" : ""}>Bulanan</option>
          <option value="yearly" ${repeat.frequency === "yearly" ? "selected" : ""}>Tahunan</option><option value="custom" ${repeat.frequency === "custom" ? "selected" : ""}>Interval khusus</option>
        </select></div>
      </div>
      <div class="schedule-repeat-custom ${repeat.frequency === "custom" ? "" : "hidden"}" id="scheduleRepeatCustom">
        <div class="field"><label for="scheduleRepeatInterval">Setiap</label><input id="scheduleRepeatInterval" type="number" min="1" max="365" value="${esc(repeat.interval || 1)}" ${repeat.frequency === "custom" ? "required" : ""}></div>
        <div class="field"><label for="scheduleRepeatUnit">Satuan</label><select id="scheduleRepeatUnit">${[["days", "hari"], ["weeks", "minggu"], ["months", "bulan"], ["years", "tahun"]].map(([value, label]) => `<option value="${value}" ${repeat.unit === value ? "selected" : ""}>${label}</option>`).join("")}</select></div>
      </div>
      <div class="field ${repeat.frequency === "none" ? "hidden" : ""}" id="scheduleRepeatEnd"><label for="scheduleRepeatUntil">Berulang sampai (opsional)</label><input id="scheduleRepeatUntil" type="date" value="${esc(repeat.until || old?.repeatUntil || "")}"><small class="muted">Kosongkan agar jadwal terus berulang.</small></div>
      <div class="schedule-form-grid">
        <div class="field"><label for="scheduleReminderInput">Pengingat sebelum jadwal</label><select id="scheduleReminderInput">
          <option value="0" ${reminder === 0 ? "selected" : ""}>Tanpa pengingat</option><option value="5" ${reminder === 5 ? "selected" : ""}>5 menit</option>
          <option value="10" ${reminder === 10 ? "selected" : ""}>10 menit</option><option value="15" ${reminder === 15 ? "selected" : ""}>15 menit</option>
          <option value="30" ${reminder === 30 ? "selected" : ""}>30 menit</option><option value="60" ${reminder === 60 ? "selected" : ""}>1 jam</option>
          <option value="1440" ${reminder === 1440 ? "selected" : ""}>1 hari</option><option value="custom" ${customReminder ? "selected" : ""}>Waktu khusus</option>
        </select></div>
        <div class="field ${customReminder ? "" : "hidden"}" id="scheduleCustomReminder"><label for="scheduleReminderCustomInput">Menit sebelumnya</label><input id="scheduleReminderCustomInput" type="number" min="1" max="10080" value="${customReminder ? reminder : 20}" ${customReminder ? "required" : ""}></div>
      </div>
      <p class="schedule-timezone-note">Waktu mengikuti zona perangkat saat ini: ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone || "lokal")}.</p>
      <div class="action-row"><button class="primary" type="submit">Simpan jadwal</button><button class="secondary" type="button" id="cancelScheduleForm">Batal</button></div>
    </form>`;
    openModal();
    document.getElementById("cancelScheduleForm").onclick = closeModal;
    document.getElementById("scheduleRepeatInput").onchange = event => {
      document.getElementById("scheduleRepeatCustom").classList.toggle("hidden", event.target.value !== "custom");
      document.getElementById("scheduleRepeatEnd").classList.toggle("hidden", event.target.value === "none");
      document.getElementById("scheduleRepeatInterval").toggleAttribute("required", event.target.value === "custom");
    };
    document.getElementById("scheduleReminderInput").onchange = event => {
      document.getElementById("scheduleCustomReminder").classList.toggle("hidden", event.target.value !== "custom");
      document.getElementById("scheduleReminderCustomInput").toggleAttribute("required", event.target.value === "custom");
    };
    document.getElementById("scheduleForm").onsubmit = async event => {
      event.preventDefault();
      const submit = event.currentTarget.querySelector('[type="submit"]');
      if (submit.disabled) return;
      submit.disabled = true;
      const repeatFrequency = document.getElementById("scheduleRepeatInput").value;
      const reminderValue = document.getElementById("scheduleReminderInput").value;
      const input = {
        id: old?.id || "",
        title: document.getElementById("scheduleTitleInput").value,
        description: document.getElementById("scheduleDescriptionInput").value,
        date: document.getElementById("scheduleDateInput").value,
        startTime: document.getElementById("scheduleStartInput").value,
        endTime: document.getElementById("scheduleEndInput").value,
        categoryId: document.getElementById("scheduleCategoryInput").value,
        location: document.getElementById("scheduleLocationInput").value,
        color: document.getElementById("scheduleColorInput").value,
        repeat: {
          frequency: repeatFrequency,
          interval: repeatFrequency === "custom" ? Number(document.getElementById("scheduleRepeatInterval").value) : 1,
          unit: document.getElementById("scheduleRepeatUnit").value,
          until: repeatFrequency === "none" ? "" : document.getElementById("scheduleRepeatUntil").value
        },
        reminderMinutes: reminderValue === "custom"
          ? Number(document.getElementById("scheduleReminderCustomInput").value)
          : Number(reminderValue)
      };
      try {
        const conflicts = await scheduleService.findConflicts(input);
        if (conflicts.length) {
          const examples = conflicts.slice(0, 3).map(item => `${item.title} (${scheduleDateLabel(item.date, { short: true })}, ${scheduleTimeLabel(item.startAt)})`).join("; ");
          const horizon = input.repeat.frequency !== "none" ? " dalam 12 bulan pertama" : "";
          if (!confirm(`Jadwal ini bentrok dengan ${conflicts.length} agenda${horizon}: ${examples}. Tetap simpan?`)) return;
        }
        await scheduleService.save(input);
        closeModal();
        await drawSchedulePage();
        void renderScheduleDashboard();
        if (conflicts.length) toast("Jadwal disimpan meski ada bentrok.");
        else toast(old ? "Jadwal diperbarui." : "Jadwal ditambahkan.");
        void checkScheduleReminders();
      } catch (error) {
        reportError(error);
      } finally {
        submit.disabled = false;
      }
    };
    document.getElementById("scheduleTitleInput").focus();
  } catch (error) {
    reportError(error);
  }
}

async function showScheduleDetail(scheduleId, date) {
  try {
    const schedule = await scheduleService.get(scheduleId);
    if (!schedule) throw new Error("Jadwal tidak ditemukan.");
    const occurrenceDate = date || schedule.date;
    const occurrence = (await scheduleService.list({ from: occurrenceDate, to: occurrenceDate }))
      .find(row => row.id === scheduleId && row.occurrenceDate === occurrenceDate);
    if (!occurrence) throw new Error("Jadwal tidak ditemukan pada tanggal tersebut.");
    const repeating = schedule.repeat?.frequency && schedule.repeat.frequency !== "none";
    document.getElementById("modalTitle").textContent = schedule.title;
    document.getElementById("modalBody").innerHTML = `<div class="schedule-detail">
      <div><small>Tanggal</small><strong>${esc(scheduleDateLabel(occurrence.occurrenceDate, { weekday: true, year: true }))}</strong></div>
      <div><small>Waktu perangkat</small><strong>${scheduleTimeLabel(occurrence.startAt)}–${scheduleTimeLabel(occurrence.endAt)} · ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone || "lokal")}</strong></div>
      <div><small>Kategori</small><strong>${esc(occurrence.categoryName || "Tanpa kategori")}</strong></div>
      <div><small>Lokasi</small><strong>${esc(schedule.location || "Tidak ditentukan")}</strong></div>
      <div><small>Status</small><strong>${occurrence.completed ? "Selesai" : "Belum selesai"}</strong></div>
      <div><small>Pengingat</small><strong>${schedule.reminderMinutes ? `${schedule.reminderMinutes} menit sebelum` : "Tidak aktif"}</strong></div>
      ${repeating ? `<div><small>Pengulangan</small><strong>${esc(schedule.repeat.frequency === "custom" ? `Setiap ${schedule.repeat.interval} ${schedule.repeat.unit}` : schedule.repeat.frequency)}${schedule.repeat.until ? ` sampai ${scheduleDateLabel(schedule.repeat.until)}` : " tanpa batas"}</strong></div>` : ""}
      ${schedule.description ? `<div class="schedule-detail-description"><small>Deskripsi</small><p>${esc(schedule.description)}</p></div>` : ""}
    </div><div class="action-row schedule-detail-actions">
      <button class="primary" data-schedule-detail-action="edit" data-schedule-id="${esc(schedule.id)}">Edit</button>
      <button class="secondary" data-schedule-detail-action="complete" data-schedule-id="${esc(schedule.id)}" data-schedule-date="${esc(occurrenceDate)}" data-completed="${occurrence.completed}">${occurrence.completed ? "Tandai belum selesai" : "Tandai selesai"}</button>
      <button class="secondary danger" data-schedule-detail-action="delete" data-schedule-id="${esc(schedule.id)}">Hapus ${repeating ? "seri" : "jadwal"}</button>
    </div>`;
    openModal();
    document.getElementById("modalBody").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-schedule-detail-action]");
      if (!button) return;
      const { scheduleDetailAction: action } = button.dataset;
      const id = button.dataset.scheduleId;
      const eventDate = button.dataset.scheduleDate;
      const completed = button.dataset.completed === "true";
      closeModal();
      if (action === "edit") void openScheduleForm(id);
      else if (action === "delete") void deleteSchedule(id);
      else void setScheduleCompletion(id, eventDate, !completed);
    };
  } catch (error) {
    reportError(error);
  }
}

async function handleScheduleAction(action, scheduleId, date, completed) {
  if (action === "detail") return showScheduleDetail(scheduleId, date);
  if (action === "complete") return setScheduleCompletion(scheduleId, date, !completed);
}

async function setScheduleCompletion(scheduleId, date, completed) {
  try {
    await scheduleService.setCompleted(scheduleId, date, completed);
    await drawSchedulePage();
    void renderScheduleDashboard();
    toast(completed ? "Jadwal ditandai selesai." : "Jadwal ditandai belum selesai.");
  } catch (error) {
    reportError(error);
  }
}

async function deleteSchedule(scheduleId) {
  const schedule = await scheduleService.get(scheduleId);
  if (!schedule || !confirm(`Hapus ${schedule.repeat?.frequency && schedule.repeat.frequency !== "none" ? "seluruh seri jadwal" : "jadwal"} “${schedule.title}”?`)) return;
  try {
    await scheduleService.delete(scheduleId);
    await drawSchedulePage();
    void renderScheduleDashboard();
    toast("Jadwal dihapus.");
  } catch (error) {
    reportError(error);
  }
}

async function manageScheduleCategories() {
  try {
    scheduleCategories = await scheduleService.categories();
    const items = scheduleCategories.map(category => `<div class="metadata-row"><span>${esc(category.name)}</span><span><button class="mini" data-schedule-category-rename="${esc(category.id)}">Ubah nama</button><button class="mini danger" data-schedule-category-delete="${esc(category.id)}">Hapus</button></span></div>`).join("") || '<p class="empty">Belum ada kategori.</p>';
    document.getElementById("modalTitle").textContent = "Kategori jadwal";
    document.getElementById("modalBody").innerHTML = `<section class="document-manager-section"><p class="muted">Kategori yang masih dipakai jadwal tidak dapat dihapus.</p>${items}
      <form id="newScheduleCategory"><div class="field"><label for="newScheduleCategoryName">Kategori baru</label><input id="newScheduleCategoryName" maxlength="100" required></div><button class="secondary" type="submit">Tambah kategori</button></form></section>
      <div class="action-row"><button class="primary" id="closeScheduleCategories">Selesai</button></div>`;
    openModal();
    document.getElementById("closeScheduleCategories").onclick = closeModal;
    document.getElementById("newScheduleCategory").onsubmit = async event => {
      event.preventDefault();
      try {
        await scheduleService.createCategory(document.getElementById("newScheduleCategoryName").value);
        scheduleCategories = await scheduleService.categories();
        await drawSchedulePage();
        await manageScheduleCategories();
        toast("Kategori jadwal dibuat.");
      } catch (error) { reportError(error); }
    };
    document.getElementById("modalBody").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const rename = event.target.closest("[data-schedule-category-rename]");
      const remove = event.target.closest("[data-schedule-category-delete]");
      if (rename) {
        const category = scheduleCategories.find(item => item.id === rename.dataset.scheduleCategoryRename);
        if (category) void scheduleCategoryNameForm(category, async name => {
          await scheduleService.renameCategory(category.id, name);
          scheduleCategories = await scheduleService.categories();
          await drawSchedulePage();
          await manageScheduleCategories();
        });
      }
      if (remove) {
        const category = scheduleCategories.find(item => item.id === remove.dataset.scheduleCategoryDelete);
        if (category && confirm(`Hapus kategori “${category.name}”? Kategori yang masih digunakan tidak dapat dihapus.`)) {
          void scheduleService.deleteCategory(category.id).then(async () => {
            scheduleCategories = await scheduleService.categories();
            await drawSchedulePage();
            await manageScheduleCategories();
          }).catch(reportError);
        }
      }
    };
  } catch (error) {
    reportError(error);
  }
}

async function scheduleCategoryNameForm(category, onSave) {
  document.getElementById("modalTitle").textContent = "Ubah nama kategori";
  document.getElementById("modalBody").innerHTML = `<form id="scheduleCategoryNameForm"><div class="field"><label for="scheduleCategoryNameInput">Nama kategori</label><input id="scheduleCategoryNameInput" maxlength="100" required value="${esc(category.name)}"></div><div class="action-row"><button class="primary" type="submit">Simpan</button><button class="secondary" type="button" id="cancelScheduleCategoryName">Batal</button></div></form>`;
  openModal();
  document.getElementById("cancelScheduleCategoryName").onclick = closeModal;
  document.getElementById("scheduleCategoryNameForm").onsubmit = async event => {
    event.preventDefault();
    try { await onSave(document.getElementById("scheduleCategoryNameInput").value); }
    catch (error) { reportError(error); }
  };
}

function renderScheduleReminderTray() {
  const tray = document.getElementById("scheduleReminderTray");
  if (!tray) return;
  if (!scheduleReminderNotices.length) {
    tray.classList.add("hidden");
    tray.replaceChildren();
    return;
  }
  tray.classList.remove("hidden");
  tray.innerHTML = `<strong>Pengingat jadwal</strong>${scheduleReminderNotices.map(item => `<div class="schedule-reminder-item"><button data-schedule-reminder-open="${esc(item.id)}" data-schedule-reminder-date="${esc(item.date)}"><b>${esc(item.title)}</b><small>${scheduleTimeLabel(item.startAt)} · ${scheduleDateLabel(item.date, { short: true })}</small></button><button class="mini" data-schedule-reminder-dismiss="${esc(item.key)}" aria-label="Tutup pengingat">✕</button></div>`).join("")}`;
  tray.onclick = event => {
    if (!(event.target instanceof Element)) return;
    const open = event.target.closest("[data-schedule-reminder-open]");
    const dismiss = event.target.closest("[data-schedule-reminder-dismiss]");
    if (open) void openSchedule({ scheduleId: open.dataset.scheduleReminderOpen, date: open.dataset.scheduleReminderDate });
    if (dismiss) {
      scheduleReminderNotices = scheduleReminderNotices.filter(item => item.key !== dismiss.dataset.scheduleReminderDismiss);
      renderScheduleReminderTray();
    }
  };
}

async function checkScheduleReminders() {
  if (!isReady || !scheduleService || scheduleReminderChecking) return;
  scheduleReminderChecking = true;
  try {
    const now = new Date();
    const today = scheduleDateKey(now);
    const rows = await scheduleService.list({
      from: today,
      to: scheduleAddDays(today, 8),
      status: "pending",
      sortBy: "startAt"
    });
    for (const row of rows) {
      if (!scheduleService.isReminderDue(row, row, now) || row.lastReminderKey === row.occurrenceKey || scheduleReminderSeen.has(row.occurrenceKey)) continue;
      scheduleReminderSeen.add(row.occurrenceKey);
      const notice = {
        key: row.occurrenceKey,
        id: row.id,
        date: row.occurrenceDate,
        title: row.title,
        startAt: row.startAt
      };
      scheduleReminderNotices.unshift(notice);
      renderScheduleReminderTray();
      if (scheduleService.notificationMode(globalThis.Notification?.permission, typeof globalThis.Notification !== "undefined") === "notification") {
        try {
          const notification = new globalThis.Notification(row.title, {
            body: `${scheduleDateLabel(row.occurrenceDate, { short: true })}, ${scheduleTimeLabel(row.startAt)}${row.location ? ` · ${row.location}` : ""}`,
            tag: row.occurrenceKey
          });
          notification.onclick = () => {
            window.focus();
            void openSchedule({ scheduleId: row.id, date: row.occurrenceDate });
            notification.close();
          };
        } catch (error) {
          reportError(error);
        }
      }
      await scheduleService.markReminderShown(row.id, row.occurrenceKey);
    }
  } catch (error) {
    reportError(error);
  } finally {
    scheduleReminderChecking = false;
  }
}

function startScheduleReminderMonitor() {
  if (scheduleReminderMonitorStarted) return;
  scheduleReminderMonitorStarted = true;
  void checkScheduleReminders();
  setInterval(() => void checkScheduleReminders(), 30_000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void checkScheduleReminders();
  });
}

function confirmNoteDiscard() {
  if (activeModule !== "Catatan" || !noteEditorState || !notesService.isDraftDirty(noteEditorState)) return true;
  if (noteEditorState.saving) {
    toast("Tunggu penyimpanan catatan selesai sebelum berpindah.");
    return false;
  }
  if (!confirm("Perubahan catatan belum disimpan. Tinggalkan dan buang perubahan?")) return false;
  noteEditorState = null;
  return true;
}

window.addEventListener("beforeunload", event => {
  if (activeModule === "Catatan" && noteEditorState && notesService?.isDraftDirty(noteEditorState)) {
    event.preventDefault();
    event.returnValue = "";
  }
});

async function refreshNotes() {
  if (!notesService) throw new Error("Core System catatan tidak tersedia.");
  [noteCategories, noteFolders, noteRows] = await Promise.all([
    notesService.categories(),
    notesService.folders(),
    notesService.list({ sortBy: "updatedAt", direction: "desc" })
  ]);
}

function noteFolderPath(folder) {
  const byId = new Map(noteFolders.map(item => [item.id, item]));
  const names = [folder.name];
  let parentId = folder.parentId;
  const visited = new Set([folder.id]);
  while (parentId && byId.has(parentId) && !visited.has(parentId)) {
    visited.add(parentId);
    const parent = byId.get(parentId);
    names.unshift(parent.name);
    parentId = parent.parentId;
  }
  return names.join(" / ");
}

function noteDate(value, includeTime = false) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Tanggal tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", includeTime
    ? { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
    : { day: "numeric", month: "short", year: "numeric" }).format(date);
}

async function renderNotesDashboard() {
  const container = document.getElementById("notesDashboard");
  if (!container || !notesService) return;
  const revision = ++noteDashboardRevision;
  try {
    const rows = await notesService.list({ sortBy: "updatedAt", direction: "desc" });
    if (revision !== noteDashboardRevision || !document.getElementById("notesDashboard")) return;
    container.innerHTML = `<div class="section-head"><h2>Catatan terbaru</h2><button class="text-btn" data-notes-dashboard-open>Lihat semua (${rows.length})</button></div>
      ${rows.length
        ? `<div class="notes-dashboard-list">${rows.slice(0, 3).map(note => `<button class="notes-dashboard-item" data-note-dashboard-id="${esc(note.id)}"><strong>${esc(note.title)}</strong><small>${esc(note.categoryName || note.folderName || "Catatan")} · ${noteDate(note.updatedAt)}</small></button>`).join("")}</div>`
        : '<p class="muted">Belum ada catatan. Buat catatan pertama untuk menyimpan ide dan hal penting.</p>'}
      <button class="secondary notes-dashboard-add" data-notes-dashboard-add>＋ Tulis catatan</button>`;
    container.onclick = event => {
      if (!(event.target instanceof Element)) return;
      const note = event.target.closest("[data-note-dashboard-id]");
      if (note) void openNotes({ noteId: note.dataset.noteDashboardId });
      if (event.target.closest("[data-notes-dashboard-open]")) void openNotes();
      if (event.target.closest("[data-notes-dashboard-add]")) void openNotes({ newNote: true });
    };
  } catch (error) {
    if (revision !== noteDashboardRevision) return;
    reportError(error);
    container.innerHTML = `<div class="section-head"><h2>Catatan terbaru</h2></div><p class="error-state">Catatan tidak dapat dimuat. ${esc(error?.message || "")}</p><button class="secondary" data-notes-dashboard-retry>Coba lagi</button>`;
    container.querySelector("[data-notes-dashboard-retry]").onclick = () => void renderNotesDashboard();
  }
}

function studioStatusLabel(status) {
  return ({
    idea: "Ide",
    planning: "Perencanaan",
    active: "Berjalan",
    paused: "Tertunda",
    completed: "Selesai",
    cancelled: "Dibatalkan",
    archived: "Diarsipkan",
    open: "Aktif"
  })[status] || status || "—";
}

function studioPriorityLabel(priority) {
  return ({ low: "Rendah", medium: "Sedang", high: "Tinggi" })[priority] || "Sedang";
}

function studioDisplayDate(value) {
  if (!value) return "Tanpa deadline";
  const parsed = new Date(`${value}T12:00:00`);
  return Number.isFinite(parsed.getTime()) ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(parsed) : value;
}

function clearStudioUrls() {
  for (const url of studioUrls) URL.revokeObjectURL(url);
  studioUrls = [];
  activeStudioModalUrl = null;
}

async function studioMediaUrl(mediaId) {
  if (!mediaId) return "";
  const media = await storage.media.get(mediaId);
  if (!media?.blob) return "";
  const url = URL.createObjectURL(media.blob);
  studioUrls.push(url);
  return url;
}

async function renderStudioDashboard() {
  const container = document.getElementById("studioDashboard");
  if (!container || !studioService) return;
  try {
    const summary = await studioService.dashboard();
    container.innerHTML = `<div class="section-head"><h2>AKIRA Studio</h2><button class="text-btn" data-studio-dashboard-open>Buka Studio</button></div>
      <div class="studio-home-stats"><span><strong>${summary.workspaces.length}</strong> workspace</span><span><strong>${summary.projectCount}</strong> proyek</span><span><strong>${summary.activeTaskCount}</strong> tugas aktif</span></div>
      <p class="muted">${summary.upcomingTaskCount} tenggat 7 hari ke depan · ${summary.overdueTaskCount} tugas terlambat</p>
      <button class="secondary studio-home-open" data-studio-dashboard-open>Kelola workspace, proyek, dan tugas</button>`;
    container.onclick = event => {
      if (event.target.closest("[data-studio-dashboard-open]")) void openStudio();
    };
  } catch (error) {
    reportError(error);
    container.innerHTML = `<div class="section-head"><h2>AKIRA Studio</h2></div><p class="error-state">Ringkasan Studio tidak dapat dimuat. ${esc(error?.message || "")}</p><button class="secondary" data-studio-dashboard-retry>Coba lagi</button>`;
    container.querySelector("[data-studio-dashboard-retry]").onclick = () => void renderStudioDashboard();
  }
}

function clearPortfolioUrls() {
  for (const url of portfolioUrls) URL.revokeObjectURL(url);
  portfolioUrls = [];
}

async function portfolioMediaUrl(mediaId) {
  if (!mediaId) return "";
  const media = await storage.media.get(mediaId);
  if (!media?.blob) return "";
  const url = URL.createObjectURL(media.blob);
  portfolioUrls.push(url);
  return url;
}

async function renderPortfolioDashboard() {
  const container = document.getElementById("portfolioDashboard");
  if (!container || !portfolioService) return;
  const revision = ++portfolioDashboardRevision;
  try {
    const summary = await portfolioService.dashboard();
    if (revision !== portfolioDashboardRevision || !document.getElementById("portfolioDashboard")) return;
    const latest = summary.latest.slice(0, 3);
    container.innerHTML = `<div class="section-head"><h2>Portofolio</h2><button class="text-btn" data-portfolio-dashboard-open>Buka</button></div>
      <div class="portfolio-home-stats"><span><strong>${summary.total}</strong> karya</span><span><strong>${summary.favoriteCount}</strong> favorit</span><span><strong>${summary.pinnedCount}</strong> disematkan</span></div>
      ${summary.byCategory.length ? `<div class="portfolio-home-categories">${summary.byCategory.map(category => `<span>${esc(category.name)} · ${category.count}</span>`).join("")}</div>` : ""}
      ${latest.length ? `<div class="portfolio-home-latest"><strong>Karya terbaru</strong>${latest.map(item => `<button data-portfolio-dashboard-item="${esc(item.id)}"><span>${esc(item.title)}</span><small>${esc(item.categoryName || "Tanpa kategori")} · ${esc(formatDocumentDate(item.date))}</small></button>`).join("")}</div>` : '<p class="muted">Belum ada karya tersimpan.</p>'}
      ${summary.favorites.length ? `<div class="portfolio-home-latest"><strong>Karya favorit</strong>${summary.favorites.slice(0, 3).map(item => `<button data-portfolio-dashboard-item="${esc(item.id)}"><span>★ ${esc(item.title)}</span><small>${esc(item.categoryName || "Tanpa kategori")}</small></button>`).join("")}</div>` : ""}
      <button class="secondary portfolio-home-open" data-portfolio-dashboard-open>Kelola karya</button>`;
    container.onclick = event => {
      if (!(event.target instanceof Element)) return;
      const item = event.target.closest("[data-portfolio-dashboard-item]");
      if (item) void openPortfolio({ itemId: item.dataset.portfolioDashboardItem });
      if (event.target.closest("[data-portfolio-dashboard-open]")) void openPortfolio();
    };
  } catch (error) {
    if (revision !== portfolioDashboardRevision) return;
    reportError(error);
    container.innerHTML = `<div class="section-head"><h2>Portofolio</h2></div><p class="error-state">Ringkasan Portofolio tidak dapat dimuat. ${esc(error?.message || "")}</p><button class="secondary" data-portfolio-dashboard-retry>Coba lagi</button>`;
    container.querySelector("[data-portfolio-dashboard-retry]").onclick = () => void renderPortfolioDashboard();
  }
}

function leaveGallery() {
  galleryService?.lock();
  for (const url of galleryUrls) URL.revokeObjectURL(url);
  galleryUrls = [];
  gallerySelection.clear();
}

async function renderGalleryDashboard() {
  const container = document.getElementById("galleryDashboard");
  if (!container || !galleryService) return;
  const revision = ++galleryDashboardRevision;
  try {
    const [status, info] = await Promise.all([galleryService.securityStatus(), galleryService.storageInfo()]);
    if (revision !== galleryDashboardRevision || !document.getElementById("galleryDashboard")) return;
    const size = info.galleryBytes < 1024 * 1024
      ? `${(info.galleryBytes / 1024).toFixed(1)} KiB`
      : `${(info.galleryBytes / (1024 * 1024)).toFixed(1)} MiB`;
    container.innerHTML = `<div class="section-head"><h2>Galeri Pribadi</h2><button class="text-btn" data-gallery-dashboard-open>${status.configured ? "Buka terkunci" : "Siapkan"}</button></div>
      <div class="gallery-home-stats"><span><strong>${info.available ? `${info.percent.toFixed(1)}%` : "—"}</strong> storage aplikasi</span><span><strong>${size}</strong> media Galeri</span></div>
      ${info.available && info.percent >= 80 ? '<p class="gallery-storage-warning">Penyimpanan browser mendekati kapasitas. Cadangkan data dan periksa penyimpanan perangkat.</p>' : ""}
      <button class="secondary gallery-home-open" data-gallery-dashboard-open>${status.configured ? "Buka Galeri dengan sandi" : "Buat sandi internal Galeri"}</button>`;
    container.onclick = event => {
      if (event.target.closest("[data-gallery-dashboard-open]")) void openGallery();
    };
  } catch (error) {
    reportError(error);
    container.innerHTML = `<div class="section-head"><h2>Galeri Pribadi</h2></div><p class="error-state">Ringkasan Galeri tidak dapat dimuat. ${esc(error?.message || "")}</p>`;
  }
}

async function drawStudio() {
  if (!studioService) throw new Error("Core System AKIRA Studio tidak tersedia.");
  clearStudioUrls();
  const view = document.getElementById("view");
  const [summary, workspaces, projects, tasks, notes] = await Promise.all([
    studioService.dashboard(), studioService.listWorkspaces(), studioService.listProjects(),
    studioService.listTasks(), studioService.listNotes()
  ]);
  const selected = studioBrandId ? workspaces.find(item => item.id === studioBrandId) : null;
  if (studioBrandId && !selected) studioBrandId = "";
  const current = studioBrandId ? workspaces.find(item => item.id === studioBrandId) : null;
  const workspaceArchived = current?.status === "archived";
  const brandProjects = current ? projects.filter(item => item.brandId === current.id) : projects;
  const brandTasks = current ? tasks.filter(item => item.brandId === current.id) : tasks;
  const brandNotes = current ? notes.filter(item => item.brandId === current.id) : notes;
  const query = studioQuery.trim().toLocaleLowerCase();
  const studioToday = scheduleDateKey(new Date());
  const filteredProjects = brandProjects.filter(item =>
    (!studioProjectFilters.status || item.status === studioProjectFilters.status) &&
    (!query || `${item.title} ${item.body || ""} ${item.brandName}`.toLocaleLowerCase().includes(query)));
  filteredProjects.sort((left, right) => studioProjectFilters.sortBy === "name" ? left.title.localeCompare(right.title, "id")
    : studioProjectFilters.sortBy === "deadline" ? (left.deadline || "9999").localeCompare(right.deadline || "9999")
      : String(right.updatedAt || "").localeCompare(String(left.updatedAt || "")));
  const filteredTasks = brandTasks.filter(item =>
    (current || !studioTaskFilters.brandId || item.brandId === studioTaskFilters.brandId) &&
    (!studioTaskFilters.status || (studioTaskFilters.status === "open" ? !item.completed : studioTaskFilters.status === "completed" ? item.completed :
      studioTaskFilters.status === "overdue" ? !item.completed && item.dueDate && item.dueDate < studioToday :
        !item.completed && item.dueDate && item.dueDate >= studioToday)) &&
    (!studioTaskFilters.priority || item.priority === studioTaskFilters.priority) &&
    (!studioTaskFilters.projectId || item.projectId === studioTaskFilters.projectId) &&
    (!studioTaskFilters.dueBefore || item.dueDate && item.dueDate <= studioTaskFilters.dueBefore) &&
    (!query || `${item.title} ${item.body || ""} ${item.brandName} ${item.projectName}`.toLocaleLowerCase().includes(query)));
  filteredTasks.sort((left, right) => studioTaskFilters.sortBy === "priority"
    ? ({ high: 0, medium: 1, low: 2 }[left.priority] - { high: 0, medium: 1, low: 2 }[right.priority])
    : studioTaskFilters.sortBy === "title" ? left.title.localeCompare(right.title, "id")
      : (left.dueDate || "9999").localeCompare(right.dueDate || "9999"));
  const projectRows = filteredProjects.length
    ? filteredProjects.map(project => `<article class="card studio-project-card">
        <div class="studio-card-title"><button class="studio-title-link" data-studio-project-detail="${esc(project.id)}"><strong>${esc(project.title)}</strong></button><span class="studio-status studio-status-${esc(project.status)}">${esc(studioStatusLabel(project.status))}</span></div>
        <p class="muted">${current ? "" : `${esc(project.brandName)} · `}${esc(project.category || "Tanpa kategori")} · ${esc(studioPriorityLabel(project.priority))}</p>
        <div class="studio-progress"><span style="width:${project.progress}%"></span></div><small>${project.progress}% · ${project.completedTaskCount}/${project.taskCount} tugas selesai · ${esc(studioDisplayDate(project.deadline))}</small>
        <div class="record-actions"><button class="mini" data-studio-project-edit="${esc(project.id)}" ${workspaces.find(brand => brand.id === project.brandId)?.status === "archived" ? "disabled" : ""}>Edit</button><button class="mini danger" data-studio-project-delete="${esc(project.id)}">Hapus</button></div>
      </article>`).join("")
    : '<div class="card empty-state"><strong>Belum ada proyek</strong><p>Buat proyek untuk melihat progres nyata dari tugas yang ditautkan.</p></div>';
  const taskRows = filteredTasks.length
    ? filteredTasks.map(task => `<article class="studio-task-row ${task.completed ? "studio-task-done" : ""}">
        <label><input type="checkbox" data-studio-task-toggle="${esc(task.id)}" ${task.completed ? "checked" : ""} ${workspaces.find(brand => brand.id === task.brandId)?.status === "archived" ? "disabled" : ""}><span><strong>${esc(task.title)}</strong><small>${current ? "" : `${esc(task.brandName)} · `}${esc(task.projectName || "Tanpa proyek")} · ${esc(studioPriorityLabel(task.priority))} · ${esc(studioDisplayDate(task.dueDate))}${task.dueTime ? ` ${esc(task.dueTime)}` : ""}</small></span></label>
        <div class="record-actions"><button class="mini" data-studio-task-edit="${esc(task.id)}" ${workspaces.find(brand => brand.id === task.brandId)?.status === "archived" ? "disabled" : ""}>Edit</button><button class="mini danger" data-studio-task-delete="${esc(task.id)}">Hapus</button></div>
      </article>`).join("")
    : '<div class="empty-state"><strong>Belum ada tugas pada filter ini</strong><p>Tugas dan deadline tersimpan lokal di perangkat ini.</p></div>';
  let workspaceCards = "";
  for (const brand of workspaces) {
    const logo = await studioMediaUrl(brand.logoMediaId);
    const projectCount = projects.filter(item => item.brandId === brand.id).length;
    const taskCount = tasks.filter(item => item.brandId === brand.id && !item.completed).length;
    workspaceCards += `<button class="studio-workspace-card ${brand.status === "archived" ? "studio-workspace-archived" : ""}" data-studio-brand="${esc(brand.id)}">
      <span class="studio-workspace-avatar">${logo ? `<img src="${esc(logo)}" alt="">` : esc(brand.name.slice(0, 1).toUpperCase())}</span>
      <span class="studio-workspace-copy"><strong>${esc(brand.name)}</strong><small>${esc(brand.businessCategory || "Kategori belum diatur")} · ${brand.status === "archived" ? "Diarsipkan" : "Aktif"}</small><small>${projectCount} proyek · ${taskCount} tugas aktif</small></span>
      <span aria-hidden="true">›</span>
    </button>`;
  }
  const workspaceSlots = Array.from({ length: Math.max(0, 4 - workspaces.length) }, (_, index) => workspaces.length + index + 1)
    .map(slot => `<button class="studio-workspace-slot" data-studio-workspace-new><span>＋</span><strong>Workspace ${slot}</strong><small>Atur nama, kategori, dan identitas brand</small></button>`).join("");
  const recent = summary.recentActivity.length
    ? summary.recentActivity.map(item => `<div class="studio-activity-row"><strong>${esc(item.title)}</strong><small>${esc(item.brandName || "AKIRA Studio")} · ${new Date(item.created).toLocaleString("id-ID")}</small></div>`).join("")
    : '<p class="muted">Aktivitas Studio akan muncul setelah workspace, proyek, atau tugas dikelola.</p>';
  const workspaceView = current ? `
    <section class="card studio-workspace-profile">
      <div class="studio-profile-head"><div class="studio-workspace-avatar studio-workspace-avatar-large">${await studioMediaUrl(current.logoMediaId).then(url => url ? `<img src="${esc(url)}" alt="">` : esc(current.name.slice(0, 1).toUpperCase()))}</div>
        <div><h2>${esc(current.name)}</h2><p class="muted">${esc(current.businessCategory)} · ${current.status === "archived" ? "Diarsipkan" : "Aktif"}</p></div></div>
      <p>${esc(current.description || "Belum ada deskripsi workspace.")}</p>
      ${workspaceArchived ? '<p class="muted">Workspace diarsipkan dan hanya-baca. Aktifkan kembali untuk mengubah data.</p>' : ""}
      <div class="action-row studio-action-row"><button class="primary" data-studio-project-new ${workspaceArchived ? "disabled" : ""}>＋ Proyek</button><button class="secondary" data-studio-task-new ${workspaceArchived ? "disabled" : ""}>＋ Tugas</button><button class="secondary" data-studio-note-new ${workspaceArchived ? "disabled" : ""}>＋ Catatan</button><button class="secondary" data-studio-asset-new ${workspaceArchived ? "disabled" : ""}>＋ Lampiran</button></div>
      <div class="record-actions"><button class="mini" data-studio-workspace-edit="${esc(current.id)}">Edit workspace</button>
        ${current.status === "archived" ? `<button class="mini" data-studio-workspace-activate="${esc(current.id)}">Aktifkan kembali</button>` : `<button class="mini" data-studio-workspace-archive="${esc(current.id)}">Arsipkan</button>`}</div>
    </section>
    <div class="studio-tabs" role="tablist">
      ${["overview", "projects", "tasks", "notes", "assets"].map(tab => `<button role="tab" aria-selected="${studioTab === tab}" data-studio-tab="${tab}">${({ overview: "Ringkasan", projects: `Proyek (${brandProjects.length})`, tasks: `Tugas (${brandTasks.length})`, notes: `Catatan (${brandNotes.length})`, assets: "Aset" })[tab]}</button>`).join("")}
    </div>
    ${studioTab === "projects" || studioTab === "overview" ? `<section class="studio-section"><div class="section-head"><h2>Proyek</h2><button class="text-btn" data-studio-project-new ${workspaceArchived ? "disabled" : ""}>＋ Tambah</button></div>${drawStudioProjectFilters()}${projectRows}</section>` : ""}
    ${studioTab === "tasks" || studioTab === "overview" ? `<section class="studio-section"><div class="section-head"><h2>Tugas</h2><button class="text-btn" data-studio-task-new ${workspaceArchived ? "disabled" : ""}>＋ Tambah</button></div>
      ${drawStudioTaskFilters(current, workspaces, brandProjects)}${taskRows}</section>` : ""}
    ${studioTab === "notes" || studioTab === "overview" ? `<section class="studio-section"><div class="section-head"><h2>Catatan brand</h2><button class="text-btn" data-studio-note-new ${workspaceArchived ? "disabled" : ""}>＋ Tambah</button></div>
      ${brandNotes.length ? brandNotes.map(note => `<article class="card studio-note-card"><div><strong>${esc(note.title)}</strong><small>${esc(new Date(note.updatedAt).toLocaleString("id-ID"))}</small><p>${esc(note.content)}</p></div><div class="record-actions"><button class="mini" data-studio-note-edit="${esc(note.id)}" ${workspaceArchived ? "disabled" : ""}>Edit</button><button class="mini danger" data-studio-note-delete="${esc(note.id)}">Hapus</button></div></article>`).join("") : '<div class="empty-state"><strong>Belum ada catatan brand</strong><p>Catat referensi, strategi, dan ide khusus workspace ini.</p></div>'}</section>` : ""}
    ${studioTab === "assets" || studioTab === "overview" ? `<section class="studio-section"><div class="section-head"><h2>Aset brand</h2><button class="text-btn" data-studio-asset-new ${workspaceArchived ? "disabled" : ""}>＋ Unggah</button></div>${await drawStudioAssets(current.id)}</section>` : ""}
  ` : "";
  view.innerHTML = `<div class="view-title"><button class="back" data-studio-home><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>AKIRA Studio</h1><button class="primary" data-studio-workspace-new>＋ Workspace</button></div>
    ${current ? `<div class="studio-breadcrumb"><button class="text-btn" data-studio-home>Semua workspace</button><span>›</span><strong>${esc(current.name)}</strong></div>${workspaceView}` : `
      <section class="studio-summary-grid">
        <div class="card"><small>Workspace</small><strong>${summary.workspaces.length}</strong></div><div class="card"><small>Proyek</small><strong>${summary.projectCount}</strong></div>
        <div class="card"><small>Tugas aktif</small><strong>${summary.activeTaskCount}</strong></div><div class="card"><small>Tugas selesai</small><strong>${summary.completedTaskCount}</strong></div>
        <div class="card"><small>Terlambat</small><strong>${summary.overdueTaskCount}</strong></div><div class="card"><small>Deadline 7 hari</small><strong>${summary.upcomingTaskCount}</strong></div>
      </section>
      <section class="card studio-workspaces"><div class="section-head"><h2>Brand workspace</h2><button class="text-btn" data-studio-workspace-new>＋ Tambah</button></div>
        <p class="muted">Data brand yang sudah ada tetap dipertahankan. Slot workspace kosong dapat diisi dengan nama dan kategori bisnis milikmu.</p>
        ${workspaceCards || '<div class="empty-state"><strong>Belum ada workspace brand</strong><p>Buat workspace untuk memisahkan proyek, tugas, catatan, dan aset.</p></div>'}
        ${workspaceSlots}
      </section>
      ${drawStudioProjectFilters()}
      <div class="action-row"><button class="primary" data-studio-project-new ${workspaces.length ? "" : "disabled"}>＋ Proyek</button><button class="secondary" data-studio-task-new ${workspaces.length ? "" : "disabled"}>＋ Tugas</button></div>
      <section class="studio-section"><div class="section-head"><h2>Proyek lintas workspace</h2><input class="searchbox studio-search" data-studio-search value="${esc(studioQuery)}" placeholder="Cari proyek atau tugas..."></div>${projectRows}</section>
      <section class="studio-section"><div class="section-head"><h2>Tugas lintas workspace</h2><button class="text-btn" data-studio-task-new ${workspaces.length ? "" : "disabled"}>＋ Tambah</button></div>
        ${drawStudioTaskFilters(current, workspaces, projects)}${taskRows}
      </section>
      <section class="card studio-activity"><div class="section-head"><h2>Aktivitas terbaru</h2></div>${recent}</section>`}
    <p class="studio-storage-note">Data disimpan offline di IndexedDB pada perangkat ini dan tercakup dalam backup AKIRA LIFE.</p>`;
  bindStudioView();
}

function drawStudioProjectFilters() {
  const selected = (value, target) => value === target ? "selected" : "";
  return `<div class="studio-project-filters"><select data-studio-project-status aria-label="Filter status proyek">
    <option value="">Semua status</option>${[["idea","Ide"],["planning","Perencanaan"],["active","Berjalan"],["paused","Tertunda"],["completed","Selesai"],["cancelled","Dibatalkan"]].map(([value,label]) => `<option value="${value}" ${selected(studioProjectFilters.status, value)}>${label}</option>`).join("")}</select>
    <select data-studio-project-sort aria-label="Urutkan proyek"><option value="updatedAt" ${selected(studioProjectFilters.sortBy, "updatedAt")}>Terakhir diperbarui</option><option value="deadline" ${selected(studioProjectFilters.sortBy, "deadline")}>Deadline</option><option value="name" ${selected(studioProjectFilters.sortBy, "name")}>Nama</option></select>
  </div>`;
}

function drawStudioTaskFilters(current, workspaces, projects) {
  const selected = (value, target) => value === target ? "selected" : "";
  return `<div class="studio-filter-row">
    ${current ? "" : `<select data-studio-task-brand aria-label="Filter workspace"><option value="">Semua workspace</option>${workspaces.map(brand => `<option value="${esc(brand.id)}" ${selected(studioTaskFilters.brandId, brand.id)}>${esc(brand.name)}</option>`).join("")}</select>`}
    <select data-studio-task-project aria-label="Filter proyek"><option value="">Semua proyek</option>${projects.map(project => `<option value="${esc(project.id)}" ${selected(studioTaskFilters.projectId, project.id)}>${esc(project.title)}</option>`).join("")}</select>
    <select data-studio-task-status aria-label="Filter status tugas"><option value="">Semua status</option>${[["open","Aktif"],["completed","Selesai"],["overdue","Terlambat"],["upcoming","Akan datang"]].map(([value,label]) => `<option value="${value}" ${selected(studioTaskFilters.status, value)}>${label}</option>`).join("")}</select>
    <select data-studio-task-priority aria-label="Filter prioritas"><option value="">Semua prioritas</option>${[["high","Tinggi"],["medium","Sedang"],["low","Rendah"]].map(([value,label]) => `<option value="${value}" ${selected(studioTaskFilters.priority, value)}>${label}</option>`).join("")}</select>
    <label class="studio-deadline-filter">Deadline sampai <input type="date" data-studio-task-deadline value="${esc(studioTaskFilters.dueBefore)}"></label>
    <select data-studio-task-sort aria-label="Urutkan tugas"><option value="deadline" ${selected(studioTaskFilters.sortBy, "deadline")}>Deadline terdekat</option><option value="priority" ${selected(studioTaskFilters.sortBy, "priority")}>Prioritas</option><option value="title" ${selected(studioTaskFilters.sortBy, "title")}>Nama</option></select>
  </div>`;
}

async function drawStudioAssets(brandId) {
  const assets = await studioService.listAssets(brandId);
  if (!assets.length) return '<div class="empty-state"><strong>Belum ada aset</strong><p>Unggah gambar atau dokumen referensi untuk brand ini.</p></div>';
  return `<div class="studio-assets">${await Promise.all(assets.map(async asset => {
    const { media } = await studioService.assetFile(asset.id);
    const url = URL.createObjectURL(media.blob);
    studioUrls.push(url);
    const image = media.mimeType.startsWith("image/");
    return `<article class="card studio-asset-card">${image ? `<button class="studio-asset-preview" data-studio-asset-view="${esc(asset.id)}"><img src="${esc(url)}" alt="${esc(asset.name)}"></button>` : `<span class="studio-asset-file">${esc(asset.name.split(".").pop().slice(0, 5).toUpperCase())}</span>`}
      <div><strong>${esc(asset.name)}</strong><small>${esc(asset.category || media.mimeType)} · ${new Intl.NumberFormat("id-ID").format(media.size)} B</small></div>
      <div class="record-actions"><a class="mini" href="${esc(url)}" download="${esc(asset.name)}">Unduh</a>${image || media.mimeType === "application/pdf" || media.mimeType.startsWith("text/") ? `<button class="mini" data-studio-asset-view="${esc(asset.id)}">Lihat</button>` : ""}<button class="mini danger" data-studio-asset-delete="${esc(asset.id)}">Hapus</button></div>
    </article>`;
  })).then(rows => rows.join(""))}</div>`;
}

async function openStudio(options = {}) {
  if (!isReady) return;
  if (!confirmNoteDiscard()) return;
  const view = document.getElementById("view");
  try {
    if (!studioService) throw new Error("Core System AKIRA Studio tidak tersedia.");
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    clearStudioUrls();
    clearPortfolioUrls();
    activeModule = "AKIRA Studio";
    document.getElementById("main").classList.add("hidden");
    view.classList.remove("hidden");
    view.innerHTML = '<section class="card studio-loading" role="status">Memuat workspace dan data Studio lokal…</section>';
    studioBrandId = options.brandId || "";
    studioTab = options.tab || "overview";
    studioQuery = "";
    studioProjectFilters = { status: "", sortBy: "updatedAt" };
    studioTaskFilters = { brandId: "", status: "", priority: "", projectId: "", dueBefore: "", sortBy: "deadline" };
    if (options.recordId) {
      const item = await studioService.getItem(options.recordId);
      if (item) {
        studioBrandId = item.brandId;
        studioTab = item.kind === "project" ? "projects" : item.kind === "task" ? "tasks" : "notes";
      }
    }
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    await drawStudio();
    if (options.recordId) {
      const item = await studioService.getItem(options.recordId);
      if (item) showStudioRecordDetail(item);
    }
    if (options.newWorkspace) await openStudioWorkspaceForm();
    if (options.newProject) await openStudioProjectForm();
    if (options.newTask) await openStudioTaskForm();
    if (options.newNote) await openStudioNoteForm();
    if (options.quickAdd) openStudioQuickAdd();
  } catch (error) {
    reportError(error);
    if (activeModule === "AKIRA Studio" && view) {
      view.innerHTML = `<section class="card error-state"><h2>AKIRA Studio tidak dapat dimuat</h2><p>${esc(error?.message || "Terjadi kesalahan saat membaca penyimpanan lokal.")}</p><button class="secondary" data-studio-retry>Coba lagi</button></section>`;
      view.querySelector("[data-studio-retry]").onclick = () => void openStudio({ brandId: studioBrandId, tab: studioTab });
    }
  }
}

function openStudioQuickAdd() {
  document.getElementById("modalTitle").textContent = "Tambah ke AKIRA Studio";
  document.getElementById("modalBody").innerHTML = `<div class="profile-grid">
    <button class="profile-option" data-studio-quick-kind="workspace"><strong>Workspace brand</strong><small>Buat ruang brand terpisah</small></button>
    <button class="profile-option" data-studio-quick-kind="project"><strong>Proyek</strong><small>Tambah proyek pada workspace</small></button>
    <button class="profile-option" data-studio-quick-kind="task"><strong>Tugas</strong><small>Tambah tugas atau deadline</small></button>
    <button class="profile-option" data-studio-quick-kind="note"><strong>Catatan brand</strong><small>Simpan ide atau referensi</small></button></div>`;
  openModal();
  document.getElementById("modalBody").onclick = event => {
    const button = event.target.closest("[data-studio-quick-kind]");
    if (!button) return;
    const kind = button.dataset.studioQuickKind;
    closeModal();
    if (kind === "workspace") void openStudioWorkspaceForm();
    else if (kind === "project") void openStudioProjectForm();
    else if (kind === "task") void openStudioTaskForm();
    else if (kind === "note") void openStudioNoteForm();
  };
}

function showStudioRecordDetail(item) {
  document.getElementById("modalTitle").textContent = item.title;
  const rows = item.kind === "project"
    ? [["Brand", item.brandName], ["Kategori", item.category], ["Status", studioStatusLabel(item.status)],
      ["Prioritas", studioPriorityLabel(item.priority)], ["Tanggal mulai", studioDisplayDate(item.startDate)],
      ["Deadline", studioDisplayDate(item.deadline)], ["Deskripsi", item.description], ["Catatan", item.notes]]
    : item.kind === "task"
      ? [["Brand", item.brandName], ["Proyek", item.projectName || "Tanpa proyek"], ["Status", item.completed ? "Selesai" : "Aktif"],
        ["Prioritas", studioPriorityLabel(item.priority)], ["Deadline", `${studioDisplayDate(item.dueDate)}${item.dueTime ? ` ${item.dueTime}` : ""}`],
        ["Deskripsi", item.description], ["Pengingat", item.reminderMinutes ? `${item.reminderMinutes} menit sebelum deadline` : "Tidak aktif"]]
      : [["Brand", item.brandName], ["Diperbarui", new Date(item.updatedAt).toLocaleString("id-ID")], ["Isi", item.content]];
  document.getElementById("modalBody").innerHTML = `${rows.filter(([, value]) => value).map(([label, value]) => `<div class="studio-detail-row"><small>${esc(label)}</small><p>${esc(value)}</p></div>`).join("")}
    <button class="primary" data-studio-detail-edit="${esc(item.id)}" data-studio-detail-kind="${esc(item.kind)}">Edit</button>`;
  openModal();
  document.getElementById("modalBody").onclick = event => {
    const button = event.target.closest("[data-studio-detail-edit]");
    if (!button) return;
    closeModal();
    void editStudioItem(button.dataset.studioDetailKind, button.dataset.studioDetailEdit);
  };
}

async function openStudioWorkspaceForm(brandId = "") {
  const existing = brandId ? await studioService.workspace(brandId) : null;
  const categories = [...new Set([...(existing?.businessCategory ? [existing.businessCategory] : []), ...studioService.businessCategories])];
  document.getElementById("modalTitle").textContent = existing ? "Edit workspace brand" : "Workspace brand baru";
  document.getElementById("modalBody").innerHTML = `<form id="studioWorkspaceForm">
    <div class="field"><label for="studioBrandName">Nama brand</label><input id="studioBrandName" name="name" maxlength="100" required value="${esc(existing?.name || "")}" autocomplete="organization"></div>
    <div class="field"><label for="studioBrandCategory">Kategori bisnis</label><select id="studioBrandCategory" name="businessCategory" required>${existing ? "" : '<option value="" disabled selected>Pilih kategori bisnis</option>'}${categories.map(category => `<option value="${esc(category)}" ${category === existing?.businessCategory ? "selected" : ""}>${esc(category)}</option>`).join("")}</select></div>
    <div class="field"><label for="studioBrandDescription">Deskripsi</label><textarea id="studioBrandDescription" name="description" maxlength="2000">${esc(existing?.description || "")}</textarea></div>
    ${existing ? `<div class="field"><label for="studioBrandLogo">Logo / foto (gambar, maks. 10 MiB)</label><input id="studioBrandLogo" name="logo" type="file" accept="image/*">${existing.logoMediaId ? '<label class="studio-inline-check"><input type="checkbox" name="removeLogo"> Hapus logo saat ini</label>' : ""}</div>` : ""}
    <button class="primary" type="submit">Simpan workspace</button>
  </form>`;
  openModal();
  document.getElementById("studioWorkspaceForm").onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const id = await studioService.saveWorkspace({ id: existing?.id, name: data.get("name"), businessCategory: data.get("businessCategory"), description: data.get("description") });
      const logo = data.get("logo");
      if (logo instanceof File && logo.size) await studioService.setWorkspaceLogo(id, logo);
      else if (data.get("removeLogo") === "on") await studioService.removeWorkspaceLogo(id);
      studioBrandId = id;
      closeModal();
      await drawStudio();
      await renderStudioDashboard();
    } catch (error) { reportError(error); }
  };
}

async function openStudioProjectForm(projectId = "", initialBrandId = studioBrandId) {
  const [existing, allWorkspaces] = await Promise.all([projectId ? studioService.getProject(projectId) : null, studioService.listWorkspaces()]);
  if (existing && allWorkspaces.find(brand => brand.id === existing.brandId)?.status === "archived") return void toast("Aktifkan workspace untuk mengedit proyek.");
  const workspaces = existing ? allWorkspaces : allWorkspaces.filter(brand => brand.status !== "archived");
  if (!workspaces.length) return void toast("Buat workspace brand terlebih dahulu.");
  if (projectId && !existing) return void toast("Proyek tidak ditemukan.");
  const brandId = existing?.brandId || initialBrandId || workspaces[0].id;
  document.getElementById("modalTitle").textContent = existing ? "Edit proyek" : "Tambah proyek";
  document.getElementById("modalBody").innerHTML = `<form id="studioProjectForm">
    <div class="field"><label for="studioProjectBrand">Workspace</label><select id="studioProjectBrand" name="brandId">${workspaces.map(brand => `<option value="${esc(brand.id)}" ${brand.id === brandId ? "selected" : ""}>${esc(brand.name)}</option>`).join("")}</select></div>
    <div class="field"><label for="studioProjectTitle">Nama proyek</label><input id="studioProjectTitle" name="title" maxlength="160" required value="${esc(existing?.title || "")}"></div>
    <div class="field"><label for="studioProjectDescription">Deskripsi</label><textarea id="studioProjectDescription" name="description" maxlength="4000">${esc(existing?.description || "")}</textarea></div>
    <div class="field"><label for="studioProjectCategory">Kategori</label><input id="studioProjectCategory" name="category" maxlength="100" value="${esc(existing?.category || "")}"></div>
    <div class="studio-form-grid"><div class="field"><label for="studioProjectStatus">Status</label><select id="studioProjectStatus" name="status">${[["idea","Ide"],["planning","Perencanaan"],["active","Berjalan"],["paused","Tertunda"],["completed","Selesai"],["cancelled","Dibatalkan"]].map(([value,label]) => `<option value="${value}" ${value === (existing?.status || "idea") ? "selected" : ""}>${label}</option>`).join("")}</select></div>
    <div class="field"><label for="studioProjectPriority">Prioritas</label><select id="studioProjectPriority" name="priority">${[["low","Rendah"],["medium","Sedang"],["high","Tinggi"]].map(([value,label]) => `<option value="${value}" ${value === (existing?.priority || "medium") ? "selected" : ""}>${label}</option>`).join("")}</select></div></div>
    <div class="studio-form-grid"><div class="field"><label for="studioProjectStart">Tanggal mulai</label><input id="studioProjectStart" name="startDate" type="date" value="${esc(existing?.startDate || "")}"></div>
    <div class="field"><label for="studioProjectDeadline">Deadline</label><input id="studioProjectDeadline" name="deadline" type="date" value="${esc(existing?.deadline || "")}"></div></div>
    <div class="field"><label for="studioProjectNotes">Catatan</label><textarea id="studioProjectNotes" name="notes" maxlength="10000">${esc(existing?.notes || "")}</textarea></div>
    <button class="primary" type="submit">Simpan proyek</button></form>`;
  openModal();
  document.getElementById("studioProjectForm").onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const id = await studioService.saveProject({ id: existing?.id, ...Object.fromEntries(data) });
      closeModal();
      await drawStudio();
      const saved = await studioService.getProject(id);
      showStudioRecordDetail(saved);
    } catch (error) { reportError(error); }
  };
}

async function openStudioTaskForm(taskId = "", initialBrandId = studioBrandId) {
  const [existing, allWorkspaces, projects] = await Promise.all([
    taskId ? studioService.getTask(taskId) : null, studioService.listWorkspaces(), studioService.listProjects()
  ]);
  if (existing && allWorkspaces.find(brand => brand.id === existing.brandId)?.status === "archived") return void toast("Aktifkan workspace untuk mengedit tugas.");
  const workspaces = existing ? allWorkspaces : allWorkspaces.filter(brand => brand.status !== "archived");
  if (!workspaces.length) return void toast("Buat workspace brand terlebih dahulu.");
  if (taskId && !existing) return void toast("Tugas tidak ditemukan.");
  const brandId = existing?.brandId || initialBrandId || workspaces[0].id;
  const brandProjects = projects.filter(project => project.brandId === brandId);
  document.getElementById("modalTitle").textContent = existing ? "Edit tugas" : "Tambah tugas";
  document.getElementById("modalBody").innerHTML = `<form id="studioTaskForm">
    <div class="field"><label for="studioTaskBrand">Workspace</label><select id="studioTaskBrand" name="brandId">${workspaces.map(brand => `<option value="${esc(brand.id)}" ${brand.id === brandId ? "selected" : ""}>${esc(brand.name)}</option>`).join("")}</select></div>
    <div class="field"><label for="studioTaskProject">Proyek (opsional)</label><select id="studioTaskProject" name="projectId"><option value="">Tanpa proyek</option>${brandProjects.map(project => `<option value="${esc(project.id)}" ${project.id === existing?.projectId ? "selected" : ""}>${esc(project.title)}</option>`).join("")}</select></div>
    <div class="field"><label for="studioTaskTitle">Nama tugas</label><input id="studioTaskTitle" name="title" maxlength="160" required value="${esc(existing?.title || "")}"></div>
    <div class="field"><label for="studioTaskDescription">Deskripsi</label><textarea id="studioTaskDescription" name="description" maxlength="4000">${esc(existing?.description || "")}</textarea></div>
    <div class="studio-form-grid"><div class="field"><label for="studioTaskPriority">Prioritas</label><select id="studioTaskPriority" name="priority">${[["high","Tinggi"],["medium","Sedang"],["low","Rendah"]].map(([value,label]) => `<option value="${value}" ${value === (existing?.priority || "medium") ? "selected" : ""}>${label}</option>`).join("")}</select></div>
    <div class="field"><label for="studioTaskReminder">Pengingat via Jadwal</label><select id="studioTaskReminder" name="reminderMinutes">${[[0,"Tidak ada"],[5,"5 menit"],[10,"10 menit"],[15,"15 menit"],[30,"30 menit"],[60,"1 jam"],[1440,"1 hari"]].map(([value,label]) => `<option value="${value}" ${Number(value) === (existing?.reminderMinutes || 0) ? "selected" : ""}>${label}</option>`).join("")}</select></div></div>
    <div class="studio-form-grid"><div class="field"><label for="studioTaskDue">Deadline</label><input id="studioTaskDue" name="dueDate" type="date" value="${esc(existing?.dueDate || "")}"></div>
    <div class="field"><label for="studioTaskTime">Waktu pengingat (wajib bila pengingat aktif)</label><input id="studioTaskTime" name="dueTime" type="time" value="${esc(existing?.dueTime || "")}"></div></div>
    <p class="muted">Pengingat membuat agenda satu kali di Jadwal. Notifikasi mengikuti batasan browser dan izin pengguna.</p>
    <button class="primary" type="submit">Simpan tugas</button></form>`;
  openModal();
  const form = document.getElementById("studioTaskForm");
  form.elements.brandId.onchange = () => {
    const selectedBrand = form.elements.brandId.value;
    form.elements.projectId.innerHTML = `<option value="">Tanpa proyek</option>${projects.filter(project => project.brandId === selectedBrand).map(project => `<option value="${esc(project.id)}">${esc(project.title)}</option>`).join("")}`;
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const id = await studioService.saveTask({ id: existing?.id, ...Object.fromEntries(data) });
      closeModal();
      await drawStudio();
      showStudioRecordDetail(await studioService.getTask(id));
    } catch (error) { reportError(error); }
  };
}

async function openStudioNoteForm(noteId = "", initialBrandId = studioBrandId) {
  const [existing, allWorkspaces] = await Promise.all([noteId ? studioService.listNotes().then(rows => rows.find(row => row.id === noteId)) : null, studioService.listWorkspaces()]);
  if (existing && allWorkspaces.find(brand => brand.id === existing.brandId)?.status === "archived") return void toast("Aktifkan workspace untuk mengedit catatan.");
  const workspaces = existing ? allWorkspaces : allWorkspaces.filter(brand => brand.status !== "archived");
  if (!workspaces.length) return void toast("Buat workspace brand terlebih dahulu.");
  if (noteId && !existing) return void toast("Catatan brand tidak ditemukan.");
  const brandId = existing?.brandId || initialBrandId || workspaces[0].id;
  document.getElementById("modalTitle").textContent = existing ? "Edit catatan brand" : "Catatan brand baru";
  document.getElementById("modalBody").innerHTML = `<form id="studioNoteForm">
    <div class="field"><label for="studioNoteBrand">Workspace</label><select id="studioNoteBrand" name="brandId">${workspaces.map(brand => `<option value="${esc(brand.id)}" ${brand.id === brandId ? "selected" : ""}>${esc(brand.name)}</option>`).join("")}</select></div>
    <div class="field"><label for="studioNoteTitle">Judul</label><input id="studioNoteTitle" name="title" maxlength="160" required value="${esc(existing?.title || "")}"></div>
    <div class="field"><label for="studioNoteContent">Isi / referensi / ide</label><textarea id="studioNoteContent" name="content" maxlength="20000" class="studio-note-editor">${esc(existing?.content || "")}</textarea></div>
    <button class="primary" type="submit">Simpan catatan</button></form>`;
  openModal();
  document.getElementById("studioNoteForm").onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const id = await studioService.saveNote({ id: existing?.id, ...Object.fromEntries(data) });
      closeModal();
      await drawStudio();
      const row = (await studioService.listNotes()).find(item => item.id === id);
      if (row) showStudioRecordDetail({ ...row, kind: "brandNote" });
    } catch (error) { reportError(error); }
  };
}

async function openStudioAssetForm() {
  if (!studioBrandId) return void toast("Pilih workspace brand terlebih dahulu.");
  document.getElementById("modalTitle").textContent = "Unggah aset brand";
  document.getElementById("modalBody").innerHTML = `<form id="studioAssetForm">
    <div class="field"><label for="studioAssetFile">Gambar atau dokumen (maks. 25 MiB)</label><input id="studioAssetFile" name="file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,image/*" required></div>
    <div class="field"><label for="studioAssetName">Nama tampilan</label><input id="studioAssetName" name="name" maxlength="180"></div>
    <div class="field"><label for="studioAssetCategory">Kategori</label><input id="studioAssetCategory" name="category" maxlength="80" placeholder="Referensi, logo, panduan..."></div>
    <div class="field"><label for="studioAssetNotes">Catatan</label><textarea id="studioAssetNotes" name="notes" maxlength="2000"></textarea></div>
    <button class="primary" type="submit">Simpan lampiran lokal</button></form>`;
  openModal();
  document.getElementById("studioAssetForm").onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const file = data.get("file");
      await studioService.addAsset(studioBrandId, file, { name: data.get("name") || file.name, category: data.get("category"), notes: data.get("notes") });
      closeModal();
      studioTab = "assets";
      await drawStudio();
    } catch (error) { reportError(error); }
  };
}

async function editStudioItem(kind, id) {
  if (kind === "project") return openStudioProjectForm(id);
  if (kind === "task") return openStudioTaskForm(id);
  if (kind === "brandNote") return openStudioNoteForm(id);
}

function bindStudioView() {
  const view = document.getElementById("view");
  view.onclick = event => {
    void (async () => {
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest("button, a");
    if (!target) return;
    if (target.closest("[data-studio-detail-edit]")) return;
    if (target.hasAttribute("data-studio-home")) { studioBrandId = ""; studioTab = "overview"; studioQuery = ""; return drawStudio(); }
    if (target.dataset.studioBrand) { studioBrandId = target.dataset.studioBrand; studioTab = "overview"; return drawStudio(); }
    if (target.dataset.studioTab) { studioTab = target.dataset.studioTab; return drawStudio(); }
    if (target.hasAttribute("data-studio-workspace-new")) return openStudioWorkspaceForm();
    if (target.dataset.studioWorkspaceEdit) return openStudioWorkspaceForm(target.dataset.studioWorkspaceEdit);
    if (target.dataset.studioWorkspaceArchive || target.dataset.studioWorkspaceActivate) {
      const id = target.dataset.studioWorkspaceArchive || target.dataset.studioWorkspaceActivate;
      const archiving = Boolean(target.dataset.studioWorkspaceArchive);
      if (archiving && !confirm("Arsipkan workspace ini? Proyek, tugas, catatan, dan aset akan tetap tersimpan.")) return;
      try { await studioService.setWorkspaceStatus(id, archiving ? "archived" : "active"); await drawStudio(); await renderStudioDashboard(); }
      catch (error) { reportError(error); }
      return;
    }
    if (target.hasAttribute("data-studio-project-new")) return openStudioProjectForm();
    if (target.dataset.studioProjectEdit) return openStudioProjectForm(target.dataset.studioProjectEdit);
    if (target.dataset.studioProjectDetail) {
      const project = await studioService.getProject(target.dataset.studioProjectDetail);
      if (project) showStudioRecordDetail(project);
      return;
    }
    if (target.dataset.studioProjectDelete) {
      if (!confirm("Hapus proyek? Proyek yang masih memiliki tugas tidak dapat dihapus.")) return;
      try { await studioService.deleteProject(target.dataset.studioProjectDelete); await drawStudio(); }
      catch (error) { reportError(error); }
      return;
    }
    if (target.hasAttribute("data-studio-task-new")) return openStudioTaskForm();
    if (target.dataset.studioTaskEdit) return openStudioTaskForm(target.dataset.studioTaskEdit);
    if (target.dataset.studioTaskDelete) {
      if (!confirm("Hapus tugas ini? Pengingat terkait di Jadwal juga akan dihapus.")) return;
      try { await studioService.deleteTask(target.dataset.studioTaskDelete); await drawStudio(); await renderStudioDashboard(); }
      catch (error) { reportError(error); }
      return;
    }
    if (target.hasAttribute("data-studio-note-new")) return openStudioNoteForm();
    if (target.dataset.studioNoteEdit) return openStudioNoteForm(target.dataset.studioNoteEdit);
    if (target.dataset.studioNoteDelete) {
      if (!confirm("Hapus catatan brand ini?")) return;
      try { await studioService.deleteNote(target.dataset.studioNoteDelete); await drawStudio(); }
      catch (error) { reportError(error); }
      return;
    }
    if (target.hasAttribute("data-studio-asset-new")) return openStudioAssetForm();
    if (target.dataset.studioAssetDelete) {
      if (!confirm("Hapus lampiran dan Blob lokalnya?")) return;
      try { await studioService.deleteAsset(target.dataset.studioAssetDelete); await drawStudio(); }
      catch (error) { reportError(error); }
      return;
    }
    if (target.dataset.studioAssetView) {
      try {
        const { asset, media } = await studioService.assetFile(target.dataset.studioAssetView);
        const url = URL.createObjectURL(media.blob);
        studioUrls.push(url);
        activeStudioModalUrl = url;
        document.getElementById("modalTitle").textContent = asset.name;
        document.getElementById("modalBody").innerHTML = media.mimeType.startsWith("image/")
          ? `<img class="studio-asset-modal-image" src="${esc(url)}" alt="${esc(asset.name)}">`
          : media.mimeType === "application/pdf"
            ? `<iframe class="studio-asset-modal-pdf" src="${esc(url)}" title="${esc(asset.name)}" sandbox=""></iframe>`
            : `<pre class="studio-asset-modal-text">${esc(await media.blob.text())}</pre>`;
        openModal();
      } catch (error) { reportError(error); }
      return;
    }
    })().catch(reportError);
  };
  view.onchange = event => {
    void (async () => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.matches("[data-studio-task-toggle]")) {
      try { await studioService.setTaskCompleted(target.dataset.studioTaskToggle, target.checked); await drawStudio(); await renderStudioDashboard(); }
      catch (error) { reportError(error); }
    } else if (target.matches("[data-studio-task-brand]")) {
      studioTaskFilters.brandId = target.value;
      studioTaskFilters.projectId = "";
      await drawStudio();
    } else if (target.matches("[data-studio-task-deadline]")) {
      studioTaskFilters.dueBefore = target.value;
      await drawStudio();
    } else if (target.matches("[data-studio-task-sort]")) {
      studioTaskFilters.sortBy = target.value;
      await drawStudio();
    } else if (target.matches("[data-studio-task-status]")) {
      studioTaskFilters.status = target.value;
      await drawStudio();
      const select = view.querySelector("[data-studio-task-status]");
      if (select) select.value = studioTaskFilters.status;
    } else if (target.matches("[data-studio-task-priority]")) {
      studioTaskFilters.priority = target.value;
      await drawStudio();
      const select = view.querySelector("[data-studio-task-priority]");
      if (select) select.value = studioTaskFilters.priority;
    } else if (target.matches("[data-studio-task-project]")) {
      studioTaskFilters.projectId = target.value;
      await drawStudio();
    } else if (target.matches("[data-studio-project-status]")) {
      studioProjectFilters.status = target.value;
      await drawStudio();
    } else if (target.matches("[data-studio-project-sort]")) {
      studioProjectFilters.sortBy = target.value;
      await drawStudio();
    }
    })().catch(reportError);
  };
  view.oninput = event => {
    void (async () => {
    const target = event.target;
    if (!(target instanceof Element) || !target.matches("[data-studio-search]")) return;
    studioQuery = target.value;
    await drawStudio();
    const search = view.querySelector("[data-studio-search]");
    if (search) { search.focus(); search.setSelectionRange(studioQuery.length, studioQuery.length); }
    })().catch(reportError);
  };
}

function noteCategoryOptions(selected = "") {
  return `<option value="">Tanpa kategori</option>${noteCategories.map(category =>
    `<option value="${esc(category.id)}" ${category.id === selected ? "selected" : ""}>${esc(category.name)}</option>`
  ).join("")}`;
}

function noteFolderOptions(selected = "") {
  return `<option value="">Tanpa folder</option>${noteFolders.map(folder =>
    `<option value="${esc(folder.id)}" ${folder.id === selected ? "selected" : ""}>${esc(noteFolderPath(folder))}</option>`
  ).join("")}`;
}

async function drawNotes() {
  const list = document.getElementById("notesList");
  if (!list || !notesService) return;
  try {
    const categoryFilter = document.getElementById("notesCategoryFilter");
    const folderFilter = document.getElementById("notesFolderFilter");
    const selectedCategory = categoryFilter?.value || "";
    const selectedFolder = folderFilter?.value || "";
    if (categoryFilter) {
      categoryFilter.innerHTML = `<option value="">Semua kategori</option>${noteCategories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}`;
      if (noteCategories.some(category => category.id === selectedCategory)) categoryFilter.value = selectedCategory;
    }
    if (folderFilter) {
      folderFilter.innerHTML = `<option value="">Semua folder</option>${noteFolders.map(folder => `<option value="${esc(folder.id)}">${esc(noteFolderPath(folder))}</option>`).join("")}`;
      if (noteFolders.some(folder => folder.id === selectedFolder)) folderFilter.value = selectedFolder;
    }
    const rows = await notesService.list({
      query: document.getElementById("notesSearch")?.value || "",
      categoryId: document.getElementById("notesCategoryFilter")?.value || "",
      folderId: document.getElementById("notesFolderFilter")?.value || "",
      favoritesOnly: document.getElementById("notesFavorites")?.getAttribute("aria-pressed") === "true",
      pinnedOnly: document.getElementById("notesPinned")?.getAttribute("aria-pressed") === "true",
      sortBy: document.getElementById("notesSort")?.value || noteSortBy,
      direction: noteSortDirection
    });
    if (!rows.length) {
      list.innerHTML = noteRows.length
        ? '<div class="card empty-state"><span class="empty-state-icon">⌕</span><strong>Catatan tidak ditemukan</strong><p>Coba ubah kata pencarian atau filter.</p></div>'
        : '<div class="card empty-state"><span class="empty-state-icon">▧</span><strong>Belum ada catatan</strong><p>Simpan ide, daftar, dan informasi penting secara lokal.</p><button class="primary" data-note-action="new">＋ Buat catatan</button></div>';
      return;
    }
    list.innerHTML = `<div class="notes-grid">${rows.map(note => `<article class="card note-card">
      <div class="note-card-head"><button class="note-title" data-note-action="detail" data-note-id="${esc(note.id)}">${esc(note.title)}</button><div class="note-badges">${note.pinned ? '<span class="note-badge">Disematkan</span>' : ""}${note.favorite ? '<span class="note-badge note-badge-favorite">Favorit</span>' : ""}</div></div>
      <button class="note-preview" data-note-action="detail" data-note-id="${esc(note.id)}">${esc(note.body || "Catatan ini belum memiliki isi.")}</button>
      <div class="note-meta"><span>${esc(note.categoryName || "Tanpa kategori")}</span><span>${esc(note.folderName || "Tanpa folder")}</span><span>Diperbarui ${noteDate(note.updatedAt)}</span></div>
      <div class="note-actions">
        <button class="mini" data-note-action="togglePinned" data-note-id="${esc(note.id)}" aria-label="${note.pinned ? "Lepas sematan" : "Sematkan"} catatan">${note.pinned ? "Lepas pin" : "Sematkan"}</button>
        <button class="mini" data-note-action="toggleFavorite" data-note-id="${esc(note.id)}" aria-label="${note.favorite ? "Hapus dari" : "Tambah ke"} favorit">${note.favorite ? "★ Favorit" : "☆ Favorit"}</button>
        <button class="mini" data-note-action="edit" data-note-id="${esc(note.id)}">Edit</button>
        <button class="mini danger" data-note-action="delete" data-note-id="${esc(note.id)}">Hapus</button>
      </div>
    </article>`).join("")}</div>`;
  } catch (error) {
    reportError(error);
    list.innerHTML = `<div class="card error-state"><strong>Catatan tidak dapat dimuat</strong><p>${esc(error?.message || "Terjadi kesalahan saat membaca catatan.")}</p><button class="secondary" data-note-action="retry">Coba lagi</button></div>`;
  }
}

async function openNotes(options = {}) {
  if (!isReady) return;
  if (!confirmNoteDiscard()) return;
  try {
    if (!notesService) throw new Error("Core System catatan tidak tersedia.");
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    await refreshNotes();
    activeModule = "Catatan";
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="notesBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Catatan</h1></div>
      <div class="notes-toolbar">
        <input class="searchbox" id="notesSearch" type="search" placeholder="Cari judul, isi, kategori, atau folder…" aria-label="Cari catatan">
        <select class="searchbox" id="notesCategoryFilter" aria-label="Filter kategori"><option value="">Semua kategori</option>${noteCategories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}</select>
        <select class="searchbox" id="notesFolderFilter" aria-label="Filter folder"><option value="">Semua folder</option>${noteFolders.map(folder => `<option value="${esc(folder.id)}">${esc(noteFolderPath(folder))}</option>`).join("")}</select>
      </div>
      <div class="notes-toolbar notes-sort-toolbar">
        <label class="sort-control">Urutkan<select class="searchbox" id="notesSort"><option value="updatedAt">Terakhir diperbarui</option><option value="createdAt">Tanggal dibuat</option><option value="title">Judul</option></select></label>
        <button class="secondary" id="notesDirection" aria-label="Urutan menurun">${noteSortDirection === "asc" ? "↑" : "↓"}</button>
        <button class="secondary" id="notesFavorites" aria-pressed="false">☆ Favorit</button>
        <button class="secondary" id="notesPinned" aria-pressed="false">⌖ Disematkan</button>
      </div>
      <div class="action-row notes-main-actions"><button class="primary" id="newNote">＋ Catatan baru</button><button class="secondary" id="manageNotes">Folder & kategori</button></div>
      <div id="notesList" aria-live="polite"><div class="card notes-loading" role="status">Memuat catatan…</div></div>`;
    document.getElementById("notesBack").onclick = showHome;
    document.getElementById("notesSearch").oninput = () => void drawNotes();
    document.getElementById("notesCategoryFilter").onchange = () => void drawNotes();
    document.getElementById("notesFolderFilter").onchange = () => void drawNotes();
    document.getElementById("notesSort").value = noteSortBy;
    document.getElementById("notesSort").onchange = event => {
      noteSortBy = event.target.value;
      void drawNotes();
    };
    document.getElementById("notesDirection").onclick = event => {
      noteSortDirection = noteSortDirection === "asc" ? "desc" : "asc";
      event.currentTarget.textContent = noteSortDirection === "asc" ? "↑" : "↓";
      event.currentTarget.setAttribute("aria-label", noteSortDirection === "asc" ? "Urutan menaik" : "Urutan menurun");
      void drawNotes();
    };
    for (const id of ["notesFavorites", "notesPinned"]) {
      document.getElementById(id).onclick = event => {
        const selected = event.currentTarget.getAttribute("aria-pressed") !== "true";
        event.currentTarget.setAttribute("aria-pressed", String(selected));
        event.currentTarget.classList.toggle("selected", selected);
        event.currentTarget.textContent = id === "notesFavorites" ? `${selected ? "★" : "☆"} Favorit` : `${selected ? "⌖" : "⌖"} Disematkan`;
        void drawNotes();
      };
    }
    document.getElementById("newNote").onclick = () => void openNoteEditor();
    document.getElementById("manageNotes").onclick = () => void manageNotesMetadata();
    document.getElementById("notesList").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-note-action]");
      if (!button) return;
      const { noteAction: action, noteId } = button.dataset;
      if (action === "new") void openNoteEditor();
      if (action === "retry") void drawNotes();
      if (action === "detail") void showNoteDetail(noteId);
      if (action === "edit") void openNoteEditor(noteId);
      if (action === "delete") void deleteNote(noteId);
      if (action === "togglePinned" || action === "toggleFavorite") void toggleNote(noteId, action === "togglePinned" ? "pinned" : "favorite");
    };
    await drawNotes();
    if (options.newNote) await openNoteEditor();
    else if (options.noteId) await showNoteDetail(options.noteId);
  } catch (error) {
    reportError(error);
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    view.innerHTML = `<div class="card error-state"><strong>Catatan belum dapat dibuka</strong><p>${esc(error?.message || "Terjadi kesalahan saat membaca catatan.")}</p><button class="primary" id="retryNotes">Coba lagi</button></div>`;
    document.getElementById("retryNotes").onclick = () => void openNotes(options);
  }
}

async function showNoteDetail(noteId) {
  try {
    const note = await notesService.get(noteId);
    if (!note) throw new Error("Catatan tidak ditemukan.");
    const category = noteCategories.find(item => item.id === note.categoryId);
    const folder = noteFolders.find(item => item.id === note.folderId);
    document.getElementById("modalTitle").textContent = note.title;
    document.getElementById("modalBody").innerHTML = `<div class="note-detail-meta">
        <span>${esc(category?.name || "Tanpa kategori")}</span><span>${esc(folder ? noteFolderPath(folder) : "Tanpa folder")}</span>
        <span>Dibuat ${noteDate(note.createdAt, true)}</span><span>Diperbarui ${noteDate(note.updatedAt, true)}</span>
      </div><div class="note-detail-body">${esc(note.body || "Catatan ini belum memiliki isi.")}</div>
      <div class="action-row note-detail-actions">
        <button class="primary" data-note-detail-action="edit" data-note-id="${esc(note.id)}">Edit catatan</button>
        <button class="secondary" data-note-detail-action="pin" data-note-id="${esc(note.id)}">${note.pinned ? "Lepas sematan" : "Sematkan"}</button>
        <button class="secondary" data-note-detail-action="favorite" data-note-id="${esc(note.id)}">${note.favorite ? "★ Favorit" : "☆ Favorit"}</button>
        <button class="secondary danger" data-note-detail-action="delete" data-note-id="${esc(note.id)}">Hapus</button>
      </div>`;
    openModal();
    document.getElementById("modalBody").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-note-detail-action]");
      if (!button) return;
      const { noteDetailAction: action, noteId: id } = button.dataset;
      closeModal();
      if (action === "edit") void openNoteEditor(id);
      else if (action === "delete") void deleteNote(id);
      else void toggleNote(id, action === "pin" ? "pinned" : "favorite").then(() => showNoteDetail(id)).catch(reportError);
    };
  } catch (error) {
    reportError(error);
  }
}

async function toggleNote(noteId, field) {
  try {
    await notesService.toggle(noteId, field);
    await refreshNotes();
    await drawNotes();
    void renderNotesDashboard();
    toast(field === "pinned" ? "Status sematan diperbarui." : "Status favorit diperbarui.");
  } catch (error) {
    reportError(error);
  }
}

async function deleteNote(noteId) {
  const note = await notesService.get(noteId);
  if (!note || !confirm(`Hapus catatan “${note.title}” secara permanen?`)) return;
  try {
    await notesService.delete(noteId);
    closeModal();
    await refreshNotes();
    await drawNotes();
    void renderNotesDashboard();
    toast("Catatan dihapus.");
  } catch (error) {
    reportError(error);
  }
}

function updateNoteSaveStatus(message) {
  const status = document.getElementById("noteSaveStatus");
  if (!status || !noteEditorState) return;
  const dirty = notesService.isDraftDirty(noteEditorState);
  status.textContent = message || (noteEditorState.saving ? "Menyimpan…" : noteEditorState.saveError ? "Gagal menyimpan · perubahan belum tersimpan" : dirty ? "Belum disimpan" : "Semua perubahan tersimpan");
  status.classList.toggle("is-dirty", dirty);
  status.classList.toggle("is-saving", Boolean(noteEditorState.saving));
  const saving = Boolean(noteEditorState.saving);
  document.querySelectorAll("#noteEditorForm input, #noteEditorForm textarea, #noteEditorForm select").forEach(control => {
    control.disabled = saving;
  });
  document.getElementById("saveNote")?.toggleAttribute("disabled", saving);
  document.getElementById("cancelNoteEdit")?.toggleAttribute("disabled", saving);
  document.getElementById("noteEditorBack")?.toggleAttribute("disabled", saving);
}

async function openNoteEditor(noteId = "") {
  try {
    const note = noteId ? await notesService.get(noteId) : null;
    if (noteId && !note) throw new Error("Catatan yang akan diedit tidak ditemukan.");
    noteEditorState = notesService.createDraft(note || {});
    activeModule = "Catatan";
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.getElementById("main").classList.add("hidden");
    view.innerHTML = `<div class="view-title"><button class="back" id="noteEditorBack" aria-label="Kembali ke daftar catatan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>${note ? "Edit catatan" : "Catatan baru"}</h1></div>
      <div class="note-save-status" id="noteSaveStatus" role="status">Semua perubahan tersimpan</div>
      <form id="noteEditorForm" class="note-editor">
        <div class="field"><label for="noteTitleInput">Judul</label><input id="noteTitleInput" maxlength="200" required placeholder="Contoh: Ide untuk akhir pekan" value="${esc(note?.title || "")}"></div>
        <div class="notes-editor-selects">
          <div class="field"><label for="noteCategoryInput">Kategori</label><select id="noteCategoryInput">${noteCategoryOptions(note?.categoryId || "")}</select></div>
          <div class="field"><label for="noteFolderInput">Folder</label><select id="noteFolderInput">${noteFolderOptions(note?.folderId || "")}</select></div>
        </div>
        <div class="field note-body-field"><label for="noteBodyInput">Isi catatan</label><textarea id="noteBodyInput" maxlength="200000" placeholder="Tulis catatan di sini…">${esc(note?.body || "")}</textarea></div>
        <div class="note-editor-flags">
          <label><input type="checkbox" id="notePinnedInput" ${note?.pinned ? "checked" : ""}> Sematkan</label>
          <label><input type="checkbox" id="noteFavoriteInput" ${note?.favorite ? "checked" : ""}> Favorit</label>
        </div>
        <div class="action-row note-editor-actions"><button class="primary" id="saveNote" type="submit">Simpan catatan</button><button class="secondary" id="cancelNoteEdit" type="button">Batal</button></div>
      </form>`;
    const back = async () => {
      if (!confirmNoteDiscard()) return;
      noteEditorState = null;
      await openNotes();
    };
    document.getElementById("noteEditorBack").onclick = () => void back();
    document.getElementById("cancelNoteEdit").onclick = () => void back();
    const readDraft = () => {
      noteEditorState.draft.title = document.getElementById("noteTitleInput").value;
      noteEditorState.draft.body = document.getElementById("noteBodyInput").value;
      noteEditorState.draft.categoryId = document.getElementById("noteCategoryInput").value;
      noteEditorState.draft.folderId = document.getElementById("noteFolderInput").value;
      noteEditorState.draft.pinned = document.getElementById("notePinnedInput").checked;
      noteEditorState.draft.favorite = document.getElementById("noteFavoriteInput").checked;
      noteEditorState.saveError = false;
      updateNoteSaveStatus();
    };
    document.getElementById("noteEditorForm").oninput = readDraft;
    document.getElementById("noteEditorForm").onchange = readDraft;
    document.getElementById("noteEditorForm").onsubmit = async event => {
      event.preventDefault();
      readDraft();
      noteEditorState.saveError = false;
      noteEditorState.saving = true;
      updateNoteSaveStatus("Menyimpan…");
      try {
        const savedId = await notesService.save(noteEditorState.draft);
        const saved = await notesService.get(savedId);
        notesService.markDraftSaved(noteEditorState, saved);
        await refreshNotes();
        await drawNotes();
        void renderNotesDashboard();
        updateNoteSaveStatus("Semua perubahan tersimpan");
        toast(noteId ? "Catatan diperbarui." : "Catatan disimpan.");
      } catch (error) {
        noteEditorState.saveError = true;
        updateNoteSaveStatus();
        reportError(error);
      } finally {
        if (noteEditorState) noteEditorState.saving = false;
        updateNoteSaveStatus();
      }
    };
    updateNoteSaveStatus();
    document.getElementById("noteTitleInput").focus();
  } catch (error) {
    reportError(error);
  }
}

async function noteNameForm(title, label, value, onSave) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = `<form id="noteNameForm"><div class="field"><label for="noteNameInput">${esc(label)}</label><input id="noteNameInput" maxlength="100" required value="${esc(value)}"></div><div class="action-row"><button class="primary" type="submit">Simpan</button><button class="secondary" type="button" id="cancelNoteName">Batal</button></div></form>`;
  openModal();
  document.getElementById("cancelNoteName").onclick = closeModal;
  document.getElementById("noteNameForm").onsubmit = async event => {
    event.preventDefault();
    try {
      await onSave(document.getElementById("noteNameInput").value);
    } catch (error) {
      reportError(error);
    }
  };
}

async function manageNotesMetadata() {
  try {
    await refreshNotes();
    const categories = noteCategories.map(category => `<div class="metadata-row"><span>${esc(category.name)}</span><span><button class="mini" data-note-category-rename="${esc(category.id)}">Ubah nama</button><button class="mini danger" data-note-category-delete="${esc(category.id)}">Hapus</button></span></div>`).join("") || '<p class="empty">Belum ada kategori.</p>';
    const folders = noteFolders.map(folder => `<div class="metadata-row"><span>${esc(noteFolderPath(folder))}</span><span><button class="mini" data-note-folder-rename="${esc(folder.id)}">Ubah nama</button><button class="mini danger" data-note-folder-delete="${esc(folder.id)}">Hapus</button></span></div>`).join("") || '<p class="empty">Belum ada folder.</p>';
    document.getElementById("modalTitle").textContent = "Folder & kategori catatan";
    document.getElementById("modalBody").innerHTML = `<section class="document-manager-section"><h3>Kategori</h3>${categories}
      <form id="newNoteCategory"><div class="field"><label for="newNoteCategoryName">Kategori baru</label><input id="newNoteCategoryName" maxlength="100" required></div><button class="secondary" type="submit">Tambah kategori</button></form></section>
      <section class="document-manager-section"><h3>Folder</h3>${folders}
      <form id="newNoteFolder"><div class="field"><label for="newNoteFolderName">Folder baru</label><input id="newNoteFolderName" maxlength="100" required></div>
      <div class="field"><label for="newNoteFolderParent">Folder induk</label><select id="newNoteFolderParent"><option value="">Folder utama</option>${noteFolders.map(folder => `<option value="${esc(folder.id)}">${esc(noteFolderPath(folder))}</option>`).join("")}</select></div>
      <button class="secondary" type="submit">Tambah folder</button></form></section><div class="action-row"><button class="primary" id="closeNoteManager">Selesai</button></div>`;
    openModal();
    document.getElementById("closeNoteManager").onclick = closeModal;
    document.getElementById("newNoteCategory").onsubmit = async event => {
      event.preventDefault();
      try {
        await notesService.createCategory(document.getElementById("newNoteCategoryName").value);
        await refreshNotes();
        await drawNotes();
        await manageNotesMetadata();
        toast("Kategori catatan dibuat.");
      } catch (error) { reportError(error); }
    };
    document.getElementById("newNoteFolder").onsubmit = async event => {
      event.preventDefault();
      try {
        await notesService.createFolder(
          document.getElementById("newNoteFolderName").value,
          document.getElementById("newNoteFolderParent").value
        );
        await refreshNotes();
        await drawNotes();
        await manageNotesMetadata();
        toast("Folder catatan dibuat.");
      } catch (error) { reportError(error); }
    };
    document.getElementById("modalBody").onclick = event => {
      if (!(event.target instanceof Element)) return;
      const categoryRename = event.target.closest("[data-note-category-rename]");
      const categoryDelete = event.target.closest("[data-note-category-delete]");
      const folderRename = event.target.closest("[data-note-folder-rename]");
      const folderDelete = event.target.closest("[data-note-folder-delete]");
      if (categoryRename) {
        const category = noteCategories.find(item => item.id === categoryRename.dataset.noteCategoryRename);
        if (category) void noteNameForm("Ubah nama kategori", "Nama kategori", category.name, async name => {
          await notesService.renameCategory(category.id, name);
          await refreshNotes();
          await drawNotes();
          await manageNotesMetadata();
        });
      }
      if (categoryDelete) {
        const category = noteCategories.find(item => item.id === categoryDelete.dataset.noteCategoryDelete);
        if (category && confirm(`Hapus kategori “${category.name}”? Kategori yang masih digunakan tidak dapat dihapus.`)) {
          void notesService.deleteCategory(category.id).then(async () => {
            await refreshNotes();
            await drawNotes();
            await manageNotesMetadata();
          }).catch(reportError);
        }
      }
      if (folderRename) {
        const folder = noteFolders.find(item => item.id === folderRename.dataset.noteFolderRename);
        if (folder) void noteNameForm("Ubah nama folder", "Nama folder", folder.name, async name => {
          await notesService.renameFolder(folder.id, name);
          await refreshNotes();
          await drawNotes();
          await manageNotesMetadata();
        });
      }
      if (folderDelete) {
        const folder = noteFolders.find(item => item.id === folderDelete.dataset.noteFolderDelete);
        if (folder && confirm(`Hapus folder “${noteFolderPath(folder)}”? Folder yang berisi catatan atau subfolder harus dikosongkan terlebih dahulu.`)) {
          void notesService.deleteFolder(folder.id).then(async () => {
            await refreshNotes();
            await drawNotes();
            await manageNotesMetadata();
          }).catch(reportError);
        }
      }
    };
  } catch (error) {
    reportError(error);
  }
}

async function refreshPortfolio() {
  if (!portfolioService) throw new Error("Core System Portofolio tidak tersedia.");
  [portfolioCategories, portfolioRows] = await Promise.all([portfolioService.categories(), portfolioService.list()]);
}

function portfolioCategoryOptions(selected = "") {
  return `<option value="">Tanpa kategori</option>${portfolioCategories.map(category =>
    `<option value="${esc(category.id)}" ${category.id === selected ? "selected" : ""}>${esc(category.name)}</option>`
  ).join("")}`;
}

async function drawPortfolio() {
  const list = document.getElementById("portfolioList");
  if (!list || !portfolioService) return;
  clearPortfolioUrls();
  try {
    const categoryFilter = document.getElementById("portfolioCategoryFilter");
    const selectedCategory = categoryFilter?.value || "";
    if (categoryFilter) {
      categoryFilter.innerHTML = `<option value="">Semua kategori</option>${portfolioCategories.map(category =>
        `<option value="${esc(category.id)}">${esc(category.name)}</option>`
      ).join("")}`;
      if (portfolioCategories.some(category => category.id === selectedCategory)) categoryFilter.value = selectedCategory;
    }
    const rows = await portfolioService.list({
      query: document.getElementById("portfolioSearch")?.value || "",
      categoryId: categoryFilter?.value || "",
      status: document.getElementById("portfolioStatusFilter")?.value || "",
      dateFrom: document.getElementById("portfolioDateFrom")?.value || "",
      dateTo: document.getElementById("portfolioDateTo")?.value || "",
      favoritesOnly: document.getElementById("portfolioFavorites")?.getAttribute("aria-pressed") === "true",
      pinnedOnly: document.getElementById("portfolioPinned")?.getAttribute("aria-pressed") === "true",
      sortBy: document.getElementById("portfolioSort")?.value || "newest"
    });
    if (!rows.length) {
      list.innerHTML = portfolioRows.length
        ? '<div class="card empty-state"><span class="empty-state-icon">⌕</span><strong>Karya tidak ditemukan</strong><p>Ubah pencarian, kategori, tanggal, atau filter.</p></div>'
        : '<div class="card empty-state"><span class="empty-state-icon">▱</span><strong>Belum ada karya</strong><p>Simpan karya, proyek, dan media portofolio secara lokal.</p><button class="primary" data-portfolio-action="new">＋ Tambah karya</button></div>';
      return;
    }
    const cards = [];
    for (const item of rows) {
      const coverUrl = await portfolioMediaUrl(item.thumbnailMediaId);
      cards.push(`<article class="card portfolio-card">
        <button class="portfolio-card-cover" data-portfolio-action="detail" data-portfolio-id="${esc(item.id)}" aria-label="Buka detail ${esc(item.title)}">
          ${coverUrl ? `<img src="${esc(coverUrl)}" alt="Cover ${esc(item.title)}">` : '<span>▱</span>'}
        </button>
        <div class="portfolio-card-body">
          <div class="portfolio-card-heading"><button class="portfolio-title" data-portfolio-action="detail" data-portfolio-id="${esc(item.id)}">${esc(item.title)}</button><span class="portfolio-status">${esc(portfolioService.STATUSES[item.status] || item.status)}</span></div>
          <p>${esc(item.description || "Belum ada deskripsi.")}</p>
          <div class="portfolio-meta"><span>${esc(item.categoryName || "Tanpa kategori")}</span><span>${esc(formatDocumentDate(item.date))}</span></div>
          ${item.tags?.length ? `<div class="portfolio-tags">${item.tags.map(tag => `<span>${esc(tag)}</span>`).join("")}</div>` : ""}
          ${item.brandName ? `<small class="muted">AKIRA Studio · ${esc(item.brandName)}${item.projectName ? ` · ${esc(item.projectName)}` : ""}</small>` : ""}
          <div class="portfolio-actions">
            <button class="mini" data-portfolio-action="favorite" data-portfolio-id="${esc(item.id)}" aria-pressed="${item.favorite}">${item.favorite ? "★ Favorit" : "☆ Favorit"}</button>
            <button class="mini" data-portfolio-action="pin" data-portfolio-id="${esc(item.id)}" aria-pressed="${item.pinned}">${item.pinned ? "Lepas pin" : "Sematkan"}</button>
            <button class="mini" data-portfolio-action="edit" data-portfolio-id="${esc(item.id)}">Edit</button>
            <button class="mini danger" data-portfolio-action="delete" data-portfolio-id="${esc(item.id)}">Hapus</button>
          </div>
        </div>
      </article>`);
    }
    list.innerHTML = `<div class="portfolio-grid portfolio-${portfolioViewMode}">${cards.join("")}</div>`;
  } catch (error) {
    reportError(error);
    list.innerHTML = `<div class="card error-state"><strong>Portofolio tidak dapat dimuat</strong><p>${esc(error?.message || "Terjadi kesalahan saat membaca karya.")}</p><button class="secondary" data-portfolio-action="retry">Coba lagi</button></div>`;
  }
}

async function openPortfolio(options = {}) {
  if (!isReady) return;
  if (!confirmNoteDiscard()) return;
  const view = document.getElementById("view");
  try {
    if (!portfolioService) throw new Error("Core System Portofolio tidak tersedia.");
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    clearStudioUrls();
    clearPortfolioUrls();
    await refreshPortfolio();
    activeModule = "Portofolio";
    document.getElementById("main").classList.add("hidden");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="portfolioBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Portofolio Karya</h1></div>
      <div class="portfolio-toolbar">
        <input class="searchbox" id="portfolioSearch" type="search" placeholder="Cari judul, deskripsi, kategori, atau tag…" aria-label="Cari karya">
        <select class="searchbox" id="portfolioCategoryFilter" aria-label="Filter kategori"><option value="">Semua kategori</option>${portfolioCategories.map(category => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}</select>
        <select class="searchbox" id="portfolioStatusFilter" aria-label="Filter status"><option value="">Semua status</option>${Object.entries(portfolioService.STATUSES).map(([value, label]) => `<option value="${value}">${esc(label)}</option>`).join("")}</select>
      </div>
      <div class="portfolio-toolbar portfolio-filter-toolbar">
        <label class="sort-control">Dari<input class="searchbox" id="portfolioDateFrom" type="date" aria-label="Tanggal mulai"></label>
        <label class="sort-control">Sampai<input class="searchbox" id="portfolioDateTo" type="date" aria-label="Tanggal akhir"></label>
        <label class="sort-control">Urutkan<select class="searchbox" id="portfolioSort"><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="title">Alfabetis</option></select></label>
        <button class="secondary" id="portfolioFavorites" aria-pressed="false">☆ Favorit</button>
        <button class="secondary" id="portfolioPinned" aria-pressed="false">⌖ Disematkan</button>
      </div>
      <div class="action-row portfolio-main-actions"><div class="view-toggle" aria-label="Tampilan karya">
        <button class="mini ${portfolioViewMode === "grid" ? "selected" : ""}" data-portfolio-view="grid" aria-pressed="${portfolioViewMode === "grid"}">Grid</button>
        <button class="mini ${portfolioViewMode === "list" ? "selected" : ""}" data-portfolio-view="list" aria-pressed="${portfolioViewMode === "list"}">Daftar</button>
      </div><button class="secondary" id="managePortfolioCategories">Kategori</button><button class="primary" id="newPortfolioItem">＋ Tambah karya</button></div>
      <div id="portfolioList" aria-live="polite"><div class="card" role="status">Memuat karya…</div></div>`;
    document.getElementById("portfolioBack").onclick = showHome;
    for (const id of ["portfolioSearch", "portfolioCategoryFilter", "portfolioStatusFilter", "portfolioDateFrom", "portfolioDateTo", "portfolioSort"]) {
      document.getElementById(id).addEventListener(id === "portfolioSearch" ? "input" : "change", () => void drawPortfolio());
    }
    document.getElementById("portfolioFavorites").onclick = event => {
      const button = event.currentTarget;
      button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") !== "true");
      void drawPortfolio();
    };
    document.getElementById("portfolioPinned").onclick = event => {
      const button = event.currentTarget;
      button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") !== "true");
      void drawPortfolio();
    };
    document.getElementById("newPortfolioItem").onclick = () => void openPortfolioForm();
    document.getElementById("managePortfolioCategories").onclick = () => void managePortfolioCategories();
    view.onclick = event => {
      if (!(event.target instanceof Element)) return;
      const viewButton = event.target.closest("[data-portfolio-view]");
      if (viewButton) {
        portfolioViewMode = viewButton.dataset.portfolioView;
        void drawPortfolio();
        return;
      }
      const button = event.target.closest("[data-portfolio-action]");
      if (!button) return;
      const { portfolioAction: action, portfolioId: itemId } = button.dataset;
      if (action === "new") void openPortfolioForm();
      else if (action === "retry") void drawPortfolio();
      else if (action === "detail") void showPortfolioDetail(itemId);
      else if (action === "edit") void openPortfolioForm(itemId);
      else if (action === "favorite" || action === "pin") {
        void portfolioService.toggle(itemId, action === "favorite" ? "favorite" : "pinned")
          .then(async () => { await refreshPortfolio(); await drawPortfolio(); await renderPortfolioDashboard(); })
          .catch(reportError);
      } else if (action === "delete" && confirm("Hapus karya ini beserta seluruh lampiran? Tindakan ini tidak dapat dibatalkan.")) {
        void portfolioService.remove(itemId).then(async () => {
          await refreshPortfolio();
          await drawPortfolio();
          await renderPortfolioDashboard();
          toast("Karya dan lampirannya dihapus.");
        }).catch(reportError);
      }
    };
    await drawPortfolio();
    if (options.itemId) await showPortfolioDetail(options.itemId);
    if (options.newItem) await openPortfolioForm();
  } catch (error) {
    reportError(error);
    if (activeModule === "Portofolio") {
      view.innerHTML = `<section class="card error-state"><h2>Portofolio tidak dapat dimuat</h2><p>${esc(error?.message || "Terjadi kesalahan saat membaca data lokal.")}</p><button class="secondary" data-portfolio-retry>Coba lagi</button></section>`;
      view.querySelector("[data-portfolio-retry]").onclick = () => void openPortfolio();
    }
  }
}

async function openPortfolioForm(itemId = "") {
  const existing = itemId ? await portfolioService.get(itemId) : null;
  const [workspaces, projects] = studioService
    ? await Promise.all([studioService.listWorkspaces(), studioService.listProjects()])
    : [[], []];
  const projectRows = projects.filter(project => !existing?.brandId || project.brandId === existing.brandId || project.id === existing?.projectId);
  const linkText = (existing?.links || []).map(link => `${link.label}|${link.url}`).join("\n");
  document.getElementById("modalTitle").textContent = existing ? "Edit karya" : "Tambah karya";
  document.getElementById("modalBody").innerHTML = `<form id="portfolioForm">
    <div class="field"><label for="portfolioTitle">Judul karya</label><input id="portfolioTitle" name="title" maxlength="160" required value="${esc(existing?.title || "")}"></div>
    <div class="field"><label for="portfolioDescription">Deskripsi</label><textarea id="portfolioDescription" name="description" maxlength="20000" rows="5">${esc(existing?.description || "")}</textarea></div>
    <div class="portfolio-form-grid">
      <div class="field"><label for="portfolioCategory">Kategori</label><select id="portfolioCategory" name="categoryId">${portfolioCategoryOptions(existing?.categoryId || "")}</select></div>
      <div class="field"><label for="portfolioDate">Tanggal karya</label><input id="portfolioDate" name="date" type="date" required value="${esc(existing?.date || scheduleDateKey(new Date()))}"></div>
      <div class="field"><label for="portfolioStatus">Status</label><select id="portfolioStatus" name="status">${Object.entries(portfolioService.STATUSES).map(([value, label]) => `<option value="${value}" ${existing?.status === value ? "selected" : ""}>${esc(label)}</option>`).join("")}</select></div>
      <div class="field"><label for="portfolioTags">Tag</label><input id="portfolioTags" name="tags" maxlength="1200" placeholder="mis. desain, branding, 2026" value="${esc((existing?.tags || []).join(", "))}"></div>
    </div>
    ${workspaces.length ? `<h3>Relasi opsional AKIRA Studio</h3><div class="portfolio-form-grid">
      <div class="field"><label for="portfolioBrand">Workspace brand</label><select id="portfolioBrand" name="brandId"><option value="">Tanpa relasi</option>${workspaces.map(brand => `<option value="${esc(brand.id)}" ${brand.id === existing?.brandId ? "selected" : ""}>${esc(brand.name)}</option>`).join("")}</select></div>
      <div class="field"><label for="portfolioProject">Proyek</label><select id="portfolioProject" name="projectId"><option value="">Tanpa proyek</option>${projectRows.map(project => `<option value="${esc(project.id)}" data-brand-id="${esc(project.brandId)}" ${project.id === existing?.projectId ? "selected" : ""}>${esc(project.title)}</option>`).join("")}</select></div>
    </div>` : ""}
    <div class="field"><label for="portfolioLinks">Tautan eksternal (satu per baris: label|https://alamat)</label><textarea id="portfolioLinks" name="links" rows="3" placeholder="Website|https://contoh.id&#10;GitHub|https://github.com/...">${esc(linkText)}</textarea></div>
    <p class="muted">Tautan hanya menerima alamat HTTP atau HTTPS. Lampiran Blob dapat ditambahkan setelah menyimpan karya.</p>
    <div class="action-row"><button class="primary" type="submit">Simpan karya</button><button class="secondary" type="button" id="cancelPortfolioForm">Batal</button></div>
  </form>`;
  openModal();
  document.getElementById("cancelPortfolioForm").onclick = closeModal;
  const brandSelect = document.getElementById("portfolioBrand");
  const projectSelect = document.getElementById("portfolioProject");
  if (brandSelect && projectSelect) {
    brandSelect.onchange = () => {
      const brandId = brandSelect.value;
      [...projectSelect.options].forEach(option => {
        option.hidden = Boolean(option.value && brandId && option.dataset.brandId !== brandId);
        if (option.value && option.hidden && option.selected) projectSelect.value = "";
      });
    };
  }
  document.getElementById("portfolioForm").onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const links = String(data.get("links") || "").split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
      const separator = line.indexOf("|");
      return separator < 0
        ? { label: "Tautan", url: line }
        : { label: line.slice(0, separator).trim() || "Tautan", url: line.slice(separator + 1).trim() };
    });
    try {
      const id = await portfolioService.save({
        id: itemId,
        title: data.get("title"),
        description: data.get("description"),
        categoryId: data.get("categoryId"),
        date: data.get("date"),
        status: data.get("status"),
        tags: String(data.get("tags") || "").split(","),
        links,
        brandId: data.get("brandId") || "",
        projectId: data.get("projectId") || ""
      });
      closeModal();
      await refreshPortfolio();
      await drawPortfolio();
      await renderPortfolioDashboard();
      toast(existing ? "Karya diperbarui." : "Karya tersimpan. Tambahkan media dari detail karya.");
      if (!existing) await showPortfolioDetail(id);
    } catch (error) {
      reportError(error);
    }
  };
}

async function openPortfolioCategoryForm(categoryId = "") {
  const category = categoryId ? portfolioCategories.find(item => item.id === categoryId) : null;
  document.getElementById("modalTitle").textContent = category ? "Ubah kategori portofolio" : "Kategori baru";
  document.getElementById("modalBody").innerHTML = `<form id="portfolioCategoryForm">
    <div class="field"><label for="portfolioCategoryName">Nama kategori</label><input id="portfolioCategoryName" maxlength="100" required value="${esc(category?.name || "")}"></div>
    <div class="action-row"><button class="primary" type="submit">Simpan</button><button class="secondary" id="cancelPortfolioCategory" type="button">Batal</button></div>
  </form>`;
  openModal();
  document.getElementById("cancelPortfolioCategory").onclick = () => void managePortfolioCategories();
  document.getElementById("portfolioCategoryForm").onsubmit = async event => {
    event.preventDefault();
    try {
      if (category) await portfolioService.renameCategory(category.id, document.getElementById("portfolioCategoryName").value);
      else await portfolioService.createCategory(document.getElementById("portfolioCategoryName").value);
      await refreshPortfolio();
      await drawPortfolio();
      await renderPortfolioDashboard();
      await managePortfolioCategories();
    } catch (error) { reportError(error); }
  };
}

async function managePortfolioCategories() {
  document.getElementById("modalTitle").textContent = "Kategori portofolio";
  document.getElementById("modalBody").innerHTML = `<div class="document-manager-section">
    ${portfolioCategories.length ? portfolioCategories.map(category => `<div class="metadata-row"><span>${esc(category.name)}</span><span>
      <button class="mini" data-portfolio-category-rename="${esc(category.id)}">Ubah</button>
      <button class="mini danger" data-portfolio-category-delete="${esc(category.id)}">Hapus</button>
    </span></div>`).join("") : '<p class="muted">Belum ada kategori.</p>'}
    <button class="primary" id="newPortfolioCategory">＋ Kategori baru</button>
    <button class="secondary" id="closePortfolioCategories">Selesai</button>
  </div>`;
  openModal();
  document.getElementById("newPortfolioCategory").onclick = () => void openPortfolioCategoryForm();
  document.getElementById("closePortfolioCategories").onclick = closeModal;
  document.getElementById("modalBody").onclick = event => {
    if (!(event.target instanceof Element)) return;
    const rename = event.target.closest("[data-portfolio-category-rename]");
    const remove = event.target.closest("[data-portfolio-category-delete]");
    if (rename) void openPortfolioCategoryForm(rename.dataset.portfolioCategoryRename);
    if (remove) {
      const category = portfolioCategories.find(item => item.id === remove.dataset.portfolioCategoryDelete);
      if (category && confirm(`Hapus kategori “${category.name}”? Kategori yang digunakan oleh karya tidak dapat dihapus.`)) {
        void portfolioService.deleteCategory(category.id).then(async deleted => {
          if (!deleted) return;
          await refreshPortfolio();
          await drawPortfolio();
          await renderPortfolioDashboard();
          await managePortfolioCategories();
        }).catch(reportError);
      }
    }
  };
}

function portfolioBytes(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KiB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MiB`;
}

async function showPortfolioDetail(itemId) {
  const item = await portfolioService.get(itemId);
  if (!item) {
    toast("Karya tidak ditemukan.");
    return;
  }
  document.getElementById("modalTitle").textContent = item.title;
  let coverUrl = "";
  const assets = [];
  for (const media of item.media) {
    const url = URL.createObjectURL(media.blob);
    portfolioUrls.push(url);
    if (media.id === item.thumbnailMediaId) coverUrl = url;
    let preview = "";
    if (media.mimeType.startsWith("image/")) preview = `<img class="portfolio-media-image" src="${esc(url)}" alt="${esc(media.name)}">`;
    else if (media.mimeType.startsWith("video/")) preview = `<video class="portfolio-media-player" src="${esc(url)}" controls preload="metadata"></video>`;
    else if (media.mimeType.startsWith("audio/")) preview = `<audio class="portfolio-media-player" src="${esc(url)}" controls preload="metadata"></audio>`;
    else if (media.mimeType === "application/pdf") preview = `<iframe class="portfolio-pdf-preview" src="${esc(url)}" title="Pratinjau ${esc(media.name)}"></iframe>`;
    else if (media.mimeType === "text/plain" && media.size <= 1024 * 1024) {
      try { preview = `<pre class="portfolio-text-preview">${esc(await media.blob.text())}</pre>`; }
      catch { preview = '<p class="muted">Pratinjau teks tidak tersedia.</p>'; }
    } else preview = '<p class="muted">Pratinjau tidak tersedia di browser. File tetap dapat diunduh.</p>';
    assets.push(`<article class="portfolio-attachment">
      ${preview}<div class="portfolio-attachment-meta"><strong>${esc(media.name)}</strong><small>${esc(media.mimeType)} · ${portfolioBytes(media.size)} · ${esc(formatDocumentDate(String(media.createdAt || "").slice(0, 10)))}</small></div>
      <div class="record-actions"><a class="mini" href="${esc(url)}" download="${esc(media.name)}">Unduh</a>
        ${media.mimeType.startsWith("image/") ? `<button class="mini" data-portfolio-set-cover="${esc(media.id)}">${media.id === item.thumbnailMediaId ? "Cover aktif" : "Jadikan cover"}</button>` : ""}
        <button class="mini danger" data-portfolio-remove-media="${esc(media.id)}">Hapus media</button>
      </div>
    </article>`);
  }
  const links = (item.links || []).map(link => `<div class="portfolio-link-row"><a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)} ↗</a><button class="mini" data-portfolio-copy="${esc(link.url)}">Salin URL</button></div>`).join("");
  document.getElementById("modalBody").innerHTML = `<div class="portfolio-detail">
    ${coverUrl ? `<img class="portfolio-detail-cover" src="${esc(coverUrl)}" alt="Cover ${esc(item.title)}">` : ""}
    <div class="portfolio-detail-meta"><span>${esc(item.categoryName || "Tanpa kategori")}</span><span>${esc(portfolioService.STATUSES[item.status] || item.status)}</span><span>${esc(formatDocumentDate(item.date))}</span></div>
    <p class="portfolio-detail-description">${esc(item.description || "Belum ada deskripsi.")}</p>
    ${item.tags?.length ? `<div class="portfolio-tags">${item.tags.map(tag => `<span>${esc(tag)}</span>`).join("")}</div>` : ""}
    ${item.brandName ? `<p class="muted">AKIRA Studio · ${esc(item.brandName)}${item.projectName ? ` · ${esc(item.projectName)}` : ""}</p>` : ""}
    ${links ? `<h3>Tautan eksternal</h3>${links}` : ""}
    <h3>Media (${item.media.length})</h3>
    ${assets.length ? `<div class="portfolio-attachments">${assets.join("")}</div>` : '<p class="muted">Belum ada lampiran.</p>'}
    <form id="portfolioMediaUpload" class="portfolio-upload">
      <label for="portfolioFiles">Tambah gambar atau media (maks. 100 MiB per file)</label>
      <input id="portfolioFiles" type="file" multiple accept=".png,.jpg,.jpeg,.gif,.webp,.bmp,.avif,.mp4,.m4v,.webm,.ogv,.mp3,.m4a,.oga,.ogg,.wav,.pdf,.txt">
      <button class="secondary" type="submit">Unggah media</button>
    </form>
    <div class="action-row"><button class="primary" data-portfolio-detail-edit="${esc(item.id)}">Edit karya</button>
      <button class="secondary" data-portfolio-detail-toggle="favorite" data-portfolio-id="${esc(item.id)}">${item.favorite ? "★ Favorit" : "☆ Favorit"}</button>
      <button class="secondary" data-portfolio-detail-toggle="pinned" data-portfolio-id="${esc(item.id)}">${item.pinned ? "Lepas pin" : "Sematkan"}</button>
      <button class="mini danger" data-portfolio-detail-delete="${esc(item.id)}">Hapus karya</button>
    </div>
  </div>`;
  openModal();
  document.getElementById("modalBody").onclick = event => {
    if (!(event.target instanceof Element)) return;
    const edit = event.target.closest("[data-portfolio-detail-edit]");
    const setCover = event.target.closest("[data-portfolio-set-cover]");
    const removeMedia = event.target.closest("[data-portfolio-remove-media]");
    const copy = event.target.closest("[data-portfolio-copy]");
    const toggle = event.target.closest("[data-portfolio-detail-toggle]");
    const remove = event.target.closest("[data-portfolio-detail-delete]");
    if (edit) {
      closeModal();
      void openPortfolioForm(edit.dataset.portfolioDetailEdit);
    } else if (setCover) {
      void portfolioService.setCover(item.id, setCover.dataset.portfolioSetCover).then(async () => {
        await refreshPortfolio(); await drawPortfolio(); await showPortfolioDetail(item.id);
      }).catch(reportError);
    } else if (removeMedia && confirm("Hapus lampiran ini dari karya?")) {
      void portfolioService.removeMedia(item.id, removeMedia.dataset.portfolioRemoveMedia).then(async () => {
        await refreshPortfolio(); await drawPortfolio(); await showPortfolioDetail(item.id);
      }).catch(reportError);
    } else if (copy) {
      if (!navigator.clipboard?.writeText) toast("Clipboard tidak tersedia di browser ini.");
      else void navigator.clipboard.writeText(copy.dataset.portfolioCopy).then(() => toast("URL disalin.")).catch(reportError);
    } else if (toggle) {
      void portfolioService.toggle(item.id, toggle.dataset.portfolioDetailToggle).then(async () => {
        await refreshPortfolio(); await drawPortfolio(); await showPortfolioDetail(item.id); await renderPortfolioDashboard();
      }).catch(reportError);
    } else if (remove && confirm("Hapus karya ini beserta semua lampirannya? Tindakan ini tidak dapat dibatalkan.")) {
      void portfolioService.remove(item.id).then(async () => {
        closeModal(); await refreshPortfolio(); await drawPortfolio(); await renderPortfolioDashboard(); toast("Karya dihapus.");
      }).catch(reportError);
    }
  };
  document.getElementById("portfolioMediaUpload").onsubmit = async event => {
    event.preventDefault();
    const files = [...document.getElementById("portfolioFiles").files];
    if (!files.length) {
      toast("Pilih setidaknya satu file media.");
      return;
    }
    const failures = [];
    for (const file of files) {
      try { await portfolioService.addMedia(item.id, file); }
      catch (error) { failures.push(`${file.name}: ${error.message}`); }
    }
    if (failures.length) {
      console.error("Sebagian media Portofolio gagal diunggah", failures);
      toast(`${files.length - failures.length} berhasil; ${failures.length} gagal. ${failures[0]}`);
    } else toast(`${files.length} media ditambahkan.`);
    try {
      await refreshPortfolio();
      await drawPortfolio();
      await showPortfolioDetail(item.id);
    } catch (error) { reportError(error); }
  };
}

function formatGalleryBytes(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KiB`;
  if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MiB`;
  return `${(size / (1024 * 1024 * 1024)).toFixed(2)} GiB`;
}

async function openGallery(options = {}) {
  if (!isReady) return;
  if (!confirmNoteDiscard()) return;
  try {
    if (!galleryService) throw new Error("Core System Galeri tidak tersedia.");
    if (activeModule !== "Galeri") leaveGallery();
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    clearStudioUrls();
    clearPortfolioUrls();
    activeModule = "Galeri";
    galleryPendingMediaId = options.mediaId || "";
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = '<section class="card gallery-loading" role="status">Memeriksa kunci Galeri…</section>';
    const status = await galleryService.securityStatus();
    if (!status.configured) {
      drawGalleryGate(true);
      return;
    }
    if (!status.unlocked) {
      drawGalleryGate(false);
      return;
    }
    await drawGallery();
    if (galleryPendingMediaId) {
      const mediaId = galleryPendingMediaId;
      galleryPendingMediaId = "";
      await showGalleryDetail(mediaId);
    }
  } catch (error) {
    reportError(error);
    if (activeModule === "Galeri") {
      const view = document.getElementById("view");
      view.innerHTML = `<section class="card error-state"><h2>Galeri tidak dapat dibuka</h2><p>${esc(error?.message || "Terjadi kesalahan saat membaca media lokal.")}</p><button class="secondary" data-gallery-retry>Coba lagi</button></section>`;
      view.querySelector("[data-gallery-retry]").onclick = () => void openGallery(options);
    }
  }
}

function drawGalleryGate(isSetup) {
  const view = document.getElementById("view");
  view.innerHTML = `<div class="view-title"><button class="back" id="galleryBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Galeri Pribadi</h1></div>
    <section class="card gallery-gate">
      <span class="empty-state-icon">▣</span>
      <h2>${isSetup ? "Buat sandi internal" : "Galeri terkunci"}</h2>
      <p>${isSetup
        ? "Media akan dienkripsi lokal dengan AES-256-GCM. Sandi tidak disimpan; jika terlupa, media tidak dapat didekripsi."
        : "Masukkan sandi internal Galeri untuk membuka media terenkripsi di perangkat ini."}</p>
      <form id="galleryGateForm">
        <div class="field"><label for="galleryPassword">${isSetup ? "Sandi baru" : "Sandi Galeri"}</label><input id="galleryPassword" type="password" minlength="8" maxlength="64" autocomplete="${isSetup ? "new-password" : "current-password"}" required></div>
        ${isSetup ? `<div class="field"><label for="galleryPasswordConfirm">Ulangi sandi</label><input id="galleryPasswordConfirm" type="password" minlength="8" maxlength="64" autocomplete="new-password" required></div><p class="muted">Gunakan 8–64 karakter berupa huruf dan angka, dengan minimal satu dari masing-masing.</p>` : ""}
        <button class="primary" type="submit">${isSetup ? "Buat sandi dan buka Galeri" : "Buka Galeri"}</button>
      </form>
    </section>`;
  document.getElementById("galleryBack").onclick = showHome;
  document.getElementById("galleryGateForm").onsubmit = async event => {
    event.preventDefault();
    const password = document.getElementById("galleryPassword").value;
    const confirmation = document.getElementById("galleryPasswordConfirm")?.value;
    if (isSetup && password !== confirmation) {
      toast("Sandi tidak cocok.");
      return;
    }
    try {
      if (isSetup) await galleryService.setup(password);
      else await galleryService.unlock(password);
      document.getElementById("galleryPassword").value = "";
      if (document.getElementById("galleryPasswordConfirm")) document.getElementById("galleryPasswordConfirm").value = "";
      await drawGallery();
      await renderGalleryDashboard();
      if (galleryPendingMediaId) {
        const mediaId = galleryPendingMediaId;
        galleryPendingMediaId = "";
        await showGalleryDetail(mediaId);
      }
    } catch (error) {
      reportError(error);
    }
  };
}

async function refreshGallery() {
  [galleryItems, galleryAlbums] = await Promise.all([galleryService.list({ sortBy: gallerySortBy }), galleryService.listAlbums()]);
}

async function drawGallery() {
  if (!galleryService || activeModule !== "Galeri") return;
  const view = document.getElementById("view");
  try {
    const [status, info] = await Promise.all([galleryService.securityStatus(), galleryService.storageInfo()]);
    if (!status.unlocked) {
      leaveGallery();
      drawGalleryGate(false);
      return;
    }
    await refreshGallery();
    const query = document.getElementById("gallerySearch")?.value || "";
    const albumId = document.getElementById("galleryAlbumFilter")?.value || "";
    const filterType = document.getElementById("galleryTypeFilter")?.value || "";
    const favoritesOnly = galleryFavoritesOnly;
    const rows = await galleryService.list({ query, albumId, type: filterType, favoritesOnly, sortBy: gallerySortBy });
    const usage = info.available
      ? `<div class="gallery-storage-card"><div class="gallery-storage-label"><strong>Penyimpanan perangkat</strong><span>${formatGalleryBytes(info.usage)} / perkiraan ${formatGalleryBytes(info.quota)}</span></div><div class="gallery-storage-meter"><span style="width:${info.percent}%"></span></div><small>${info.percent.toFixed(1)}% penggunaan aplikasi · Media Galeri ${formatGalleryBytes(info.galleryBytes)}</small>${info.percent >= 80 ? '<p class="gallery-storage-warning">Kapasitas browser mendekati batas. Hapus data yang tidak diperlukan atau buat backup.</p>' : ""}</div>`
      : `<div class="gallery-storage-card"><strong>Penyimpanan perangkat</strong><p class="muted">Browser tidak menyediakan estimasi penggunaan dan kuota. Ukuran total media Galeri: ${formatGalleryBytes(info.galleryBytes)}.</p></div>`;
    const albumOptions = galleryAlbums.map(album => `<option value="${esc(album.id)}">${esc(album.name)} (${album.mediaIds.length})</option>`).join("");
    const cards = rows.map(item => `<article class="card gallery-item ${gallerySelection.has(item.id) ? "gallery-item-selected" : ""}">
      <label class="gallery-select"><input type="checkbox" data-gallery-select="${esc(item.id)}" ${gallerySelection.has(item.id) ? "checked" : ""} aria-label="Pilih ${esc(item.name)}"><span>Pilih</span></label>
      <button class="gallery-item-open" data-gallery-open="${esc(item.id)}" aria-label="Pratinjau ${esc(item.name)}">
        <span class="gallery-item-icon">${item.mimeType.startsWith("image/") ? "▧" : "▶"}</span><strong>${esc(item.name)}</strong>
      </button>
      <div class="gallery-item-meta"><span>${esc(item.mimeType)}</span><span>${formatGalleryBytes(item.size)}</span><span>${esc(formatDocumentDate(item.date))}</span></div>
      ${item.albumNames.length ? `<div class="gallery-item-albums">${item.albumNames.map(name => `<span>${esc(name)}</span>`).join("")}</div>` : ""}
      <div class="gallery-item-actions"><button class="mini" data-gallery-favorite="${esc(item.id)}">${item.favorite ? "★ Favorit" : "☆ Favorit"}</button><button class="mini" data-gallery-albums="${esc(item.id)}">Album</button></div>
    </article>`).join("");
    const selectedCount = gallerySelection.size;
    view.innerHTML = `<div class="view-title"><button class="back" id="galleryBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Galeri Pribadi</h1><button class="mini" id="galleryLock">Kunci</button></div>
      ${usage}
      <div class="gallery-tabs"><button data-gallery-tab="timeline" aria-selected="${galleryTab === "timeline"}">Timeline</button><button data-gallery-tab="albums" aria-selected="${galleryTab === "albums"}">Album (${galleryAlbums.length})</button></div>
      ${galleryTab === "timeline" ? `<div class="gallery-toolbar">
        <input class="searchbox" id="gallerySearch" type="search" placeholder="Cari nama, tanggal, atau album…" aria-label="Cari media Galeri">
        <select class="searchbox" id="galleryAlbumFilter" aria-label="Filter album"><option value="">Semua album</option>${albumOptions}</select>
        <select class="searchbox" id="galleryTypeFilter" aria-label="Filter foto atau video"><option value="">Foto dan video</option><option value="photos">Foto saja</option><option value="videos">Video saja</option></select>
      </div>
      <div class="gallery-toolbar gallery-sort-toolbar"><label class="sort-control">Urutkan<select class="searchbox" id="gallerySort"><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="name">Nama</option></select></label>
        <button class="secondary" id="galleryFavorites" aria-pressed="${favoritesOnly}">${favoritesOnly ? "★ Favorit aktif" : "☆ Favorit"}</button>
        <div class="view-toggle"><button class="mini ${galleryViewMode === "grid" ? "selected" : ""}" data-gallery-view="grid">Grid</button><button class="mini ${galleryViewMode === "list" ? "selected" : ""}" data-gallery-view="list">Daftar</button></div>
      </div>
      <div class="gallery-actions"><label class="gallery-upload-label" for="galleryUpload">＋ Unggah foto/video</label><input id="galleryUpload" type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/bmp,image/avif,image/x-icon,video/mp4,video/quicktime,video/webm,video/ogg,.jpg,.jpeg,.png,.gif,.webp,.bmp,.avif,.ico,.mp4,.m4v,.mov,.webm,.ogv,.ogg" multiple hidden>
        <button class="secondary" id="galleryManageAlbums">Kelola album</button><button class="secondary" id="galleryChangePassword">Ganti sandi</button>
        ${selectedCount ? `<span class="gallery-selected-count">${selectedCount} dipilih</span><button class="mini danger" id="galleryDeleteSelected">Hapus permanen</button>` : ""}
      </div>
      <div id="galleryList" aria-live="polite">${rows.length ? `<div class="gallery-grid gallery-${galleryViewMode}">${cards}</div>` : `<div class="card empty-state"><span class="empty-state-icon">▧</span><strong>${galleryItems.length ? "Media tidak ditemukan" : "Galeri masih kosong"}</strong><p>${galleryItems.length ? "Ubah pencarian atau filter." : "Unggah foto atau video. File hanya disimpan di penyimpanan AKIRA LIFE pada perangkat ini."}</p>${galleryItems.length ? "" : '<label class="primary gallery-empty-upload" for="galleryUpload">＋ Unggah media</label>'}</div>`}</div>` : `<div class="gallery-album-list">
        <button class="secondary gallery-create-album" id="galleryCreateAlbum">＋ Buat album</button>
        ${galleryAlbums.length ? galleryAlbums.map(album => `<article class="card gallery-album-card"><button data-gallery-select-album="${esc(album.id)}"><strong>${esc(album.name)}</strong><small>${album.mediaIds.length} media · tidak menggandakan file</small></button><div class="record-actions"><button class="mini" data-gallery-rename-album="${esc(album.id)}">Ubah nama</button><button class="mini danger" data-gallery-delete-album="${esc(album.id)}">Hapus album</button></div></article>`).join("") : '<div class="card empty-state"><strong>Belum ada album</strong><p>Buat album untuk mengelompokkan media tanpa menyalin file.</p></div>'}
      </div>`}`;
    document.getElementById("galleryBack").onclick = showHome;
    document.getElementById("galleryLock").onclick = () => { leaveGallery(); drawGalleryGate(false); };
    view.querySelectorAll("[data-gallery-tab]").forEach(button => button.onclick = () => { galleryTab = button.dataset.galleryTab; void drawGallery(); });
    if (galleryTab === "timeline") {
      const albumFilter = document.getElementById("galleryAlbumFilter");
      if (gallerySelectedAlbum && galleryAlbums.some(album => album.id === gallerySelectedAlbum)) albumFilter.value = gallerySelectedAlbum;
      document.getElementById("gallerySearch").oninput = () => void drawGallery();
      albumFilter.onchange = event => { gallerySelectedAlbum = event.target.value; void drawGallery(); };
      document.getElementById("galleryTypeFilter").onchange = () => void drawGallery();
      document.getElementById("gallerySort").value = gallerySortBy;
      document.getElementById("gallerySort").onchange = event => { gallerySortBy = event.target.value; void drawGallery(); };
      document.getElementById("galleryFavorites").onclick = event => {
        const button = event.currentTarget;
        const enabled = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", String(enabled));
        galleryFavoritesOnly = enabled;
        void drawGallery();
      };
      document.getElementById("galleryUpload").onchange = event => void uploadGalleryFiles(event.target.files);
      document.getElementById("galleryManageAlbums").onclick = () => void manageGalleryAlbums();
      document.getElementById("galleryChangePassword").onclick = () => void openGalleryPasswordForm();
      document.getElementById("galleryDeleteSelected")?.addEventListener("click", () => void deleteSelectedGalleryItems());
      view.querySelectorAll("[data-gallery-view]").forEach(button => button.onclick = () => { galleryViewMode = button.dataset.galleryView; void drawGallery(); });
      view.querySelectorAll("[data-gallery-select]").forEach(input => input.onchange = () => {
        if (input.checked) gallerySelection.add(input.dataset.gallerySelect);
        else gallerySelection.delete(input.dataset.gallerySelect);
        void drawGallery();
      });
      view.querySelectorAll("[data-gallery-open]").forEach(button => button.onclick = () => void showGalleryDetail(button.dataset.galleryOpen));
      view.querySelectorAll("[data-gallery-favorite]").forEach(button => button.onclick = async () => {
        try { await galleryService.toggleFavorite(button.dataset.galleryFavorite); await drawGallery(); await renderGalleryDashboard(); }
        catch (error) { reportError(error); }
      });
      view.querySelectorAll("[data-gallery-albums]").forEach(button => button.onclick = () => void manageMediaAlbums(button.dataset.galleryAlbums));
    } else {
      document.getElementById("galleryCreateAlbum").onclick = () => void galleryAlbumNameForm("Buat album", "", async name => {
        await galleryService.createAlbum(name); await drawGallery(); await renderGalleryDashboard();
      });
      view.querySelectorAll("[data-gallery-select-album]").forEach(button => button.onclick = () => {
        gallerySelectedAlbum = button.dataset.gallerySelectAlbum;
        galleryTab = "timeline";
        void drawGallery();
      });
      view.querySelectorAll("[data-gallery-rename-album]").forEach(button => button.onclick = () => {
        const album = galleryAlbums.find(item => item.id === button.dataset.galleryRenameAlbum);
        if (album) void galleryAlbumNameForm("Ubah nama album", album.name, async name => {
          await galleryService.renameAlbum(album.id, name); await drawGallery(); await renderGalleryDashboard();
        });
      });
      view.querySelectorAll("[data-gallery-delete-album]").forEach(button => button.onclick = () => {
        const album = galleryAlbums.find(item => item.id === button.dataset.galleryDeleteAlbum);
        if (album && confirm(`Hapus album “${album.name}”? File medianya tetap tersimpan di Galeri.`)) {
          void galleryService.deleteAlbum(album.id).then(async () => { await drawGallery(); await renderGalleryDashboard(); }).catch(reportError);
        }
      });
    }
  } catch (error) {
    reportError(error);
    view.innerHTML = `<section class="card error-state"><h2>Galeri tidak dapat dimuat</h2><p>${esc(error?.message || "")}</p><button class="secondary" id="galleryRetry">Coba lagi</button></section>`;
    document.getElementById("galleryRetry").onclick = () => void drawGallery();
  }
}

let galleryTab = "timeline";
let galleryFavoritesOnly = false;
let gallerySelectedAlbum = "";
let galleryPendingMediaId = "";

async function uploadGalleryFiles(fileList) {
  const files = [...(fileList || [])];
  if (!files.length) return;
  const input = document.getElementById("galleryUpload");
  if (input) input.disabled = true;
  let saved = 0;
  const failures = [];
  for (const file of files) {
    try {
      await galleryService.upload(file);
      saved++;
    } catch (error) {
      failures.push(`${file.name}: ${error.message}`);
    }
  }
  if (input) input.value = "";
  if (failures.length) {
    console.error("Sebagian unggahan Galeri gagal", failures);
    toast(`${saved} berhasil; ${failures.length} gagal. ${failures[0]}`);
  } else toast(`${saved} media dienkripsi dan disimpan.`);
  try { await drawGallery(); await renderGalleryDashboard(); }
  catch (error) { reportError(error); }
}

async function showGalleryDetail(mediaId) {
  try {
    const item = galleryItems.find(row => row.id === mediaId) || (await galleryService.list()).find(row => row.id === mediaId);
    if (!item) throw new Error("Media Galeri tidak ditemukan.");
    const preview = await galleryService.preview(mediaId);
    const url = URL.createObjectURL(preview.blob);
    galleryUrls.push(url);
    const isImage = preview.mimeType.startsWith("image/");
    document.getElementById("modalTitle").textContent = preview.name;
    document.getElementById("modalBody").innerHTML = `<div class="gallery-detail">
      <div class="gallery-preview-stage" id="galleryPreviewStage">
        ${isImage ? `<img src="${esc(url)}" alt="${esc(preview.name)}">` : `<video src="${esc(url)}" controls playsinline preload="metadata"></video>`}
      </div>
      <button class="secondary" id="galleryFullscreen">Tampilkan layar penuh</button>
      <div class="gallery-detail-metadata"><strong>${esc(preview.name)}</strong><span>${esc(preview.mimeType)}</span><span>${formatGalleryBytes(preview.size)}</span><span>${esc(formatDocumentDate(preview.date))}</span></div>
      <div class="action-row"><button class="secondary" id="galleryDetailFavorite">${item.favorite ? "★ Hapus favorit" : "☆ Favorit"}</button><button class="secondary" id="galleryDetailAlbums">Atur album</button><button class="mini danger" id="galleryDetailDelete">Hapus permanen</button></div>
    </div>`;
    openModal();
    document.getElementById("galleryFullscreen").onclick = async () => {
      try {
        const stage = document.getElementById("galleryPreviewStage");
        if (stage?.requestFullscreen) await stage.requestFullscreen();
        else toast("Layar penuh tidak didukung browser ini.");
      } catch (error) { reportError(error); }
    };
    document.getElementById("galleryDetailFavorite").onclick = async () => {
      try { await galleryService.toggleFavorite(mediaId); closeModal(); await drawGallery(); await renderGalleryDashboard(); }
      catch (error) { reportError(error); }
    };
    document.getElementById("galleryDetailAlbums").onclick = () => void manageMediaAlbums(mediaId);
    document.getElementById("galleryDetailDelete").onclick = () => {
      if (!confirm(`Hapus permanen “${preview.name}” dari AKIRA LIFE? Media akan dihapus dari seluruh album.`)) return;
      void galleryService.remove(mediaId).then(async () => {
        gallerySelection.delete(mediaId); closeModal(); await drawGallery(); await renderGalleryDashboard(); toast("Media dihapus permanen.");
      }).catch(reportError);
    };
  } catch (error) { reportError(error); }
}

async function galleryAlbumNameForm(title, value, onSave) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = `<form id="galleryAlbumNameForm"><div class="field"><label for="galleryAlbumName">Nama album</label><input id="galleryAlbumName" maxlength="100" required value="${esc(value)}"></div><div class="action-row"><button class="primary" type="submit">Simpan</button><button class="secondary" id="galleryAlbumCancel" type="button">Batal</button></div></form>`;
  openModal();
  document.getElementById("galleryAlbumCancel").onclick = closeModal;
  document.getElementById("galleryAlbumNameForm").onsubmit = async event => {
    event.preventDefault();
    try { await onSave(document.getElementById("galleryAlbumName").value); closeModal(); }
    catch (error) { reportError(error); }
  };
}

async function manageGalleryAlbums() {
  document.getElementById("modalTitle").textContent = "Kelola album";
  document.getElementById("modalBody").innerHTML = `<div class="gallery-album-manager">
    ${galleryAlbums.length ? galleryAlbums.map(album => `<div class="metadata-row"><span>${esc(album.name)} · ${album.mediaIds.length} media</span><span><button class="mini" data-gallery-manager-rename="${esc(album.id)}">Ubah</button><button class="mini danger" data-gallery-manager-delete="${esc(album.id)}">Hapus</button></span></div>`).join("") : '<p class="muted">Belum ada album.</p>'}
    <button class="primary" id="galleryManagerCreate">＋ Buat album</button><button class="secondary" id="galleryManagerClose">Selesai</button>
  </div>`;
  openModal();
  document.getElementById("galleryManagerCreate").onclick = () => void galleryAlbumNameForm("Buat album", "", async name => {
    await galleryService.createAlbum(name); await refreshGallery(); await drawGallery(); await manageGalleryAlbums();
  });
  document.getElementById("galleryManagerClose").onclick = closeModal;
  document.querySelectorAll("[data-gallery-manager-rename]").forEach(button => button.onclick = () => {
    const album = galleryAlbums.find(item => item.id === button.dataset.galleryManagerRename);
    if (album) void galleryAlbumNameForm("Ubah nama album", album.name, async name => {
      await galleryService.renameAlbum(album.id, name); await refreshGallery(); await drawGallery(); await manageGalleryAlbums();
    });
  });
  document.querySelectorAll("[data-gallery-manager-delete]").forEach(button => button.onclick = () => {
    const album = galleryAlbums.find(item => item.id === button.dataset.galleryManagerDelete);
    if (album && confirm(`Hapus album “${album.name}”? Media aslinya tetap ada.`)) {
      void galleryService.deleteAlbum(album.id).then(async () => { await refreshGallery(); await drawGallery(); await manageGalleryAlbums(); }).catch(reportError);
    }
  });
}

async function manageMediaAlbums(mediaId) {
  await refreshGallery();
  const item = galleryItems.find(row => row.id === mediaId);
  if (!item) return;
  document.getElementById("modalTitle").textContent = "Album untuk media";
  document.getElementById("modalBody").innerHTML = `<p class="muted">${esc(item.name)} · relasi album tidak menduplikasi file.</p>
    ${galleryAlbums.length ? galleryAlbums.map(album => `<label class="gallery-album-check"><input type="checkbox" data-gallery-membership="${esc(album.id)}" ${album.mediaIds.includes(mediaId) ? "checked" : ""}>${esc(album.name)}</label>`).join("") : '<p class="muted">Buat album terlebih dahulu dari tab Album.</p>'}
    <button class="primary" id="galleryMembershipSave">Simpan album</button><button class="secondary" id="galleryMembershipCancel">Batal</button>`;
  openModal();
  document.getElementById("galleryMembershipCancel").onclick = closeModal;
  document.getElementById("galleryMembershipSave").onclick = async () => {
    try {
      for (const checkbox of document.querySelectorAll("[data-gallery-membership]")) {
        const album = galleryAlbums.find(row => row.id === checkbox.dataset.galleryMembership);
        const included = album?.mediaIds.includes(mediaId) || false;
        if (checkbox.checked !== included) await galleryService.setAlbumMembership(mediaId, checkbox.dataset.galleryMembership, checkbox.checked);
      }
      closeModal(); await drawGallery();
    } catch (error) { reportError(error); }
  };
}

async function openGalleryPasswordForm() {
  document.getElementById("modalTitle").textContent = "Ganti sandi Galeri";
  document.getElementById("modalBody").innerHTML = `<form id="galleryPasswordChange">
    <p class="muted">Seluruh media akan dienkripsi ulang dengan sandi baru. Jangan tutup aplikasi saat proses berlangsung.</p>
    <div class="field"><label for="galleryNewPassword">Sandi baru</label><input id="galleryNewPassword" type="password" minlength="8" maxlength="64" autocomplete="new-password" required></div>
    <div class="field"><label for="galleryNewPasswordConfirm">Ulangi sandi baru</label><input id="galleryNewPasswordConfirm" type="password" minlength="8" maxlength="64" autocomplete="new-password" required></div>
    <button class="primary" type="submit">Ganti sandi dan enkripsi ulang</button>
  </form>`;
  openModal();
  document.getElementById("galleryPasswordChange").onsubmit = async event => {
    event.preventDefault();
    const password = document.getElementById("galleryNewPassword").value;
    if (password !== document.getElementById("galleryNewPasswordConfirm").value) { toast("Sandi tidak cocok."); return; }
    try {
      await galleryService.changePassword(password);
      closeModal(); toast("Sandi Galeri diperbarui dan media dienkripsi ulang."); await drawGallery();
    } catch (error) { reportError(error); }
  };
}

async function deleteSelectedGalleryItems() {
  const selected = [...gallerySelection];
  if (!selected.length || !confirm(`Hapus permanen ${selected.length} media terpilih dari Galeri?`)) return;
  try {
    const result = await galleryService.removeMany(selected);
    result.deleted.forEach(id => gallerySelection.delete(id));
    if (result.errors.length) {
      console.error("Sebagian media Galeri gagal dihapus", result.errors);
      toast(`${result.deleted.length} berhasil dihapus; ${result.errors.length} gagal.`);
    } else toast(`${result.deleted.length} media dihapus permanen.`);
    await drawGallery(); await renderGalleryDashboard();
  } catch (error) { reportError(error); }
}

async function openModule(name) {
  if (!isReady) return;
  if (!confirmNoteDiscard()) return;
  if (activeModule === "Galeri" && name !== "Galeri") leaveGallery();
  try {
    if (name === PRIVATE_MODULE) {
      await openVault();
      return;
    }
    if (name === "Dokumen") {
      await openDocuments();
      return;
    }
    if (name === "Kontak") {
      await openContacts();
      return;
    }
    if (name === "Pohon Keluarga") {
      await openFamilyTree();
      return;
    }
    if (name === "Utang") {
      await openDebts();
      return;
    }
    if (name === "Piutang") {
      await openReceivables();
      return;
    }
    if (name === "Kalkulator") {
      await openCalculator();
      return;
    }
    if (name === "Catatan") {
      await openNotes();
      return;
    }
    if (name === "Jadwal") {
      await openSchedule();
      return;
    }
    if (name === "AKIRA Studio") {
      await openStudio();
      return;
    }
    if (name === "Portofolio") {
      await openPortfolio();
      return;
    }
    clearContactListUrls();
    clearFamilyTreePhotoUrls();
    clearStudioUrls();
    clearPortfolioUrls();
    activeModule = name;
    document.getElementById("main").classList.add("hidden");
    const view = document.getElementById("view");
    view.classList.remove("hidden");
    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    view.innerHTML = `<div class="view-title"><button class="back" id="backHome"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>${esc(name)}</h1></div>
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
  const modal = document.getElementById("modal");
  if (modal.classList.contains("hidden") && typeof history !== "undefined") {
    const view = document.getElementById("view");
    if (!view.classList.contains("hidden") && !history.state?.akiraLifeRoute && !history.state?.akiraLifeModal) {
      history.pushState({ akiraLifeRoute: true }, "", location.href);
    }
    history.pushState({ akiraLifeModal: true, previousState: history.state || { akiraLifeHome: true } }, "", location.href);
  }
  modal.classList.remove("hidden");
}

function closeModal() {
  const modal = document.getElementById("modal");
  if (!modal.classList.contains("hidden") && typeof history !== "undefined" && history.state?.akiraLifeModal) {
    history.replaceState(history.state.previousState || { akiraLifeHome: true }, "", location.href);
  }
  if (activeDocumentUrl) URL.revokeObjectURL(activeDocumentUrl);
  activeDocumentUrl = null;
  if (activeContactUrl) URL.revokeObjectURL(activeContactUrl);
  activeContactUrl = null;
  if (activeFamilyPhotoUrl) URL.revokeObjectURL(activeFamilyPhotoUrl);
  activeFamilyPhotoUrl = null;
  if (activeStudioModalUrl) {
    URL.revokeObjectURL(activeStudioModalUrl);
    studioUrls = studioUrls.filter(url => url !== activeStudioModalUrl);
    activeStudioModalUrl = null;
  }
  clearPortfolioUrls();
  document.getElementById("modal").classList.add("hidden");
  const body = document.getElementById("modalBody");
  body.replaceChildren();
  body.onclick = null;
}


// Android/browser Back navigation: close the topmost layer before leaving the app.
function installBackNavigation() {
  if (typeof history === "undefined" || typeof window === "undefined") return;
  if (!history.state?.akiraLifeHome) {
    history.replaceState({ akiraLifeHome: true }, "", location.href);
  }

  const view = document.getElementById("view");
  const observer = new MutationObserver(() => {
    if (view.classList.contains("hidden")) return;
    if (!history.state?.akiraLifeRoute && !history.state?.akiraLifeModal) {
      history.pushState({ akiraLifeRoute: true }, "", location.href);
    }
  });
  observer.observe(view, { attributes: true, attributeFilter: ["class"] });

  window.addEventListener("popstate", () => {
    const modal = document.getElementById("modal");
    if (!modal.classList.contains("hidden")) {
      closeModal();
      return;
    }
    if (!view.classList.contains("hidden")) {
      if (!confirmNoteDiscard()) {
        history.pushState({ akiraLifeRoute: true }, "", location.href);
        return;
      }
      showHome(true);
    }
  });

  window.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    const modal = document.getElementById("modal");
    if (!modal.classList.contains("hidden")) {
      event.preventDefault();
      closeModal();
      return;
    }
    if (!view.classList.contains("hidden")) {
      event.preventDefault();
      showHome();
    }
  });
}

document.getElementById("closeModal").onclick = closeModal;
document.getElementById("modal").onclick = event => {
  if (event.target.id === "modal") closeModal();
};

document.getElementById("quickAdd").onclick = () => {
  if (!confirmNoteDiscard()) return;
  leaveGallery();
  const options = MODULES.map(item => `<button class="profile-option" data-module="${esc(item[0])}"><span class="quick-add-icon">${appIcon(item[1])}</span><span>${esc(item[0])}</span></button>`).join("");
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
      } else if (button.dataset.module === "Dokumen") {
        void openDocuments().then(() => {
          if (activeModule === "Dokumen") void openDocumentUpload();
        });
      } else if (button.dataset.module === "Kontak") {
        void openContacts().then(() => {
          if (activeModule === "Kontak") void editContact();
        });
      } else if (button.dataset.module === "Pohon Keluarga") {
        void openFamilyTree().then(() => {
          if (activeModule === "Pohon Keluarga") void editFamilyMember();
        });
      } else if (button.dataset.module === "Utang") {
        void openDebts().then(() => {
          if (activeModule === "Utang") void editDebt();
        });
      } else if (button.dataset.module === "Piutang") {
        void openReceivables().then(() => {
          if (activeModule === "Piutang") void editReceivable();
        });
      } else if (button.dataset.module === "Kalkulator") {
        void openCalculator().then(() => {
          if (activeModule === "Kalkulator") document.getElementById("calculatorExpression")?.focus();
        });
      } else if (button.dataset.module === "Catatan") {
        void openNotes({ newNote: true });
      } else if (button.dataset.module === "Jadwal") {
        void openSchedule({ newSchedule: true });
      } else if (button.dataset.module === "AKIRA Studio") {
        void openStudio({ quickAdd: true });
      } else if (button.dataset.module === "Portofolio") {
        void openPortfolio({ newItem: true });
      } else if (button.dataset.module === "Galeri") {
        void openGallery();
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
document.addEventListener("click", event => {
  const target = event.target;
  const homeButton = target instanceof Element ? target.closest('[data-tab="home"]') : null;
  if (!homeButton) return;
  event.preventDefault();
  showHome();
}, true);
document.querySelector('[data-tab="profile"]').onclick = profile;

function profile() {
  if (!confirmNoteDiscard()) return;
  leaveGallery();
  clearContactListUrls();
  clearFamilyTreePhotoUrls();
  document.getElementById("main").classList.add("hidden");
  const view = document.getElementById("view");
  view.classList.remove("hidden");
  view.innerHTML = `<div class="view-title"><button class="back" id="profileBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Profil & Pengaturan</h1></div>
    <div class="card"><h2>AKIRA LIFE</h2><p class="muted">Ruang pribadi untuk mengelola kehidupan sehari-hari.</p></div>
    <div class="profile-grid">
      <button class="profile-option" id="themeToggle"><span class="profile-option-icon tone-theme">${profileIcon("theme")}</span><span class="profile-option-copy"><strong>Tema</strong><small>Ganti Light / Dark Mode</small></span></button>
      <button class="profile-option" id="backupProfile"><span class="profile-option-icon tone-backup">${profileIcon("backup")}</span><span class="profile-option-copy"><strong>Backup terenkripsi</strong><small>Ekspor seluruh database dan media</small></span></button>
      <button class="profile-option" id="restoreProfile"><span class="profile-option-icon tone-restore">${profileIcon("restore")}</span><span class="profile-option-copy"><strong>Pulihkan data</strong><small>Impor backup AKIRA LIFE atau JSON lama</small></span></button>
      <button class="profile-option" id="backupUniversalProfile"><span class="profile-option-icon tone-archive">${profileIcon("archive")}</span><span class="profile-option-copy"><strong>Backup ZIP universal</strong><small>Arsip standar berisi JSON dan media asli</small></span></button>
      <button class="profile-option" id="restoreUniversalProfile"><span class="profile-option-icon tone-restore">${profileIcon("restore")}</span><span class="profile-option-copy"><strong>Pulihkan ZIP universal</strong><small>Validasi lalu pulihkan seluruh database</small></span></button>
      <button class="profile-option" id="editName"><span class="profile-option-icon tone-user">${profileIcon("user")}</span><span class="profile-option-copy"><strong>Nama pengguna</strong><small>Atur sapaan beranda</small></span></button>
      <button class="profile-option" id="lockVault"><span class="profile-option-icon tone-lock">${profileIcon("lock")}</span><span class="profile-option-copy"><strong>Kunci Personal Vault</strong><small>Kunci dan kosongkan data vault dari tampilan</small></span></button>
      <button class="profile-option" id="recoverVault"><span class="profile-option-icon tone-key">${profileIcon("key")}</span><span class="profile-option-copy"><strong>Pulihkan akses Vault</strong><small>Ganti kata sandi menggunakan kunci pemulihan</small></span></button>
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
  document.getElementById("backupUniversalProfile").onclick = () => void exportUniversalBackup();
  document.getElementById("restoreUniversalProfile").onclick = () => document.getElementById("restoreZipFile").click();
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

async function exportUniversalBackup() {
  if (!universalBackupService) { toast("Layanan backup ZIP belum tersedia."); return; }
  const password = await requestSecret("Buat ZIP AES-256", "Kata sandi ZIP (minimal 12 karakter)", { confirmation: true, minLength: 12 });
  if (password === null) return;
  try {
    const snapshot = await storage.backup.snapshot();
    const hasGallery = snapshot.media.some(item => item.gallery?.encrypted);
    let galleryPassword = "";
    if (hasGallery) {
      galleryPassword = await requestSecret("Buka kunci media Galeri", "Kata sandi Galeri");
      if (galleryPassword === null) return;
    }
    const vaultStatus = await storage.vault.status();
    let vaultRecords = [];
    if (vaultStatus.configured) {
      if (!await ensureVaultUnlocked()) return;
      vaultRecords = await storage.records.list("Data Pribadi");
    }
    const { blob, manifest } = await universalBackupService.exportZip({ password, galleryPassword, vaultRecords });
    const url = URL.createObjectURL(blob), anchor = document.createElement("a");
    const stamp = new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-");
    anchor.href = url; anchor.download = `AKIRA_LIFE_STANDALONE_AES256_${stamp}.zip`; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast(`ZIP AES-256 berhasil dibuat: ${manifest.files.length} file, ${manifest.encryptedGalleryMediaExportedDecrypted} media Galeri.`);
  } catch (error) { reportError(error); }
}

async function restoreUniversalBackup(event) {
  const input = event.target, file = input.files[0];
  if (!file) return;
  try {
    if (!fullBackupService) throw new Error("Layanan restore backup lengkap belum tersedia.");
    const password = await requestSecret("Pulihkan backup lengkap", "Kata sandi backup");
    if (password === null) return;
    const prepared = await fullBackupService.prepareRestore(file, password);
    if (!confirm(`Backup valid. Berisi ${prepared.recordCount} record dan ${prepared.mediaCount} media. Seluruh data AKIRA LIFE di perangkat ini akan diganti. Lanjutkan?`)) return;
    leaveGallery();
    await storage.backup.restore(prepared.snapshot);
    await reloadState();
    toast("Backup lengkap berhasil dipulihkan. Data Vault dan Gallery tetap terenkripsi.");
  } catch (error) { reportError(error); }
  finally { input.value = ""; }
}

document.getElementById("backupBtn").onclick = backup;
document.getElementById("restoreBtn").onclick = () => document.getElementById("restoreFile").click();
document.getElementById("restoreFile").onchange = event => void restore(event);
document.getElementById("backupZipBtn").onclick = () => void exportUniversalBackup();
document.getElementById("restoreZipBtn").onclick = () => document.getElementById("restoreZipFile").click();
document.getElementById("restoreZipFile").onchange = event => void restoreUniversalBackup(event);
document.querySelector('[data-tab="activity"]').onclick = () => void openModule("Aktivitas");
document.querySelector('[data-tab="search"]').onclick = () => {
  if (!confirmNoteDiscard()) return;
  leaveGallery();
  clearContactListUrls();
  clearFamilyTreePhotoUrls();
  clearStudioUrls();
  clearPortfolioUrls();
  document.getElementById("main").classList.add("hidden");
  const view = document.getElementById("view");
  view.classList.remove("hidden");
  view.innerHTML = `<div class="view-title"><button class="back" id="searchBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6M9 12h11"/></svg></button><h1>Pencarian</h1></div><input class="searchbox" id="globalSearch" placeholder="Cari di seluruh AKIRA LIFE..."><div id="searchResults"></div>`;
  document.getElementById("searchBack").onclick = showHome;
  document.getElementById("searchResults").onclick = event => {
    if (!(event.target instanceof Element)) return;
    const result = event.target.closest("[data-global-document]");
    if (result) void openDocuments({ documentId: result.dataset.globalDocument });
    const contact = event.target.closest("[data-global-contact]");
    if (contact) void openContacts({ contactId: contact.dataset.globalContact });
    const familyMember = event.target.closest("[data-global-family-member]");
    if (familyMember) void openFamilyTree({ memberId: familyMember.dataset.globalFamilyMember });
    const debt = event.target.closest("[data-global-debt]");
    if (debt) void openDebts({ debtId: debt.dataset.globalDebt });
    const receivable = event.target.closest("[data-global-receivable]");
    if (receivable) void openReceivables({ receivableId: receivable.dataset.globalReceivable });
    const calculation = event.target.closest("[data-global-calculation]");
    if (calculation) void openCalculator({ tab: "history" });
    const note = event.target.closest("[data-global-note]");
    if (note) void openNotes({ noteId: note.dataset.globalNote });
    const schedule = event.target.closest("[data-global-schedule]");
    if (schedule) void openSchedule({ scheduleId: schedule.dataset.globalSchedule });
    const studio = event.target.closest("[data-global-studio]");
    if (studio) void openStudio({ recordId: studio.dataset.globalStudio });
    const studioBrand = event.target.closest("[data-global-studio-brand]");
    if (studioBrand) void openStudio({ brandId: studioBrand.dataset.globalStudioBrand });
    const portfolio = event.target.closest("[data-global-portfolio]");
    if (portfolio) void openPortfolio({ itemId: portfolio.dataset.globalPortfolio });
    const galleryItem = event.target.closest("[data-global-gallery]");
    if (galleryItem) void openGallery({ mediaId: galleryItem.dataset.globalGallery });
  };
  document.getElementById("globalSearch").oninput = async event => {
    const query = event.target.value;
    const results = document.getElementById("searchResults");
    if (!query.trim()) {
      results.replaceChildren();
      return;
    }
    try {
      const matches = await storage.search(query);
      results.innerHTML = matches.map(item => item.store === "documents"
        ? `<button class="card global-search-document" data-global-document="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Dokumen</small><p class="muted">${esc(item.body || "Buka detail dokumen")}</p></button>`
        : item.store === "contacts"
          ? `<button class="card global-search-document" data-global-contact="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Kontak</small><p class="muted">${esc(item.body || "Buka detail kontak")}</p></button>`
        : item.store === "familyMembers"
          ? `<button class="card global-search-document" data-global-family-member="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Pohon Keluarga</small><p class="muted">${esc(item.body || "Buka detail anggota keluarga")}</p></button>`
        : item.store === "debts"
          ? `<button class="card global-search-document" data-global-debt="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Utang</small><p class="muted">${esc(item.body || "Buka detail utang")}</p></button>`
        : item.store === "receivables"
          ? `<button class="card global-search-document" data-global-receivable="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Piutang</small><p class="muted">${esc(item.body || "Buka detail piutang")}</p></button>`
        : item.store === "calculations"
          ? `<button class="card global-search-document" data-global-calculation="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Kalkulator</small><p class="muted">${esc(item.body || "Buka riwayat kalkulator")}</p></button>`
        : item.store === "notes"
          ? `<button class="card global-search-document" data-global-note="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Catatan</small><p class="muted">${esc(item.body || "Buka catatan")}</p></button>`
        : item.store === "schedules"
          ? `<button class="card global-search-document" data-global-schedule="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Jadwal</small><p class="muted">${esc(item.body || "Buka jadwal")}</p></button>`
        : item.store === "records" && item.module === "AKIRA Studio"
          ? `<button class="card global-search-document" data-global-studio="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · AKIRA Studio</small><p class="muted">${esc(item.body || "Buka item Studio")}</p></button>`
        : item.store === "brands"
          ? `<button class="card global-search-document" data-global-studio-brand="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Brand / AKIRA Studio</small><p class="muted">${esc(item.body || "Buka workspace brand")}</p></button>`
        : item.store === "portfolioItems"
          ? `<button class="card global-search-document" data-global-portfolio="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Portofolio</small><p class="muted">${esc(item.body || "Buka detail karya")}</p></button>`
        : item.store === "galleryMedia"
          ? `<button class="card global-search-document" data-global-gallery="${esc(item.id)}"><strong>${esc(item.title)}</strong><small class="muted"> · Galeri (terkunci)</small><p class="muted">${esc(item.body || "Buka media Galeri")}</p></button>`
        : item.store === "payments"
          ? ""
        : `<article class="card"><strong>${esc(item.title)}</strong><small class="muted"> · ${esc(item.module || item.store)}</small><p class="muted">${esc(item.body || "")}</p></article>`
      ).join("");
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
window.addEventListener("pagehide", () => {
  lockPersonalVault(false);
  clearStudioUrls();
  clearPortfolioUrls();
  leaveGallery();
});
installBackNavigation();
start();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(error => console.error("Service worker registration failed", error)));
}
