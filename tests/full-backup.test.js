import test from "node:test";
import assert from "node:assert/strict";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";
import { webcrypto } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

globalThis.indexedDB=indexedDB;globalThis.IDBKeyRange=IDBKeyRange;globalThis.crypto=webcrypto;
globalThis.document={baseURI:new URL("../",import.meta.url).href};
globalThis.fetch=async url=>new Response(await readFile(fileURLToPath(url)).catch(()=>new TextEncoder().encode("recovery source fixture")),{status:200});
await import("../core.js");await import("../full-backup.js");
const core=globalThis.AkiraCore,service=globalThis.AkiraFullBackup.create(core);

test("full backup encrypts all database and media, validates password and restores",async()=>{
 await core.open();await core.migrateLegacy(null);
 await core.entities.put("contacts",{id:"full-contact",name:"Private backup contact"});
 await core.media.put(new Blob(["private media payload"],{type:"text/plain"}),{id:"full-media",name:"private.txt",ownerStore:"contacts",ownerId:"full-contact"});
 await core.records.put({id:"full-note",module:"Catatan",title:"Confidential title",body:"Confidential body",created:1});
 const {blob,manifest}=await service.exportFull("CorrectHorseBattery1!");
 assert.equal(manifest.mediaCount,1);assert.ok(blob.size>500);
 const bytes=new Uint8Array(await blob.arrayBuffer());
 assert.equal(new TextDecoder().decode(bytes).includes("Confidential body"),false);
 const prepared=await service.prepareRestore(blob,"CorrectHorseBattery1!");
 assert.equal(prepared.recordCount,manifest.recordCount);assert.equal(prepared.mediaCount,1);
 assert.equal(prepared.snapshot.stores.records.find(x=>x.id==="full-note").body,"Confidential body");
 await assert.rejects(service.prepareRestore(blob,"WrongPassword123!"),/Kata sandi backup salah/);
 await core.records.put({id:"full-note",module:"Catatan",title:"Changed",body:"changed",created:1});
 await core.backup.restore(prepared.snapshot);
 assert.equal((await core.records.get("full-note")).body,"Confidential body");
 assert.equal(await (await core.media.get("full-media")).blob.text(),"private media payload");
 core.close();
});
