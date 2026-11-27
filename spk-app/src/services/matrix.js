// src/services/matrix.js
export function buildDecisionMatrix({ alternatives, criteria, scores }) {
  const sortedAlternatives = [...alternatives].sort((a, b) => a.code.localeCompare(b.code));
  const sortedCriteria = [...criteria].sort((a, b) => a.code.localeCompare(b.code));
  const scoreMap = new Map(scores.map((s) => [`${s.alternativeId}:${s.criterionId}`, Number(s.value)]));

  const matrix = sortedAlternatives.map((alt) =>
    sortedCriteria.map((crit) => {
      const key = `${alt.id}:${crit.id}`;
      if (!scoreMap.has(key)) {
        throw new Error(`Skor belum lengkap untuk alternatif ${alt.code} pada kriteria ${crit.code}.`);
      }
      return scoreMap.get(key);
    })
  );

  return {
    alternatives: sortedAlternatives,
    criteria: sortedCriteria,
    weights: sortedCriteria.map((c) => Number(c.weight)),
    types: sortedCriteria.map((c) => c.type),
    matrix,
  };
}
