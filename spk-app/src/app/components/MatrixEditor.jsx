// src/app/components/MatrixEditor.jsx - Editor Matriks Dinamis
"use client";
import { useState } from "react";

export default function MatrixEditor({
  caseId,
  alternatives,
  criteria,
  initialMatrix,
  onChange,
  onSaved,
}) {
  const [matrix, setMatrix] = useState(initialMatrix);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function handleCellChange(rowIdx, colIdx, rawValue) {
    setErrorMessage("");
    setSuccessMessage("");
    const next = matrix.map((row, r) =>
      r === rowIdx ? row.map((cell, c) => (c === colIdx ? rawValue : cell)) : row
    );
    setMatrix(next);
    if (onChange) {
      onChange(next);
    }
  }

  async function handleSave() {
    setErrorMessage("");
    setSuccessMessage("");

    for (let i = 0; i < alternatives.length; i++) {
      for (let j = 0; j < criteria.length; j++) {
        const raw = matrix[i]?.[j];
        const num = raw === "" || raw === null || raw === undefined ? NaN : Number(raw);
        if (!Number.isFinite(num)) {
          setErrorMessage(
            `Nilai pada ${alternatives[i].code} - ${criteria[j].code} harus berupa angka yang valid.`
          );
          return;
        }
      }
    }

    if (!caseId) {
      setSuccessMessage("Perubahan matriks diterapkan pada simulasi lokal.");
      if (onSaved) onSaved(matrix);
      return;
    }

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
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.message || "Gagal menyimpan perubahan matriks.");
      }
      setSuccessMessage("Matriks penilaian berhasil disimpan.");
      if (onSaved) onSaved(matrix);
    } catch (error) {
      setErrorMessage(error?.message || "Terjadi kesalahan saat menyimpan matriks.");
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
                {c.code} - {c.name} ({c.type})
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {alternatives.map((alt, i) => (
            <tr key={alt.id} className="border-b border-slate-100">
              <td className="p-2.5 font-medium text-slate-900">
                {alt.code} - {alt.name}
              </td>
              {criteria.map((crit, j) => (
                <td key={crit.id} className="p-2 text-center">
                  <input
                    type="number"
                    step="any"
                    value={matrix[i]?.[j] ?? ""}
                    onChange={(e) => handleCellChange(i, j, e.target.value)}
                    className="w-28 rounded border border-slate-300 px-2 py-1 text-right text-slate-900"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {errorMessage ? (
        <p role="alert" className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {errorMessage}
        </p>
      ) : null}
      {successMessage ? (
        <p className="mt-3 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          {successMessage}
        </p>
      ) : null}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="mt-4 rounded bg-amber-800 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-900 disabled:opacity-60"
      >
        {saving ? "Menyimpan..." : caseId ? "Simpan Matriks Penilaian" : "Terapkan Matriks"}
      </button>
    </div>
  );
}
