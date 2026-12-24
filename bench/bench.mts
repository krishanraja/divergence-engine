/**
 * Live benchmark: does the engine beat a strong single call?
 *
 * Three arms per problem, N ideas each:
 *   naive   one call, "give me creative ideas"
 *   strong  one call, prompt-matched: same model, the same consensus map as forbidden
 *           territory, and all twelve lens operators in a single prompt
 *   engine  the full pipeline
 *
 * The strong arm is the control that matters. dialectica's ablations found most
 * multi-call scaffolds tie or lose to a prompt-matched single call; beating a naive
 * prompt proves nothing. All arms are scored by one yardstick: the same consensus,
 * embedder and blind judge, with every arm's ideas pooled and shuffled.
 *
 * The pass rule is in bench/verdict.mts, where a test holds it to the saved runs.
 *
 * Spends real tokens. Defaults to 3 problems, about 3 x (40 + 3) calls.
 *   ANTHROPIC_API_KEY=... npm run bench -- --problems 3 --max-calls 40
 *
 * Mixed-family rosters (2026-12-03): any DIVERGENT_MODEL_<ROLE> entry written
 * fleet/<model> goes to Control Center's fleet model route (DIVERGENT_FLEET_TOKEN), so a
 * role can rotate through Claude and cheaper families. The naive and strong controls stay
 * on one Claude model (DIVERGENT_CONTROL_MODEL, default claude-opus-5-5) whatever the
 * rosters say, so the pass rule compares the engine with the best single Claude call.
 * --max-usd is one hard dollar stop across every call in the run, checked before each call.
 */
import { parseArgs } from "node:util";
import { writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { z } from "zod";
import { DivergentEngine } from "../src/engine.js";
import { AnthropicProvider, PRICES } from "../src/llm/anthropic.js";
import { RoleRouterProvider, FLEET_PREFIX } from "../src/llm/fleet.js";
import { DollarBudget, DollarBudgetProvider, DollarBudgetExceededError, type StructuredRequest } from "../src/llm/provider.js";
import { createEmbedder } from "../src/embed/local.js";
import { gateFactorsFor } from "../src/stages/gate.js";
import { mean } from "../src/util.js";
import { LENSES } from "../src/lenses.js";
import { IdeasSchema, divergePrompt } from "../src/prompts.js";
import { benchVerdict, type BenchRow } from "./verdict.mjs";

const PROBLEMS = [
  "How can an independent bakery compete with supermarkets?",
  "How should a B2B software company reduce customer churn?",
  "Hooks for a short video about AI anxiety among senior leaders",
  "How could a city cut traffic congestion without building roads?",
  "New revenue lines for a podcast with 20,000 listeners",
];

const { values } = parseArgs({
  options: {
    problems: { type: "string", default: "3" },
    count: { type: "string", default: "5" },
    "max-calls": { type: "string", default: "40" },
    out: { type: "string", default: "bench-result.json" },
    "max-usd": { type: "string", default: "10" },
    label: { type: "string", default: "" },
  },
});

const n = Number(values.count);
const CONTROL = process.env.DIVERGENT_CONTROL_MODEL ?? "claude-opus-5-5";
const budget = new DollarBudget(Number(values["max-usd"]));
// The worst a call can cost, priced as the dearest Claude model in the price table: its
// whole prompt at the input price (3 characters a token, which overcounts) and its whole
// output ceiling at the output price. A fleet call is far cheaper, so this only errs safe.
const dearest = Object.values(PRICES).reduce((a, b) => (b.output > a.output ? b : a));
const worst = (req: StructuredRequest<z.ZodType>) =>
  ((req.system.length + req.user.length) / 3 * dearest.input + (req.maxTokens ?? 16000) * dearest.output) / 1_000_000;
const claude = new AnthropicProvider();
const rosters = Object.entries(process.env).filter(([k, v]) => k.startsWith("DIVERGENT_MODEL") && v?.includes(FLEET_PREFIX));
const provider = new DollarBudgetProvider(rosters.length ? new RoleRouterProvider(claude) : claude, budget, worst);
const control = new DollarBudgetProvider(claude, budget, worst);
const rosterNote = Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith("DIVERGENT_MODEL")));
const embedder = await createEmbedder(undefined, (m) => console.error(`warning: ${m}`));
// Stop before the first paid call: distances from an embedder the gate was never measured on cannot pass.
if (!gateFactorsFor(embedder.id).calibrated) {
  console.error(`not started, nothing spent: the gate has not been measured on ${embedder.id}, so the result could only be INCONCLUSIVE`);
  process.exit(2);
}
const engine = new DivergentEngine({ provider, embedder, archiveRoot: path.join(tmpdir(), `divergent-bench-${Date.now()}`) });

