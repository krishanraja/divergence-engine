/**
 * Record the local embedder's vectors for the calibration set, so that every pull request
 * can run the gate on real distances with no download (test/calibration.test.ts).
 * No model calls, no spend. Run it after a change to the calibration set or the embedder:
 *
 *   npm run calibrate:record
 */
import { writeFile } from "node:fs/promises";
import { CALIBRATION_CASES } from "../src/calibration.js";
import { LocalEmbedder } from "../src/embed/local.js";

// The embedder itself, never createEmbedder: that would fall back to word matching without failing.
const embedder = new LocalEmbedder();
const vectors: Record<string, string> = {};
const keep = (text: string, v: number[]) => {
  vectors[text] = Buffer.from(Int16Array.from(v, (x) => Math.round(x * 32767)).buffer).toString("base64");
};
// Embedded as a run embeds them: the consensus in one batch, each idea alone. The quantized
// model gives a text a slightly different vector in a different batch, by nearly 0.02 in
// distance on 24 December 2026, which is enough to move an idea at the edge of the gate.
for (const c of CALIBRATION_CASES) {
  (await embedder.embed(c.obvious)).forEach((v, i) => keep(c.obvious[i]!, v));
  for (const idea of [...c.reworded, ...c.novel]) keep(idea, (await embedder.embed([idea]))[0]!);
}
const out = new URL("../test/recorded/calibration-local.json", import.meta.url);
await writeFile(out, JSON.stringify({ embedder: embedder.id, recorded: new Date().toISOString().slice(0, 10), cases: CALIBRATION_CASES, vectors }, null, 1) + "\n");
console.log(`recorded ${Object.keys(vectors).length} texts with ${embedder.id}`);
