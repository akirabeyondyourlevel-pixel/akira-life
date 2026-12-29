# AKIRA LIFE — Personal Lite

Versi PWA personal tanpa login, Supabase, atau Google Drive. Data tersimpan lokal di browser/perangkat.

## Fitur dasar
- Dashboard Cream Minimal, grid 12 modul, navigasi bawah.
- Catatan/CRUD dasar di modul, pencarian per modul dan global.
- Pengaturan nama sapaan, sembunyikan/tampilkan menu, Light/Dark Mode.
- Backup JSON dan restore.
- PWA manifest dan service worker.

## Cara menjalankan
PWA install membutuhkan hosting HTTPS. Upload isi folder ini ke repository GitHub baru, aktifkan GitHub Pages (Settings → Pages → Deploy from a branch → main / root), lalu buka URL HTTPS di Chrome Android dan pilih menu ⋮ → Install app / Tambahkan ke layar utama.

Bisa juga dijalankan lokal dengan server statis, tetapi membuka index.html langsung dari file manager tidak mengaktifkan service worker/PWA.

## Catatan penting
Ini starter yang dapat digunakan untuk menyimpan catatan dasar lintas modul, bukan pengganti sistem arsip terenkripsi. Data tersimpan di localStorage browser: jangan masukkan rahasia berisiko tinggi sebelum lapisan PIN/enkripsi ditambahkan. Backup JSON tidak terenkripsi; simpan di tempat pribadi dan jangan dibagikan. Browser dapat menghapus data situs; lakukan backup berkala.
