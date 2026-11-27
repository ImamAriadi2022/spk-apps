// src/services/validators.js
export function validateDecisionInput(matrix, weights, types) {
  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new Error("Matriks keputusan tidak boleh kosong.");
  }
  const colCount = types.length;
  if (colCount === 0 || weights.length !== colCount) {
    throw new Error("Jumlah bobot harus sama dengan jumlah kriteria.");
  }

  const sanitizedMatrix = matrix.map((row, i) => {
    if (!Array.isArray(row) || row.length !== colCount) {
      throw new Error(`Dimensi baris ke-${i + 1} tidak sesuai jumlah kriteria.`);
    }
    return row.map((cell, j) => {
      if (cell === null || cell === undefined || cell === "") {
        throw new Error(`Nilai kosong pada baris ${i + 1}, kolom ${j + 1}.`);
      }
      const num = Number(cell);
      if (!Number.isFinite(num)) {
        throw new Error(`Nilai tidak valid pada baris ${i + 1}, kolom ${j + 1}.`);
      }
      return num;
    });
  });

  const numWeights = weights.map((w) => Number(w));
  const weightSum = numWeights.reduce((acc, w) => acc + w, 0);
  if (weightSum <= 0 || numWeights.some((w) => w < 0 || !Number.isFinite(w))) {
    throw new Error("Bobot harus bernilai non-negatif dengan total lebih dari nol.");
  }

  return {
    matrix: sanitizedMatrix,
    weights: numWeights.map((w) => w / weightSum),
    types,
  };
}
