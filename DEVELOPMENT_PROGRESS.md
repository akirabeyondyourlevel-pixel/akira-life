# AKIRA LIFE — Progres Pengembangan

## Status saat ini: Modul 1 — Personal Vault

- [x] Branch kerja `akira-life-development`; checkpoint awal dan tahap persiapan tetap tersedia.
- [x] IndexedDB berversi, object store modul, indeks, transaksi, migrasi localStorage satu kali.
- [x] Migrasi record Data Pribadi langsung ke ciphertext; salinan legacy dihapus hanya setelah sukses.
- [x] AES-GCM-256, PBKDF2-SHA-256, penguncian sesi, recovery key, dan reset kata sandi lewat recovery.
- [x] API bersama records, entities, media Blob, settings, activity, search, dan backup.
- [x] Relasi dasar, pembayaran, folder, media owner, serta perlindungan penghapusan.
- [x] Backup biner mandiri terenkripsi per chunk; restore tervalidasi dan atomik, termasuk media.
- [x] UI lama diarahkan ke IndexedDB; backup baru terenkripsi dan JSON lama hanya diimpor sebagai legacy.
- [x] Vault dengan 10 kategori bawaan, kategori/jenis kustom, dan form yang menyesuaikan field.
- [x] CRUD, detail, pencarian kategori/field, favorit, salin informasi, kunci, dan buka dengan autentikasi passphrase lokal.
- [x] Record serta konfigurasi Vault dienkripsi melalui API Core; backup/restore terenkripsi mempertahankan data Vault.
- [x] Suite Core, Vault, PWA, dan regresi otomatis Node/fake-indexeddb lulus.
- [x] Dokumentasi arsitektur, skema, testing, recovery, progres, dan changelog diperbarui.
- [ ] Verifikasi pada browser native dan deployment GitHub Pages.

## Belum selesai

- UI/form domain khusus 11 modul lain; modul-modul tersebut masih memakai CRUD generik.
- Global search yang menavigasikan hasil ke layar detail modul.
- UI pengaturan folder/media yang lengkap, lokalisasi Inggris, dan konfigurasi dashboard lebih lanjut.
- Uji install, quota, restart browser, migrasi nyata dari data localStorage, dan service worker pada Chrome/Android.
- Verifikasi live GitHub Pages.

## Urutan tahap lanjutan

1. Uji Core System pada browser HTTPS/localhost nyata, termasuk restore gagal dan migrasi dari profil lama.
2. Implementasikan UI khusus Dokumen, Kontak, dan Galeri menggunakan API Core.
3. Implementasikan relasi Pohon Keluarga, Utang/Piutang dan pembayaran, Kalkulator, Catatan, serta Jadwal.
4. Implementasikan AKIRA Studio dan Portofolio; integrasikan aset/media.
5. Selesaikan global search, navigasi detail, pengaturan, bahasa, dan aksesibilitas.
6. Jalankan regression test seluruh modul, install/offline/update PWA, dan uji GitHub Pages pada subpath.

## Hasil validasi Core System

- `node --check core.js vault.js app.js sw.js`: lulus.
- `npm test`: 8 lulus, 0 gagal (Core, Vault, dan PWA).
- `git diff --check`: lulus.
- `npm install`: 0 vulnerability dilaporkan.
- `fake-indexeddb` menguji API IndexedDB tetapi bukan implementasi browser native. Tidak ada Chromium/Firefox di lingkungan ini, sehingga pengujian UI/browser, persistence lintas proses browser, quota native, installability, dan deployment belum dilakukan. Rincian ada di [TESTING.md](./TESTING.md).
