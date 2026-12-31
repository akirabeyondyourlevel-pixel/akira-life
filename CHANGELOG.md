# Changelog

## Unreleased — Navigasi Back Android

- Tambahkan riwayat navigasi internal agar tombol Back Android/browser menutup modal terlebih dahulu, lalu kembali ke beranda dari modul.
- Tombol kembali pada UI tetap sinkron dengan history; tombol Escape menjadi fallback desktop.
- Jika catatan belum disimpan dan pengguna membatalkan konfirmasi, navigasi tetap berada di modul.
- Tambahkan regression test untuk alur modal, modul, dan fallback keyboard. Uji perangkat Android native tetap wajib dilakukan.

## Unreleased — Perbaikan kalkulator mobile

- Cegah keyboard virtual Android muncul pada layar ekspresi kalkulator dengan input readonly dan `inputmode=none`; input angka/operator tetap melalui keypad internal.
- Rapikan layout kalkulator pada viewport mobile, termasuk ruang navigasi bawah/safe-area dan tinggi tombol adaptif untuk layar pendek.
- Tambahkan 3 regression test untuk input keypad, pencegahan keyboard sistem, serta layout mobile.
- GitHub Actions workflow #18: 28/28 test lulus, static PWA build berhasil, artifact terunggah, dan deployment GitHub Pages sukses untuk commit `0c1adb5f04e2250370b330f1515b1daa808b5f96`.

## Unreleased — Modul 12: Gallery, universal backup, dan deployment

- Implementasikan Gallery privat dengan sandi internal alfanumerik, PBKDF2-SHA-256 dan AES-256-GCM terpisah dari Personal Vault; Blob foto/video terenkripsi, kunci dilupakan saat meninggalkan modul, dan media dapat di-re-encrypt saat sandi diganti.
- Tambahkan timeline, pencarian, sorting, grid/list, favorit, seleksi massal, preview foto/video layar penuh, CRUD album, membership media multi-album tanpa duplikasi, dan pemisahan hapus relasi vs hapus permanen.
- Tampilkan storage usage/quota browser dan total media Galeri; validasi file signature dan tangani quota/error tanpa mengubah file tersimpan sebelumnya.
- Tambahkan ekspor/import ZIP universal standar yang mencakup store JSON, semua Blob asli, Gallery plaintext di arsip, media index, manifest SHA-256, schema, README, dan recovery kit; validasi ZIP/integritas/relasi sebelum restore atomik.
- Personal Vault tetap terenkripsi pada ZIP secara default; plaintext hanya ditambahkan dengan konfirmasi khusus. ZIP universal tidak dienkripsi; `.akirabackup` tetap tersedia.
- Perluas Core untuk validasi relasi album-media dan metadata Gallery; tidak menambah database/object store atau mengubah versi DB.
- Tambahkan production build statis dan GitHub Pages workflow untuk branch `akira-life-development`; precache Gallery, ZIP backup, dan dokumentasi.
- Tambahkan pengujian fokus Gallery, ZIP universal, recovery dan PWA. Regresi lengkap lulus (25/25), pemeriksaan sintaks dan whitespace lulus, dan production build menghasilkan 27 aset.
- Perbaiki factory universal backup agar tersedia sinkron bagi UI; validasi test kini memastikan layanan ZIP dapat dipanggil langsung saat aplikasi berjalan.
- Commit `efe0cbc` sudah dipush; job test/build GitHub Actions sukses, tetapi job deploy ditolak oleh aturan environment `github-pages` yang tidak mengizinkan branch `akira-life-development`. Perubahan aturan via API tidak tersedia untuk token runtime (HTTP 403); perlu tindakan pemilik repo dan rerun deploy.
- Browser native/Android belum tersedia untuk validasi perangkat.

## Unreleased — Modul 11: Portfolio

- Implementasikan CRUD karya dengan detail, deskripsi, tanggal, status, kategori yang dapat dikelola, tag, favorit/pin, filter, pencarian, sorting, dan tampilan grid/daftar.
- Tambahkan tautan eksternal HTTP(S) tervalidasi dengan pembukaan aman serta penyalinan URL.
- Simpan beberapa gambar/video/audio/PDF/TXT sebagai Blob melalui Core media; pratinjau browser, download, pemilihan cover gambar, validasi file, dan penghapusan aman tersedia.
- Tautkan karya secara opsional ke workspace brand dan proyek Studio memakai ID; cegah penghapusan proyek yang masih direferensikan karya.
- Hubungkan Portofolio ke dashboard dengan statistik data nyata, navigasi, quick-add, pencarian global, backup/restore `.akirabackup`, serta precache PWA offline.
- Perluas validasi referensi media Core untuk `portfolioItems.mediaIds`, restore, serta proteksi penghapusan media/karya; tidak mengubah versi database atau membuat sistem backup baru.
- Tambahkan pengujian untuk CRUD, kategori, filter/sorting, media Blob/cover, relasi Studio, pencarian, persistence, dan backup/restore.

