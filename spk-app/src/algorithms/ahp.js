// src/algorithms/ahp.js - Perhitungan Bobot Eigen & Uji Konsistensi AHP
const RANDOM_INDEX = {
  1: 0.0, 2: 0.0, 3: 0.58, 4: 0.90, 5: 1.12,
  6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49,
};

export function calculateAhpWeights(pairwiseMatrix) {
  if (!Array.isArray(pairwiseMatrix) || pairwiseMatrix.length === 0) {
    throw new Error("Matriks perbandingan berpasangan AHP harus berbentuk bujur sangkar [n x n].");
  }

  const n = pairwiseMatrix.length;
  if (pairwiseMatrix.some((row) => !Array.isArray(row) || row.length !== n)) {
    throw new Error("Matriks perbandingan berpasangan AHP harus berbentuk bujur sangkar [n x n].");
  }

  const numericMatrix = pairwiseMatrix.map((row, i) =>
    row.map((cell, j) => {
      const val = Number(cell);
      if (!Number.isFinite(val) || val <= 0) {
        throw new Error(`Nilai matriks AHP pada posisi [${i + 1}, ${j + 1}] harus berupa angka positif.`);
      }
      return val;
    })
  );

  for (let i = 0; i < n; i++) {
    if (Math.abs(numericMatrix[i][i] - 1) > 1e-6) {
      throw new Error(`Elemen diagonal matriks AHP pada [${i + 1}, ${i + 1}] harus bernilai 1.`);
    }
    for (let j = i + 1; j < n; j++) {
      const product = numericMatrix[i][j] * numericMatrix[j][i];
      if (Math.abs(product - 1) > 0.05) {
        throw new Error(
          `Matriks AHP tidak resiprokal pada pasangan [${i + 1}, ${j + 1}] dan [${j + 1}, ${i + 1}].`
        );
      }
    }
  }

  const colSums = Array.from({ length: n }, (_, j) =>
    numericMatrix.reduce((sum, row) => sum + row[j], 0)
  );

  const normalized = numericMatrix.map((row) =>
    row.map((val, j) => (colSums[j] === 0 ? 0 : val / colSums[j]))
  );

  const weights = normalized.map(
    (row) => row.reduce((sum, val) => sum + val, 0) / n
  );

  const weightedSumVector = numericMatrix.map((row) =>
    row.reduce((sum, val, j) => sum + val * weights[j], 0)
  );

  const lambdaMax =
    weightedSumVector.reduce((sum, val, i) => sum + (weights[i] === 0 ? 0 : val / weights[i]), 0) / n;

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
