# Dokumentasi Bug #2 — Audit & Perbaikan Proyek `spk-app`

**Tanggal:** 2026-11-27  
**Status:** Selesai / Resolved (2026-11-27)  
**Lingkungan:** Next.js `16.4.6` (Turbopack), Node.js `v22.22.2`, Prisma ORM 8 (`prisma ^8.0.0-rc.36`, `@prisma/orm-postgres ^8.0.0-rc.25`), PostgreSQL (`pg ^8.23.1`).

---

## Ringkasan Hasil Verifikasi (Sebelum vs Sesudah Perbaikan)

| Perintah | Hasil Sebelum Perbaikan | Hasil Sesudah Perbaikan | Keterangan Observasi Final |
| :--- | :--- | :--- | :--- |
| `npm.cmd run contract:emit` | ✅ Lulus (`exit 0`) | ✅ Lulus (`exit 0`) | Berhasil emit `contract.json` & `contract.d.ts` (`storageHash: 45824b8b73e2205fe13c5685925bf3d8cbf6242ef880f8da710b022e87d3ede7`). Peringatan `prisma skills sync` masih muncul karena sinkronisasi skills eksternal sengaja dilewati. |
| `node --test` | ❌ Gagal (`1 test, 0 pass, 1 fail`) | ✅ Lulus (`4 tests, 4 pass, 0 fail`) | Semua subtest pass dalam `457.4ms`, tanpa warning `MODULE_TYPELESS_PACKAGE_JSON`. |
| `npm.cmd run lint` | ✅ Lulus (`exit 0`) | ✅ Lulus (`exit 0`) | 0 error dan 0 warning ESLint. |
| `npm.cmd run build` | ❌ Gagal (`exit 1`) | ✅ Lulus (`exit 0`) | Next.js `16.4.6` (Turbopack) compiled `7.8s`, TypeScript `7.9s`, static pages `(5/5)` `852ms`. Route aktif: `/`, `/_not-found`, `/api/ai/weight`, `/api/cases/[id]/evaluate`, `/api/cases/[id]/scores`. |
| `npm.cmd run start` | ❌ Gagal (`exit 1`) | ✅ Lulus (`exit 0`) | Server produksi `✓ Ready in 820ms`, merespons HTTP `200` pada `http://localhost:3000`, kemudian dihentikan kembali dengan bersih. |
| `npx.cmd tsc --noEmit` *(tambahan)* | - | ✅ Lulus (`exit 0`) | 0 error TypeScript. |

---

## Ringkasan Status Temuan (`B2-01` s.d. `B2-19`)

