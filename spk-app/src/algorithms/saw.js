// src/algorithms/saw.js — Implementasi Metode SAW
// src/algorithms/saw.js
import { normalizeLinear } from "./normalizers.js";
import { applyWeights, rowSums } from "./matrix.js";
import { validateDecisionInput } from "../services/validators.js";

export function rankSaw({ alternatives, matrix, weights, types }) {
  const clean = validateDecisionInput(matrix, weights, types);
  const normalizedMatrix = normalizeLinear(clean.matrix, clean.types);
  const weightedMatrix = applyWeights(normalizedMatrix, clean.weights);
  const scores = rowSums(weightedMatrix);

  const ranked = alternatives
    .map((alt, idx) => ({
      code: alt.code,
      name: alt.name,
      score: Number(scores[idx].toFixed(6)),
      normalizedValues: normalizedMatrix[idx],
    }))
    .sort((a, b) => b.score - a.score)
    .map((item, idx) => ({ rank: idx + 1, ...item }));

  return {
    method: "SAW",
    normalizedMatrix,
    weightedMatrix,
    results: ranked,
  };
}
