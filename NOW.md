---
repo: krishanraja/divergence-engine
product: divergence-engine (ideas outside the consensus, and a sameness score)
as_of: 2026-12-25
head: cfa945d
lifecycle: live
production_url: none
state_doc: README.md
history_log: docs/history/LOG.md
truth_files: [docs/NORTH_STAR.md]
authority_order: [AGENTS.md, docs/NORTH_STAR.md, README.md, docs/WHEN-TO-USE.md, docs/GUIDE.md]
steward: https://github.com/krishanraja/ai-harness/blob/main/docs/steward/RUNBOOK.md
---

# divergence-engine (formerly divergent-thinker): where it is right now

## What it is

The fleet's divergent thinking engine. Other engines consult it when the default answer is not good enough: it maps the consensus, generates away from it, attacks the survivors, judges blind, and returns a few scored ideas that are far from the middle and from each other. It also scores any engine's outputs for how close they sit to the consensus or to what that engine already shipped.

## Who it is for and why it matters for Mindmake

It is for the fleet's own engines and Krish's own sessions, not a buyer. It counts only when Krish approves an idea it made. What it shows a Mindmake buyer: a model left alone gives everyone the same answer, and that can be measured and beaten.

## Where it is right now (as of 2026-12-25)

<!-- north-star-state {"week_of":"2026-12-28","week_target":1,"current":0,"current_as_of":"2026-12-28","current_source":"Control Center growth_engine_proposals approved by Krish this ISO week whose evidence carries a divergence-engine spark label","urgency":5,"urgency_reason":"no movement in 14 days (0% of this week's target)"} --> **North Star number: U5, needs a new plan.** Engine-made ideas Krish approves per week, across the fleet: 0, against 1 this week, 1 to go, on the way to 5 by 29 March 2027. This number needs a new plan. The next step that moves it goes first, every time, and other building carries on.