| ID | Severity | Lokasi Utama | Status & Ringkasan Perbaikan |
| :--- | :--- | :--- | :--- |
| **B2-01** | KRITIS | [`tsconfig.json`](../tsconfig.json) | ✅ **Fixed** — Menambahkan `"paths": { "@/*": ["./src/*"] }` ke `tsconfig.json` dan menghapus `jsconfig.json` yang redundan. |
| **B2-02** | KRITIS | [`src/algorithms/promethee.js`](../src/algorithms/promethee.js), [`src/algorithms/pipeline.js`](../src/algorithms/pipeline.js) | ✅ **Fixed** — Mengganti nama `promethree.js` menjadi `promethee.js` sesuai import di `pipeline.js`. |
| **B2-03** | KRITIS | [`test/madm.test.js`](../test/madm.test.js) | ✅ **Fixed** — Memperbaiki ekspektasi SAW (`A1 = 0.955`, `A2 = 0.944783` peringkat 2) dan WP (`A1 ≈ 0.336906`), serta menambah test PROMETHEE, AHP, hybrid pipeline, validator, `buildDecisionMatrix`, dan normalisasi `COST` bernilai `0`. |
| **B2-04** | KRITIS | [`src/services/evaluationService.js`](../src/services/evaluationService.js) | ✅ **Fixed** — Mengubah seluruh query ke API Prisma 8 (`db.orm.public.Alternative.where(...).all()`, `Criterion.where(...).all()`, `EvaluationScore.where((s) => s.alternativeId.in(altIds)).all()`). |
| **B2-05** | KRITIS | `.next/BUILD_ID` (`npm run start`) | ✅ **Fixed** — Otomatis teratasi setelah `npm run build` sukses; `npm run start` menyala (`Ready in 820ms`) dan merespons HTTP `200`. |
| **B2-06** | TINGGI | [`src/app/api/cases/[id]/scores/route.js`](../src/app/api/cases/%5Bid%5D/scores/route.js), [`src/services/evaluationCache.js`](../src/services/evaluationCache.js) | ✅ **Fixed** — Membuat route `PUT /api/cases/[id]/scores` dengan validasi payload/relasi kasus & transaksi Prisma 8, lalu memanggil `invalidateCaseCache(id)` setelah commit. |
| **B2-07** | TINGGI | [`src/app/api/ai/weight/route.js`](../src/app/api/ai/weight/route.js), [`.env.example`](../.env.example) | ✅ **Fixed** — Menyelaraskan header `/api/ai/weight`, menambahkan placeholder env AI di `.env.example`, mengecek env sebelum `fetch` (`503`), mengecek `aiResponse.ok` (`502`), membatasi `policyDescription` sebagai data JSON, dan memvalidasi array/nilai/total bobot. |
| **B2-08** | TINGGI | [`src/app/page.js`](../src/app/page.js), [`src/app/components/SpkWorkspace.jsx`](../src/app/components/SpkWorkspace.jsx), [`src/app/layout.js`](../src/app/layout.js) | ✅ **Fixed** — Mengganti halaman default dengan workspace interaktif SPK (`MatrixEditor`, pemilih metode `SAW`/`WP`/`TOPSIS`/`PROMETHEE`, tabel peringkat, `SensitivityChart`) serta memperbarui `lang="id"` dan `metadata` di `layout.js`. |
| **B2-09** | TINGGI | [`src/algorithms/pipeline.js`](../src/algorithms/pipeline.js), [`src/algorithms/ahp.js`](../src/algorithms/ahp.js) | ✅ **Fixed** — Memvalidasi dimensi `pairwiseMatrix` sama dengan jumlah kriteria di `pipeline.js`, serta memvalidasi angka positif, diagonal `= 1`, sifat resiprokal, dan pembagian nol di `ahp.js`. |
| **B2-10** | SEDANG | [`package.json`](../package.json) | ✅ **Fixed** — Menambah `"type": "module"` dan `"test": "node --test"`, memindahkan `@prisma/orm-postgres` ke `dependencies`, menambah peer deps `temporal-polyfill` (`dependencies`) dan `@types/pg` (`devDependencies`), serta menghapus `@prisma/client`, `engine`, dan `@prisma/cli`. |
| **B2-11** | SEDANG | [`src/services/evaluationService.js`](../src/services/evaluationService.js) | ✅ **Fixed** — Mengubah `import { db } from "../prisma/db.ts"` menjadi `import { db } from "@/prisma/db"`. |
| **B2-12** | SEDANG | [`tsconfig.json`](../tsconfig.json), [`eslint.config.mjs`](../eslint.config.mjs) | ✅ **Fixed** — Menghapus `"outDir": "dist"` dari `tsconfig.json` dan menambahkan `"dist/**"` ke `globalIgnores` di `eslint.config.mjs`. |
| **B2-13** | SEDANG | [`.gitignore`](../.gitignore) | ✅ **Fixed** — Menambahkan `!.env.example` di bawah `.env*` dan menghapus entri duplikat (`node_modules/`, `.env`). |
| **B2-14** | RENDAH | [`src/algorithms/normalizers.js`](../src/algorithms/normalizers.js) | ✅ **Fixed** — Mengganti spread `Math.max(...)/Math.min(...)` dengan `.reduce(...)` serta memperbaiki normalisasi `COST` bernilai `0` agar mengembalikan `1` (nilai terbaik). |
| **B2-15** | RENDAH | [`src/app/components/SensitivityChart.jsx`](../src/app/components/SensitivityChart.jsx) | ✅ **Fixed** — Mereset `simulatedWeight` saat kriteria target diganti, menonaktifkan slider jika kriteria `<= 1`, mendukung prop `method` (`SAW`/`WP`/`TOPSIS`/`PROMETHEE`), dan menormalkan lebar bar termasuk skor negatif `PROMETHEE`. |
| **B2-16** | RENDAH | [`src/app/components/MatrixEditor.jsx`](../src/app/components/MatrixEditor.jsx) | ✅ **Fixed** — Menambah `type="button"`, validasi input dan penanganan error `try/catch` dengan pesan UI (`errorMessage`/`successMessage`), serta mendukung mode simulasi lokal (`onChange`) maupun penyimpanan DB (`PUT /api/cases/[id]/scores`). |
| **B2-17** | RENDAH | [`src/app/api/cases/[id]/evaluate/route.js`](../src/app/api/cases/[id]/evaluate/route.js), [`src/services/evaluationService.js`](../src/services/evaluationService.js) | ✅ **Fixed** — Menormalisasi `method` ke huruf besar untuk `cacheKey`, serta memetakan status HTTP `400`/`404` untuk error input/data dan `500` untuk error server/DB. |
| **B2-18** | RENDAH | File di `src/` & `test/` | ✅ **Fixed** — Membersihkan komentar header path ganda dan mengganti karakter `—` pada komentar dengan `-`. |
| **B2-19** | RENDAH | [`README.md`](../README.md), Prisma CLI skills | ⚠️ **Sebagian / Diterima** — `README.md` telah diperbarui dengan panduan `spk-app` dan perintah verifikasi; `npx prisma skills sync` sengaja tidak dijalankan agar tidak memodifikasi direktori skills di luar lingkup proyek. |

