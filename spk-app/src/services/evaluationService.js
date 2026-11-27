// src/services/evaluationService.js - Orkestrasi DB, Cache & Algoritma
import { db } from "@/prisma/db";
import { buildDecisionMatrix } from "./matrix.js";
import { runHybridDecision } from "../algorithms/pipeline.js";
import { getCachedEvaluation, setCachedEvaluation } from "./evaluationCache.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function evaluateDecisionCase(caseId, { method = "TOPSIS", pairwiseMatrix = null } = {}) {
  const normalizedMethod = String(method || "TOPSIS").toUpperCase();
  const cacheKey = `${caseId}:${normalizedMethod}:${pairwiseMatrix ? JSON.stringify(pairwiseMatrix) : "manual"}`;
  const cached = getCachedEvaluation(cacheKey);
  if (cached) {
    return { source: "cache", ...cached };
  }

  const [alternatives, criteria] = await Promise.all([
    db.orm.public.Alternative.where({ decisionCaseId: caseId }).all(),
    db.orm.public.Criterion.where({ decisionCaseId: caseId }).all(),
  ]);

  if (alternatives.length === 0 || criteria.length === 0) {
    throw createHttpError("Data alternatif atau kriteria pada kasus keputusan ini masih kosong.", 404);
  }

  const altIds = alternatives.map((alt) => alt.id);
  const scores = await db.orm.public.EvaluationScore.where((s) => s.alternativeId.in(altIds)).all();

  let result;
  try {
    const built = buildDecisionMatrix({ alternatives, criteria, scores });
    result = runHybridDecision({
      alternatives: built.alternatives,
      matrix: built.matrix,
      types: built.types,
      manualWeights: built.weights,
      pairwiseMatrix,
      rankingMethod: normalizedMethod,
    });
  } catch (error) {
    if (!error.statusCode) {
      error.statusCode = 400;
    }
    throw error;
  }

  setCachedEvaluation(cacheKey, result);
  return { source: "computed", ...result };
}
