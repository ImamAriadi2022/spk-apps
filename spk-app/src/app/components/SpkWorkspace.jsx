// src/app/components/SpkWorkspace.jsx - Workspace Interaktif SPK Multi-Kriteria
"use client";
import { useMemo, useState } from "react";
import MatrixEditor from "./MatrixEditor";
import SensitivityChart from "./SensitivityChart";
import { runHybridDecision } from "@/algorithms/pipeline";

const SAMPLE_ALTERNATIVES = [
  { id: "alt-1", code: "A1", name: "Pemasok Nusantara" },
  { id: "alt-2", code: "A2", name: "Pemasok Sentosa" },
  { id: "alt-3", code: "A3", name: "Pemasok Jaya Abadi" },
];

const SAMPLE_CRITERIA = [
  { id: "crit-1", code: "C1", name: "Kualitas", type: "BENEFIT", weight: 0.45 },
  { id: "crit-2", code: "C2", name: "Harga", type: "COST", weight: 0.35 },
  { id: "crit-3", code: "C3", name: "Layanan", type: "BENEFIT", weight: 0.2 },
];

const SAMPLE_MATRIX = [
  [88, 15000, 92],
  [82, 13500, 85],
  [90, 16000, 88],
];

const METHODS = ["SAW", "WP", "TOPSIS", "PROMETHEE"];

export default function SpkWorkspace() {
  const [matrix, setMatrix] = useState(SAMPLE_MATRIX);
  const [method, setMethod] = useState("SAW");
  const [resetCount, setResetCount] = useState(0);

  const weights = useMemo(() => SAMPLE_CRITERIA.map((c) => c.weight), []);
  const types = useMemo(() => SAMPLE_CRITERIA.map((c) => c.type), []);

  const evaluation = useMemo(() => {
    try {
      const result = runHybridDecision({
        alternatives: SAMPLE_ALTERNATIVES,
        matrix,
        types,
        manualWeights: weights,
        rankingMethod: method,
      });
      return { error: null, results: result.results };
    } catch (error) {
      return { error: error?.message || "Terjadi kesalahan saat menghitung peringkat.", results: [] };
    }
  }, [matrix, types, weights, method]);

  function handleReset() {
    setMatrix(SAMPLE_MATRIX);
    setResetCount((c) => c + 1);
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Sistem Pendukung Keputusan Multi-Kriteria (SPK)
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Evaluasi alternatif pemasok secara langsung menggunakan SAW, WP, TOPSIS, dan PROMETHEE II.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="self-start rounded border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Reset Data Sampel
          </button>
        </header>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">1. Matriks Penilaian Alternatif</h2>
            <div className="flex flex-wrap gap-2">
              {METHODS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMethod(item)}
                  className={`rounded px-3 py-1.5 text-sm font-semibold transition-colors ${
                    method === item
                      ? "bg-amber-800 text-white"
                      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <MatrixEditor
            key={resetCount}
            alternatives={SAMPLE_ALTERNATIVES}
            criteria={SAMPLE_CRITERIA}
            initialMatrix={SAMPLE_MATRIX}
            onChange={setMatrix}
          />
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            2. Hasil Perangkingan ({method})
          </h2>
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-4">
            {evaluation.error ? (
              <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {evaluation.error}
              </p>
            ) : (
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-600">
                    <th className="p-2">Peringkat</th>
                    <th className="p-2">Kode</th>
                    <th className="p-2">Alternatif</th>
                    <th className="p-2 text-right">Skor</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluation.results.map((row) => (
                    <tr key={row.code} className="border-b border-slate-100">
                      <td className="p-2 font-semibold text-amber-900">#{row.rank}</td>
                      <td className="p-2 font-mono">{row.code}</td>
                      <td className="p-2">{row.name}</td>
                      <td className="p-2 text-right font-mono">{row.score.toFixed(6)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">3. Simulasi Sensitivitas Bobot</h2>
          <SensitivityChart
            alternatives={SAMPLE_ALTERNATIVES}
            matrix={matrix}
            weights={weights}
            types={types}
            criteria={SAMPLE_CRITERIA}
            method={method}
          />
        </section>
      </div>
    </div>
  );
}
