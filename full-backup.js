(() => {
  "use strict";
  const FORMAT = "AKIRA-LIFE-FULL-BACKUP";
  const VERSION = 1;
  const enc = new TextEncoder(), dec = new TextDecoder("utf-8", { fatal: true });
  const crcTable = new Uint32Array(256);
  for (let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;crcTable[n]=c>>>0;}
  const crc32 = b => {let c=0xffffffff;for(const x of b)c=crcTable[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
  const u16=(v,o,n)=>v.setUint16(o,n,true), u32=(v,o,n)=>v.setUint32(o,n>>>0,true);
  const r16=(v,o)=>v.getUint16(o,true), r32=(v,o)=>v.getUint32(o,true);
  const hex = b => [...b].map(x=>x.toString(16).padStart(2,"0")).join("");
  const hash = async b => hex(new Uint8Array(await crypto.subtle.digest("SHA-256",b)));
  const b64 = b => {let s="";for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode(...b.subarray(i,i+0x8000));return btoa(s);};
  const un64 = s => Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function zip(files){
    const local=[],central=[];let offset=0;
    for(const f of files){
      const name=enc.encode(f.path), data=f.bytes;
      if(data.length>0xffffffff||offset>0xffffffff)throw Error("Backup melebihi batas ZIP32 (4 GB). Kurangi ukuran media lalu coba lagi.");
      const crc=crc32(data), l=new Uint8Array(30+name.length),lv=new DataView(l.buffer);
      u32(lv,0,0x04034b50);u16(lv,4,20);u16(lv,6,0x800);u16(lv,8,0);u32(lv,14,crc);u32(lv,18,data.length);u32(lv,22,data.length);u16(lv,26,name.length);l.set(name,30);
      const c=new Uint8Array(46+name.length),cv=new DataView(c.buffer);
      u32(cv,0,0x02014b50);u16(cv,4,0x314);u16(cv,6,20);u16(cv,8,0x800);u32(cv,16,crc);u32(cv,20,data.length);u32(cv,24,data.length);u16(cv,28,name.length);u32(cv,42,offset);c.set(name,46);
      local.push(l,data);central.push(c);offset+=l.length+data.length;
    }
    const cs=central.reduce((n,x)=>n+x.length,0), end=new Uint8Array(22),v=new DataView(end.buffer);
    if(offset>0xffffffff||cs>0xffffffff||files.length>65534)throw Error("Jumlah atau ukuran file melampaui batas ZIP32.");
    u32(v,0,0x06054b50);u16(v,8,files.length);u16(v,10,files.length);u32(v,12,cs);u32(v,16,offset);
    return new Blob([...local,...central,end],{type:"application/zip"});
  }
  async function unzip(blob){
    if(!(blob instanceof Blob)||blob.size<22)throw Error("File backup bukan ZIP valid.");
    const b=new Uint8Array(await blob.arrayBuffer()),v=new DataView(b.buffer);let e=-1;
    for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(r32(v,i)===0x06054b50){e=i;break;}
    if(e<0)throw Error("Struktur ZIP tidak ditemukan.");
    const count=r16(v,e+10),co=r32(v,e+16),cs=r32(v,e+12);if(count===0xffff||co+cs>e)throw Error("ZIP64 atau arsip rusak tidak didukung.");
    const out=new Map();let p=co;
    for(let i=0;i<count;i++){
      if(r32(v,p)!==0x02014b50)throw Error("Directory ZIP rusak.");
      const method=r16(v,p+10),crc=r32(v,p+16),size=r32(v,p+24),nl=r16(v,p+28),el=r16(v,p+30),cl=r16(v,p+32),lo=r32(v,p+42);
      if(method!==0||r32(v,lo)!==0x04034b50)throw Error("Metode ZIP tidak didukung.");
      const lnl=r16(v,lo+26),lel=r16(v,lo+28),start=lo+30+lnl+lel,name=dec.decode(b.subarray(p+46,p+46+nl)),data=b.slice(start,start+size);
      if(data.length!==size||crc32(data)!==crc||out.has(name))throw Error("Isi ZIP rusak atau duplikat: "+name);
      out.set(name,data);p+=46+nl+el+cl;
    }
    return out;
  }
  function create(core){
    async function exportFull(password){
      if(typeof password!=="string"||password.length<12)throw Error("Kata sandi backup minimal 12 karakter.");
      const snapshot=await core.backup.snapshot();core.backup.validateSnapshot(snapshot);
      const media=[];
      for(const item of snapshot.media){const raw=new Uint8Array(await item.blob.arrayBuffer());const {blob,...meta}=item;media.push({...meta,blob:b64(raw)});}
      const payload=enc.encode(JSON.stringify({...snapshot,media}));
      const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
      const material=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]);
      const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
      const cipher=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,payload));
      const sources=[".github/workflows/pages.yml",".gitignore","ARCHITECTURE.md","CHANGELOG.md","DATABASE_SCHEMA.md","DEVELOPMENT_PROGRESS.md","README.md","RECOVERY_GUIDE.md","RECOVERY_KIT.md","TESTING.md","app.js","calculator.js","contacts.js","core.js","debts.js","documents.js","family-tree.js","gallery.js","full-backup.js","index.html","landscape.svg","manifest.webmanifest","notes.js","package.json","package-lock.json","portfolio.js","receivables.js","schedule.js","studio.js","style.css","sw.js","universal-backup.js","vault.js","icon-192.png","icon-512.png","scripts/build.js","tests/universal-backup.test.js"];
      const files=[{path:"private/payload.aes",bytes:cipher}];const sourceIndex=[];
      for(const path of sources){const response=await fetch(new URL("./recovery-source/"+path,document.baseURI));if(!response.ok)throw Error("Source recovery tidak tersedia: "+path+" ("+response.status+"). Jalankan build/deploy terbaru.");const bytes=new Uint8Array(await response.arrayBuffer());files.push({path:"recovery-source/"+path,bytes});sourceIndex.push({path,size:bytes.length,sha256:await hash(bytes)});}
      const manifest={format:FORMAT,version:VERSION,createdAt:new Date().toISOString(),encryption:{algorithm:"AES-256-GCM",kdf:"PBKDF2-SHA-256",iterations:600000,salt:b64(salt),iv:b64(iv)},payload:{path:"private/payload.aes",size:cipher.length,sha256:await hash(cipher)},source:sourceIndex,recordCount:Object.values(snapshot.stores).reduce((n,a)=>n+a.length,0),mediaCount:snapshot.media.length,databaseVersion:snapshot.dbVersion};
      files.push({path:"manifest.json",bytes:enc.encode(JSON.stringify(manifest,null,2))});
      files.push({path:"README.txt",bytes:enc.encode("AKIRA LIFE FULL BACKUP\n\nPrivate data and all media are encrypted in private/payload.aes using AES-256-GCM. Source code, PWA assets, tests, workflows and recovery documentation are included under recovery-source/. Keep the password safe; without it private data cannot be restored. Gallery media and Personal Vault remain encrypted internally as well.\n")});
      const blob=await zip(files);const verify=await unzip(blob);if(!verify.has("private/payload.aes")||await hash(verify.get("private/payload.aes"))!==manifest.payload.sha256)throw Error("Verifikasi ZIP hasil backup gagal.");
      for(const item of sourceIndex){const data=verify.get("recovery-source/"+item.path);if(!data||await hash(data)!==item.sha256)throw Error("Verifikasi source gagal: "+item.path);}
      return {blob,manifest};
    }
    async function prepareRestore(blob,password){
      const files=await unzip(blob),mBytes=files.get("manifest.json");if(!mBytes)throw Error("Manifest backup tidak ada.");
      const m=JSON.parse(dec.decode(mBytes));if(m.format!==FORMAT||m.version!==VERSION||m.encryption?.algorithm!=="AES-256-GCM"||m.encryption?.kdf!=="PBKDF2-SHA-256")throw Error("Format backup tidak didukung.");
      const cipher=files.get(m.payload.path);if(!cipher||cipher.length!==m.payload.size||await hash(cipher)!==m.payload.sha256)throw Error("Payload backup rusak.");
      const material=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]);
      const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:un64(m.encryption.salt),iterations:m.encryption.iterations,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["decrypt"]);
      let plain;try{plain=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:un64(m.encryption.iv)},key,cipher));}catch{throw Error("Kata sandi backup salah atau data terenkripsi rusak.");}
      const raw=JSON.parse(dec.decode(plain));for(const item of raw.media)item.blob=new Blob([un64(item.blob)],{type:item.mimeType});
      const snapshot={...raw,media:raw.media};core.backup.validateSnapshot(snapshot);
      for(const item of m.source||[]){const data=files.get("recovery-source/"+item.path);if(!data||data.length!==item.size||await hash(data)!==item.sha256)throw Error("Validasi source gagal: "+item.path);}
      return {snapshot,recordCount:Object.values(snapshot.stores).reduce((n,a)=>n+a.length,0),mediaCount:snapshot.media.length,manifest:m};
    }
    return Object.freeze({exportFull,prepareRestore,FORMAT,VERSION});
  }
  globalThis.AkiraFullBackup=Object.freeze({create});
})();