# Tech Stack & Pengenalan Proyek (`spk-app`)

Dokumen ini mendefinisikan *tech stack*, struktur proyek, serta perintah utama yang digunakan pada proyek **`spk-app`** (versi `0.1.0`) — aplikasi web *full-stack* berbasis **Next.js (App Router)** dengan database **PostgreSQL** dan **Prisma ORM 8**.

---

## 1. Tech Stack Utama

| Kategori | Teknologi | Versi | Keterangan |
| :--- | :--- | :--- | :--- |
| **Runtime & Package Manager** | Node.js & npm | `v22.22.2` / `10.9.7` | Lingkungan runtime JavaScript dan manajemen paket |
| **Full-Stack Framework** | Next.js (App Router) | `16.4.6` | Menggunakan Turbopack, `cacheComponents: true`, dan `partialPrefetching: true` |
| **UI Library** | React & React DOM | `19.3.0` | Library antarmuka pengguna untuk komponen server & klien |
| **Styling** | Tailwind CSS & `@tailwindcss/turbopack` | `4.3.3` | Utility-first CSS terintegrasi dengan loader Turbopack di `next.config.mjs` |
| **Database** | PostgreSQL | - | Database relasional utama, dikonfigurasi lewat `DATABASE_URL` di `.env` |
| **ORM & Database Driver** | Prisma ORM 8 (`prisma`, `@prisma/orm-postgres`, `@prisma/cli-engine`) & `pg` | `^8.0.0-rc.36` / `^8.0.0-rc.25` / `^0.10.4` / `^8.23.1` | ORM berbasis *contract* (`contract.prisma`) dengan driver PostgreSQL `pg` dan `dotenv` (`^18.0.10`) |
| **Bahasa Pemrograman** | JavaScript & TypeScript | `@types/node ^26.6.11` | Kode aplikasi Next.js di `src/app/` menggunakan JavaScript (alias `@/*` → `./src/*` di `jsconfig.json`), sedangkan konfigurasi & runtime Prisma (`prisma.config.ts`, `src/prisma/db.ts`) menggunakan TypeScript (`tsconfig.json`) |
| **Linting** | ESLint & `eslint-config-next` | `^9` / `16.4.6` | Aturan linting proyek pada `eslint.config.mjs` |

> **Catatan Dependensi:** Paket `@prisma/client` (`^7.10.1`) masih tercatat di `package.json` dari langkah instalasi awal. Jika seluruh akses database proyek ini memakai `@prisma/orm-postgres` (Prisma 8), `@prisma/client` bersifat opsional dan dapat dihapus nanti agar dependensi tetap bersih.

---

## 2. Struktur Direktori & File Penting

```text
spk-app/
├── public/                     # Aset statis publik
├── src/
│   ├── app/                    # Halaman, layout, dan styling Next.js App Router
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   └── prisma/                 # Skema/contract & koneksi Prisma 8
│       ├── contract.prisma     # Sumber definisi model database
│       ├── contract.json       # Hasil emit contract dalam format JSON
│       ├── contract.d.ts       # Tipe TypeScript hasil emit contract
│       └── db.ts               # Instance/koneksi database Prisma ORM
├── .env                        # Variabel lingkungan lokal (DATABASE_URL, dsb.)
├── .env.example                # Contoh variabel lingkungan
├── eslint.config.mjs           # Konfigurasi ESLint
├── jsconfig.json               # Alias path JavaScript (@/* -> ./src/*)
├── next.config.mjs             # Konfigurasi Next.js (Turbopack, Cache Components, Partial Prefetching)
├── package.json                # Daftar dependensi dan script proyek
├── prisma-8.md                 # Referensi dokumentasi Prisma 8 hasil inisialisasi
├── prisma.config.ts            # Konfigurasi Prisma CLI & adapter PostgreSQL
└── tsconfig.json               # Konfigurasi TypeScript
```

---

## 3. Perintah (Scripts) Utama

Perintah berikut tersedia di `package.json`:

- **`npm run dev`** — Menjalankan server pengembangan (`next dev`).
- **`npm run build`** — Mem-build aplikasi untuk produksi (`next build`).
- **`npm run start`** — Menjalankan hasil build produksi (`next start`).
- **`npm run lint`** — Memeriksa kualitas dan gaya kode menggunakan ESLint (`eslint`).
- **`npm run contract:emit`** — Menjalankan `prisma contract emit` untuk memperbarui `contract.json` dan `contract.d.ts` setelah melakukan perubahan pada `src/prisma/contract.prisma`.

> **Catatan PowerShell di Windows:** Jika terminal PowerShell memblokir eksekusi `npm.ps1` karena *Execution Policy*, gunakan `npm.cmd` (contoh: `npm.cmd run dev`) atau jalankan dari Command Prompt (`cmd`).
