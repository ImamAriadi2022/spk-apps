# SPK App - Sistem Pendukung Keputusan

Aplikasi Sistem Pendukung Keputusan (SPK) Multi-Kriteria berbasis **Next.js (App Router)**, **PostgreSQL**, dan **Prisma ORM 8**. Mendukung pembobotan **AHP** (dengan uji konsistensi CR) serta metode perangkingan **SAW**, **WP**, **TOPSIS**, dan **PROMETHEE II**.

Lihat [`intro.md`](./intro.md) untuk detail *tech stack* dan struktur direktori proyek.

## Memulai

1. Salin `.env.example` menjadi `.env` dan sesuaikan `DATABASE_URL` PostgreSQL (>= 15).
2. Emit kontrak Prisma 8:
   ```bash
   npm run contract:emit
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

## Verifikasi

```bash
npm run contract:emit
node --test
npm run lint
npm run build
npm run start
```
