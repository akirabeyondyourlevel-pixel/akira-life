# Pemulihan dan Backup AKIRA LIFE

## Backup terenkripsi

1. Buka **Cadangkan data terenkripsi**.
2. Buat kata sandi backup minimal 10 karakter dan simpan terpisah dari file.
3. Simpan file `.akirabackup` di lokasi yang aman. Arsip mencakup semua object store dan Blob media, termasuk metadata Vault; isi dienkripsi AES-GCM.
4. Arsip tidak diunggah atau disinkronkan oleh aplikasi.

Kata sandi backup berbeda dari kata sandi Personal Vault. Kata sandi yang hilang tidak dapat direset tanpa membuat backup baru dari perangkat yang masih dapat membuka data.

## Memulihkan arsip penuh

1. Pilih **Pulihkan cadangan** dan pilih `.akirabackup`.
2. Masukkan kata sandi backup.
3. Aplikasi memeriksa autentikasi AES-GCM, versi, ukuran, semua store, Blob, key, dan relasi sebelum meminta konfirmasi.
4. Setelah dikonfirmasi, satu transaksi IndexedDB mengganti database. Jika transaksi gagal, database sebelumnya dipertahankan.
5. Jika file rusak atau kata sandi salah, restore berhenti sebelum transaksi dan data saat ini tidak berubah.

JSON backup lama dapat diimpor untuk record generik/pengaturan/aktivitas saja. JSON tersebut plaintext, tidak membawa media dan bukan cadangan penuh.

## Backup ZIP universal

1. Pilih **Backup ZIP universal**. Aplikasi memperingatkan bahwa ZIP tidak dienkripsi; lindungi file dengan akses OS atau penyimpanan tepercaya.
2. Jika Gallery memiliki sandi, masukkan sandinya agar file Gallery dapat didekripsi hanya untuk pembuatan ZIP. Jika Personal Vault terbuka, konfirmasi terpisah menawarkan ekspor plaintext; batalkan opsi itu untuk mempertahankan Vault hanya sebagai ciphertext.
3. Arsip standar berisi `database/` JSON untuk setiap store, `database/media-index.json`, seluruh file di `media/`, `manifest.json` dengan SHA-256, `schema.json`, `README.txt`, dan `recovery-kit/`.
4. Untuk restore, pilih **Pulihkan ZIP universal**. CRC ZIP, manifest, hash, ukuran, semua store, media, dan relasi diperiksa sebelum konfirmasi. Media Gallery kemudian dienkripsi ulang dengan sandi yang diminta dari arsip.
5. Setelah konfirmasi, Core mengganti seluruh database dalam satu transaksi IndexedDB atomik. ZIP yang rusak atau salah sandi Gallery berhenti sebelum transaksi.

ZIP universal dapat dibaca tanpa AKIRA LIFE; isinya tidak rahasia dan Gallery media di dalamnya plaintext. Restore mempertahankan ID dan relasi, lalu menyimpan ulang Gallery media terenkripsi. Personal Vault ciphertext tetap memerlukan sandi/recovery Vault; plaintext tambahan hanya ada jika pengguna secara eksplisit memilihnya.

ZIP dibangun tanpa kompresi untuk menghindari dependency runtime luar. Format ZIP32 mempunyai batas 4 GiB dan operasi tetap tunduk pada memori browser; backup terenkripsi `.akirabackup` adalah pilihan untuk arsip rahasia.

## Personal Vault

Kata sandi Vault membungkus DEK; recovery key acak ditampilkan satu kali saat Vault dibuat. Simpan recovery key offline dan jangan letakkan di repository atau bersama database browser. Jika kata sandi terlupa, gunakan **Pulihkan akses Vault** dan recovery key untuk menetapkan kata sandi baru.

Jika kata sandi **dan** recovery key hilang, data Vault tidak dapat didekripsi. Aplikasi tidak memiliki server atau escrow untuk memulihkannya. Arsip `.akirabackup` tetap memerlukan kata sandi backup untuk dibuka; ia tidak otomatis mengganti kata sandi Vault.

## Migrasi dari versi lama

Saat aplikasi baru dibuka, data dari `localStorage` versi lama divalidasi lalu ditransaksikan ke IndexedDB. Jika ada Data Pribadi, migrasi meminta pembuatan/pembukaan Vault dahulu. Sumber localStorage baru dihapus setelah migrasi berhasil dan state dapat dibaca kembali. Jika validasi, kata sandi, atau penyimpanan gagal, sumber legacy tidak dihapus; buka kembali aplikasi dan coba lagi. Jangan menghapus data situs/browser sebelum migrasi selesai dan backup dibuat.

## Kehilangan data browser

IndexedDB terikat ke origin dan profil browser. Menghapus data situs, mengganti browser/perangkat, atau kegagalan media penyimpanan dapat menghapus data lokal. Pulihkan dari `.akirabackup` yang tersimpan terpisah. Tanpa backup, aplikasi tidak dapat mengambil data dari perangkat lain.

## Checkpoint dan rollback kode

Checkpoint Git:

- `akira-life-checkpoint-initial-2026-12-29` — repository sebelum perubahan.
- `akira-life-checkpoint-preparation-2026-12-29` — PWA dan tahap persiapan.
- `akira-life-checkpoint-core-system-2026-12-29` — implementasi Core System setelah suite Node/fake-indexeddb lulus; belum merupakan verifikasi browser native.

Untuk kembali ke checkpoint lama tanpa menghapus riwayat, gunakan branch inspeksi baru dari tag atau `git revert <commit>` pada branch kerja setelah memastikan commit mana yang dibatalkan. Jangan gunakan `reset --hard` atau force push untuk pemulihan normal.
