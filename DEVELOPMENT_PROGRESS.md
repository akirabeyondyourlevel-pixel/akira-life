# AKIRA LIFE — Progres Pengembangan

## Tahap persiapan

- [x] Audit repository, teknologi, dan status Git.
- [x] Buat checkpoint awal `akira-life-checkpoint-initial-2026-12-29`.
- [x] Buat branch kerja `akira-life-development`.
- [x] Betulkan rujukan ikon dan aset lokal untuk PWA/subpath GitHub Pages.
- [x] Perbaiki batas intersepsi dan fallback offline service worker.
- [x] Hapus ketergantungan banner runtime eksternal.
- [x] Hilangkan handler inline record dan validasi/normalisasi backup sebelum restore.
- [x] Dokumentasikan rancangan arsitektur, database, enkripsi, backup/restore, dan urutan kerja.
- [ ] Terapkan IndexedDB, migrasi data, serta operasi repository.
- [ ] Implementasikan vault terenkripsi dan recovery key.
- [ ] Ganti JSON legacy dengan backup/restore arsip terenkripsi yang mencakup semua media.
- [ ] Implementasikan modul khusus, pencarian terpadu yang membuka hasil, pengaturan dashboard/lokalisasi.
- [ ] Tambahkan pengujian otomatis dan uji browser/PWA pada subpath.
- [ ] Verifikasi deployment GitHub Pages dari remote.

## Urutan tahap berikutnya

1. Bangun lapisan IndexedDB dan migrasi dari format `localStorage` tanpa menghapus sumber lama sebelum verifikasi.
2. Implementasikan vault dan pengujian kriptografi/lock/unlock.
3. Implementasikan format backup arsip terversi; uji media, checksum, password salah, file rusak, quota, dan rollback transaksi.
4. Pindahkan satu modul per tahap ke repository/service domain; mulai dari catatan, lalu kontak/dokumen, keuangan, keluarga, jadwal, Studio, portofolio, dan galeri.
5. Integrasikan global search, pengaturan, bahasa, aktivitas, dan alur navigasi; uji regresi setiap tahap.
6. Jalankan uji offline, installability, update worker, dan deployment Pages pada jalur subpath.

## Hasil tahap persiapan

Pemeriksaan sintaks JavaScript, pemeriksaan jalur aset, dan uji regresi terarah untuk validasi backup serta rendering ID tidak tepercaya dijalankan setelah perubahan. Repository tidak memiliki package manifest, test runner, maupun suite otomatis bawaan; pengujian browser dan deployment GitHub Pages belum dilakukan. Lihat ringkasan hasil aktual pada respons pengerjaan tahap persiapan.
