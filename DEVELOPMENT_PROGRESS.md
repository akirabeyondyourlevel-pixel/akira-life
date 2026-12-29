# AKIRA LIFE — Progres Pengembangan

## Status saat ini: Core System

- [x] Branch kerja `akira-life-development`; checkpoint awal dan tahap persiapan tetap tersedia.
- [x] IndexedDB berversi, object store modul, indeks, transaksi, migrasi localStorage satu kali.
- [x] Migrasi record Data Pribadi langsung ke ciphertext; salinan legacy dihapus hanya setelah sukses.
- [x] AES-GCM-256, PBKDF2-SHA-256, penguncian sesi, recovery key, dan reset kata sandi lewat recovery.
- [x] API bersama records, entities, media Blob, settings, activity, search, dan backup.
- [x] Relasi dasar, pembayaran, folder, media owner, serta perlindungan penghapusan.
- [x] Backup biner mandiri terenkripsi per chunk; restore tervalidasi dan atomik, termasuk media.
- [x] UI lama diarahkan ke IndexedDB; backup baru terenkripsi dan JSON lama hanya diimpor sebagai legacy.
- [x] Dokumentasi arsitektur, skema, testing, recovery, dan changelog diperbarui.
- [x] Suite otomatis Node/fake-indexeddb dan harness service worker lulus.
- [ ] Verifikasi pada browser native dan deployment GitHub Pages.

## Belum selesai

- UI/form domain khusus semua 12 modul; saat ini menu lama masih memakai CRUD generik.
- Global search yang menavigasikan hasil ke layar detail modul.
- UI pengaturan kategori/folder/media yang lengkap, lokalisasi Inggris, dan konfigurasi dashboard lebih lanjut.
- Uji install, quota, restart browser, migrasi nyata dari data localStorage, dan service worker pada Chrome/Android.
- Verifikasi live GitHub Pages.

## Urutan tahap lanjutan

1. Uji Core System pada browser HTTPS/localhost nyata, termasuk restore gagal dan migrasi dari profil lama.
2. Implementasikan UI khusus Vault, Dokumen, Kontak, dan Galeri menggunakan API Core.
3. Implementasikan relasi Pohon Keluarga, Utang/Piutang dan pembayaran, Kalkulator, Catatan, serta Jadwal.
4. Implementasikan AKIRA Studio dan Portofolio; integrasikan aset/media.
5. Selesaikan global search, navigasi detail, pengaturan, bahasa, dan aksesibilitas.
6. Jalankan regression test seluruh modul, install/offline/update PWA, dan uji GitHub Pages pada subpath.

## Hasil validasi Core System

- `node --check core.js app.js sw.js`: lulus.
- `npm test`: 7 lulus, 0 gagal.
- `git diff --check`: lulus.
- `npm install`: 0 vulnerability dilaporkan.
- `fake-indexeddb` menguji API IndexedDB tetapi bukan implementasi browser native. Tidak ada Chromium/Firefox di lingkungan ini, sehingga pengujian UI/browser, persistence lintas proses browser, quota native, installability, dan deployment belum dilakukan. Rincian ada di [TESTING.md](./TESTING.md).
