# AKIRA LIFE — Progres Pengembangan

## Status saat ini: Modul 12 — Galeri Pribadi + Finalisasi

- [x] Penanganan Back Android/browser: modal ditutup lebih dulu, lalu modul kembali ke beranda; riwayat internal disinkronkan dengan tombol kembali UI dan konfirmasi catatan belum tersimpan tetap dijaga.
- [ ] Uji langsung tombol Back fisik pada Android/Chrome/PWA terpasang; lingkungan CI tidak menyediakan perangkat Android native.
- Validasi CI final mencakup regression test Android Back; hasil deployment dicatat setelah workflow selesai.

- [x] Galeri memakai IndexedDB/Core `media`, `albums`, `settings`, dan storage estimate yang ada; tanpa database atau media store duplikat.
- [x] Foto/video umum divalidasi lewat ekstensi, MIME, dan signature lalu disimpan sebagai Blob AES-256-GCM; kunci diturunkan khusus Galeri dengan PBKDF2-SHA-256 (600.000 iterasi), salt dan nonce acak.
- [x] Sandi internal tidak disimpan; Galeri meminta sandi ketika dibuka, memiliki perubahan sandi dengan re-enkripsi seluruh media, dan mengunci saat pengguna keluar/navigasi/pagehide. Tidak ada biometrik.
- [x] Timeline/grid/list, tanggal dan ukuran, filter/search/sort, favorit, seleksi massal, preview foto/video layar penuh, CRUD album, serta relasi satu media ke banyak album.
- [x] Hapus dari album tidak menghapus file; hapus permanen adalah aksi terpisah dan menghapus relasi album sebelum Blob. Core melindungi media yang masih direferensikan.
- [x] Dashboard menampilkan estimasi quota/penggunaan browser saat API tersedia, persentase penggunaan, ukuran media Galeri, dan peringatan kapasitas berdasarkan estimate nyata.
- [x] ZIP universal standar mengarsipkan seluruh store JSON, Blob media, manifest SHA-256, schema, README, dan recovery kit; Gallery didekripsi hanya untuk ekspor ZIP.
- [x] Restore ZIP memeriksa ZIP/CRC/hash/ukuran/path/store/relasi dan Gallery media sebelum meminta konfirmasi; Core menerapkan penggantian dalam transaksi atomik dan Gallery dienkripsi lagi.
- [x] Personal Vault tetap berupa ciphertext secara default; ZIP plaintext Vault hanya dapat dimasukkan setelah konfirmasi eksplisit dan diperingatkan.
- [x] Production build statis `dist/` dan workflow GitHub Pages disiapkan untuk branch `akira-life-development`; precache PWA diperluas.
- [x] Suite regresi Modul 1–12: 25 test lulus, 0 gagal.
- [x] Syntax check seluruh JavaScript aplikasi/test dan `git diff --check`: lulus.
- [x] Production build statis: `npm run build` berhasil menghasilkan 27 aset.
- [x] Commit `efe0cbc` dipush ke `akira-life-development`; workflow build/test berhasil.
- [x] Deployment GitHub Pages berhasil pada workflow #18 (run ID `52863852506`) untuk commit `0c1adb5f04e2250370b330f1515b1daa808b5f96`; job build, 28 regression test, static build, upload artifact, dan deploy semuanya sukses.
- [x] Dokumentasi Recovery Kit, arsitektur, skema, backup/restore, progres, testing, dan changelog diperbarui.

## Modul 11 — Portfolio

