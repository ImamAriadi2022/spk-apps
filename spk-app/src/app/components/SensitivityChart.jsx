// src/app/components/SensitivityChart.jsx — Simulasi Sensitivitas Bobot
// src/app/components/SensitivityChart.jsx
"use client";
import { useState, useMemo } from "react";
import { rankSaw } from "@/algorithms/saw";

export default function SensitivityChart({ alternatives, matrix, weights, types, criteria }) {
  const [targetIdx, setTargetIdx] = useState(0);
  const [simulatedWeight, setSimulatedWeight] = useState(weights[0] ?? 0.4);

  const simulation = useMemo(() => {
    const remaining = 1 - simulatedWeight;
    const otherSum = weights.reduce((acc, w, idx) => (idx === targetIdx ? acc : acc + w), 0);
    const adjustedWeights = weights.map((w, idx) => {
      if (idx === targetIdx) return simulatedWeight;
      return otherSum === 0 ? remaining / (weights.length - 1) : (w / otherSum) * remaining;
    });
    return rankSaw({ alternatives, matrix, weights: adjustedWeights, types });
  }, [alternatives, matrix, weights, types, targetIdx, simulatedWeight]);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center gap-4">
        <select
          value={targetIdx}
          onChange={(e) => setTargetIdx(Number(e.target.value))}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
        >
          {criteria.map((c, idx) => (
            <option key={c.id} value={idx}>{c.code} — {c.name}</option>
          ))}
        </select>
        <input
          type="range"
          min="0.05"
          max="0.90"
          step="0.05"
          value={simulatedWeight}
          onChange={(e) => setSimulatedWeight(Number(e.target.value))}
        />
        <span className="text-sm font-semibold text-amber-900">
          Bobot Simulasi: {simulatedWeight.toFixed(2)}
        </span>
      </div>
      <div className="space-y-2">
        {simulation.results.map((item) => (
          <div key={item.code} className="flex items-center gap-3 text-sm">
            <span className="w-40 font-medium">{item.rank}. {item.name}</span>
            <div className="h-4 flex-1 rounded bg-slate-100">
              <div
                className="h-4 rounded bg-amber-800 transition-all"
                style={{ width: `${Math.min(100, item.score * 100)}%` }}
              />
            </div>
            <span className="w-20 text-right font-mono">{item.score.toFixed(4)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
