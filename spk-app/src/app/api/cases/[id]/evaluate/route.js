// src/app/api/cases/[id]/evaluate/route.js — Route Handler Evaluasi
// src/app/api/cases/[id]/evaluate/route.js
import { NextResponse } from "next/server";
import { evaluateDecisionCase } from "@/services/evaluationService";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const evaluation = await evaluateDecisionCase(id, {
      method: body.method ?? "TOPSIS",
      pairwiseMatrix: body.pairwiseMatrix ?? null,
    });

    return NextResponse.json({ ok: true, data: evaluation }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error.message || "Terjadi kesalahan saat mengevaluasi kasus." },
      { status: 400 }
    );
  }
}
