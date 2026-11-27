// src/services/evaluationService.js — Orkestrasi DB, Cache & Algoritma
// src/services/evaluationService.js
import { db } from "../prisma/db.ts";
import { buildDecisionMatrix } from "./matrix.js";
import { runHybridDecision } from "../algorithms/pipeline.js";
import { getCachedEvaluation, setCachedEvaluation } from "./evaluationCache.js";

export async function evaluateDecisionCase(caseId, { method = "TOPSIS", pairwiseMatrix = null } = {}) {
  const cacheKey = `${caseId}:${method}:${pairwiseMatrix ? JSON.stringify(pairwiseMatrix) : "manual"}`;
  const cached = getCachedEvaluation(cacheKey);
  if (cached) {
    return { source: "cache", ...cached };
  }

  const [alternatives, criteria, scores] = await Promise.all([
    db.alternative.findMany({ where: { decisionCaseId: caseId } }),
    db.criterion.findMany({ where: { decisionCaseId: caseId } }),
    db.evaluationScore.findMany({
      where: { alternative: { decisionCaseId: caseId } },
    }),
  ]);

  if (alternatives.length === 0 || criteria.length === 0) {
    throw new Error("Data alternatif atau kriteria pada kasus keputusan ini masih kosong.");
  }

  const built = buildDecisionMatrix({ alternatives, criteria, scores });
  const result = runHybridDecision({
    alternatives: built.alternatives,
    matrix: built.matrix,
    types: built.types,
    manualWeights: built.weights,
    pairwiseMatrix,
    rankingMethod: method,
  });

  setCachedEvaluation(cacheKey, result);
  return { source: "computed", ...result };
}
