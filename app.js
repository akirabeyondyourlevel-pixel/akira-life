const MODULES=[
 ["Data Pribadi","♙"],["Dokumen","▤"],["Kontak","♧"],["Pohon Keluarga","♣"],
 ["Utang","▤"],["Piutang","▣"],["Kalkulator","⌗"],["Catatan","▧"],
 ["Jadwal","▦"],["AKIRA Studio","✧"],["Portofolio","▱"],["Galeri","▧"]
];
const KEY="akira-life-lite-v1";
const blank=()=>({records:{},settings:{name:"",banner:"default",hidden:[],order:MODULES.map(x=>x[0]),dark:false},activity:[]});
let db=load();
function load(){try{return {...blank(),...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return blank()}}
function save(){localStorage.setItem(KEY,JSON.stringify(db));renderHome()}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(s){const t=document.getElementById("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function dateLabel(){return new Intl.DateTimeFormat("id-ID",{weekday:"long",day:"numeric",month:"short",year:"numeric"}).format(new Date())}
document.getElementById("today").textContent=dateLabel();
document.getElementById("summaryDate").textContent=new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short"}).format(new Date());
document.getElementById("greeting").textContent="Halo"+(db.settings.name?", "+db.settings.name:"")+" 👋";
if(db.settings.dark)document.body.classList.add("dark");
function allRecords(){return Object.entries(db.records).flatMap(([m,arr])=>(arr||[]).map(x=>({...x,module:m})))}
function renderHome(){
 const grid=document.getElementById("moduleGrid");grid.innerHTML="";
 const order=db.settings.order||MODULES.map(x=>x[0]);
 order.filter(n=>!db.settings.hidden.includes(n)).forEach(n=>{const item=MODULES.find(x=>x[0]===n);if(!item)return;const b=document.createElement("button");b.className="module";b.innerHTML=`<span class="module-icon">${item[1]}</span><span>${esc(n)}</span>`;b.onclick=()=>openModule(n);grid.append(b)});
 const today=new Date().toISOString().slice(0,10);
 document.getElementById("scheduleCount").textContent=(db.records.Jadwal||[]).filter(x=>x.date===today).length;
 document.getElementById("reminderCount").textContent=(db.records.Pengingat||[]).filter(x=>x.date===today).length;
 document.getElementById("debtCount").textContent=(db.records.Utang||[]).filter(x=>x.status!=="Lunas").length;
 const recent=allRecords().sort((a,b)=>b.created-a.created).slice(0,4);
 document.getElementById("recentList").innerHTML=recent.length?recent.map(x=>`<div class="recent-item"><div><strong>${esc(x.title)}</strong><small>${esc(x.module)} · ${new Date(x.created).toLocaleDateString("id-ID")}</small></div></div>`).join(""):'<div class="empty">Belum ada aktivitas. Mulai tambahkan data.</div>';
}
renderHome();
function showHome(){document.getElementById("main").classList.remove("hidden");document.getElementById("view").classList.add("hidden");document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.tab==="home"))}
function openModule(name){
 document.getElementById("main").classList.add("hidden");const v=document.getElementById("view");v.classList.remove("hidden");
 document.querySelectorAll(".nav-item").forEach(x=>x.classList.remove("active"));
 const rows=db.records[name]||[];
 v.innerHTML=`<div class="view-title"><button class="back" id="backHome">←</button><h1>${esc(name)}</h1></div>
 <div class="action-row"><input class="searchbox" id="moduleSearch" placeholder="Cari ${esc(name.toLowerCase())}..."><button class="primary" id="addRecord">＋ Tambah</button></div>
 <div id="recordsList">${recordMarkup(rows,name)}</div>`;
 document.getElementById("backHome").onclick=showHome;
 document.getElementById("addRecord").onclick=()=>editRecord(name);
 const recordsList=document.getElementById("recordsList");
 recordsList.onclick=e=>{if(!(e.target instanceof Element))return;const button=e.target.closest("[data-record-action]");if(!button)return;const id=button.dataset.recordId;if(button.dataset.recordAction==="edit")editRecord(name,id);if(button.dataset.recordAction==="delete")deleteRecord(name,id)};
 document.getElementById("moduleSearch").oninput=e=>{const q=e.target.value.toLowerCase();recordsList.innerHTML=recordMarkup((db.records[name]||[]).filter(x=>(x.title+" "+(x.body||"")).toLowerCase().includes(q)),name)};
}
function recordMarkup(rows,name){if(!rows.length)return '<div class="card empty">Belum ada data. Tekan Tambah untuk membuat catatan pertama.</div>';return rows.map(r=>`<article class="card record"><div><strong>${esc(r.title)}</strong><small>${esc(r.body||"")}${r.date?" · "+esc(r.date):""}${r.amount?" · Rp "+Number(r.amount).toLocaleString("id-ID"):""}</small></div><div class="record-actions"><button class="mini" data-record-action="edit" data-record-id="${esc(r.id)}">Edit</button><button class="mini danger" data-record-action="delete" data-record-id="${esc(r.id)}">Hapus</button></div></article>`).join("")}
function editRecord(name,id){
 const old=(db.records[name]||[]).find(x=>x.id===id)||{};
 document.getElementById("modalTitle").textContent=old.id?"Edit data":"Tambah "+name;
 document.getElementById("modalBody").innerHTML=`<form id="recordForm">
 <div class="field"><label>Judul / Nama</label><input name="title" required maxlength="120" value="${esc(old.title||"")}" placeholder="Masukkan judul atau nama"></div>
 <div class="field"><label>Detail / Catatan</label><textarea name="body" placeholder="Tambahkan informasi">${esc(old.body||"")}</textarea></div>
 <div class="field"><label>Tanggal (opsional)</label><input type="date" name="date" value="${esc(old.date||"")}"></div>
 <div class="field"><label>Nominal (opsional)</label><input type="number" min="0" name="amount" value="${esc(old.amount||"")}" placeholder="0"></div>
 <div class="field"><label>Status</label><select name="status"><option ${old.status!=="Lunas"?"selected":""}>Belum Lunas</option><option ${old.status==="Lunas"?"selected":""}>Lunas</option></select></div>
 <button class="primary" style="width:100%;margin-top:8px">Simpan</button></form>`;
 openModal();document.getElementById("recordForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);const row={id:old.id||crypto.randomUUID(),title:f.get("title").trim(),body:f.get("body").trim(),date:f.get("date"),amount:f.get("amount"),status:f.get("status"),created:old.created||Date.now()};db.records[name]=db.records[name]||[];if(old.id)db.records[name]=db.records[name].map(x=>x.id===old.id?row:x);else db.records[name].unshift(row);db.activity.unshift({title:row.title,module:name,created:Date.now()});save();closeModal();openModule(name);toast("Data berhasil disimpan")};
}
function deleteRecord(name,id){if(!confirm("Hapus data ini secara permanen?"))return;db.records[name]=(db.records[name]||[]).filter(x=>x.id!==id);save();openModule(name);toast("Data dihapus")}
function openModal(){document.getElementById("modal").classList.remove("hidden")}
function closeModal(){document.getElementById("modal").classList.add("hidden")}
document.getElementById("closeModal").onclick=closeModal;
document.getElementById("modal").onclick=e=>{if(e.target.id==="modal")closeModal()};
document.getElementById("quickAdd").onclick=()=>{const opts=MODULES.map(x=>`<button class="profile-option" data-module="${esc(x[0])}">${x[1]} ${esc(x[0])}</button>`).join("");document.getElementById("modalTitle").textContent="Tambah ke menu";document.getElementById("modalBody").innerHTML=`<div class="profile-grid">${opts}</div>`;openModal();document.querySelectorAll("[data-module]").forEach(b=>b.onclick=()=>{closeModal();editRecord(b.dataset.module)})};
document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openModule(b.dataset.open));
document.getElementById("backupBtn").onclick=backup;
document.getElementById("restoreBtn").onclick=()=>document.getElementById("restoreFile").click();
document.getElementById("restoreFile").onchange=restore;
function backup(){const blob=new Blob([JSON.stringify({...db,backupVersion:1,backupDate:new Date().toISOString()},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="akira-life-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(a.href);toast("File cadangan dibuat")}
function isPlainObject(value){return value!==null&&typeof value==="object"&&!Array.isArray(value)}
function validateBackup(data){
 if(!isPlainObject(data)||(data.backupVersion!==undefined&&data.backupVersion!==1)||!isPlainObject(data.records)||!isPlainObject(data.settings))return null;
 const records={};
 for(const [module,rows] of Object.entries(data.records)){
  if(!module||module.length>80||["__proto__","constructor","prototype"].includes(module)||!Array.isArray(rows))return null;
  const ids=new Set();
  records[module]=[];
  for(const row of rows){
   if(!isPlainObject(row)||typeof row.id!=="string"||!row.id||row.id.length>200||ids.has(row.id)||typeof row.title!=="string"||row.title.length>120)return null;
   if(row.body!==undefined&&typeof row.body!=="string")return null;
   if(row.date!==undefined&&typeof row.date!=="string")return null;
   if(row.amount!==undefined&&typeof row.amount!=="string"&&typeof row.amount!=="number")return null;
   if(row.status!==undefined&&typeof row.status!=="string")return null;
   if(row.created!==undefined&&(typeof row.created!=="number"||!Number.isFinite(row.created)))return null;
   ids.add(row.id);
   records[module].push({id:row.id,title:row.title,body:row.body||"",date:row.date||"",amount:row.amount??"",status:row.status||"Belum Lunas",created:row.created??0});
  }
 }
 const settings=data.settings;
 if(settings.name!==undefined&&typeof settings.name!=="string")return null;
 if(settings.banner!==undefined&&typeof settings.banner!=="string")return null;
 if(settings.dark!==undefined&&typeof settings.dark!=="boolean")return null;
 if(settings.hidden!==undefined&&(!Array.isArray(settings.hidden)||settings.hidden.some(x=>typeof x!=="string")))return null;
 if(settings.order!==undefined&&(!Array.isArray(settings.order)||settings.order.some(x=>typeof x!=="string")))return null;
 if(data.activity!==undefined&&(!Array.isArray(data.activity)||data.activity.some(x=>!isPlainObject(x)||typeof x.title!=="string"||typeof x.module!=="string"||(x.created!==undefined&&(typeof x.created!=="number"||!Number.isFinite(x.created))))))return null;
 return {...blank(),records,settings:{name:settings.name||"",banner:settings.banner||"default",hidden:settings.hidden||[],order:settings.order||MODULES.map(x=>x[0]),dark:settings.dark||false},activity:(data.activity||[]).map(x=>({title:x.title,module:x.module,created:x.created??0}))};
}
function restore(e){
 const input=e.target,file=input.files[0];if(!file)return;
 const reader=new FileReader();
 reader.onload=()=>{
  let restored;
  try{const source=reader.result;if(typeof source!=="string")throw new Error("Backup is not text");restored=validateBackup(JSON.parse(source));if(!restored)throw new Error("Backup schema is invalid")}
  catch(error){console.error("Backup validation failed",error);toast("File cadangan tidak valid");input.value="";return}
  if(!confirm("Pulihkan cadangan? Data saat ini akan diganti.")){input.value="";return}
  const previous=db;db=restored;
  try{save();toast("Cadangan berhasil dipulihkan")}
  catch(error){db=previous;console.error("Backup restore failed",error);toast("Pemulihan gagal menyimpan data")}
  input.value="";
 };
 reader.onerror=()=>{console.error("Backup file could not be read",reader.error);toast("File cadangan tidak dapat dibaca");input.value=""};
 reader.readAsText(file);
}
document.getElementById("customizeBtn").onclick=customize;
function customize(){document.getElementById("modalTitle").textContent="Atur Beranda";document.getElementById("modalBody").innerHTML=`<div class="field"><label>Nama sapaan</label><input id="nameSetting" value="${esc(db.settings.name)}" placeholder="Nama kamu"></div><p class="muted">Pilih menu yang ingin ditampilkan.</p>${MODULES.map(x=>`<label style="display:flex;gap:10px;padding:9px 0"><input type="checkbox" data-visible="${esc(x[0])}" ${!db.settings.hidden.includes(x[0])?"checked":""}> ${esc(x[0])}</label>`).join("")}<button class="primary" id="saveCustomize" style="width:100%;margin-top:15px">Simpan pengaturan</button>`;openModal();document.getElementById("saveCustomize").onclick=()=>{db.settings.name=document.getElementById("nameSetting").value;db.settings.hidden=[...document.querySelectorAll("[data-visible]:not(:checked)")].map(x=>x.dataset.visible);save();document.getElementById("greeting").textContent="Halo"+(db.settings.name?", "+db.settings.name:"")+" 👋";closeModal();toast("Beranda diperbarui")}}
document.getElementById("profileBtn").onclick=profile;
document.querySelector('[data-tab="profile"]').onclick=profile;
function profile(){document.getElementById("main").classList.add("hidden");const v=document.getElementById("view");v.classList.remove("hidden");v.innerHTML=`<div class="view-title"><button class="back" id="profileBack">←</button><h1>Profil & Pengaturan</h1></div><div class="card"><h2>AKIRA LIFE</h2><p class="muted">Ruang pribadi untuk mengelola kehidupan sehari-hari.</p></div><div class="profile-grid"><button class="profile-option" id="themeToggle"><strong>☼ Tema</strong><small>Ganti Light / Dark Mode</small></button><button class="profile-option" id="backupProfile"><strong>⇧ Cadangkan data</strong><small>Ekspor file backup</small></button><button class="profile-option" id="restoreProfile"><strong>↧ Pulihkan data</strong><small>Impor file backup</small></button><button class="profile-option" id="editName"><strong>♙ Nama pengguna</strong><small>Atur sapaan beranda</small></button></div><div class="card"><h2>Penyimpanan</h2><p class="muted">Data tersimpan di browser/perangkat ini. Cadangkan secara berkala agar tidak hilang saat data browser dihapus atau perangkat berganti.</p></div>`;document.getElementById("profileBack").onclick=showHome;document.getElementById("themeToggle").onclick=()=>{document.body.classList.toggle("dark");db.settings.dark=document.body.classList.contains("dark");save()};document.getElementById("backupProfile").onclick=backup;document.getElementById("restoreProfile").onclick=()=>document.getElementById("restoreFile").click();document.getElementById("editName").onclick=customize}
document.querySelector('[data-tab="activity"]').onclick=()=>openModule("Aktivitas");
document.querySelector('[data-tab="search"]').onclick=()=>{document.getElementById("main").classList.add("hidden");const v=document.getElementById("view");v.classList.remove("hidden");v.innerHTML=`<div class="view-title"><button class="back" id="searchBack">←</button><h1>Pencarian</h1></div><input class="searchbox" id="globalSearch" placeholder="Cari di seluruh AKIRA LIFE..."><div id="searchResults"></div>`;document.getElementById("searchBack").onclick=showHome;document.getElementById("globalSearch").oninput=e=>{const q=e.target.value.toLowerCase();const found=allRecords().filter(x=>(x.title+" "+(x.body||"")+" "+x.module).toLowerCase().includes(q));document.getElementById("searchResults").innerHTML=found.map(x=>`<article class="card"><strong>${esc(x.title)}</strong><small class="muted"> · ${esc(x.module)}</small><p class="muted">${esc(x.body||"")}</p></article>`).join("")}}
document.querySelectorAll(".nav-item").forEach(b=>{if(b.dataset.tab!=="home"&&b.dataset.tab!=="activity"&&b.dataset.tab!=="search"&&b.dataset.tab!=="profile")b.onclick=showHome});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(error=>console.error("Service worker registration failed",error)));
