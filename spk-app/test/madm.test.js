// test/madm.test.js - Pengujian Unit Bawaan Node.js
import test from "node:test";
import assert from "node:assert/strict";
import { rankSaw } from "../src/algorithms/saw.js";
import { rankWp } from "../src/algorithms/wp.js";
import { rankTopsis } from "../src/algorithms/topsis.js";
import { rankPromethee } from "../src/algorithms/promethee.js";
import { calculateAhpWeights } from "../src/algorithms/ahp.js";
import { runHybridDecision } from "../src/algorithms/pipeline.js";
import { normalizeLinear } from "../src/algorithms/normalizers.js";
import { validateDecisionInput } from "../src/services/validators.js";
import { buildDecisionMatrix } from "../src/services/matrix.js";

const sampleInput = {
  alternatives: [
    { code: "A1", name: "Pemasok Nusantara" },
    { code: "A2", name: "Pemasok Sentosa" },
    { code: "A3", name: "Pemasok Jaya Abadi" },
  ],
  matrix: [
    [88, 15000, 92],
    [82, 13500, 85],
    [90, 16000, 88],
  ],
  weights: [0.45, 0.35, 0.20],
  types: ["BENEFIT", "COST", "BENEFIT"],
};

test("Validasi peringkat dan akurasi skor SAW, WP, TOPSIS, dan PROMETHEE", () => {
  const saw = rankSaw(sampleInput);
  assert.equal(saw.results[0].code, "A1");
  assert.ok(Math.abs(saw.results[0].score - 0.955) < 1e-4);
  assert.equal(saw.results[1].code, "A2");
  assert.ok(Math.abs(saw.results[1].score - 0.944783) < 1e-4);

  const wp = rankWp(sampleInput);
  assert.equal(wp.results[0].code, "A1");
  assert.ok(Math.abs(wp.results[0].score - 0.336906) < 1e-4);

  const topsis = rankTopsis(sampleInput);
  assert.equal(topsis.results[0].code, "A2");
  assert.ok(Math.abs(topsis.results[0].score - 0.56982) < 1e-4);

  const promethee = rankPromethee(sampleInput);
  assert.equal(promethee.results[0].code, "A1");
  assert.ok(Math.abs(promethee.results[0].score - 0.2) < 1e-4);
});

test("Perhitungan bobot AHP, uji konsistensi CR, dan validasi matriks", () => {
  const consistentMatrix = [
    [1, 3, 5],
    [1 / 3, 1, 2],
    [1 / 5, 1 / 2, 1],
  ];
  const ahpOk = calculateAhpWeights(consistentMatrix);
  assert.equal(ahpOk.isConsistent, true);
  assert.ok(ahpOk.cr < 0.1);
  const weightSum = ahpOk.weights.reduce((acc, w) => acc + w, 0);
  assert.ok(Math.abs(weightSum - 1) < 1e-6);

  const inconsistentMatrix = [
    [1, 9, 1 / 9],
    [1 / 9, 1, 9],
    [9, 1 / 9, 1],
  ];
  const ahpBad = calculateAhpWeights(inconsistentMatrix);
  assert.equal(ahpBad.isConsistent, false);

  assert.throws(
    () =>
      calculateAhpWeights([
        [1, -2],
        [-0.5, 1],
      ]),
    /angka positif/
  );
  assert.throws(
    () =>
      calculateAhpWeights([
        [1, 5],
        [5, 1],
      ]),
    /tidak resiprokal/
  );
});

test("Pipeline hybrid AHP + TOPSIS dan validasi dimensi", () => {
  const result = runHybridDecision({
    alternatives: sampleInput.alternatives,
    matrix: sampleInput.matrix,
    types: sampleInput.types,
    pairwiseMatrix: [
      [1, 3, 5],
      [1 / 3, 1, 2],
      [1 / 5, 1 / 2, 1],
    ],
    rankingMethod: "topsis",
  });
  assert.equal(result.method, "TOPSIS");
  assert.equal(result.ahpSummary?.isConsistent, true);
  assert.equal(result.results.length, 3);

  assert.throws(
    () =>
      runHybridDecision({
        alternatives: sampleInput.alternatives,
        matrix: sampleInput.matrix,
        types: sampleInput.types,
        pairwiseMatrix: [
          [1, 2],
          [0.5, 1],
        ],
        rankingMethod: "SAW",
      }),
    /Dimensi matriks perbandingan berpasangan AHP/
  );
});

test("Validator input, buildDecisionMatrix, dan normalisasi COST bernilai nol", () => {
  const normalizedInput = validateDecisionInput(
    [[10, 20]],
    [2, 2],
    ["BENEFIT", "COST"]
  );
  assert.deepEqual(normalizedInput.weights, [0.5, 0.5]);

  assert.throws(() => validateDecisionInput([], [1], ["BENEFIT"]), /tidak boleh kosong/);

  const built = buildDecisionMatrix({
    alternatives: [
      { id: "a2", code: "A2", name: "Dua" },
      { id: "a1", code: "A1", name: "Satu" },
    ],
    criteria: [
      { id: "c2", code: "C2", name: "Biaya", type: "COST", weight: "0.4" },
      { id: "c1", code: "C1", name: "Mutu", type: "BENEFIT", weight: "0.6" },
    ],
    scores: [
      { alternativeId: "a1", criterionId: "c1", value: "80" },
      { alternativeId: "a1", criterionId: "c2", value: "10" },
      { alternativeId: "a2", criterionId: "c1", value: "90" },
      { alternativeId: "a2", criterionId: "c2", value: "20" },
    ],
  });
  assert.deepEqual(
    built.alternatives.map((a) => a.code),
    ["A1", "A2"]
  );
  assert.deepEqual(built.matrix, [
    [80, 10],
    [90, 20],
  ]);

  assert.throws(
    () =>
      buildDecisionMatrix({
        alternatives: [{ id: "a1", code: "A1", name: "Satu" }],
        criteria: [{ id: "c1", code: "C1", name: "Mutu", type: "BENEFIT", weight: "1" }],
        scores: [],
      }),
    /Skor belum lengkap/
  );

  const normZeroCost = normalizeLinear(
    [
      [10, 0],
      [20, 50],
    ],
    ["BENEFIT", "COST"]
  );
  assert.equal(normZeroCost[0][1], 1);
  assert.equal(normZeroCost[1][1], 0);
});
