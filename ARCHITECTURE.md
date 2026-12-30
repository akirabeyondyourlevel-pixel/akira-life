# AKIRA LIFE — Arsitektur

## Status implementasi

Core System berjalan di browser dan tidak memerlukan backend/CDN. `core.js` menyediakan IndexedDB, migrasi, penyimpanan entitas dan Blob, enkripsi Vault, pencarian, serta backup/restore. `app.js` memakai Core API; fallback penyimpanan utama ke localStorage tidak ada. UI domain khusus tersedia untuk seluruh 12 modul.

## Lapisan aplikasi

1. **PWA shell** — `index.html`, `style.css`, `manifest.webmanifest`, aset lokal, dan `sw.js`.
2. **UI** — `app.js`; event handler menerima input melalui DOM, tidak menggunakan `eval` atau inline handler untuk ID record.
3. **Core API** — `core.js`; modul menggunakan `records`, `entities`, `media`, `settings`, `activity`, `vault`, `backup`, dan `search`.
4. **IndexedDB** — database `akira-life`, versi skema `1`, object store per domain, indeks, serta transaksi atomik untuk operasi terkait.
5. **Web Crypto** — AES-GCM-256 dan PBKDF2-HMAC-SHA-256; semua kriptografi berjalan lokal.
6. **Universal ZIP** — `universal-backup.js` membuat arsip ZIP32 mandiri dan memvalidasi ukuran, CRC-32, SHA-256, path, database, serta relasi sebelum restore Core atomik.

Tidak ada transaksi mentah yang mengekspos store internal (`records`, `vaultMeta`, `appMeta`, `activity`) ke UI. Record Personal Vault harus lewat `records.put/list/get/delete` agar enkripsi tidak dapat dilewati oleh jalur penyimpanan normal.

## IndexedDB dan migrasi

Database menggunakan object store dengan keyPath stabil dan indeks untuk module, tanggal, folder, kategori, parent/owner, dan pencarian terstruktur. `onupgradeneeded` membuat store/indeks yang belum ada dan tidak menghapus data lama. Versi skema dinaikkan saat perubahan struktur berikutnya; backup merekam versi database.

Saat pertama dibuka, aplikasi memeriksa `localStorage` key lama `akira-life-lite-v1`. Migrasi memvalidasi payload, mengenkripsi semua record `Data Pribadi` sebelum penulisan, lalu menyimpan record, pengaturan, aktivitas, serta marker migrasi dalam transaksi. Salinan lama dihapus hanya setelah transaksi dan pembacaan ulang berhasil. Jika data lama rusak, kata sandi dibatalkan, atau penulisan gagal, sumber legacy tidak dihapus.

Store `records` menyimpan record generik untuk UI yang sudah ada. Store khusus entitas dan media tersedia sebagai dasar modul. Helper relasi memeriksa owner, pembayaran, relasi keluarga tanpa duplikasi/siklus, dan folder tanpa siklus; penghapusan menolak entitas yang masih memiliki relasi.

## Personal Vault

- DEK acak 256-bit dibuat dengan `crypto.getRandomValues`; CryptoKey aktif non-extractable dan hanya berada di memori.
- Payload `Data Pribadi` dienkripsi AES-GCM-256 dengan nonce baru 96-bit dan AAD yang mengikat ID record serta versi envelope.
- DEK dibungkus oleh key yang diturunkan dari kata sandi via PBKDF2-SHA-256, salt acak 128-bit, 600.000 iterasi.
- Kunci pemulihan acak 256-bit membungkus DEK secara terpisah. Hanya wrapped key yang tersimpan di `vaultMeta`; recovery code ditampilkan satu kali dan tidak disimpan.
- Kata sandi dan recovery code tidak masuk IndexedDB/localStorage. Vault dikunci dan cache record dibersihkan saat tab ditutup/dipindahkan ke BFCache atau lewat tombol Kunci.
- Kehilangan kata sandi dan recovery code berarti record Vault tidak dapat dipulihkan.
- `vault.js` menyediakan logika domain/UI tanpa penyimpanan terpisah. Isi data dan konfigurasi kategori/jenis kustom disimpan sebagai record `Data Pribadi` melalui `records.put`; keduanya mendapat envelope AES-GCM yang sama, dan otomatis ikut backup/restore Core.
- Kategori bawaan: Identitas, NIK, NPWP, Rekening Bank, Kartu, Token Listrik, WiFi, E-money, Cicilan, dan Lainnya. Jenis data menentukan field dan tipe input; jenis kustom menambahkan field teks buatan pengguna.
- Pembukaan Vault meminta passphrase lokal yang membuka DEK Core, bukan autentikasi server atau biometrik. Recovery key Core tetap tersedia untuk pemulihan akses.