## Unreleased — Modul 10: AKIRA Studio

- Implementasikan dashboard Studio dengan statistik dari data tersimpan, empat slot workspace awal, ringkasan progres, tugas mendekati tenggat, dan aktivitas nyata.
- Gunakan Core `brands`, `brandAssets`, `media`, generic `records`, dan `activity`; workspace bisa diedit, diarsipkan, dan diaktifkan tanpa menghapus relasi brand yang ada.
- Tambahkan logo brand opsional sebagai Blob Core serta workspace terpisah untuk proyek, tugas, catatan, dan aset.
- Tambahkan CRUD proyek dan tugas, validasi brand/proyek berdasarkan ID, status/prioritas, filter, pencarian, sorting, dan progres proyek dari tugas aktual.
- Sinkronkan pengingat tugas opsional sebagai agenda sekali-jalan di modul Schedule; perubahan penyelesaian dan penghapusan tugas memperbarui agenda terkait.
- Simpan catatan brand serta lampiran gambar/dokumen sebagai Blob terhubung di Core; dukung preview browser yang aman, unduh, dan hapus dengan konfirmasi.
- Hubungkan Studio ke dashboard utama, quick-add, global search, aktivitas, backup/restore `.akirabackup`, serta precache PWA offline tanpa database atau layanan luar.
- Tambahkan pengujian Studio untuk CRUD, pemisahan workspace, relasi ID, pencarian/filter/sorting, progress/deadline, reminder, Blob, persistence, dan backup/restore.

## Unreleased — Modul 9: Schedule

- Implementasikan CRUD jadwal dengan kategori, lokasi, deskripsi, warna, waktu lokal, status selesai, pencarian, filter, sorting, dan konfirmasi hapus.
- Tambahkan kalender bulanan dengan penanda agenda, navigasi bulan, agenda harian, dan daftar jadwal 30 hari.
- Dukung recurrence harian/mingguan/bulanan/tahunan dan interval khusus, termasuk status selesai per tanggal kejadian dan batas pengulangan opsional.
- Deteksi bentrok waktu, tampilkan konfirmasi yang dapat dioverride, serta validasi tanggal/waktu dan zona waktu perangkat.
- Tambahkan pengingat per jadwal, notifikasi sistem hanya setelah pengguna meminta izin, dan tray in-app sebagai fallback.
- Jelaskan bahwa timer browser dapat ditunda dan pengingat tidak dijamin saat aplikasi/browser ditutup; tanpa server atau layanan push.
- Gunakan Core `schedules`/`categories`, backup/restore `.akirabackup`, serta precache PWA yang sudah ada; tidak menambah database.
- Tambahkan pengujian kalender, recurrence, konflik, pengingat/fallback, CRUD, persistence, pencarian/filter/sorting, dan backup/restore.

## Unreleased — Modul 8: Notes

- Implementasikan catatan dengan judul, isi multiline, tanggal dibuat/diperbarui, detail, edit, hapus, pin, favorit, pencarian, filter, dan pengurutan.
- Tambahkan kategori dan folder kustom (termasuk folder bertingkat); penghapusan relasi yang masih digunakan ditolak agar catatan tidak yatim.
- Simpan Notes di Core IndexedDB yang sudah ada, termasuk backup/restore `.akirabackup`; tidak menambah database atau sistem backup.
- Tambahkan editor mobile-first dengan indikator simpan, pelestarian whitespace, validasi/error state, konfirmasi saat meninggalkan draft kotor, dan peringatan sebelum menutup halaman.
- Integrasikan Notes ke ringkasan dashboard, quick-add, pencarian global, serta precache service worker.
- Lindungi kategori Notes dari penghapusan selagi dipakai melalui pemeriksaan relasi atomik Core tanpa mengubah skema.
- Tambahkan pengujian Notes untuk CRUD, kategori/folder, pencarian/filter/sort, pin/favorit, draft, persistence, pencarian global, serta backup/restore.

