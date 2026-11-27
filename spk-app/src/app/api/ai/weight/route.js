// src/app/api/ai/weights/route.js — Ekstraksi Bobot Kriteria Berbantuan AI
// src/app/api/ai/weights/route.js
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { policyDescription, criteria } = await request.json();
    if (!policyDescription || !Array.isArray(criteria) || criteria.length === 0) {
      return NextResponse.json({ ok: false, message: "Deskripsi kebijakan dan daftar kriteria wajib diisi." }, { status: 400 });
    }

    const prompt = `Tentukan bobot numerik (jumlah tepat 1.0) dalam format JSON array of numbers untuk kriteria berikut berdasarkan kebijakan: "${policyDescription}". Kriteria: ${criteria.map((c) => `${c.code} (${c.name}, ${c.type})`).join(", ")}. Balas hanya JSON array.`;

    const aiResponse = await fetch(process.env.AI_ENDPOINT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.AI_API_KEY}`,
      },
      body: JSON.stringify({ model: process.env.AI_MODEL, prompt }),
    });

    const raw = await aiResponse.json();
    const parsedWeights = JSON.parse(raw.output_text);
    const total = parsedWeights.reduce((acc, w) => acc + Number(w), 0);
    const normalized = parsedWeights.map((w) => Number((Number(w) / total).toFixed(4)));

    return NextResponse.json({ ok: true, weights: normalized }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }
}