- [x] Portfolio memakai store Core `portfolioItems`, kategori Core, dan Blob `media`; tidak menambah database, object store, atau sistem backup.
- [x] CRUD karya dengan detail, kategori kustom, pencarian judul/deskripsi/kategori/tag, filter kategori/status/tanggal/favorit/pin, sorting, dan grid/list.
- [x] Karya menyimpan tanggal, status, tag, tautan HTTP(S) tervalidasi, serta relasi Studio opsional berdasarkan ID brand/proyek.
- [x] Gambar, video, audio, PDF, dan TXT disimpan sebagai Blob; preview mengikuti dukungan browser, file dapat diunduh, cover dipilih dari gambar, dan lampiran dapat dihapus.
- [x] Core memvalidasi referensi lampiran `mediaIds`, mencegah penghapusan media yang masih direferensikan, melindungi penghapusan karya yang masih memiliki media, dan memvalidasi referensi saat restore.
- [x] Penghapusan proyek Studio ditolak ketika masih ditautkan oleh karya Portofolio.
- [x] Dashboard utama memakai hitungan nyata karya/kategori/favorit/pin; modul terhubung ke navigasi, quick-add, global search, backup/restore `.akirabackup`, dan precache PWA offline.
- [x] Validasi file menolak format/signature rusak, SVG aktif, tipe tidak cocok, file kosong, dan lampiran di atas 100 MiB; error kuota tetap dilaporkan.
- [x] Pengujian Portfolio mencakup CRUD, kategori, query/filter/sort, Blob/media/cover, relasi Studio, pencarian global, persistence, serta backup/restore.

## Modul 10 — AKIRA Studio

