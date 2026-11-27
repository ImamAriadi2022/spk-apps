# Dokumentasi Bug #1 — Error `contract:emit` & TypeScript pada `src/prisma/db.ts`

**Tanggal:** 2026-11-27  
**Status:** Selesai / Resolved  
**Lingkungan:** Next.js `16.4.6`, TypeScript (`strict: true`), Prisma ORM 8 (`prisma ^8.0.0-rc.36`, `@prisma/orm-postgres 8.0.0-rc.25`), PostgreSQL (`pg ^8.23.1`).

---

## Ringkasan Masalah

Terdapat dua kelompok error setelah mengubah [`src/prisma/contract.prisma`](../src/prisma/contract.prisma) dan [`src/prisma/db.ts`](../src/prisma/db.ts):

1. Perintah `npm run contract:emit` gagal di CLI Prisma 8 (`CONTRACT.SOURCE_LOAD_FAILED` / `PSL_NO_OPTED_IN_SCHEMA_FILES`, serta ketidaksesuaian sintaks PSL Prisma 7 → Prisma 8).
2. Panel *Problems* TypeScript melaporkan 5 error (`ts(2307)` dan `ts(7017)`) pada [`src/prisma/db.ts`](../src/prisma/db.ts).

---

## Bug #1 — `npm run contract:emit` gagal (`CONTRACT.SOURCE_LOAD_FAILED`)

### Gejala / Pesan Error Awal
```text
X [CONTRACT.SOURCE_LOAD_FAILED] Failed to resolve contract source
  why: No schema file carries the "// use prisma-8" directive

X [CONTRACT.SOURCE_DIAGNOSTIC] ./src/prisma/contract.prisma PSL_NO_OPTED_IN_SCHEMA_FILES:
None of the matched files carry the "// use prisma-8" directive:
C:/programming/spk-apps/spk-app/src/prisma/contract.prisma
```

### Penyebab
1. **Belum ada direktif `// use prisma-8`**: Prisma 8 mewajibkan direktif `// use prisma-8` di baris pertama file schema PSL agar dikenali sebagai kontrak Prisma 8.
2. **Temuan lanjutan setelah direktif `// use prisma-8` ditambahkan**: Saat `npm.cmd run contract:emit` dijalankan kembali, muncul diagnostik sintaks PSL Prisma 8:
   - **`PSL_UNSUPPORTED_FIELD_ATTRIBUTE`**: `@db.Decimal(10, 4)` (pada `Criterion.weight`, `SubCriterion.scoreValue`) dan `@db.Decimal(12, 4)` (pada `EvaluationScore.value`) tidak lagi didukung; tipe eksplisitnya di Prisma 8 adalah `NumericString(10, 4)` dan `NumericString(12, 4)`.
   - **`PSL_GENERATOR_IN_DEFAULT` & `PSL_INVALID_ATTRIBUTE_SYNTAX`**: `@default(cuid())` pada kelima model (`DecisionCase.id`, `Alternative.id`, `Criterion.id`, `SubCriterion.id`, `EvaluationScore.id`) ditolak karena generator sisi klien di Prisma 8 harus memakai `@onCreate(...)`, dan fungsi `cuid` mewajibkan argumen versi (`cuid(2)`).

---

## Bug #2 — Error TypeScript `ts(2307)` pada `src/prisma/db.ts` (Baris 4)

### Gejala / Pesan Error
```text
Cannot find module '@prisma/orm-postgres' or its corresponding type declarations. ts(2307) [Ln 4, Col 35]
```

### Penyebab
Pada [`src/prisma/db.ts`](../src/prisma/db.ts) baris 4 sebelumnya tertulis:
```ts
import { PrismaPostgresOrm } from "@prisma/orm-postgres";
```
Ada dua ketidaksesuaian dengan API `@prisma/orm-postgres` (`8.0.0-rc.25`):
1. **Tidak ada root export (`"."`)**: Di `node_modules/@prisma/orm-postgres/package.json`, paket ini hanya menyediakan *subpath exports* (seperti `@prisma/orm-postgres/runtime`, `@prisma/orm-postgres/static`, `@prisma/orm-postgres/config`, dll.), bukan impor langsung dari `"@prisma/orm-postgres"`.
2. **Nama class & konfigurasi tidak sesuai API Prisma 8**: `PrismaPostgresOrm` bukan ekspor dari `@prisma/orm-postgres`. API resminya di `@prisma/orm-postgres/runtime` mengekspor fungsi default `postgres(...)` yang dipasangkan dengan `contractFromJson(...)` dari `@prisma/orm-postgres/static`, dengan opsi koneksi `url` atau `pg` (bukan `pool`).