## Unreleased — Modul 7: Calculator

- Tambahkan kalkulator ekspresi dengan parser recursive-descent aman, presedensi aritmetika, kurung, persentase postfix, tanda unary, desimal, dan penolakan input tidak valid/pembagian nol tanpa `eval()`/`Function()`.
- Tambahkan alat keuangan untuk perubahan persentase, diskon, pajak/biaya, margin/markup, cicilan bunga sederhana, dan selisih angka.
- Tambahkan konversi panjang, berat, suhu, luas, volume, waktu, kecepatan, data SI/IEC, serta kurs mata uang manual dengan pembulatan dan keterangan satuan.
- Simpan ekspresi/hasil/waktu di Core IndexedDB `calculations`; tampilkan riwayat, salin hasil, hapus item atau semua dengan konfirmasi, dan sertakan data dalam backup/restore.
- Integrasikan tab Calculator/Keuangan/Konversi/Riwayat, quick-add, pencarian, Cream Minimal mobile-first, dan precache PWA.
- Tambahkan pengujian parser, kalkulasi, seluruh kategori konversi, riwayat, persistence, backup/restore, serta larangan dynamic code execution.

## Unreleased — Modul 6: Receivables

- Tambahkan pengelolaan piutang lokal untuk peminjam, nominal, tanggal dipinjamkan/jatuh tempo, keterangan, dan catatan dengan CRUD serta validasi.
- Gunakan layanan ledger bersama Debt dan Core store `receivables`; pembayaran menyimpan nominal/tanggal/catatan pada relasi ID `accountType: receivable`.
- Hitung jumlah diterima, sisa, dan status dari seluruh transaksi; tolak pembayaran berlebih dan serialisasi pembayaran bersamaan per piutang.
- Tambahkan ringkasan dashboard, pembayaran terbaru, pencarian, filter status, pengurutan nominal/jatuh tempo, detail riwayat, serta konfirmasi pembayaran dan penghapusan.
- Integrasikan Piutang ke quick-add, navigasi, pencarian global, backup/restore IndexedDB, dan precache PWA tanpa database atau layanan eksternal baru.
- Tambahkan pengujian piutang untuk CRUD, pembayaran, konkurensi, saldo/status, jatuh tempo, persistence, pencarian, dan backup/restore.

## Unreleased — Modul 5: Debt

- Implementasikan pengelolaan utang lokal dengan tambah/detail/edit/hapus, validasi data, konfirmasi penghapusan, serta pencarian dan filter.
- Catat pembayaran penuh atau sebagian dengan nominal, tanggal, dan catatan; saldo, total pembayaran, serta status dihitung dari riwayat transaksi dan pembayaran yang melebihi sisa utang ditolak.
- Tambahkan antrean pembayaran per utang untuk mencegah pembayaran bersamaan melampaui saldo, serta rollback aman saat penghapusan utang dan riwayat gagal.
- Tambahkan dashboard total utang, terbayar, sisa, aktif, mendekati jatuh tempo, terlambat, dan pembayaran terbaru; daftar mendukung filter dan pengurutan.
- Integrasikan navigasi, quick-add, pencarian global, IndexedDB/Core backup dan restore, serta precache PWA tanpa menambah database atau layanan eksternal.
- Tambahkan pengujian Debt untuk CRUD, pembayaran, validasi, ringkasan, riwayat, persistence, pencarian, dan backup/restore.

## Unreleased — Modul 4: Family Tree

- Implementasikan anggota keluarga lokal dengan CRUD, ID unik, jenis kelamin, tanggal/tempat lahir, status hidup/meninggal, catatan, dan foto profil.
- Foto disimpan sebagai Blob melalui Core media; penggantian, penghapusan foto, serta penghapusan anggota menjaga referensi dan melakukan rollback jika penghapusan gagal.
- Tambahkan hubungan orang tua/anak dan pasangan berbasis ID, edit/hapus relasi, pencegahan duplikat/siklus leluhur, serta validasi pasangan agar bukan saudara atau leluhur/keturunan.
- Turunkan hubungan ayah/ibu, saudara, kakek/nenek, dan cucu dari relasi langsung; visualisasi mengelompokkan pasangan pada generasi sama dan menampilkan generasi dari atas ke bawah.
- Tambahkan visualisasi responsif dengan kartu, garis, pencarian/highlight, filter, zoom, pan, reset posisi, dan pemuatan bertahap.
- Integrasikan Family Tree dengan dashboard, quick-add, pencarian global, IndexedDB/Core backup/restore, serta precache PWA; tanpa database atau layanan eksternal baru.
- Tambahkan pengujian CRUD, relasi, foto Blob, layout, penghapusan data terkait, pencarian, serta backup/restore.

