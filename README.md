# AKIRA LIFE

AKIRA LIFE adalah aplikasi web pribadi yang berjalan di browser tanpa backend, login, CDN, atau runtime service pihak ketiga. Core System memakai IndexedDB, Web Crypto API, dan service worker lokal.

## Core System yang tersedia

- Database IndexedDB berversi dengan store terpisah untuk record, pengaturan, file/media, dan entitas modul.
- Migrasi satu kali dari `localStorage` versi lama. Data lama baru dihapus setelah migrasi IndexedDB berhasil; record `Data Pribadi` dienkripsi selama migrasi.
- Personal Vault memakai AES-GCM; kunci dibungkus oleh kata sandi dan kunci pemulihan. Kata sandi tidak disimpan.
- Backup mandiri `.akirabackup` terenkripsi, mencakup store, relasi, pengaturan, dan Blob media. Restore divalidasi sebelum perubahan dan memakai satu transaksi IndexedDB.
- Backup ZIP universal mencakup JSON seluruh store, media asli, manifest SHA-256, schema, README, dan recovery kit. Media Gallery didekripsi hanya saat ekspor lalu dienkripsi kembali saat restore.
- JSON backup versi lama masih dapat diimpor; JSON lama tidak terenkripsi dan tidak mencakup media.
- Service worker cache shell lokal dan fallback navigasi offline; semua URL aset relatif agar mendukung subpath GitHub Pages.

## Modul 1 — Personal Vault

Vault menyediakan 10 kategori bawaan (Identitas, NIK, NPWP, Rekening Bank, Kartu, Token Listrik, WiFi, E-money, Cicilan, dan Lainnya), kategori/jenis data kustom, form sesuai jenis, tambah/edit/hapus, detail, pencarian, favorit, dan salin informasi. Isi dan konfigurasi Vault dienkripsi melalui Core System di IndexedDB dan ikut dalam backup/restore terenkripsi. Vault dibuka dengan passphrase lokal; kunci pemulihan Core dapat memulihkan akses.

## Modul 2 — Documents

Documents menyimpan file sebagai Blob lokal di IndexedDB dan metadata dokumen pada Core System. Modul mendukung PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, TXT, serta gambar umum; menyediakan preview browser-native (format Office dapat diunduh), rename, kategori/folder, pindah, pencarian, sorting, grid/list, detail, dan hapus. Backup `.akirabackup` Core mencakup file dan metadata.

Modul 3–11 menyediakan Contacts, Family Tree, Debt, Receivables, Calculator, Notes, Schedule, AKIRA Studio, dan Portfolio dengan penyimpanan Core/IndexedDB, relasi ID, Blob lokal, serta integrasi backup sesuai modul.

## Modul 12 — Galeri Pribadi

Galeri menyimpan foto/video sebagai Blob AES-256-GCM terenkripsi dalam Core IndexedDB. Sandi internal berbasis PBKDF2 diminta saat Gallery dibuka dan kunci dilupakan ketika pengguna meninggalkan modul. Timeline, album relasional, favorit, pencarian, seleksi massal, preview, dan estimasi storage tersedia. Sandi yang terlupa tidak dapat dipulihkan.

## Menjalankan aplikasi

PWA membutuhkan HTTPS atau `localhost`; membuka `index.html` lewat `file://` tidak mendukung service worker dan dapat membatasi Web Crypto. Untuk GitHub Pages, publikasikan repository dari root branch; jangan mengubah jalur relatif menjadi URL root `/`.

Saat data lama ditemukan, aplikasi memigrasikannya otomatis. Jika terdapat record Data Pribadi, aplikasi meminta kata sandi Vault dan menampilkan kunci pemulihan satu kali. Simpan kunci pemulihan offline.

Untuk backup privat, pilih **Cadangkan data terenkripsi**, buat kata sandi backup, lalu simpan berkas `.akirabackup`. Restore meminta kata sandi yang sama.

Backup **ZIP universal** adalah arsip standar tanpa enkripsi. Ia menyimpan semua store dalam JSON dan Blob sebagai file; Gallery didekripsi saat ekspor. Personal Vault tetap berupa ciphertext secara default; hanya file Personal Vault plaintext dapat disertakan setelah konfirmasi terpisah. Lindungi ZIP sebagai data sangat sensitif. ZIP32 dan memori browser membatasi ukuran arsip besar.

## Pengujian

```sh
npm install
npm test
npm run build
```

`fake-indexeddb` hanya merupakan dependency pengujian; aplikasi runtime tidak memuat library tersebut atau dependency dari CDN. Lihat [TESTING.md](./TESTING.md) untuk cakupan dan batasan uji browser.

## Dokumentasi

- [Arsitektur](./ARCHITECTURE.md)
- [Skema database](./DATABASE_SCHEMA.md)
- [Progres pengembangan](./DEVELOPMENT_PROGRESS.md)
- [Panduan pemulihan](./RECOVERY_GUIDE.md)
- [Testing](./TESTING.md)
- [Recovery Kit](./RECOVERY_KIT.md)
- [Changelog](./CHANGELOG.md)
