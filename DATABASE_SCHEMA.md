# AKIRA LIFE — Skema IndexedDB

## Status

Database `akira-life`, schema version `1`, telah diterapkan di `core.js`. Semua object store dibuat saat `onupgradeneeded`; operasi upgrade hanya membuat store/indeks yang belum ada dan tidak menghapus data.

## Object store dan indeks

Semua entitas memakai keyPath `id` kecuali `settings`, `appMeta`, dan `vaultMeta` yang memakai keyPath `key`.

| Store | Peran | Indeks |
|---|---|---|
| `records` | Data generik UI lama; record Personal Vault disimpan sebagai envelope ciphertext | `byModule`, `byModuleCreated`, `byUpdatedAt` |
| `settings` | Pengaturan aplikasi, termasuk tema, locale, profil, dashboard | — |
| `activity` | Riwayat aktivitas; judul Data Pribadi dinormalisasi agar tidak bocor | `byCreatedAt`, `byModule` |
| `appMeta` | Marker migrasi lokal dan metadata aplikasi | — |
| `vaultMeta` | Salt/KDF params dan wrapped DEK/recovery key; bukan kata sandi atau key plaintext | — |
| `categories` | Kategori kustom per modul | `byModule`, `byName` |
| `folders` | Folder/hierarki folder | `byModule`, `byParentId`, `byName` |
| `documents` | Metadata dokumen (nama, mediaId, ukuran, MIME, ekstensi, tanggal upload) dan referensi folder/kategori | `byFolder`, `byCategory`, `byName`, `byUpdatedAt` |
| `contacts` | Kontak, kategori, favorit, referensi foto | `byName`, `byCategory`, `byFavorite` |
| `familyMembers` | Identitas anggota keluarga/cabang | `byName`, `byBranch` |
| `familyRelations` | Relasi parent/spouse antaranggota | `byFromId`, `byToId`, `byType` |
| `debts` | Metadata utang | `byDueDate`, `byStatus`, `byCategory`, `byUpdatedAt` |
| `receivables` | Metadata piutang | `byDueDate`, `byStatus`, `byCategory`, `byUpdatedAt` |
| `payments` | Pembayaran dan relasi ke utang/piutang | `byAccountId`, `byDate` |
| `calculations` | Riwayat perhitungan | `byCreatedAt` |
| `notes` | Catatan, folder, kategori, pin/favorit | `byUpdatedAt`, `byFolder`, `byPinned`, `byFavorite` |
| `schedules` | Jadwal, kategori, waktu | `byStartAt`, `byCategory` |
| `brands` | Brand dan informasi bisnis | `byName` |
| `products` | Produk dengan relasi brand/kategori | `byBrandId`, `byCategory`, `byName` |
| `brandExpenses` | Pengeluaran brand | `byBrandId`, `byCategory`, `byDate` |
| `brandAssets` | Aset brand dan file | `byBrandId`, `byCategory`, `byCreatedAt` |
| `portfolioItems` | Karya portofolio, kategori/tag/status, relasi Studio berbasis ID, thumbnail dan daftar media | `byStatus`, `byCategory`, `byUpdatedAt` |
| `albums` | Album Gallery; `mediaIds` menghubungkan satu Blob ke banyak album | `byName`, `byUpdatedAt` |
| `media` | Blob dokumen/foto/video dengan metadata MIME/ukuran/owner/album; Gallery Blob terenkripsi AES-GCM | `byOwnerStore`, `byOwnerId`, `byAlbumId`, `byMimeType`, `byCreatedAt` |

Store khusus modul sudah tersedia sebagai struktur/API, tetapi tidak seluruhnya sudah dihubungkan ke UI dan memiliki field domain final. AKIRA Studio memakai store yang sudah ada: `brands` untuk workspace, `brandAssets`/`media` untuk logo dan lampiran, serta `records` generik dengan module `AKIRA Studio` dan kind proyek/tugas/catatan. Tidak ada perubahan schema version atau object store.

## Bentuk data penting

