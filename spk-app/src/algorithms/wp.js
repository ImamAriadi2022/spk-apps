// src/algorithms/wp.js — Implementasi Metode Weighted Product
// src/algorithms/wp.js
import { validateDecisionInput } from "../services/validators.js";

export function rankWp({ alternatives, matrix, weights, types }) {
  const clean = validateDecisionInput(matrix, weights, types);

  if (clean.matrix.some((row) => row.some((val) => val <= 0))) {
    throw new Error("Metode Weighted Product mensyaratkan seluruh nilai matriks lebih besar dari nol.");
  }

  const exponents = clean.weights.map((w, j) => (clean.types[j] === "COST" ? -w : w));

  const vectorS = clean.matrix.map((row) =>
    row.reduce((prod, val, j) => prod * Math.pow(val, exponents[j]), 1)
  );

  const totalS = vectorS.reduce((acc, s) => acc + s, 0);
  const vectorV = vectorS.map((s) => (totalS === 0 ? 0 : s / totalS));

  const ranked = alternatives
    .map((alt, idx) => ({
      code: alt.code,
      name: alt.name,
      vectorS: Number(vectorS[idx].toFixed(6)),
      score: Number(vectorV[idx].toFixed(6)),
    }))
    .sort((a, b) => b.score - a.score)
    .map((item, idx) => ({ rank: idx + 1, ...item }));

  return {
    method: "WP",
    exponents,
    results: ranked,
  };
}
