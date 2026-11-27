// src/app/components/SensitivityChart.jsx - Simulasi Sensitivitas Bobot
"use client";
import { useMemo, useState } from "react";
import { runHybridDecision } from "@/algorithms/pipeline";

export default function SensitivityChart({
  alternatives,
  matrix,
  weights,
  types,
  criteria,
  method = "SAW",
}) {
  const [targetIdx, setTargetIdx] = useState(0);
  const [simulatedWeight, setSimulatedWeight] = useState(weights[0] ?? 0.4);

  const isSingleCriterion = weights.length <= 1;

  function handleTargetChange(event) {
    const nextIdx = Number(event.target.value);
    setTargetIdx(nextIdx);
    setSimulatedWeight(weights[nextIdx] ?? 0.4);
  }

  const simulation = useMemo(() => {
    try {
      let adjustedWeights;
      if (weights.length <= 1) {
        adjustedWeights = [1];
      } else {
        const remaining = 1 - simulatedWeight;
        const otherSum = weights.reduce((acc, w, idx) => (idx === targetIdx ? acc : acc + w), 0);
        adjustedWeights = weights.map((w, idx) => {
          if (idx === targetIdx) return simulatedWeight;
          return otherSum === 0 ? remaining / (weights.length - 1) : (w / otherSum) * remaining;
        });
      }

      const result = runHybridDecision({
        alternatives,
        matrix,
        types,
        manualWeights: adjustedWeights,
        rankingMethod: method,
      });
      return { error: null, results: result.results, method: result.method };
    } catch (error) {
      return { error: error?.message || "Input matriks tidak valid untuk simulasi.", results: [], method };
    }
  }, [alternatives, matrix, weights, types, targetIdx, simulatedWeight, method]);

  function getBarWidth(score) {
    if (simulation.method === "PROMETHEE") {
      return Math.max(0, Math.min(100, ((score + 1) / 2) * 100));
    }
    return Math.max(0, Math.min(100, score * 100));
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center gap-4">
        <select
          value={targetIdx}
          onChange={handleTargetChange}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-900"
        >
          {criteria.map((c, idx) => (
            <option key={c.id} value={idx}>
              {c.code} - {c.name}
            </option>
          ))}
        </select>
        <input
          type="range"
          min="0.05"
          max="0.90"
          step="0.05"
          value={isSingleCriterion ? 1 : simulatedWeight}
          disabled={isSingleCriterion}
          onChange={(e) => setSimulatedWeight(Number(e.target.value))}
        />
        <span className="text-sm font-semibold text-amber-900">
          Bobot Simulasi ({simulation.method}): {(isSingleCriterion ? 1 : simulatedWeight).toFixed(2)}
        </span>
      </div>

      {simulation.error ? (
        <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {simulation.error}
        </p>
      ) : (
        <div className="space-y-2">
          {simulation.results.map((item) => (
            <div key={item.code} className="flex items-center gap-3 text-sm text-slate-900">
              <span className="w-40 font-medium">
                {item.rank}. {item.name}
              </span>
              <div className="h-4 flex-1 rounded bg-slate-100">
                <div
                  className="h-4 rounded bg-amber-800 transition-all"
                  style={{ width: `${getBarWidth(item.score)}%` }}
                />
              </div>
              <span className="w-20 text-right font-mono">{item.score.toFixed(4)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