## Documents

- `documents.js` menyimpan metadata pada object store `documents`, kategori/folder pada store Core yang sudah ada, dan konten file sebagai Blob lewat `media.put`. Tidak ada database kedua, base64, server, atau layanan file eksternal.
- Upload menerima PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, TXT, serta gambar PNG/JPEG/GIF/WebP/BMP/SVG/AVIF/TIFF. Ekstensi dan signature awal diperiksa; file yang tidak dikenal atau header-nya tidak cocok ditolak sebelum disimpan.
- Preview memakai browser untuk PDF/gambar, menampilkan TXT/SVG sebagai teks (SVG tidak dieksekusi), dan membatasi teks pratinjau sampai 1 MiB. Format Office diunduh untuk dibuka dengan aplikasi yang sesuai karena tidak ada parser/runtime eksternal.
- Metadata menyimpan nama, ukuran, MIME, ekstensi, waktu upload, kategori, folder, dan ID media. Media terhubung ke owner `documents`; rename menyelaraskan nama metadata, dan hapus melepas referensi dengan rollback jika langkah penghapusan gagal.
- Backup Core sudah mencakup store dokumen dan Blob media; validasi restore memeriksa referensi sebelum transaksi atomik.

## AKIRA Studio

- `studio.js` menggunakan object store Core `brands` untuk workspace, `brandAssets` dan `media` untuk lampiran/logo Blob, serta `records` dengan `module: "AKIRA Studio"` dan `kind` (`project`, `task`, `brandNote`) untuk data proyek, tugas, dan catatan. Tidak ada database atau object store baru.
- Workspace menandai data yang dikelola Studio, memakai ID brand sebagai relasi, serta dapat diarsipkan/diaktifkan tanpa menghapus data. Empat slot awal adalah affordance kosong, bukan brand atau statistik buatan; aplikasi tidak mengasumsikan nama brand yang belum dikonfigurasi.
- List dan statistik dihitung dari record aktual. Progres proyek diturunkan dari jumlah tugas selesai; workspace arsip menolak perubahan proyek/tugas/catatan/aset (tetap dapat diaktifkan kembali), dan proyek yang masih berisi tugas tidak dapat dihapus.
- Tugas yang memiliki deadline dan pengingat membuat jadwal satu-kali lewat layanan Schedule Core. Penandaan selesai menyelaraskan status agenda dan penghapusan tugas menghapus agenda terkait. Izin notifikasi tetap mengikuti aksi opt-in dan batasan browser Schedule.
- Aset punya row `brandAssets` dan `mediaId` dengan `ownerStore: "brandAssets"`/`ownerId`; penghapusan melepas referensi sebelum menghapus Blob. Core backup/restore mencakup semua record, brand, agenda, metadata aset, dan konten Blob yang sama.
- Pencarian global memakai judul/body record Studio melalui Core search. UI mengarahkan hasil proyek/tugas/catatan ke workspace terkait; data bisnis tidak dikirim ke server.

## Galeri Pribadi

- `gallery.js` menggunakan Core `media`, `albums`, `settings`, dan storage estimate; tidak membuat database/media store lain. Data album menyimpan daftar ID media, sehingga file yang tergabung di banyak album tidak digandakan.
- Foto/video yang diterima diperiksa ekstensi, MIME, dan signature. Blob dienkripsi dengan AES-GCM-256 menggunakan kunci PBKDF2-HMAC-SHA-256 khusus Gallery (salt acak, 600.000 iterasi); sandi dan CryptoKey tidak disimpan.
- Metadata file Galeri tetap perlu tersedia untuk organisasi/pencarian dan karena itu tidak dienkripsi. Blob foto/video dienkripsi. Sandi terlupa tidak dapat direset; backup universal meminta sandi yang benar untuk mendekripsi Gallery saat ekspor.
- Core memvalidasi relasi `albums.mediaIds`, melindungi media yang masih direferensikan, dan memeriksa metadata Gallery ketika snapshot dipulihkan. Lock Gallery memusnahkan referensi CryptoKey aplikasi saat navigasi meninggalkan modul; browser mengontrol pembersihan memori aktual.