---

## Bug #3 — Error TypeScript `ts(7017)` pada `src/prisma/db.ts` (Baris 9, 15, 19, 25)

### Gejala / Pesan Error
```text
Element implicitly has an 'any' type because type 'typeof globalThis' has no index signature. ts(7017)
- [Ln 9, Col 15]
- [Ln 15, Col 15]
- [Ln 19, Col 15]
- [Ln 25, Col 15]
```

### Penyebab
Di [`tsconfig.json`](../tsconfig.json) baris 10, opsi `"strict": true` aktif (mengaktifkan `noImplicitAny`).  
Pada [`src/prisma/db.ts`](../src/prisma/db.ts) sebelumnya tertulis `const globalForDb = globalThis;` tanpa anotasi tipe properti kustom, sehingga akses `globalForDb.__pgPool` dan `globalForDb.__prismaOrm` dianggap bertipe implisit `any` dan ditolak TypeScript.

---

## Perubahan yang Diterapkan

### 1. Pembaruan [`src/prisma/contract.prisma`](../src/prisma/contract.prisma)
- Mempertahankan `// use prisma-8` pada baris 1.
- Mengubah seluruh `@id @default(cuid())` pada model `DecisionCase`, `Alternative`, `Criterion`, `SubCriterion`, dan `EvaluationScore` menjadi `@id @onCreate(cuid(2))`.
- Mengubah tipe desimal:
  - `Criterion.weight`: `Decimal @db.Decimal(10, 4)` → `NumericString(10, 4)`
  - `SubCriterion.scoreValue`: `Decimal @db.Decimal(10, 4)` → `NumericString(10, 4)`
  - `EvaluationScore.value`: `Decimal @db.Decimal(12, 4)` → `NumericString(12, 4)`
- Meng-generate ulang [`src/prisma/contract.json`](../src/prisma/contract.json) dan [`src/prisma/contract.d.ts`](../src/prisma/contract.d.ts) lewat `npm.cmd run contract:emit`.

### 2. Pembaruan [`src/prisma/db.ts`](../src/prisma/db.ts)
Mengganti implementasi dengan API resmi Prisma 8 PostgreSQL dan *type assertion* pada `globalThis`:
```ts
// src/prisma/db.ts — Koneksi PostgreSQL & Prisma ORM 8
import "dotenv/config";
import { contractFromJson } from "@prisma/orm-postgres/static";
import postgres from "@prisma/orm-postgres/runtime";
import type { Contract } from "./contract.d";
import contractJson from "./contract.json" with { type: "json" };

export const contract = contractFromJson<Contract>(contractJson);

function createDb() {
  return postgres({
    contract,
    url: process.env["DATABASE_URL"]!,
  });
}

const globalForDb = globalThis as unknown as {
  __prismaOrm?: ReturnType<typeof createDb>;
};

export const db = globalForDb.__prismaOrm ?? createDb();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__prismaOrm = db;
}
```

---

## Hasil Verifikasi

Seluruh pemeriksaan dijalankan setelah perubahan final dan berhasil tanpa error:

| Perintah | Hasil | Keterangan |
| :--- | :--- | :--- |
| `npm.cmd run contract:emit` | Exit code `0` | Berhasil emit `src/prisma/contract.json` dan `src/prisma/contract.d.ts` (`storageHash`: `45824b8b73e2205fe13c5685925bf3d8cbf6242ef880f8da710b022e87d3ede7`, `executionHash`: `6b62abe756d4822febd5c1b8167e83be66fbe93303455aaa78045400605cd348`, `profileHash`: `3916f444a8a17ad749191acf9e08dad97d1a327b88c2f1d45d12f240296aa8b2`) |
| `npx.cmd tsc --noEmit` | Exit code `0` | 0 error TypeScript (`ts(2307)` dan `ts(7017)` terselesaikan) |
| `npm.cmd run build` | Exit code `0` | Build produksi Next.js `16.4.6` (Turbopack) dan pengecekan TypeScript (`22.1s`) selesai sukses, static pages `(4/4)` ter-generate |
