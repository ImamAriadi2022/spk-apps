// src/algorithms/pipeline.js - Orkestrasi Hybrid AHP & Metode MADM
import { calculateAhpWeights } from "./ahp.js";
import { rankSaw } from "./saw.js";
import { rankWp } from "./wp.js";
import { rankTopsis } from "./topsis.js";
import { rankPromethee } from "./promethee.js";

const RANKERS = {
  SAW: rankSaw,
  WP: rankWp,
  TOPSIS: rankTopsis,
  PROMETHEE: rankPromethee,
};

export function runHybridDecision({
  alternatives,
  matrix,
  types,
  pairwiseMatrix,
  manualWeights,
  rankingMethod = "TOPSIS",
}) {
  let activeWeights = manualWeights;
  let ahpSummary = null;

  if (pairwiseMatrix) {
    if (!Array.isArray(pairwiseMatrix) || pairwiseMatrix.length !== types.length) {
      throw new Error(
        `Dimensi matriks perbandingan berpasangan AHP (${pairwiseMatrix?.length ?? 0}) harus sama dengan jumlah kriteria (${types.length}).`
      );
    }
    ahpSummary = calculateAhpWeights(pairwiseMatrix);
    if (!ahpSummary.isConsistent) {
      throw new Error(`Matriks AHP tidak konsisten (CR = ${ahpSummary.cr} >= 0.10).`);
    }
    activeWeights = ahpSummary.weights;
  }

  const normalizedMethod = String(rankingMethod || "TOPSIS").toUpperCase();
  const ranker = RANKERS[normalizedMethod];
  if (!ranker) {
    throw new Error(`Metode perangkingan ${rankingMethod} tidak dikenali.`);
  }

  const evaluation = ranker({
    alternatives,
    matrix,
    weights: activeWeights,
    types,
  });

  return {
    ahpSummary,
    ...evaluation,
  };
}
