// src/algorithms/ahp.js — Perhitungan Bobot Eigen & Uji Konsistensi AHP
// src/algorithms/ahp.js
const RANDOM_INDEX = {
  1: 0.0, 2: 0.0, 3: 0.58, 4: 0.90, 5: 1.12,
  6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49,
};

export function calculateAhpWeights(pairwiseMatrix) {
  const n = pairwiseMatrix.length;
  if (n === 0 || pairwiseMatrix.some((row) => row.length !== n)) {
    throw new Error("Matriks perbandingan berpasangan AHP harus berbentuk bujur sangkar [n x n].");
  }

  const colSums = Array.from({ length: n }, (_, j) =>
    pairwiseMatrix.reduce((sum, row) => sum + Number(row[j]), 0)
  );

  const normalized = pairwiseMatrix.map((row) =>
    row.map((val, j) => Number(val) / colSums[j])
  );

  const weights = normalized.map(
    (row) => row.reduce((sum, val) => sum + val, 0) / n
  );

  const weightedSumVector = pairwiseMatrix.map((row) =>
    row.reduce((sum, val, j) => sum + Number(val) * weights[j], 0)
  );

  const lambdaMax =
    weightedSumVector.reduce((sum, val, i) => sum + val / weights[i], 0) / n;

  const ci = n <= 1 ? 0 : (lambdaMax - n) / (n - 1);
  const ri = RANDOM_INDEX[n] ?? 1.49;
  const cr = ri === 0 ? 0 : ci / ri;

  return {
    weights,
    lambdaMax: Number(lambdaMax.toFixed(6)),
    ci: Number(ci.toFixed(6)),
    cr: Number(cr.toFixed(6)),
    isConsistent: cr < 0.1,
  };
}