- `records` biasa menyimpan `{id,module,title,body,date,amount,status,created,updatedAt,...}`. Untuk module `Data Pribadi`, hanya `{id,module,encrypted,envelopeVersion,envelope,created,updatedAt}` yang tersimpan; title/body/tanggal/nominal berada dalam ciphertext AES-GCM.
- Record konfigurasi kategori/jenis Vault berada di store `records` yang sama, dengan `module: "Data Pribadi"` dan envelope terenkripsi. Tidak ada store atau database baru.
- `settings` menyimpan `{key:"app",value:{name,banner,hidden,order,dark,language}}`.
- `vaultMeta` menyimpan salt, jumlah iterasi PBKDF2, wrapped DEK dengan kata sandi, dan wrapped DEK dengan recovery key.
- `media` menyimpan `{id,name,mimeType,size,blob,ownerStore,ownerId,albumId,createdAt,updatedAt}`. Blob tetap Blob, tidak dikonversi ke base64.
- Workspace AKIRA Studio menyimpan identitas/kategori/status dalam `brands` dan menandai `studioWorkspace`; logo menunjuk ke `media` lewat `logoMediaId`. Proyek, tugas, dan catatan brand adalah record Core biasa dengan `created` numerik (untuk validasi backup) serta `brandId`/`projectId` berbasis ID. Lampiran Studio memakai `brandAssets` dan Blob `media` dengan owner yang diverifikasi Core.
- Dokumen menyimpan Blob di store `media`, dengan `ownerStore: "documents"` dan `ownerId` yang merujuk ke metadata `documents`; row dokumen memegang `mediaId`. Semua bagian masuk backup yang sama.
- Karya Portofolio memakai `portfolioItems` dengan `categoryId`, `brandId`/`projectId` opsional, tag dan tautan HTTP(S). Row menyimpan `thumbnailMediaId` dan daftar `mediaIds`; setiap media tetap Blob dengan `ownerStore: "portfolioItems"` dan `ownerId` karya. Core memvalidasi setiap ID media dalam transaksi tulis/restore, menolak penghapusan media yang direferensikan, dan melindungi penghapusan karya yang masih memiliki media. Perluasan ini tidak mengubah versi DB.
- Gallery menyimpan row album `{id,module:"Galeri",name,mediaIds:[mediaId...]}` pada `albums`. File Gallery tersimpan sebagai Blob AES-GCM di `media`, dengan `gallery` metadata berisi nama/tanggal/MIME/ukuran asli/favorit/nonce; nilai `name` media Core adalah ID acak agar nama file tidak ikut masuk di row generik. ID file yang sama dapat muncul di `mediaIds` beberapa album tanpa Blob duplikat. Credential Gallery berupa salt, parameter PBKDF2, serta verifier AES-GCM tersimpan di `settings` key `gallery-security-v1`; sandi/key tidak disimpan.
- Data pembayaran menggunakan integer rupiah aman (`Number.isSafeInteger`) dan `accountType` (`debt`/`receivable`) + `accountId`.

## API dan integritas

Core API: `records.get/list/put/delete`, `entities.get/list/put/delete`, `media.get/list/put/delete`, `settings.get/set`, `activity.add/list`, `search`, `vault`, `backup`, `migrateLegacy`, dan `loadApplicationState`. Transaksi IndexedDB tetap internal agar modul tidak dapat menulis plaintext langsung ke store Vault.

Relasi keluarga memerlukan anggota yang ada, menolak self-link, duplikasi spouse/parent, dan siklus parent. Folder memerlukan parent yang ada dan menolak siklus. Payment dan produk/pengeluaran/aset brand memeriksa owner dalam transaksi bersama. Penghapusan kategori/folder/brand/album/orang/akun/karya yang masih direferensikan ditolak.

File media ditulis sebagai Blob dan dapat dihubungkan ke owner dalam satu transaksi. Restore memeriksa daftar seluruh store, key unik, relasi keluarga/pembayaran/brand/folder/kategori/media, dan integritas Vault sebelum transaksi penggantian. Core memeriksa `albums.mediaIds` saat menyimpan/restore dan mencegah penghapusan Blob yang masih terhubung. Modul Documents memvalidasi mediaId/owner saat membaca dan menghapus file lewat Core API agar aturan referensi tetap berlaku.

## Migrasi dan pemulihan

Versi database saat ini `1`; perubahan store berikutnya harus menaikkan `DB_VERSION`, menambah migrasi non-destruktif, dan menguji upgrade dari setiap versi yang didukung. Marker `legacy-local-storage-v1` membuat migrasi `akira-life-lite-v1` idempoten. Salinan localStorage hanya dihapus setelah migrasi dan pembacaan ulang sukses.

Backup menyertakan seluruh store dan Blob. Restore menjalankan `clear` dan `put` untuk semua store dalam satu transaksi readwrite; abort mempertahankan isi sebelumnya. Lihat [RECOVERY_GUIDE.md](./RECOVERY_GUIDE.md).

Personal Vault menggunakan konfigurasi versi 1 berisi kategori bawaan serta kategori/jenis kustom. Definisi field dan data formulir berada di payload terenkripsi record Vault, bukan di store kategori plaintext.
