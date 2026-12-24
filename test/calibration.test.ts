import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CALIBRATION_CASES, runCalibration, type CalibrationCase, type CalibrationResult } from "../src/calibration.js";
import { LexicalEmbedder, type Embedder } from "../src/embed/embedder.js";
import { LocalEmbedder } from "../src/embed/local.js";
import type { Temperament } from "../src/types.js";

/**
 * The novelty gate, measured on every pull request. The vectors are the local embedder's own,
 * recorded with `npm run calibrate:record`, so nothing is downloaded and nothing is spent.
 * The numbers below are floors at the readings of 24 December 2026: a gate that does better passes.
 * The recording carries its own copy of the cases, so extending the live set never fails this test.
 */
const recorded = JSON.parse(readFileSync(new URL("./recorded/calibration-local.json", import.meta.url), "utf8")) as {
  embedder: string;
  recorded: string;
  cases: CalibrationCase[];
  vectors: Record<string, string>;
};

const embedder: Embedder = {
  id: recorded.embedder,
  async embed(texts) {
    return texts.map((t) => {
      const bytes = Uint8Array.from(Buffer.from(recorded.vectors[t]!, "base64"));
      return Array.from(new Int16Array(bytes.buffer), (x) => x / 32767);
    });
  },
};

type Floors = Record<Temperament, { rewordsRejected: number; novelAccepted: number }>;

function holds(r: CalibrationResult, floors: Floors, total: number) {
  for (const t of Object.keys(floors) as Temperament[]) {
    const got = r.byTemperament[t];
    const said = `${t}: ${got.rewordsRejected} rewordings rejected, ${got.novelAccepted} new ideas accepted, of ${got.total}`;
    assert.equal(got.total, total, said);
    assert.ok(got.rewordsRejected >= floors[t].rewordsRejected, `${said}. The floor is ${floors[t].rewordsRejected} rejected`);
    assert.ok(got.novelAccepted >= floors[t].novelAccepted, `${said}. The floor is ${floors[t].novelAccepted} accepted`);
    assert.equal(got.falseDuplicates, 0, `${t}: ${got.falseDuplicates} of ${got.pairs} different ideas were called duplicates`);
  }
}

test("the gate tells a reworded consensus answer from a new idea, on the local embedder's recorded vectors", async (t) => {
  assert.equal(new LocalEmbedder().id, recorded.embedder, "the local embedder changed: run npm run calibrate, set its factors in src/stages/gate.ts, then npm run calibrate:record");
  const r = await runCalibration(embedder, undefined, recorded.cases);
  holds(r, {
    grounded: { rewordsRejected: 14, novelAccepted: 15 },
    balanced: { rewordsRejected: 15, novelAccepted: 15 },
    wild: { rewordsRejected: 15, novelAccepted: 12 },
  }, 15);
  assert.ok(r.separable, `rewordings reach ${r.maxRewordRemoteness} spreads and new ideas start at ${r.minNovelRemoteness}`);
  assert.ok(r.suggestedBalanced! > r.maxRewordRemoteness && r.suggestedBalanced! < r.minNovelRemoteness);
  const missing = CALIBRATION_CASES.flatMap((c) => [...c.obvious, ...c.reworded, ...c.novel]).filter((x) => !recorded.vectors[x]);
  if (missing.length) t.diagnostic(`${missing.length} texts of the live set have no recorded vector yet: run npm run calibrate:record`);
});

test("the word-matching fallback still catches the rewordings it caught, and loses no new idea", async () => {
  const r = await runCalibration(new LexicalEmbedder(), undefined, recorded.cases);
  holds(r, {
    grounded: { rewordsRejected: 7, novelAccepted: 15 },
    balanced: { rewordsRejected: 8, novelAccepted: 15 },
    wild: { rewordsRejected: 11, novelAccepted: 15 },
  }, 15);
});
