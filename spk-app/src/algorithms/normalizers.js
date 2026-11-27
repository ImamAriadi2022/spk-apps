// src/algorithms/normalizers.js
export function normalizeLinear(matrix, types) {
  const numCols = types.length;
  const colMax = Array.from({ length: numCols }, (_, j) => Math.max(...matrix.map((r) => r[j])));
  const colMin = Array.from({ length: numCols }, (_, j) => Math.min(...matrix.map((r) => r[j])));

  return matrix.map((row) =>
    row.map((val, j) => {
      if (types[j] === "COST") return val === 0 ? 0 : colMin[j] / val;
      return colMax[j] === 0 ? 0 : val / colMax[j];
    })
  );
}

export function normalizeVector(matrix) {
  const numCols = matrix[0]?.length ?? 0;
  const denoms = Array.from({ length: numCols }, (_, j) =>
    Math.sqrt(matrix.reduce((acc, row) => acc + row[j] ** 2, 0))
  );
  return matrix.map((row) => row.map((val, j) => (denoms[j] === 0 ? 0 : val / denoms[j])));
}

export function normalizeMinMax(matrix, types) {
  const numCols = types.length;
  const colMax = Array.from({ length: numCols }, (_, j) => Math.max(...matrix.map((r) => r[j])));
  const colMin = Array.from({ length: numCols }, (_, j) => Math.min(...matrix.map((r) => r[j])));

  return matrix.map((row) =>
    row.map((val, j) => {
      const range = colMax[j] - colMin[j];
      if (range === 0) return 1;
      return types[j] === "COST" ? (colMax[j] - val) / range : (val - colMin[j]) / range;
    })
  );
}