- [x] AKIRA Studio memakai store Core `brands`, `brandAssets`, `media`, generic `records`, dan `activity`; tanpa database, object store, atau backup baru.
- [x] Dashboard Studio merangkum workspace, proyek, tugas aktif/selesai, tenggat, dan aktivitas; empat slot workspace awal disediakan tanpa membuat data brand/statistik fiktif.
- [x] Workspace memiliki identitas, deskripsi, kategori bisnis, status aktif/arsip, logo Blob opsional; dapat dibuat, diedit, diarsipkan, dan diaktifkan kembali.
- [x] Proyek per brand mendukung CRUD, validasi status/prioritas/tanggal, pencarian, filter, pengurutan, serta progres dari status dan jumlah tugas yang selesai.
- [x] Tugas mendukung CRUD, completion, brand/proyek tervalidasi, prioritas, deadline, filter/sort, dan sinkronisasi pengingat satu-kali ke Core Schedule.
- [x] Catatan brand dan lampiran gambar/dokumen tersimpan terpisah per ID brand; aset sebagai Blob Core dapat dilihat sesuai dukungan browser, diunduh, dan dihapus dengan proteksi relasi.
- [x] Global search, dashboard utama, quick-add, aktivitas, offline precache PWA, dan backup/restore `.akirabackup` terintegrasi.
- [x] Jalankan suite regresi seluruh modul setelah AKIRA Studio.
- [x] Dokumentasi arsitektur, skema, pengujian, progres, dan changelog diperbarui.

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
- [x] Documents menggunakan store `documents` dan media Blob di Core, dengan upload lokal tanpa server.
- [x] Documents: preview PDF/gambar/teks, download, rename, detail, kategori, folder, pindah, pencarian, sort, dan grid/list.
- [x] Hapus dokumen/folder/kategori mengikuti perlindungan relasi Core; upload menampilkan error format rusak/tidak didukung dan kuota.
- [x] Backup/restore Core mempertahankan metadata dokumen, referensi, dan isi Blob; persistence diuji setelah reopen.
- [x] Contacts memakai object store `contacts`, kategori, serta media Blob yang sudah disediakan Core; Core dan skema database tidak diubah.
- [x] Contacts: CRUD, validasi duplikat, foto profil, kategori kustom, favorit, pencarian/filter/sort, detail, dan aksi telepon/WhatsApp/email.
- [x] Contacts terintegrasi dengan dashboard, quick-add, pencarian global, dan precache service worker; URL foto sementara dibersihkan saat navigasi/modal ditutup.
- [x] Foto dan metadata Contacts ikut backup/restore Core; dites sebagai Blob setelah koneksi ditutup dan dibuka kembali.
- [x] Family Tree memakai store `familyMembers`/`familyRelations` dan Core media Blob; Core dan skema database tidak diubah.
- [x] Family Tree: CRUD anggota, status/tanggal/tempat, foto, hubungan orang tua-anak/pasangan, edit/hapus relasi, dan penghapusan anggota tanpa data relasi/media yatim.
- [x] Hubungan saudara, kakek/nenek, dan cucu diturunkan dari graf ID; Core mencegah duplikat/siklus orang tua, service mencegah pasangan leluhur/keturunan atau saudara.
- [x] Visualisasi generasi atas-ke-bawah dengan kartu, garis orang tua/pasangan, zoom, pan, reset, pencarian/highlight, filter, dan pemuatan bertahap untuk keluarga besar.
- [x] Family Tree terintegrasi ke dashboard, quick-add, pencarian global, backup/restore Core, dan precache service worker.
- [x] Debt memakai store `debts`/`payments` dan relasi pembayaran berbasis ID di Core; tidak menambah database atau mengubah skema.
- [x] Debt: CRUD, validasi, riwayat pembayaran persisten, pembayaran sebagian/penuh, saldo/status dihitung dari transaksi, dan pembayaran berlebih ditolak.
- [x] Dashboard Debt menampilkan ringkasan total, utang aktif/terlambat/mendekati jatuh tempo, pembayaran terbaru, serta filter, pencarian, dan pengurutan.
- [x] Debt terintegrasi ke navigasi, quick-add, pencarian global, backup/restore Core, dan precache service worker.
- [x] Penghapusan utang meminta konfirmasi dan menghapus riwayat pembayaran terkait dengan rollback saat operasi gagal.
- [x] Receivables memakai Core store `receivables` dan relasi `payments` bertipe `receivable`, tanpa database atau perubahan skema.
- [x] Receivables mendukung CRUD, validasi, pembayaran sebagian/penuh, saldo/status dari transaksi, penolakan pembayaran berlebih, serta antrean transaksi bersamaan.
- [x] Dashboard Piutang menampilkan nominal awal, penerimaan, sisa, piutang aktif, pengingat jatuh tempo, dan pembayaran terbaru; daftar mendukung pencarian, filter status, serta pengurutan.
- [x] Receivables terintegrasi dengan dashboard, quick-add, pencarian global, backup/restore Core, dan precache service worker.
- [x] Calculator memakai Core store `calculations` untuk riwayat ekspresi, hasil, metadata, serta backup/restore; tanpa database baru.
- [x] Parser ekspresi aman mendukung prioritas operasi, kurung, persentase postfix, desimal, bilangan negatif, backspace/reset, dan menolak pembagian nol/input tidak valid.
- [x] Kalkulasi kenaikan/penurunan, diskon, pajak/biaya, margin/markup, cicilan bunga sederhana, dan selisih angka.
- [x] Konversi panjang, berat, suhu, luas, volume, waktu, kecepatan, data digital SI/IEC, dan mata uang dengan kurs manual; hasil dibulatkan dan satuan dijelaskan.
- [x] Calculator terintegrasi ke navigasi, quick-add, pencarian riwayat, tab mobile, precache PWA; salin/hapus riwayat dan konfirmasi hapus tersedia.
- [x] Notes memakai Core store `notes`, kategori, dan folder yang ada; tanpa database, skema, atau backup baru.
- [x] Notes mendukung CRUD, editor multiline, kategori/folder bertingkat, pencarian, filter favorit/pin, pengurutan, detail, dan konfirmasi penghapusan.
- [x] Draft Notes menampilkan status simpan, menjaga whitespace, memperingatkan sebelum navigasi/penutupan saat belum tersimpan, serta melaporkan kegagalan simpan.
- [x] Notes terintegrasi ke dashboard, quick-add, pencarian global, IndexedDB persisten, backup/restore Core, dan precache PWA.
- [x] Core kini melindungi kategori yang masih dipakai Notes dari penghapusan dalam transaksi yang sama; tidak ada perubahan skema database.
- [x] Schedule memakai store `schedules` dan kategori Core yang sudah ada; tanpa database atau sistem backup baru.
- [x] Jadwal mendukung CRUD/detail, kalender bulanan, agenda harian/30 hari, kategori, pencarian, filter, pengurutan, status selesai per occurrence, dan label warna.
- [x] Jadwal berulang harian, mingguan, bulanan, tahunan, interval khusus, validasi waktu lokal, dan peringatan bentrok yang dapat dioverride.
- [x] Pengingat per jadwal, izin Notification API hanya melalui aksi pengguna, fallback tray in-app, dan batasan timer/background dijelaskan di UI.
- [x] Schedule terhubung ke dashboard, quick-add, global search, backup/restore Core, dan precache PWA.
- [x] Suite regresi seluruh modul setelah Schedule lulus pada validasi Modul 10.
- [x] Dokumentasi arsitektur, skema, testing, recovery, progres, dan changelog diperbarui.
- [x] Workflow #18 berhasil membangun dan men-deploy branch `akira-life-development` ke GitHub Pages.
- [ ] Verifikasi visual/interaksi pada browser native Android/Chrome dan pemeriksaan langsung konten URL Pages terhadap commit terbaru.

