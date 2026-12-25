# Decisions and lessons

Every decision and lesson here comes from this repository's own record: its commits, `NOW.md`, its closeout notes (`docs/history/closeout-notes/`) and `docs/`. Each names its source. Newest last. Only Krish changes the North Star ([NORTH_STAR.md](NORTH_STAR.md)); this file records what was decided, never a new decision.

## Decisions

| Date | Decision | Who | Source |
|---|---|---|---|
| 2026-12-03 | Generation (`diverge`, `provoke`) stays on Claude: a mixed-family roster on those roles lost the bench 0 of 3 against the prompt-matched single call, with originality and usefulness both down, for a 27% saving. The mixed-probe result is inconclusive (lexical fallback, 2 fleet calls) and changes nothing live. | build, from Krish's approved replay | docs/benchmarks/2026-12-03-mixed-comparison.md |
| 2026-11-18 | The novelty gate calibrates per run from the consensus cluster's spread, never a fixed distance threshold; the factors per temperament were measured with `npm run calibrate` (a first factor of 1.0 rejected half the good ideas). | build | README, "The novelty gate"; commit dd44630 |
| 2026-11-18 | The benchmark control is a prompt-matched single call, not a naive prompt; the synthesis step commits to one binding decision; any role can rotate through a roster of models. All three came from a source-level read of dialectica. | build | README, reference repos table; commit 1e05497 |
| 2026-11-18 | Originality is the judge's job; embedding distance only gates rewordings, and the score is a weighted geometric mean so no single axis carries an idea. | build | README, "Scoring"; llm_aut_study row |
| 2026-11-18 | The North Star is engine-made ideas Krish approves per week, across the fleet: 5 a week by 28 December 2026. | Krish (Ruling, 2026-11-18) | docs/NORTH_STAR.md; commit 27b598a |
| 2026-11-18 | The hosted model is Opus 5.5, the model the benchmark measured. | Krish | docs/ROADMAP.md, "Decisions" 1 |
| 2026-11-18 | Caps per caller per day: one `diverge`, twenty `provoke` or `challenge`, unlimited `score` and `record`, a $5 ceiling. | Krish | docs/ROADMAP.md, "Decisions" 2 |
| 2026-11-18 | content-engine's calls count inside its $15 weekly chain cap. | Krish | docs/ROADMAP.md, "Decisions" 3 |
| 2026-11-18 | Every consumer reaches the engine through Control Center, because the growth runners hold no model keys; the hosted engine uses Control Center's OpenAI embedder, since the local model's runtime (548 MB) exceeds Vercel's 250 MB function limit. | build | docs/ROADMAP.md, "Constraints" |
| 2026-11-18 | `dist/` is committed so Control Center installs a pinned tarball with no build step. | build | commit 8544b8d; AGENTS.md rule 6 |
| 2026-11-18 | Every engine-sourced proposal carries one evidence item labelled `divergent-thinker spark <id>, run <run>`, which Control Center's reader counts. | build | docs/ROADMAP.md, Phase 5 |
| 2026-11-24 | The package is renamed `divergence-engine`; the old `divergent` and `divergent-mcp` commands stay, and the evidence label keeps the `divergent-thinker spark` text Control Center counts. | build, after the fleet rename (Ruling, Krish, 2026-11-24) | docs/history/closeout-notes/2026-11-24-package-name.md; commit a7a7554 |
| 2026-11-24 | CI runs the repository's own checks on every pull request and on main, and the weekly branch sweep is copied byte for byte from ai-harness. | build | docs/history/closeout-notes/2026-11-24-ci-and-sweep.md; commit 6ecead0 |
| 2026-11-29 | Every spark carries its label ready made as `evidenceLabel`, so no consumer builds it by hand; `docs/approvals.md` becomes history, with Control Center's reader the source. | build | docs/history/closeout-notes/2026-11-29-docs-truth.md; commits 41e90a8, 32f5679 |
| 2026-12-25 | The number keeps its size, 5 a week, and its date moves from 28 December 2026 to 29 March 2027, with new weekly steps. A missed date never shrinks a number. | Krish (Ruling, 2026-12-25: "Keep it, new date") | docs/NORTH_STAR.md |

## Lessons

| Date | Lesson | Where it is held | Source |
|---|---|---|---|
| 2026-11-18 | Check every spark against the consuming venture's own walls before Krish sees it: a Heartside spark pitched AI-painted portraits to communities that ban AI art, and another needed a consent fix (never a client's photo). | GUIDE and WHEN-TO-USE: each consumer checks its walls | docs/history/closeout-notes/2026-11-18-phase0.md |
| 2026-11-18 | Reject an idea missing any of its four parts; one live spark came back without its reason. | `src/engine.ts`, the `rejected_incomplete` status | docs/history/closeout-notes/2026-11-18-phase0.md; commit de1a3f7 |
| 2026-11-18 | `bannedWords` is a kill list for ideas, never a list of words another check guards: two consumers sent words like "Krish" and "research" and would have rejected almost every idea. | docs/ROADMAP.md, Phase 3; GUIDE | commit 72804b6 |
| 2026-11-18 | The live benchmark passed 3 of 3 against a prompt-matched single call: further from the consensus every time with usefulness held, but blind originality was mixed, so the honest claim is the narrower one. | README, "Verification status" | docs/integration-plan.md; docs/benchmarks/2026-11-18-three-arm.json |
