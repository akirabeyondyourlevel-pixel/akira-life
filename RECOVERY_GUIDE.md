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
