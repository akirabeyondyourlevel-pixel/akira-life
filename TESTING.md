# Pengujian AKIRA LIFE

## Menjalankan test

```sh
npm install
npm test
node --check core.js
node --check vault.js
node --check documents.js
node --check contacts.js
node --check family-tree.js
node --check debts.js
node --check receivables.js
node --check calculator.js
node --check notes.js
node --check schedule.js
node --check studio.js
node --check portfolio.js
node --check gallery.js
node --check universal-backup.js
node --check app.js
node --check sw.js
node --check scripts/build.js
```

`fake-indexeddb` adalah dependency dev-only untuk Node; file aplikasi tidak mengimpor library tersebut. Tidak ada backend atau CDN pada test maupun runtime.

## Cakupan otomatis

`tests/core.test.js` menguji:

- Migrasi legacy dan idempotensi marker.
- Enkripsi record Data Pribadi, ketiadaan field plaintext di IndexedDB, lock/unlock, recovery key, dan reset kata sandi.
- CRUD records, contacts, media Blob; hubungan family, folder, brand, dan pembayaran; penolakan siklus/relasi yatim.
- Backup biner terenkripsi mencakup store, Vault, settings, dan media; restore berhasil, kata sandi salah, ciphertext rusak, struktur invalid, dan kegagalan `put` di dalam transaksi restore tanpa menghapus state sebelumnya.
- Pembacaan ulang setelah menutup dan membuka koneksi IndexedDB.

`tests/vault.test.js` menguji kategori bawaan, migrasi record Vault lama, kategori/jenis kustom, validasi, tambah/edit/hapus, favorit, pencarian, copy formatting, akses saat terkunci, penyimpanan ciphertext tanpa plaintext, serta backup/restore data Vault.

`tests/documents.test.js` menguji upload dan Blob/metadata, validasi format rusak/tidak didukung, preview, rename, pindah, kategori/folder, sorting/pencarian global, penanganan quota, delete, persistence setelah reopen, serta backup/restore isi file.

`tests/contacts.test.js` menguji tambah/edit/hapus, validasi dan duplikat nomor/email, pencarian/filter/sort, kategori, favorit, tautan telepon/WhatsApp/email, foto Blob beserta owner/reference, penghapusan foto, penanganan quota, persistence setelah reopen, serta backup/restore metadata dan isi foto.

`tests/family-tree.test.js` menguji CRUD anggota dan status/tanggal, foto Blob dan penghapusan foto, orang tua/anak/pasangan dua arah, pengeditan/penghapusan relasi, duplikat, self-link, siklus leluhur, larangan pasangan leluhur/keturunan atau saudara, hubungan saudara/kakek-nenek turunan, layout generasi/spouse, penghapusan anggota beserta relasi/media, persistence setelah reopen, pencarian global, dan backup/restore.

`tests/debts.test.js` menguji CRUD utang, pembayaran sebagian/penuh dan konkurensi, validasi tanggal/nominal serta larangan membayar melebihi sisa, total/status/saldo, dashboard jatuh tempo, filter/sort/pencarian, riwayat pembayaran persisten, penghapusan utang dengan relasi pembayaran, dan backup/restore.

`tests/receivables.test.js` menguji CRUD piutang, validasi nominal/tanggal, pembayaran sebagian/penuh/berlebih, antrean pembayaran dari beberapa service, total/status/saldo, dashboard jatuh tempo, filter/sort/pencarian, relasi ID, riwayat setelah reopen, serta backup/restore.

`tests/calculator.test.js` menguji parser tanpa dynamic execution, prioritas/kurung/persentase/desimal/negatif, pembagian nol dan sintaks rusak, seluruh kalkulasi keuangan, semua kategori dan pembulatan konversi termasuk kurs manual, validasi suhu, riwayat CRUD, persistence, pencarian, serta backup/restore.

`tests/notes.test.js` menguji CRUD, pelestarian isi multiline, kategori/folder dan perlindungan relasi, pencarian, filter, sorting, pin/favorit, validasi, perubahan draft tersimpan/kotor, pencarian Core global, persistence setelah reopen, serta backup/restore.

`tests/schedule.test.js` menguji CRUD/edit/delete, kalender 42 hari dan navigasi bulan, recurrence harian/mingguan/bulanan/tahunan/interval khusus, filter tanggal/kategori/status, pencarian, urutan waktu/terbaru/terlama, status selesai per occurrence, deteksi bentrok, jendela pengingat, mode notifikasi/fallback dan permintaan izin eksplisit, persistence, serta backup/restore.

`tests/studio.test.js` menguji CRUD workspace/proyek/tugas/catatan/aset, arsip dan aktivasi kembali, validasi relasi brand/proyek berdasarkan ID, isolasi data antar-workspace, pencarian/filter/sorting, progres proyek dari tugas, deadline terlambat/akan datang, sinkronisasi pengingat Schedule, logo dan lampiran Blob beserta relasi/penghapusan aman, persistence, pencarian global, statistik aktivitas, serta backup/restore.

`tests/portfolio.test.js` menguji CRUD karya, validasi tanggal/tautan/status, kategori dan rename, tag/pencarian/filter/sorting, favorit/pin, cover dan lampiran Blob, validasi signature/format, referensi media Core, hubungan ID brand/proyek dan larangan hapus proyek yang tertaut, statistik dashboard, persistence setelah reopen, pencarian global, serta backup/restore metadata dan Blob.

`tests/gallery.test.js` menguji passphrase alfanumerik, AES-GCM Blob foto/video, unlock/lock, perubahan sandi dan re-enkripsi, format rusak, favorit, album multi-relasi, pencarian global, penghapusan media/album, persistence, dan pelaporan quota.

`tests/universal-backup.test.js` menguji arsip ZIP standar, isi dan dokumentasi recovery kit, dekripsi Gallery saat ekspor, hash/ukuran/media/relasi, restore Core atomik, re-enkripsi Gallery, penolakan sandi salah dan file rusak.

`tests/pwa.test.js` memeriksa URL manifest/aset pada subpath GitHub Pages dan mensimulasikan install/activate/fallback navigasi service worker.

## Hasil Modul 12

Node.js v24.22.2: **28 test lulus, 0 gagal** pada GitHub Actions workflow #18, mencakup Modul 1–12, PWA, dan 3 regression test sumber UI kalkulator mobile (input tanpa keyboard sistem, layout viewport mobile, serta fokus keypad). `npm run build` lulus dan menghasilkan 27 aset statis.

## Batas pengujian

Lingkungan pengerjaan tidak memiliki browser Chromium/Firefox dan tidak menyediakan IndexedDB native untuk Node. Karena itu IndexedDB diuji dengan `fake-indexeddb` (emulasi API), Web Crypto berjalan melalui implementasi Node, dan service worker diuji dengan harness event di Node. Installability Chrome Android, interaksi DOM nyata, kuota browser, IndexedDB native setelah proses/browser ditutup, dan mode offline fisik **belum diverifikasi di browser**. GitHub Actions workflow #18 (run ID `52863852506`) berhasil pada seluruh tahap build, test, upload artifact, dan deploy untuk commit `0c1adb5f04e2250370b330f1515b1daa808b5f96`. Akses langsung URL Pages dari alat pemeriksaan belum berhasil, jadi konten publik belum dicocokkan secara independen terhadap commit tersebut.

Sebelum rilis, jalankan checklist browser HTTPS/localhost pada perangkat nyata: migrasi localStorage yang berisi Vault, reload dan unlock, CRUD, media, ekspor/impor backup, tutup-buka browser, salah kata sandi/file rusak, mode offline, install, dan pembaruan service worker.
