/**
 * The benchmark's pass rule, apart from the paid run so that a test can hold it.
 *
 * Pass signal (set before the first run, 18 November 2026): the engine beats the STRONG arm on
 * mean divergence score AND share of ideas outside the consensus, on a majority of problems,
 * without its mean judged usefulness falling more than 0.5 below the strong arm's.
 *
 * A pass counts only when distance was measured by an embedder the gate was measured on. On
 * 3 December the local model failed to load, the run fell back to word matching, and the file
 * still said PASS. Such a result is INCONCLUSIVE here, and bench.mts now refuses to start one.
 */
import { gateFactorsFor } from "../src/stages/gate.js";

export interface ArmReading {
  meanScore: number;
  outsideConsensus: number;
  meanRemoteness: number;
  meanOriginality: number;
  meanUsefulness: number;
}

export interface BenchRow {
  problem: string;
  naive: ArmReading;
  strong: ArmReading;
  engine: ArmReading;
}

export type Verdict = "PASS" | "FAIL" | "STOPPED" | "INCONCLUSIVE";

export function benchVerdict(rows: BenchRow[], run: { embedder: string; stopped?: string | null }) {
  const wins = rows.filter(
    (r) =>
      r.engine.meanScore > r.strong.meanScore &&
      r.engine.outsideConsensus >= r.strong.outsideConsensus &&
      r.strong.meanUsefulness - r.engine.meanUsefulness <= 0.5,
  ).length;
  const won = wins > rows.length / 2;
  const measured = gateFactorsFor(run.embedder).calibrated;
  const verdict: Verdict = run.stopped ? "STOPPED" : !won ? "FAIL" : measured ? "PASS" : "INCONCLUSIVE";
  return { verdict, wins, oneAnswer: oneAnswer(rows) };
}

/** The readings that came out the same for every arm on every problem. They tell the arms apart in no way. */
export function oneAnswer(rows: BenchRow[]): Array<keyof ArmReading> {
  const arms = rows.flatMap((r) => [r.naive, r.strong, r.engine]);
  const fields: Array<keyof ArmReading> = ["meanScore", "outsideConsensus", "meanRemoteness", "meanOriginality", "meanUsefulness"];
  return arms.length ? fields.filter((f) => arms.every((a) => a[f] === arms[0]![f])) : [];
}
