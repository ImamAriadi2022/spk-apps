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
