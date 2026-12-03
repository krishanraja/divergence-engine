# Mixed-family replay, 3 December 2026

Two bench runs on the same three problems as [2026-11-18-three-arm.json](2026-11-18-three-arm.json), under one $10 hard stop. The naive and strong controls stay on Claude Opus 5.5 in every run; only the engine's roster changes. Raw results: [2026-12-03-mixed-probe.json](2026-12-03-mixed-probe.json), [2026-12-03-mixed-generation.json](2026-12-03-mixed-generation.json). Reproduce with `npm run bench -- --problems 3 --max-usd <stop> --label <label>` and the roster below.

Roster for the mixed role(s): `claude-opus-5-5,fleet/bedrock/openai.gpt-oss-120b-1:0,fleet/bedrock/deepseek.v3.2,fleet/bedrock/qwen.qwen3-next-80b-a3b`.

- **Run B, `mixed-probe`:** the roster on `DIVERGENT_MODEL_PROBE`.
- **Run C, `mixed-generation`:** the roster on `DIVERGENT_MODEL_DIVERGE` and `DIVERGENT_MODEL_PROVOKE`.
- **Claude-only run:** not run. $3.97 of the $10 was left after run C, below the $4.50 floor set for it.

## Means across the three problems (engine against the strong arm)

| Run | Verdict | Divergence score | Outside consensus | Distance from consensus | Blind originality | Usefulness | Engine cost per problem |
|---|---|---|---|---|---|---|---|
| 18 Nov, Claude only | PASS 3/3 | **0.736** / 0.668 | 100% / 100% | **1.32** / 1.17 | **4.00** / 3.80 | **3.53** / 3.40 | $1.08 |
| 3 Dec B, mixed probe | PASS 3/3, see caveat | **0.764** / 0.701 | 100% / 100% | 0.95 / 0.97 (lexical) | **4.27** / 4.00 | **3.93** / 3.67 | $0.90 |
| 3 Dec C, mixed generation | FAIL 0/3 | 0.628 / **0.706** | 100% / 100% | **1.19** / 1.14 | 3.40 / **3.93** | 3.20 / **3.67** | $0.79 |

Run totals, from the bench's own meter: B $3.2003 over 81 calls, C $2.8343 over 81 calls.

## What it shows

- **Mixed generation fails.** With the cheaper families taking turns at `diverge` and `provoke`, the engine lost to the prompt-matched single call on all three problems. Its ideas still sat as far from the consensus or further, but blind originality fell 0.53 below the strong arm and usefulness fell 0.47 below it. On the video hooks the gap was largest (originality 3.2 against 4.2). The run was 27% cheaper per problem than 18 November, and the loss in quality outweighs that saving.
- **Mixed probe is inconclusive, not a pass.** Run B's verdict reads PASS 3/3, but two facts weaken it:
  1. The local embedding model failed to load (Node's built-in fetch ignored the proxy), so the run scored distance on the lexical fallback, which cannot see paraphrase. Its distance column is on a different scale from the other runs, and the novelty gate chose survivors with the weaker measure. Originality and usefulness come from the blind judge and do not depend on the embedder.
  2. Only 2 of the 81 calls went to a fleet model (one each to gpt-oss-120b and deepseek-v3.2; qwen was never called). The probe role is called too rarely for its roster to change much, so this run mostly measured Claude again.
- **Every fleet call succeeded.** 11 fleet calls in the two runs, no schema failures and no cap refusals. Together they cost $0.0176, under 1% of the spend. Nearly all the cost in both runs is the Claude calls: the consensus map, the judge and both controls.

## Limits

- Three problems and five ideas each, one judge pass, and the judge is Claude. The strong arm itself moved between runs (0.668 to 0.706 mean score) with no change to it, which shows the run-to-run noise.
- Run C used the real embedder. Run B did not, so B and C are not on the same distance scale.

## Decision

Mixed generation does not go live. The mixed probe is undecided: rerunning B with the real embedder (`NODE_USE_ENV_PROXY=1`, about $3.20, measured) would settle it, but even a clean pass would barely change cost, since the probe takes only a few calls a run. No live change follows from this replay. Krish decides any next run.
