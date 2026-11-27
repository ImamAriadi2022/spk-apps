// src/app/api/cases/[id]/scores/route.js - Route Handler Simpan Skor Penilaian
import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { invalidateCaseCache } from "@/services/evaluationCache";

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);

    if (!body || !Array.isArray(body.scores) || body.scores.length === 0) {
      return NextResponse.json(
        { ok: false, message: "Daftar skor penilaian (scores) wajib berupa array yang tidak kosong." },
        { status: 400 }
      );
    }

    const normalizedScores = [];
    for (let i = 0; i < body.scores.length; i++) {
      const item = body.scores[i];
      const alternativeId = typeof item?.alternativeId === "string" ? item.alternativeId.trim() : "";
      const criterionId = typeof item?.criterionId === "string" ? item.criterionId.trim() : "";
      const rawValue = item?.value;
      const numericValue =
        rawValue === "" || rawValue === null || rawValue === undefined ? NaN : Number(rawValue);

      if (!alternativeId || !criterionId || !Number.isFinite(numericValue)) {
        return NextResponse.json(
          { ok: false, message: `Data skor pada indeks ke-${i} tidak valid.` },
          { status: 400 }
        );
      }
      normalizedScores.push({
        alternativeId,
        criterionId,
        value: String(numericValue),
      });
    }

    const [alternatives, criteria] = await Promise.all([
      db.orm.public.Alternative.where({ decisionCaseId: id }).all(),
      db.orm.public.Criterion.where({ decisionCaseId: id }).all(),
    ]);

    if (alternatives.length === 0 || criteria.length === 0) {
      return NextResponse.json(
        { ok: false, message: "Kasus keputusan tidak ditemukan atau belum memiliki alternatif/kriteria." },
        { status: 404 }
      );
    }

    const validAltIds = new Set(alternatives.map((a) => a.id));
    const validCritIds = new Set(criteria.map((c) => c.id));
    for (const item of normalizedScores) {
      if (!validAltIds.has(item.alternativeId) || !validCritIds.has(item.criterionId)) {
        return NextResponse.json(
          { ok: false, message: "Alternatif atau kriteria tidak termasuk dalam kasus keputusan ini." },
          { status: 400 }
        );
      }
    }

    await db.transaction(async (tx) => {
      for (const item of normalizedScores) {
        const existing = await tx.orm.public.EvaluationScore
          .where({ alternativeId: item.alternativeId, criterionId: item.criterionId })
          .first();

        if (existing) {
          await tx.orm.public.EvaluationScore
            .where({ id: existing.id })
            .update({ value: item.value });
        } else {
          await tx.orm.public.EvaluationScore.create(item);
        }
      }
    });

    invalidateCaseCache(id);

    return NextResponse.json(
      { ok: true, updated: normalizedScores.length },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error?.message || "Gagal menyimpan skor penilaian." },
      { status: 500 }
    );
  }
}
