# AKIRA LIFE Recovery Kit

This document describes how a developer can inspect, recover, or rebuild an equivalent AKIRA LIFE application if the original application source is unavailable. It is not a self-rebuilding program: a replacement still requires implementation, security review, migration work, and testing.

## Technology and runtime

- Static HTML, CSS, and browser JavaScript; no backend or runtime package/CDN.
- IndexedDB database `akira-life`, schema version 1. `core.js` is the only database adapter and owns transactions, validation, migration, crypto, backup, and restore.
- Web Crypto API provides AES-GCM-256 and PBKDF2-SHA-256. Gallery has its own PBKDF2-derived key; it does not reuse or alter the Personal Vault DEK.
- `manifest.webmanifest` and `sw.js` provide the offline PWA shell. Relative URLs are required for GitHub Pages repository subpaths.
- Node.js is used for tests and the static production build. `fake-indexeddb` is test-only.

## Project map

| Path | Purpose |
|---|---|
| `index.html`, `style.css` | Cream Minimal mobile-first shell and module UI |
| `app.js` | Navigation, dashboards, forms, search, backup UX |
| `core.js` | IndexedDB, shared entities/media, persistence, search, vault and `.akirabackup` |
| `vault.js`, `documents.js`, `contacts.js`, `family-tree.js` | Modules 1–4 |
| `debts.js`, `receivables.js`, `calculator.js`, `notes.js`, `schedule.js` | Modules 5–9 |
| `studio.js`, `portfolio.js`, `gallery.js` | Modules 10–12 |
| `universal-backup.js` | Standard ZIP writer/reader, manifests, integrity checks, universal restore preparation |
| `sw.js`, `manifest.webmanifest`, local icons | Offline PWA shell |
| `tests/` | Node test suite using fake IndexedDB |
| `scripts/build.js` | Copies the static production shell to `dist/` |
| `.github/workflows/pages.yml` | Test/build/deploy GitHub Pages from `akira-life-development` |

## Modules and data stores

All modules share one Core database. Do not create a parallel database or media directory.

1. Personal Vault — encrypted private records and custom field configuration in `records`/`vaultMeta`.
2. Documents — document metadata in `documents`, Blob content in `media`, category/folder references.
3. Contacts — people in `contacts`, optional photo Blob in `media`.
4. Family Tree — `familyMembers`, ID-based `familyRelations`, profile photo Blob.
5. Debt — `debts` plus payment rows linked by `accountId`.
6. Receivables — `receivables` plus payment rows linked by `accountId`.
7. Calculator — calculation history in `calculations`.
8. Notes — `notes`, shared `categories` and `folders`.
9. Schedule — `schedules` and shared categories.
10. AKIRA Studio — `brands`, Studio `records`, `brandAssets`, and `media`.
11. Portfolio — `portfolioItems`, categories, Studio ID references, and media references.
12. Gallery — Gallery album rows in `albums`, encrypted photo/video Blob rows in `media`, Gallery credential metadata in `settings`.

The authoritative field and index list is in `DATABASE_SCHEMA.md`; backup `schema.json` records store names and key paths. Preserve IDs and relationships when migrating. Validate references before replacing data.

## Gallery encryption

Gallery passwords are 8–64 ASCII alphanumeric characters and must contain letters and digits. PBKDF2-HMAC-SHA-256 (600,000 iterations, random 128-bit salt) derives an AES-GCM-256 key. A random 96-bit nonce is stored with each encrypted media metadata row. The password is not persisted. Media bytes are encrypted before being written as Blob values in Core `media`.

The Gallery credential verifier is itself an AES-GCM encrypted constant, not a password hash that can be used as the key. Gallery locks when its view is left or the page is hidden. Losing the Gallery password means encrypted device media cannot be decrypted; there is no reset or recovery key. Changing the password decrypts and re-encrypts all Gallery media before saving the new credential.

Albums contain media ID lists; they do not copy files. Core checks album-to-media references, prevents deleting referenced media, and validates these links during restore.

## Backup formats and recovery

### Encrypted application backup

`.akirabackup` is the Core's authenticated AES-GCM encrypted archive. It is the preferred confidential backup and retains encrypted Gallery bytes. The backup passphrase is needed to restore it; Gallery continues to require its own password.

### Universal ZIP

`AKIRA_LIFE_BACKUP_YYYY-MM-DD_HH-mm-ss.zip` is a standard, uncompressed ZIP32 archive with:

- `database/<store>.json` for every non-media Core store.
- `database/media-index.json` preserving IDs, MIME, sizes, timestamps, owners, album relations, and Gallery metadata.
- `media/<id>--<name>` for each Blob. Gallery media is decrypted while exporting, so the ZIP's Gallery media can be read without Gallery software or its password.
- `manifest.json` listing paths, sizes, SHA-256 digests, modules, and archive version.
- `schema.json`, `README.txt`, and `recovery-kit/` documentation.
- Optional `database/personal-vault.json` only if a user explicitly confirms a plaintext Vault export. The normal database store still contains the encrypted Vault envelopes.

Universal ZIP is intentionally not encrypted. It can expose all regular records and file contents; users must protect it as sensitive data. It uses ZIP32 and does not compress entries. Extremely large archives can exceed browser memory or ZIP32 limits; failed export does not modify IndexedDB. Browser storage quota remains browser-managed and is not given an application-defined cap.

To restore, parse the ZIP central directory, reject unsafe/duplicate paths, verify CRC and each manifest SHA-256/size, require every Core store and media entry, reconstruct Blobs, re-encrypt Gallery files using the Gallery password from the archive, and call Core snapshot validation. Only after all validation succeeds and the user confirms should the Core perform its single atomic IndexedDB replacement transaction. The database is not changed during parse/validation.

The ZIP is readable and self-describing without this application's code. Its encrypted Personal Vault envelopes remain protected and require the Core Vault passphrase/recovery material to read. A plaintext Vault JSON is included only by explicit opt-in.

## Rebuild and test

1. Serve the static root over HTTPS or localhost; `file://` cannot provide the required PWA/Web Crypto environment.
2. Install test dependencies with `npm ci`.
3. Run `npm test`, `npm run build`, JavaScript syntax checks, and `git diff --check`.
4. For equivalent behavior, implement Core stores/relationships and transaction validation before UI modules.
5. Implement key derivation, encryption, safe migration and atomic restore; review security independently.
6. Validate offline navigation, browser quota behavior, Gallery unlock/change-password, ZIP integrity, media preview, and restore in real browsers and Android.
7. Run the GitHub Pages workflow on the development branch and verify the published subpath URL.

An AI or developer can use these documents and the backup schema as recovery input, but cannot guarantee a functionally equivalent or secure application without normal software development and verification.