## Batasan dan langkah verifikasi tersisa

- Workflow #18 telah sukses pada build dan deploy GitHub Pages untuk commit `0c1adb5f04e2250370b330f1515b1daa808b5f96`. Akses langsung URL Pages dari alat pemeriksaan belum berhasil, sehingga konten yang disajikan belum dapat dicocokkan secara independen dengan commit tersebut.
- Lingkungan ini tidak menyediakan browser native. Install PWA Android, interaksi DOM nyata, kuota browser, restart browser, mode offline fisik, dan preview media pada Chrome/Android belum diuji.
- ZIP universal menggunakan ZIP32 tanpa kompresi dan dibatasi memori browser; backup sangat besar dapat gagal tanpa mengubah database.
- Pengingat Schedule tidak dijamin saat browser ditutup; tanpa backend/push, pengingat hanya berfungsi saat aplikasi berjalan.
- Modul lain tetap memiliki backlog penyempurnaan UI, aksesibilitas, lokalisasi, dan alur detail hasil pencarian yang tidak termasuk finalisasi Modul 12.

## Hasil validasi sebelumnya — sebelum Modul 12

- Syntax check seluruh JavaScript aplikasi dan test, termasuk `studio.js`: lulus.
- `npm test`: 22 test lulus, 0 gagal hingga Modul 11; validasi Modul 12 belum dijalankan.
- `git diff --check`: lulus.
- `npm install`: 0 vulnerability dilaporkan.
- `fake-indexeddb` menguji API IndexedDB tetapi bukan implementasi browser native. Tidak ada Chromium/Firefox di lingkungan ini, sehingga pengujian UI/browser, persistence lintas proses browser, quota native, installability, dan deployment belum dilakukan. Rincian ada di [TESTING.md](./TESTING.md).

## Validasi Modul 3 — Contacts

- `node --test tests/contacts.test.js`: 1 test lulus, 0 gagal.
- Tes meliputi CRUD, validasi, duplikat nomor/email, kategori, favorit, pencarian, sort, relasi foto Blob, quota, reopen IndexedDB, serta backup/restore foto dan metadata.
- Suite regresi `npm test`: 10 lulus, 0 gagal. Syntax check seluruh modul dan `git diff --check`: lulus.

## Validasi Modul 4 — Family Tree

- `node --test tests/family-tree.test.js`: 1 test lulus, 0 gagal.
- Tes meliputi CRUD/status/tanggal, foto Blob dan penghapusan, relasi orang tua/anak/pasangan dua arah, duplikat/siklus/relasi tidak valid, saudara dan kakek-nenek turunan, layout generasi, penghapusan anggota beserta relasi/media, persistence setelah reopen, pencarian global, dan backup/restore.
- Suite regresi `npm test`: 11 lulus, 0 gagal. Syntax check seluruh modul dan `git diff --check`: lulus.

## Validasi Modul 5 — Debt

