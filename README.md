# AKIRA LIFE — Personal Lite

Versi PWA personal tanpa login, backend, atau layanan pihak ketiga. Aplikasi saat ini masih berupa starter; sebagian besar dari 12 modul belum memiliki model dan fungsi khusus.

## Fitur dasar
- Dashboard Cream Minimal, grid 12 menu, dan navigasi bawah.
- CRUD generik (judul, detail, tanggal, nominal, status) untuk menu dan pencarian atas record generik.
- Pengaturan nama sapaan, sembunyikan/tampilkan menu, serta Light/Dark Mode.
- Ekspor/impor JSON untuk data generik.
- Manifest dan service worker dengan cache shell lokal.

## Cara menjalankan
PWA install membutuhkan hosting HTTPS. Untuk GitHub Pages, publikasikan isi repository dari root branch; jalur manifest, ikon, dan service worker bersifat relatif sehingga dapat berjalan di subpath repository. Buka URL HTTPS di Chrome Android dan pilih menu ⋮ → Install app / Tambahkan ke layar utama.

Bisa juga dijalankan lokal dengan server statis, tetapi membuka index.html langsung dari file manager tidak mengaktifkan service worker/PWA.

## Catatan penting
Data saat ini tersimpan di `localStorage` browser dalam bentuk yang tidak terenkripsi. Jangan masukkan rahasia berisiko tinggi. Backup JSON juga tidak terenkripsi. Browser dapat menghapus data situs; lakukan backup berkala.

## Dokumen pengembangan

- [Rancangan arsitektur](./ARCHITECTURE.md)
- [Rancangan skema IndexedDB](./DATABASE_SCHEMA.md)
- [Progres dan tahapan implementasi](./DEVELOPMENT_PROGRESS.md)
