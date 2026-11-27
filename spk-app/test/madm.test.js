// test/madm.test.js — Pengujian Unit Bawaan Node.js
// test/madm.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { rankSaw } from "../src/algorithms/saw.js";
import { rankWp } from "../src/algorithms/wp.js";
import { rankTopsis } from "../src/algorithms/topsis.js";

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

test("Validasi peringkat dan akurasi skor SAW, WP, dan TOPSIS", () => {
  const saw = rankSaw(sampleInput);
  assert.equal(saw.results[0].code, "A2");
  assert.ok(Math.abs(saw.results[0].score - 0.944783) < 1e-4);

  const wp = rankWp(sampleInput);
  assert.equal(wp.results[0].code, "A2");

  const topsis = rankTopsis(sampleInput);
  assert.equal(topsis.results[0].code, "A2");
});
