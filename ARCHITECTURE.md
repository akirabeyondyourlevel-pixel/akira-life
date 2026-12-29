# AKIRA LIFE — Rancangan Arsitektur

## Status dan batasan

Dokumen ini menggambarkan arah implementasi, bukan klaim bahwa sistem tersebut sudah tersedia. Saat ini aplikasi adalah satu halaman statis: `index.html`, `style.css`, dan `app.js`; penyimpanan masih `localStorage` dan modul memakai record generik. Tahap persiapan membenahi shell PWA dan validasi input pemulihan tanpa membangun ulang seluruh aplikasi.

## Prinsip

- Berjalan di browser tanpa backend, login, CDN, atau runtime service pihak ketiga.
- IndexedDB menjadi satu-satunya sumber data aplikasi; localStorage tidak digunakan untuk record atau file.
- UI modul memanggil layanan domain, bukan membaca IndexedDB secara langsung.
- Validasi dan normalisasi data dilakukan sebelum transaksi tulis.
- Data sensitif dienkripsi sebelum ditulis; kesalahan penyimpanan dan pemulihan harus terlihat oleh pengguna.
- Repository dipublikasikan sebagai static site, termasuk pada subpath GitHub Pages.

## Lapisan aplikasi yang dituju

1. **Shell PWA** — HTML, CSS, manifest, ikon lokal, routing/view ringan, aksesibilitas, dan service worker.
2. **UI dan modul** — komponen/form khusus modul; validasi field dan rendering menggunakan DOM/text nodes, bukan interpolasi data ke handler inline.
3. **Layanan domain** — aturan utang/piutang, relasi keluarga, kalender, pencarian, aktivitas, dan operasi media.
4. **Repository IndexedDB** — transaksi, indeks, relasi, migrasi skema, serta penanganan quota/abort.
5. **Keamanan dan portabilitas** — Web Crypto untuk vault dan backup; validasi arsip sebelum pemulihan transaksional.

Modul menggunakan layanan bersama untuk pencarian, kategori, file, pengaturan, aktivitas, dan backup. Hubungan antarmodul disimpan dengan ID stabil, bukan salinan objek yang mudah tidak sinkron.

## IndexedDB dan migrasi

Nama database yang direncanakan `akira-life`; upgrade skema menggunakan `version` IndexedDB dan operasi `onupgradeneeded` yang idempoten. Upgrade menambah/membuat store dan indeks, tidak menghapus data. Untuk migrasi besar, migrasikan dalam batch dengan versi migrasi tercatat, dan pertahankan ekspor backup sebelum migrasi.

Transaksi tulis dibuat sesingkat mungkin. Validasi file dan parsing backup berlangsung sebelum transaksi; penggantian data dilakukan dalam satu transaksi readwrite yang mencakup store yang akan diganti. Jika satu operasi gagal, transaksi abort dan versi sebelumnya tetap tersedia.

Rincian store dan indeks awal ada di [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md).

## Enkripsi Personal Vault

- Buat data-encryption key (DEK) acak 256-bit dengan `crypto.getRandomValues`.
- Enkripsi setiap payload sensitif dengan AES-GCM 256-bit, nonce 96-bit baru per operasi, dan additional authenticated data yang mengikat versi skema serta ID record.
- Bungkus DEK dengan key-encryption key yang diturunkan dari passphrase memakai PBKDF2-HMAC-SHA-256 dan salt acak; parameter KDF disimpan agar dapat dibaca kembali.
- Jangan simpan passphrase atau key mentah di localStorage/IndexedDB. CryptoKey aktif hanya berada di memori selama sesi terbuka dan dibuang saat vault dikunci/halaman ditutup.
- Sediakan recovery key acak yang ditampilkan satu kali untuk dibukukan/disimpan offline; simpan hanya salt dan wrapped DEK. Kehilangan passphrase sekaligus recovery key berarti data tidak dapat dipulihkan.
- Jangan pernah mengirim plaintext atau key ke jaringan. Validasi password/KDF gagal tanpa mengubah ciphertext.

Parameter KDF akhir perlu diuji pada perangkat mobile sasaran; jangan menurunkan parameter secara diam-diam demi performa. Re-enkripsi dan rotasi key harus memiliki jalur pemulihan dan backup lebih dahulu.

## Backup dan restore

Format target adalah arsip versi `.akirabackup` berisi manifest, snapshot store, dan blob media yang dirujuk oleh ID. Format arsip menggunakan library ZIP open-source yang dibundel lokal; tidak ada CDN. Manifest mencatat versi format/aplikasi, nama store, jumlah record/file, ukuran, MIME, relasi, dan checksum untuk mendeteksi arsip rusak.

Seluruh arsip dienkripsi dengan Web Crypto memakai passphrase backup (AES-GCM dengan KDF dan salt tersimpan di header). Payload Vault tetap terenkripsi di database maupun dalam backup. UI restore harus:

1. Membatasi/validasi input dan memeriksa versi, struktur, checksum, ukuran, serta referensi file.
2. Meminta konfirmasi dan menampilkan bahwa restore akan mengganti data lokal.
3. Menyimpan snapshot pemulihan sementara atau mengandalkan transaksi atomik sebelum mengganti isi store.
4. Menulis semua store dan media dalam transaksi yang dapat abort; hanya menampilkan sukses setelah commit.

Format JSON saat ini hanya kompatibel sebagai format legacy untuk data generik, tidak memuat media dan tidak terenkripsi.

## PWA, offline, dan GitHub Pages

Manifest, stylesheet, script, ikon, dan gambar shell harus lokal. Jalur aset menggunakan URL relatif terhadap dokumen/registration scope—tanpa root `/`—agar bekerja pada `https://<user>.github.io/<repository>/`. Service worker hanya mengintersep GET same-origin di scope aplikasi; navigasi menggunakan network-first dengan dokumen aplikasi sebagai fallback offline, sementara shell memakai cache berversi. Cache aplikasi lama dibersihkan hanya jika memiliki prefix AKIRA LIFE.

Pembaruan tidak menghapus database. Service worker baru menunggu lifecycle normal agar tidak mengganti shell saat pengguna sedang aktif; perubahan IndexedDB harus memakai migrasi non-destruktif.

## Keamanan rendering dan impor

Record yang diimpor dianggap tidak tepercaya. Periksa versi dan bentuk skema sebelum mengubah state; field teks ditampilkan sebagai teks, dan aksi record menggunakan event delegation serta ID di `dataset`, tidak pernah dalam JavaScript inline. Jangan menganggap escaping HTML cukup untuk konteks atribut atau script. Restore hanya mengubah state setelah parse, validasi, dan konfirmasi berhasil.
