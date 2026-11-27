// src/app/components/MatrixEditor.jsx — Editor Matriks Dinamis
// src/app/components/MatrixEditor.jsx
"use client";
import { useState } from "react";

export default function MatrixEditor({ caseId, alternatives, criteria, initialMatrix, onSaved }) {
  const [matrix, setMatrix] = useState(initialMatrix);
  const [saving, setSaving] = useState(false);

  function handleCellChange(rowIdx, colIdx, rawValue) {
    setMatrix((prev) =>
      prev.map((row, r) =>
        r === rowIdx ? row.map((cell, c) => (c === colIdx ? rawValue : cell)) : row
      )
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload = [];
      alternatives.forEach((alt, i) => {
        criteria.forEach((crit, j) => {
          payload.push({
            alternativeId: alt.id,
            criterionId: crit.id,
            value: Number(matrix[i][j]),
          });
        });
      });

      const res = await fetch(`/api/cases/${caseId}/scores`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scores: payload }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan perubahan matriks.");
      if (onSaved) onSaved();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-4">
      <table className="min-w-full border-collapse text-sm">
        <thead>
          <tr className="bg-slate-800 text-white">
            <th className="p-2.5 text-left">Alternatif</th>
            {criteria.map((c) => (
              <th key={c.id} className="p-2.5 text-center">
                {c.code} — {c.name} ({c.type})
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {alternatives.map((alt, i) => (
            <tr key={alt.id} className="border-b border-slate-100">
              <td className="p-2.5 font-medium text-slate-900">{alt.code} — {alt.name}</td>
              {criteria.map((crit, j) => (
                <td key={crit.id} className="p-2 text-center">
                  <input
                    type="number"
                    step="any"
                    value={matrix[i][j]}
                    onChange={(e) => handleCellChange(i, j, e.target.value)}
                    className="w-28 rounded border border-slate-300 px-2 py-1 text-right"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-4 rounded bg-amber-800 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-900"
      >
        {saving ? "Menyimpan..." : "Simpan Matriks Penilaian"}
      </button>
    </div>
  );
}
