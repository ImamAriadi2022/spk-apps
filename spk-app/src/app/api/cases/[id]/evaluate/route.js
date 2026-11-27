// src/app/api/cases/[id]/evaluate/route.js - Route Handler Evaluasi
import { NextResponse } from "next/server";
import { evaluateDecisionCase } from "@/services/evaluationService";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const evaluation = await evaluateDecisionCase(id, {
      method: body?.method ?? "TOPSIS",
      pairwiseMatrix: body?.pairwiseMatrix ?? null,
    });

    return NextResponse.json({ ok: true, data: evaluation }, { status: 200 });
  } catch (error) {
    const status =
      typeof error?.statusCode === "number" && error.statusCode >= 400 && error.statusCode < 500
        ? error.statusCode
        : 500;
    return NextResponse.json(
      { ok: false, message: error?.message || "Terjadi kesalahan saat mengevaluasi kasus." },
      { status }
    );
  }
}
