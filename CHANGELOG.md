# Changelog

## Unreleased — Core System

- Migrasikan penyimpanan utama ke IndexedDB dengan object store khusus, indeks, relasi, dan marker migrasi legacy yang idempoten.
- Enkripsi Data Pribadi dengan AES-GCM-256; DEK dibungkus PBKDF2-SHA-256 serta recovery key offline.
- Tambahkan repository API records/entities/media/settings/activity, pencarian dasar, serta operasi relasi dan penghapusan yang terlindungi.
- Tambahkan backup mandiri `.akirabackup` terenkripsi per chunk dengan validasi versi/integritas dan restore atomik termasuk Blob media.
- Integrasikan UI CRUD lama dengan IndexedDB, input kata sandi bertipe password, migrasi otomatis, backup/restore terenkripsi, status kuota, dan kunci Vault.
- Tambahkan pengujian core/PWA menggunakan Node test runner dan fake-indexeddb; perbarui dokumentasi.
- Belum termasuk: UI khusus seluruh 12 modul, pengujian browser native, dan verifikasi deployment GitHub Pages.
