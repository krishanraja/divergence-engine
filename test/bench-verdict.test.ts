import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { benchVerdict, type BenchRow } from "../bench/verdict.mjs";
import { GATE_FACTORS } from "../src/stages/gate.js";

const MEASURED = Object.keys(GATE_FACTORS)[0]!;
const LEXICAL = "lexical:hash-1024";
const saved = (name: string) =>
  JSON.parse(readFileSync(new URL(`../docs/benchmarks/${name}.json`, import.meta.url), "utf8")) as { verdict: string; wins: number; rows: BenchRow[] };

test("the pass rule gives the saved benchmark runs the results they were given", () => {
  for (const name of ["2026-11-18-three-arm", "2026-12-03-mixed-generation"]) {
    const run = saved(name);
    const { verdict, wins } = benchVerdict(run.rows, { embedder: MEASURED });
    assert.deepEqual({ verdict, wins }, { verdict: run.verdict, wins: run.wins }, name);
  }
});

test("a win measured on the word-matching fallback is inconclusive, as the 3 December probe run was", () => {
  const run = saved("2026-12-03-mixed-probe");
  assert.equal(run.verdict, "PASS", "what the file said on the day");
  assert.deepEqual(benchVerdict(run.rows, { embedder: LEXICAL }).verdict, "INCONCLUSIVE");
  assert.equal(benchVerdict(saved("2026-12-03-mixed-generation").rows, { embedder: LEXICAL }).verdict, "FAIL", "a loss stays a loss");
  assert.equal(benchVerdict(run.rows, { embedder: MEASURED, stopped: "Dollar budget" }).verdict, "STOPPED");
});

test("a reading that is the same for every arm on every problem is named", () => {
  const run = saved("2026-11-18-three-arm");
  assert.deepEqual(benchVerdict(run.rows, { embedder: MEASURED }).oneAnswer, ["outsideConsensus"]);
  const told = structuredClone(run.rows);
  told[0]!.naive.outsideConsensus = 0.8;
  assert.deepEqual(benchVerdict(told, { embedder: MEASURED }).oneAnswer, []);
});