- `npm test`: 12 lulus, 0 gagal, termasuk regresi Core, Vault, Documents, Contacts, Family Tree, dan PWA.
- Cakupan Debt meliputi CRUD, pembayaran sebagian/penuh dan bersamaan, validasi nominal serta pembayaran berlebih, saldo/status, jatuh tempo, pencarian/filter/sort, riwayat, persistence IndexedDB, dan backup/restore.
- Syntax check `debts.js`, `app.js`, dan `sw.js`, serta `git diff --check`: lulus.
- Uji UI/browser native tetap belum dilakukan; lihat batasan pada [TESTING.md](./TESTING.md).

## Validasi Modul 6 — Receivables

- `node --test tests/receivables.test.js`: 1 test lulus, 0 gagal.
- Tes mencakup CRUD, validasi nominal/tanggal, pembayaran sebagian/penuh dan bersamaan melalui dua service, batas saldo/status, jatuh tempo, pencarian/filter/sort, relasi ID, persistence, serta backup/restore riwayat.
- Suite regresi `npm test`: 13 lulus, 0 gagal; syntax check seluruh skrip dan `git diff --check`: lulus.
- Uji UI/browser native tetap belum dilakukan; lihat batasan pada [TESTING.md](./TESTING.md).

## Validasi Modul 7 — Calculator

- `node --test tests/calculator.test.js`: 5 test lulus, 0 gagal.
- Tes meliputi parser aman, prioritas/kurung/persentase/angka negatif, pembagian nol dan input rusak, semua kalkulasi keuangan, seluruh 9 kategori konversi, validasi suhu/kurs, pembulatan, riwayat, persistence, pencarian, serta backup/restore.
- Suite regresi `npm test`: 18 lulus, 0 gagal; syntax check seluruh skrip dan `git diff --check`: lulus.
- Parser tidak menggunakan `eval()` atau `Function()`; UI/browser native tetap belum diuji.

## Validasi Modul 8 — Notes

- Suite regresi penuh `npm test`: 19 lulus, 0 gagal; cakupan Notes mencakup CRUD, kategori/folder, filter, pencarian, pin/favorit, draft, persistence, serta backup/restore.
- Syntax check seluruh skrip aplikasi dan test serta `git diff --check`: lulus.
- Core diperbarui tanpa perubahan skema agar kategori yang masih dipakai Notes tidak dapat terhapus; pengujian memastikan relasi tetap aman.
- Browser UI/native dan GitHub Pages belum diuji; batasan lingkungan dijelaskan di [TESTING.md](./TESTING.md).

## Validasi Modul 9 — Schedule

- `node --test tests/schedule.test.js`: 1 test lulus, 0 gagal; suite regresi penuh `npm test`: 20 lulus, 0 gagal.
- Cakupan mencakup kalender bulanan/navigasi, CRUD, recurrence, filter/search/sort, status per occurrence, deteksi bentrok, pengingat dan fallback izin, persistence, serta backup/restore.
- Browser UI/native dan jaminan pengingat saat aplikasi ditutup tidak diuji/tidak dijamin; lihat batasan di [TESTING.md](./TESTING.md).

## Validasi Modul 12 — Galeri dan finalisasi

- `npm test`: 25 test lulus, 0 gagal; termasuk Gallery, ZIP universal, PWA, dan regresi Modul 1–11.
- Cakupan baru: enkripsi AES-GCM/PBKDF2 media Gallery, lock/unlock dan ganti sandi, album multi-relasi, penghapusan, persistence, quota, ekspor ZIP, dekripsi media dalam arsip, validasi hash/CRC, restore atomik, dan pemulihan media Gallery terenkripsi.
- Syntax check seluruh JavaScript aplikasi/test, `git diff --check`, dan `npm run build`: lulus; build menghasilkan 27 aset statis.
- Deploy GitHub Pages telah dikonfirmasi sukses oleh job `deploy` pada workflow #18. Pengujian browser native/Android dan pemeriksaan langsung URL terhadap commit terbaru masih belum dilakukan.
