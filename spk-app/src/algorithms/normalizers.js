// src/algorithms/normalizers.js - Fungsi Normalisasi Matriks Keputusan
function getColBounds(matrix, numCols) {
  const colMax = Array.from({ length: numCols }, (_, j) =>
    matrix.reduce((max, row) => (row[j] > max ? row[j] : max), -Infinity)
  );
  const colMin = Array.from({ length: numCols }, (_, j) =>
    matrix.reduce((min, row) => (row[j] < min ? row[j] : min), Infinity)
  );
  return { colMax, colMin };
}

export function normalizeLinear(matrix, types) {
  const numCols = types.length;
  const { colMax, colMin } = getColBounds(matrix, numCols);

  return matrix.map((row) =>
    row.map((val, j) => {
      if (types[j] === "COST") {
        if (val === 0) return 1;
        return colMin[j] === 0 ? 0 : colMin[j] / val;
      }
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
  const { colMax, colMin } = getColBounds(matrix, numCols);

  return matrix.map((row) =>
    row.map((val, j) => {
      const range = colMax[j] - colMin[j];
      if (range === 0) return 1;
      return types[j] === "COST" ? (colMax[j] - val) / range : (val - colMin[j]) / range;
    })
  );
}
