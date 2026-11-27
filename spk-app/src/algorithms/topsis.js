// src/algorithms/topsis.js — Implementasi Metode TOPSIS
// src/algorithms/topsis.js
import { normalizeVector } from "./normalizers.js";
import { applyWeights } from "./matrix.js";
import { validateDecisionInput } from "../services/validators.js";

export function rankTopsis({ alternatives, matrix, weights, types }) {
  const clean = validateDecisionInput(matrix, weights, types);
  const normalizedMatrix = normalizeVector(clean.matrix);
  const weightedMatrix = applyWeights(normalizedMatrix, clean.weights);
  const numCols = clean.types.length;

  const idealPositive = Array.from({ length: numCols }, (_, j) => {
    const col = weightedMatrix.map((row) => row[j]);
    return clean.types[j] === "COST" ? Math.min(...col) : Math.max(...col);
  });

  const idealNegative = Array.from({ length: numCols }, (_, j) => {
    const col = weightedMatrix.map((row) => row[j]);
    return clean.types[j] === "COST" ? Math.max(...col) : Math.min(...col);
  });

  const ranked = alternatives
    .map((alt, i) => {
      const dPlus = Math.sqrt(
        weightedMatrix[i].reduce((sum, val, j) => sum + (val - idealPositive[j]) ** 2, 0)
      );
      const dMinus = Math.sqrt(
        weightedMatrix[i].reduce((sum, val, j) => sum + (val - idealNegative[j]) ** 2, 0)
      );
      const denom = dPlus + dMinus;
      const closeness = denom === 0 ? 0 : dMinus / denom;

      return {
        code: alt.code,
        name: alt.name,
        dPlus: Number(dPlus.toFixed(6)),
        dMinus: Number(dMinus.toFixed(6)),
        score: Number(closeness.toFixed(6)),
      };
    })
    .sort((a, b) => b.score - a.score)
    .map((item, idx) => ({ rank: idx + 1, ...item }));

  return {
    method: "TOPSIS",
    idealPositive,
    idealNegative,
    results: ranked,
  };
}
