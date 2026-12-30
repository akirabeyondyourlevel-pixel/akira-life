# Changelog

## Unreleased — Modul 1: Personal Vault

- Implementasikan UI Personal Vault dengan kategori bawaan Identitas, NIK, NPWP, Rekening Bank, Kartu, Token Listrik, WiFi, E-money, Cicilan, dan Lainnya.
- Tambahkan form dinamis per jenis data; kategori dan jenis data kustom tersimpan terenkripsi.
- Tambahkan tambah/edit/hapus, detail dengan nilai rahasia tersembunyi, pencarian lokal Vault, favorit, dan salin informasi.
- Integrasikan penguncian dan pembukaan passphrase Vault menggunakan mekanisme autentikasi serta enkripsi Core System.
- Sertakan data dan konfigurasi Vault dalam backup/restore Core yang sudah terenkripsi tanpa membuat database atau mekanisme kriptografi baru.
- Tambahkan pengujian fungsional Vault, pemeriksaan ciphertext, migrasi record lama, serta round-trip backup/restore.
- Migrasikan penyimpanan utama ke IndexedDB dengan object store khusus, indeks, relasi, dan marker migrasi legacy yang idempoten.
- Enkripsi Data Pribadi dengan AES-GCM-256; DEK dibungkus PBKDF2-SHA-256 serta recovery key offline.
- Tambahkan repository API records/entities/media/settings/activity, pencarian dasar, serta operasi relasi dan penghapusan yang terlindungi.
- Tambahkan backup mandiri `.akirabackup` terenkripsi per chunk dengan validasi versi/integritas dan restore atomik termasuk Blob media.
- Integrasikan UI CRUD lama dengan IndexedDB, input kata sandi bertipe password, migrasi otomatis, backup/restore terenkripsi, status kuota, dan kunci Vault.
- Tambahkan pengujian Core/Vault/PWA menggunakan Node test runner dan fake-indexeddb; perbarui dokumentasi.
- Belum termasuk: UI khusus 11 modul lainnya, pengujian browser native, dan verifikasi deployment GitHub Pages.
