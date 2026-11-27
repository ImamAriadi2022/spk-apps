// src/algorithms/pipeline.js — Orkestrasi Hybrid AHP & Metode MADM
// src/algorithms/pipeline.js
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
    ahpSummary = calculateAhpWeights(pairwiseMatrix);
    if (!ahpSummary.isConsistent) {
      throw new Error(`Matriks AHP tidak konsisten (CR = ${ahpSummary.cr} >= 0.10).`);
    }
    activeWeights = ahpSummary.weights;
  }

  const ranker = RANKERS[rankingMethod.toUpperCase()];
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