## Backup ZIP universal

- `.akirabackup` Core tetap backup rahasia terenkripsi. ZIP universal merupakan format terpisah dan eksplisit: JSON semua store, indeks media, file Blob, manifest SHA-256, schema, README, serta recovery kit.
- Gallery Blob didekripsi ke file asli dalam ZIP setelah verifikasi sandi. Restore memeriksa CRC-32 ZIP, hash/ukuran setiap entry, seluruh store dan referensi, lalu mengenkripsi kembali media Gallery memakai credential yang disertakan sebelum memanggil validasi/restore Core.
- ZIP universal tidak dienkripsi. Konfirmasi UI menjelaskan konten sensitif; Personal Vault plaintext hanya dimasukkan setelah persetujuan terpisah. Biasanya store Records tetap membawa envelope Vault ciphertext.
- ZIP32 tidak mendukung arsip di atas batas format 4 GiB dan operasi membaca/menghasilkan arsip memerlukan buffer memori. Jika kapasitas atau memori habis, export gagal tanpa mengubah database. Backup terenkripsi chunked tetap disediakan sebagai alternatif.

Data modul lain **belum dienkripsi saat tersimpan di perangkat**. Backup penuh dienkripsi, tetapi jangan menganggap semua object store telah dienkripsi at-rest.

## Backup dan restore

Format `.akirabackup` adalah arsip biner mandiri bertanda `AKIRABKP`, bukan JSON atau ZIP. Header menyimpan versi format, PBKDF2-SHA-256, salt, ukuran, ID arsip, dan parameter chunk; data JSON database serta Blob media berada dalam ciphertext AES-GCM. Arsip dibagi menjadi chunk 1 MiB, tiap chunk memiliki nonce unik turunan dari prefix acak arsip dan counter, serta AAD arsip/counter. Autentikasi GCM mendeteksi perubahan atau pemotongan data.

Restore mendekripsi dan memvalidasi seluruh manifest, store, key, file, referensi, dan relasi sebelum menyentuh database. Penggantian seluruh store dilakukan dalam satu transaksi IndexedDB readwrite; jika put/clear gagal, transaksi abort mempertahankan data lama. Restore baru meminta konfirmasi setelah persiapan valid selesai. JSON lama hanya mengganti record generik, pengaturan, dan aktivitas; media/store lain dipertahankan dan JSON legacy tetap tidak terenkripsi.

Web Crypto tidak menyediakan enkripsi streaming. Implementasi mengolah input per chunk untuk menghindari satu operasi AES besar, tetapi browser tetap menyimpan chunk terenkripsi dan objek Blob selama ekspor/pemulihan. Ukuran arsip praktis dibatasi memori, quota, dan kemampuan browser; error tidak mengubah database sebelum commit.

## Keamanan dan batas browser

Struktur, key, dan relasi backup divalidasi sebelum restore; teks UI di-escape dan aksi record memakai event delegation. Tidak ada dependency runtime eksternal. Kode yang berjalan pada origin aplikasi tetap dapat membaca UI atau memanggil API browser; karena itu jangan meng-host file yang tidak tepercaya pada origin yang sama.

Data hanya tersedia dalam browser/profile perangkat tersebut; tidak ada sinkronisasi. Browser dapat menghapus IndexedDB. Gunakan backup terenkripsi berkala dan simpan kata sandinya terpisah dari arsip.

## PWA dan GitHub Pages

Manifest dan asset memakai URL relatif; service worker hanya mengintersep GET same-origin di scope. Shell cache mencakup `core.js`, `vault.js`, `documents.js`, dan aset lokal, navigasi memakai network-first dengan `index.html` sebagai fallback offline. Cache versi lama dibersihkan hanya jika memakai prefix AKIRA LIFE. IndexedDB tidak dihapus saat service worker diperbarui.

PWA beroperasi pada HTTPS/localhost; installability dan persistence bergantung browser. Service worker maupun IndexedDB tidak dapat bekerja pada akses `file://`.