// The engine's judge also scores here, so the judge cannot favour its own pipeline's
// phrasing: every arm is stripped to title + mechanism before scoring.
const BaselineSchema = z.object({ ideas: z.array(z.object({ title: z.string(), mechanism: z.string() })) });

const rows: BenchRow[] = [];
let stopped: string | null = null;
for (const problem of PROBLEMS.slice(0, Number(values.problems))) {
  console.error(`\n> ${problem}`);
  const spentBefore = budget.spentUsd;
  try {
  const baseline = await control.structured({
    model: CONTROL,
    role: "diverge",
    schema: BaselineSchema,
    system: "You are a highly creative strategist.",
    user: `${problem}\n\nGive me ${n} creative, original, non-obvious ideas. Each needs a title and a two to four sentence mechanism.`,
  });
  const report = await engine.run({ problem, count: n, maxCalls: Number(values["max-calls"]), remember: false });
  const strong = await control.structured({
    model: CONTROL,
    role: "diverge",
    schema: IdeasSchema,
    ...divergePrompt({
      problem,
      instruction: `Use every one of these operators across your ideas:\n${LENSES.map((l) => `- ${l.name}: ${l.summary}`).join("\n")}\nThen keep only the ${n} ideas that are most non-obvious and still workable.`,
      avoid: report.consensus.obvious,
      bannedWords: [],
      count: n,
    }),
  });

  const strip = (i: { title: string; mechanism: string }, arm: string) => ({ title: i.title, mechanism: i.mechanism, whyNonObvious: "", firstStep: "", arm });
  const both = [
    ...baseline.data.ideas.slice(0, n).map((i) => strip(i, "naive")),
    ...strong.data.ideas.slice(0, n).map((i) => strip(i, "strong")),
    ...report.sparks.map((s) => strip(s, "engine")),
  ];
  // Same consensus as the engine run, blind judge over the pooled, shuffled set.
  const scored = await engine.score({ problem, ideas: both, obvious: report.consensus.obvious, judge: true });
  const arm = (name: string) => {
    const r = scored.results.filter((_, i) => both[i]!.arm === name);
    return {
      meanScore: mean(r.map((x) => x.score)),
      outsideConsensus: r.filter((x) => x.outsideConsensus).length / Math.max(1, r.length),
      meanRemoteness: mean(r.map((x) => x.metrics.remoteness)),
      meanOriginality: mean(r.map((x) => x.judge?.originality ?? 0)),
      meanUsefulness: mean(r.map((x) => x.judge?.usefulness ?? 0)),
    };
  };
  const row = {
    problem, naive: arm("naive"), strong: arm("strong"), engine: arm("engine"),
    engineCostUsd: report.usage.estimatedCostUsd, engineCalls: report.usage.calls,
    problemCostUsd: Math.round((budget.spentUsd - spentBefore) * 10000) / 10000,
    // Kept so that a person can mark the same ideas later. The runs before 24 December 2026 saved only the means.
    ideas: scored.results.map((x, i) => ({ arm: both[i]!.arm, title: both[i]!.title, mechanism: both[i]!.mechanism, status: x.status, score: x.score, remoteness: x.metrics.remoteness, judge: x.judge })),
  };
  console.error(JSON.stringify({ ...row, ideas: `${row.ideas.length} saved` }, null, 2));
  rows.push(row);
  } catch (e) {
    if (!(e instanceof DollarBudgetExceededError)) throw e;
    stopped = e.message;
    console.error(`stopped: ${e.message}`);
    break;
  }
}

const { verdict, wins, oneAnswer } = benchVerdict(rows, { embedder: embedder.id, stopped });
const totals = { costUsd: Math.round(budget.spentUsd * 10000) / 10000, calls: budget.calls, maxUsd: budget.limitUsd };
console.log(`\n${verdict}: engine beat the prompt-matched single call on ${wins}/${rows.length} problems ($${totals.costUsd}, ${totals.calls} calls, distance by ${embedder.id})`);
if (oneAnswer.length) console.log(`the same for every arm on every problem, so it tells them apart in no way: ${oneAnswer.join(", ")}`);
await writeFile(values.out!, JSON.stringify({ label: values.label, verdict, wins, oneAnswer, stopped, embedder: embedder.id, control: CONTROL, rosters: rosterNote, totals, rows }, null, 2));
