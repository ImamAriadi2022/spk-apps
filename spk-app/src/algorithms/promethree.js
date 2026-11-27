// src/algorithms/promethee.js — Implementasi Metode PROMETHEE II
// src/algorithms/promethee.js
import { validateDecisionInput } from "../services/validators.js";

export function rankPromethee({ alternatives, matrix, weights, types }) {
  const clean = validateDecisionInput(matrix, weights, types);
  const m = clean.matrix.length;
  const n = clean.types.length;

  const prefMatrix = Array.from({ length: m }, () => Array(m).fill(0));

  for (let a = 0; a < m; a++) {
    for (let b = 0; b < m; b++) {
      if (a === b) continue;
      let aggPref = 0;
      for (let j = 0; j < n; j++) {
        const diff =
          clean.types[j] === "COST"
            ? clean.matrix[b][j] - clean.matrix[a][j]
            : clean.matrix[a][j] - clean.matrix[b][j];
        const pref = diff > 0 ? 1 : 0;
        aggPref += clean.weights[j] * pref;
      }
      prefMatrix[a][b] = aggPref;
    }
  }

  const denom = m > 1 ? m - 1 : 1;
  const ranked = alternatives
    .map((alt, i) => {
      const leavingFlow = prefMatrix[i].reduce((acc, v) => acc + v, 0) / denom;
      const enteringFlow = prefMatrix.reduce((acc, row) => acc + row[i], 0) / denom;
      const netFlow = leavingFlow - enteringFlow;
      return {
        code: alt.code,
        name: alt.name,
        leavingFlow: Number(leavingFlow.toFixed(6)),
        enteringFlow: Number(enteringFlow.toFixed(6)),
        score: Number(netFlow.toFixed(6)),
      };
    })
    .sort((a, b) => b.score - a.score)
    .map((item, idx) => ({ rank: idx + 1, ...item }));

  return {
    method: "PROMETHEE",
    results: ranked,
  };
}
