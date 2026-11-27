// src/algorithms/matrix.js
export function applyWeights(normalizedMatrix, weights) {
  return normalizedMatrix.map((row) => row.map((val, j) => val * weights[j]));
}

export function rowSums(matrix) {
  return matrix.map((row) => row.reduce((acc, val) => acc + val, 0));
}

export function transposeMatrix(matrix) {
  if (matrix.length === 0) return [];
  return matrix[0].map((_, colIdx) => matrix.map((row) => row[colIdx]));
}

export function multiplyMatrices(matrixA, matrixB) {
  const rowsA = matrixA.length;
  const colsA = matrixA[0]?.length ?? 0;
  const colsB = matrixB[0]?.length ?? 0;
  return Array.from({ length: rowsA }, (_, i) =>
    Array.from({ length: colsB }, (_, j) => {
      let sum = 0;
      for (let k = 0; k < colsA; k++) sum += matrixA[i][k] * matrixB[k][j];
      return sum;
    })
  );
}