## Unreleased — Modul 3: Contacts

- Implementasikan pengelolaan kontak lokal dengan tambah/detail/edit/hapus, validasi input, pencegahan duplikat nomor telepon/email, dan konfirmasi hapus.
- Tambahkan foto profil sebagai Blob melalui Core media, termasuk validasi signature gambar, pergantian/penghapusan foto, proteksi relasi, serta pembersihan URL pratinjau sementara.
- Tambahkan kategori kontak kustom, favorit, pencarian nama/telepon/email/kategori, filter kategori/favorit, pengurutan nama/tanggal, serta tampilan grid dan list.
- Tambahkan detail kontak dengan tautan telepon, WhatsApp, dan email; integrasikan dashboard, navigasi, quick-add, dan hasil pencarian global.
- Metadata kontak, kategori, dan foto menggunakan Core/IndexedDB dan tercakup backup/restore `.akirabackup`; tidak menambah database, enkripsi, server, atau layanan eksternal.
- Tambahkan pengujian Contacts untuk CRUD, validasi/duplikat, pencarian, kategori, favorit, foto Blob/relasi, quota, persistence setelah reopen, dan backup/restore.

## Unreleased — Modul 2: Documents

- Implementasikan Documents dengan upload lokal ke IndexedDB melalui Core media API; file tersimpan sebagai Blob dan tidak dikirim ke layanan eksternal.
- Tambahkan validasi format PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, TXT, dan gambar umum; deteksi signature dasar untuk file rusak/tidak sesuai ekstensi.
- Tambahkan preview browser-native PDF/gambar, preview teks, unduh untuk format Office, rename, edit kategori/folder, detail, pencarian, sorting, dan grid/list.
- Tambahkan pengelolaan kategori serta folder bertingkat dengan perlindungan penghapusan berbasis relasi Core.
- Integrasikan navigasi dashboard, quick-add, pencarian global dokumen, dan precache service worker.
- Tambahkan pengujian upload Blob, reopen persistence, preview, error/quota, rename/move, kategori/folder, hapus, dan backup/restore isi file.
- Personal Vault tetap menggunakan record terenkripsi Core untuk isi dan konfigurasi.
- Implementasikan UI Personal Vault dengan kategori bawaan Identitas, NIK, NPWP, Rekening Bank, Kartu, Token Listrik, WiFi, E-money, Cicilan, dan Lainnya.
- Tambahkan form dinamis per jenis data; kategori dan jenis data kustom tersimpan terenkripsi.
- Tambahkan tambah/edit/hapus, detail dengan nilai rahasia tersembunyi, pencarian lokal Vault, favorit, dan salin informasi.
- Integrasikan penguncian dan pembukaan passphrase Vault menggunakan mekanisme autentikasi serta enkripsi Core System.
- Sertakan data dan konfigurasi Vault dalam backup/restore Core yang sudah terenkripsi tanpa membuat database atau mekanisme kriptografi baru.
- Tambahkan pengujian fungsional Vault, pemeriksaan ciphertext, migrasi record lama, serta round-trip backup/restore.
- Migrasikan penyimpanan utama ke IndexedDB dengan object store khusus, indeks, relasi, dan marker migrasi legacy yang idempoten.
- Enkripsi Data Pribadi dengan AES-GCM-256; DEK dibungkus PBKDF2-SHA-256 serta recovery key offline.
- Tambahkan repository API records/entities/media/settings/activity, pencarian dasar, serta operasi relasi dan penghapusan yang terlindungi.
- Tambahkan backup mandiri `.akirabackup` terenkripsi per chunk dengan validasi versi/integritas dan restore atomik termasuk Blob media.
- Integrasikan UI CRUD lama dengan IndexedDB, input kata sandi bertipe password, migrasi otomatis, backup/restore terenkripsi, status kuota, dan kunci Vault.
- Tambahkan pengujian Core/Vault/PWA menggunakan Node test runner dan fake-indexeddb; perbarui dokumentasi.
- Belum termasuk: UI khusus 10 modul lainnya, pengujian browser native, dan verifikasi deployment GitHub Pages.
