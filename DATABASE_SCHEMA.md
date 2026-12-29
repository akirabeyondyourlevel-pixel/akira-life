# Rancangan Skema Database AKIRA LIFE

**Status:** rancangan; belum diterapkan. Penyimpanan saat ini masih `localStorage` dan struktur record generik.

## Database dan konvensi

- Database: `akira-life`; gunakan versi IndexedDB monotonik untuk upgrade.
- Semua entitas memiliki `id` UUID, `createdAt`, dan `updatedAt` ISO timestamp (UTC), kecuali pengaturan/key metadata.
- Relasi memakai ID; aplikasi memvalidasi referensi sebelum commit karena IndexedDB tidak menyediakan foreign key.
- Data foto/dokumen/video disimpan sebagai `Blob` di object store, bukan sebagai base64 di record.
- Gunakan indeks untuk lookup yang sering: `byUpdatedAt`, `byCategory`, `byDate`, serta foreign-key index seperti `byPersonId`.

## Object store yang direncanakan

| Store | Isi utama | Indeks / relasi |
|---|---|---|
| `settings` | Tema, locale, profil lokal, dashboard, notifikasi, schema metadata | keyPath `key` |
| `categories` | Kategori kustom per modul | `byModule`, `byName` |
| `vaultItems` | Metadata minimum + ciphertext, IV, versi enkripsi; plaintext tidak disimpan | `byCategory`, `byFavorite`, `byUpdatedAt` |
| `vaultMeta` | Salt/KDF params dan wrapped DEK/recovery key; bukan password atau key mentah | keyPath `key` |
| `documents` | Nama, folder, kategori, metadata MIME/ukuran, `blobId` | `byFolder`, `byCategory`, `byName`, `byUpdatedAt` |
| `contacts` | Nama, telepon, email, alamat, catatan, foto `blobId`, kategori/favorit | `byName`, `byCategory`, `byFavorite` |
| `familyMembers` | Identitas anggota, tanggal lahir/meninggal, foto, cabang keluarga | `byName`, `byBranch` |
| `familyRelations` | `fromId`, `toId`, tipe relasi (parent/spouse), metadata relasi | `byFromId`, `byToId`, `byType`; cegah siklus parent dan relasi duplikat di layanan domain |
| `debts` | Pemberi pinjaman, nominal awal, tanggal, jatuh tempo, catatan | `byDueDate`, `byStatus`, `byUpdatedAt` |
| `receivables` | Peminjam, nominal awal, tanggal, jatuh tempo, catatan | `byDueDate`, `byStatus`, `byUpdatedAt` |
| `payments` | Debt/receivable `accountId`, jumlah, tanggal, catatan | `byAccountId`, `byDate`; perubahan saldo dan pembayaran satu transaksi |
| `calculations` | Ekspresi terstruktur, hasil, tipe konversi, waktu | `byCreatedAt` |
| `notes` | Judul, body, folder/kategori, pin/favorit | `byUpdatedAt`, `byFolder`, `byPinned`, `byFavorite` |
| `schedules` | Waktu, zona waktu, pengulangan, kategori, status reminder | `byStartAt`, `byCategory` |
| `brands` | Nama, deskripsi, kontak, logo `blobId`, informasi bisnis | `byName` |
| `products` | Brand ID, kategori, deskripsi, harga/metadata produk | `byBrandId`, `byCategory`, `byName` |
| `brandExpenses` | Brand ID, biaya, tanggal, kategori, catatan, file pendukung | `byBrandId`, `byDate` |
| `brandAssets` | Brand ID, jenis aset, file `blobId`, metadata | `byBrandId`, `byCreatedAt` |
| `portfolioItems` | Jenis proyek, URL, status, thumbnail `blobId`, deskripsi | `byStatus`, `byCategory`, `byUpdatedAt` |
| `albums` | Nama, catatan, tanggal | `byName`, `byUpdatedAt` |
| `media` | Blob foto/video, MIME, ukuran, thumbnail `blobId`, album ID | `byAlbumId`, `byCreatedAt`, `byMimeType` |
| `activity` | Jenis aksi, modul, target ID, waktu, ringkasan non-sensitif | `byCreatedAt`, `byModule` |

`payments` menghindari duplikasi struktur pembayaran dan menyimpan histori; saldo adalah nominal awal dikurangi total pembayaran valid. Penghapusan person/album/brand harus menjalankan aturan relasi yang eksplisit (batalkan, pindahkan, atau hapus dependen setelah konfirmasi), tidak meninggalkan orphan.

## Transaksi dan integritas

- Validasi semua nominal sebagai finite non-negative integer dalam unit terkecil mata uang (rupiah); jangan gunakan floating point untuk penjumlahan saldo.
- Pembayaran bertahap dan saldo diperbarui dalam satu transaksi.
- Relasi keluarga ditulis melalui layanan yang memeriksa self-link, duplikasi, pasangan yang sudah ada, dan siklus ancestor.
- Penghapusan file memeriksa referensi sebelum menghapus blob.
- Restore memvalidasi referensi semua store terlebih dahulu, lalu mengganti snapshot dengan transaksi readwrite; quota/abort mempertahankan database lama.

## Migrasi

`onupgradeneeded` hanya menambah/memperbarui object store dan indeks yang dibutuhkan. Migrasi data besar memakai marker progres dan batch, sehingga dapat dilanjutkan setelah tab berhenti. Jangan menghapus store lama sampai migrasi terverifikasi dan backup dapat dipulihkan.