---

## Detail Perubahan per Area

### 1. Konfigurasi & Dependensi (`B2-01`, `B2-10`, `B2-12`, `B2-13`, `B2-19`)
- [`tsconfig.json`](../tsconfig.json): Menambahkan `"paths": { "@/*": ["./src/*"] }` dan menghapus `"outDir": "dist"`. File [`jsconfig.json`](../jsconfig.json) dihapus.
- [`eslint.config.mjs`](../eslint.config.mjs): Menambahkan `"dist/**"` ke `globalIgnores`.
- [`.gitignore`](../.gitignore): Menambahkan `!.env.example` dan menghapus duplikasi `node_modules/` serta `.env`.
- [`.env.example`](../.env.example): Menambahkan contoh variabel `AI_ENDPOINT_URL`, `AI_API_KEY`, dan `AI_MODEL`.
- [`package.json`](../package.json): Menambahkan `"type": "module"` dan `"test": "node --test"`, memindahkan `@prisma/orm-postgres` ke `dependencies`, menambahkan `temporal-polyfill` dan `@types/pg`, serta menghapus paket yang tidak terpakai (`@prisma/client`, `engine`, `@prisma/cli`).
- [`README.md`](../README.md): Diperbarui sesuai proyek `spk-app` dengan tautan ke [`intro.md`](../intro.md).

### 2. Algoritma & Validasi (`B2-02`, `B2-09`, `B2-14`, `B2-18`)
- Mengganti nama `src/algorithms/promethree.js` menjadi [`src/algorithms/promethee.js`](../src/algorithms/promethee.js) agar cocok dengan impor `./promethee.js` di [`src/algorithms/pipeline.js`](../src/algorithms/pipeline.js).
- [`src/algorithms/normalizers.js`](../src/algorithms/normalizers.js): Menggunakan helper `getColBounds` berbasis `.reduce(...)` serta mengembalikan `1` untuk nilai `COST === 0` pada `normalizeLinear`.
- [`src/algorithms/ahp.js`](../src/algorithms/ahp.js) & [`src/algorithms/pipeline.js`](../src/algorithms/pipeline.js): Menambahkan validasi dimensi matriks AHP terhadap jumlah kriteria, validasi angka positif, diagonal `1`, rasio resiprokal (`|a*b - 1| <= 0.05`), dan penjagaan pembagian nol.