- The two lines in the North Star file that say which of Krish's goals this project helps, and what the project is for, are now plain sentences that make sense to someone who has never seen it. The North Star, its number, target and date are unchanged. (2026-12-25)
- The number missed its date of 28 December 2026 and keeps its size. Its date is now 29 March 2027, by Krish's ruling of 25 December 2026, with new weekly steps from 28 December. The missed date and the last reading stay in `docs/NORTH_STAR.md`. (2026-12-25)
- The North Star file now names the goal of Krish's that this repository serves, and says in one line what the repository is there to do. Its North Star, number, target and date are unchanged. (2026-12-25)
- `docs/QUALITY_MANUAL.md` says what good means for each part a caller can reach, what checks it and how to raise it, and every pull request checks that the paths and checks it names are real. The novelty gate now runs on every pull request against the local embedder's recorded vectors: 15 of 15 reworded answers rejected and 15 of 15 new ideas passed at the balanced setting, by a thin margin (rewordings reach 0.797 spreads, the factor is 0.8). The benchmark's pass rule is held by a test, no longer starts on the word-matching fallback, and now saves the ideas it scores so that a person can mark them. The guard that drops a rewrite sliding back to the consensus has a test of its own: it could be switched off before with every test passing. 43 tests pass. (2026-12-24) (2026-12-24)
- The next step no longer says which engine's play is waiting. `docs/approvals.md` says that stays in Control Center, which is private, and this file is public. (2026-12-22)
- **Sparks reach Krish, and none has been decided since 18 November,** so the week still reads 0. The engine is not what is missing: plays with the spark label wait at the strategy wall, and the next approval needs Krish's yes or no on one. The counts live in Control Center, which is private, so they are not repeated in this public file. (2026-12-22)
- **The gap: no approval has shown since the two on 18 November.** Control Center's reader ran on 21 December and found the value and the urgency unchanged. It rewrites the line above only when one of them moves, so the line still carries 30 November. The deadline is Monday 28 December, one week away. The tool is built and hosted; what is missing is Krish's yes to a spark. (2026-12-21)
- **Live since 18 November.** Control Center hosts the engine, and growth-heartside, growth-mindmake, growth-makeyourmindup and content-engine can each call it on demand. The growth engines ask for recovery plays by themselves at U4 and U5.
- **Built and checked.** v0.1 with an MCP server, HTTP API, CLI and library. 37 tests and the typecheck pass (run 2026-12-21). The 18 November benchmark passed 3 of 3 against a prompt-matched single call: further from the consensus every time, usefulness held, originality mixed ([the result](docs/integration-plan.md#benchmark-result)).
- **Generation stays on Claude.** Mixing in cheaper model families failed 0 of 3 on 3 December ([comparison](docs/benchmarks/2026-12-03-mixed-comparison.md)).

## What changed recently

- 2026-12-24 Control Center moved its pin to 7fccd5f, with the key and imports named `divergence-engine`, on 22 December (control-center e3a02536), so `evidenceLabel` reaches every caller on its route and the open item asking a control-center session to move the pin is done. Nothing else changes for a caller until the pin moves again. "Outside the consensus" was 100% for every arm in all three saved benchmark runs, so it tells no arm from another, and the judge has never been checked against a person.
- 2026-12-22 Closeout notes fold into this file by themselves (`.github/workflows/closeout-fold.yml`), and the eleven older ones moved to `docs/history/closeout-notes/`. The critical `cross-spawn` advisory is gone from the lockfile.
- 2026-12-21 Documentation checked against the code and Control Center. This file takes the steward's shape and now carries what the closeout notes said; [docs/history/LOG.md](docs/history/LOG.md) lists them.
- 2026-12-19 A corrupt memory file used to read as an empty namespace, so every idea scored as new and the next save overwrote the history. Now only a missing file reads as empty, and anything else fails loudly (pull request 16, merged). A host with its own memory store, such as Control Center, is unchanged.
- 2026-12-03 The mixed-family replay ran for $6.04 under a $10 stop. Cheaper generation lost originality and usefulness for a 27% saving. The mixed-probe run is inconclusive, because the real embedder could not load.
- 2026-11-29 Every spark carries its label ready made as `evidenceLabel`, so no caller has to build the text Control Center counts. It has not reached Control Center's callers yet: see the pin below.

## What is next and what is waiting on Krish

- Next (2026-12-25): Krish approves or declines the newest spark-labelled play on Control Center's list. Proof: that play is no longer waiting, and an approval shows in the state line above.
- North Star check (2026-12-25): holds.
- Open, any control-center session: move the pin in control-center `package.json` past 29 November (it is still at `8544b8d`), so `evidenceLabel` reaches every caller on its route. Move the dependency key and imports to `divergence-engine` in the same change. Until then callers build the label themselves, and both label names count. Clears when that change merges.
- Waiting on Krish: revoke the API key used for the 18 November benchmark run. They said they were doing it; whether it is done is unverified as of 21 December. Clears on their word.
- Waiting on Krish: whether a probe rerun with the real embedder is worth about $3.20. Default without an answer: no rerun, and generation stays on Claude.
- Waiting on Krish: add the repository secret the docs steward runs on, so its nightly job can be installed here (issue 18). Until then, a session that changes this repository updates this file itself.

## Read next

- [docs/NORTH_STAR.md](docs/NORTH_STAR.md): the number, and what counts as an approval.
- [docs/WHEN-TO-USE.md](docs/WHEN-TO-USE.md): whether to consult it, which move, and how to call it from any repository.
- [docs/GUIDE.md](docs/GUIDE.md): the six moves in depth.
- [README.md](README.md): how it works and how it was verified.
- [docs/approvals.md](docs/approvals.md): the ideas put to Krish and the weekly readings.
- [docs/DECISIONS.md](docs/DECISIONS.md): what was decided, and why.

## Do not trust

- [docs/integration-plan.md](docs/integration-plan.md) above its benchmark result: the plan of 18 November, carried out since. [docs/WHEN-TO-USE.md](docs/WHEN-TO-USE.md) holds the current callers.
- [docs/ROADMAP.md](docs/ROADMAP.md): a record of phases that are all done, under the names of the time.
- The `Next:` lines in `docs/history/closeout-notes/`: each is finished or carried above.