### 3. Layanan Backend & API Routes (`B2-04`, `B2-06`, `B2-07`, `B2-11`, `B2-17`)
- [`src/services/evaluationService.js`](../src/services/evaluationService.js): Memperbarui impor ke `@/prisma/db`, menormalisasi `method` menjadi uppercase untuk `cacheKey`, menggunakan query Prisma 8 (`db.orm.public.Alternative.where(...).all()`, `Criterion.where(...).all()`, dan `EvaluationScore.where((s) => s.alternativeId.in(altIds)).all()`), serta memberi `statusCode` `404`/`400` untuk error domain/validasi.
- [`src/app/api/cases/[id]/evaluate/route.js`](../src/app/api/cases/%5Bid%5D/evaluate/route.js): Memetakan error `4xx` vs `500` secara tepat.
- [`src/app/api/cases/[id]/scores/route.js`](../src/app/api/cases/%5Bid%5D/scores/route.js): Route baru `PUT` untuk memvalidasi skor, mengecek kepemilikan alternatif/kriteria terhadap `decisionCaseId`, melakukan upsert dalam `db.transaction(...)`, dan memanggil `invalidateCaseCache(id)`.
- [`src/app/api/ai/weight/route.js`](../src/app/api/ai/weight/route.js): Memvalidasi env (`503`), status HTTP layanan AI (`502`), parsing JSON array dan total bobot (`> 0`), serta memisahkan `policyDescription` sebagai data JSON di prompt.

### 4. Antarmuka Pengguna & Pengujian (`B2-03`, `B2-08`, `B2-15`, `B2-16`)
- [`src/app/components/MatrixEditor.jsx`](../src/app/components/MatrixEditor.jsx): Penambahan `type="button"`, validasi & pesan error/sukses pada UI, serta dukungan pembaruan matriks lokal (`onChange`) maupun API DB.
- [`src/app/components/SensitivityChart.jsx`](../src/app/components/SensitivityChart.jsx): Sinkronisasi reset `simulatedWeight` saat ganti kriteria, dukungan metode `SAW`/`WP`/`TOPSIS`/`PROMETHEE`, proteksi kriteria tunggal, dan kalkulasi lebar bar yang aman untuk nilai negatif.
- [`src/app/components/SpkWorkspace.jsx`](../src/app/components/SpkWorkspace.jsx), [`src/app/page.js`](../src/app/page.js), dan [`src/app/layout.js`](../src/app/layout.js): Halaman utama interaktif SPK dengan pemilih metode, editor matriks, tabel peringkat, dan simulasi sensitivitas bobot.
- [`test/madm.test.js`](../test/madm.test.js): Memperbaiki ekspektasi SAW & WP serta memperluas pengujian ke PROMETHEE, AHP, pipeline hybrid, validator, `buildDecisionMatrix`, dan normalisasi `COST` bernilai `0`.

---

## Checklist Verifikasi Setelah Perbaikan

- [x] `npm.cmd run contract:emit` — selesai `exit 0`, meng-emit `contract.json` dan `contract.d.ts`.
- [x] `node --test` — `4/4` test pass (`0 fail`), tanpa warning `MODULE_TYPELESS_PACKAGE_JSON`.
- [x] `npm.cmd run lint` — selesai `exit 0` tanpa error/warning ESLint.
- [x] `npm.cmd run build` — selesai `exit 0`, build produksi Next.js `16.4.6` dan pengecekan TypeScript sukses.
- [x] `npm.cmd run start` — server produksi menampilkan `✓ Ready in 820ms` dan merespons HTTP `200` di `http://localhost:3000`.
