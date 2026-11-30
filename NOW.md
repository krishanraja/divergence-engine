---
as_of: 2026-11-18
---

# NOW: divergence-engine (formerly divergent-thinker)

**What it is.** The fleet's divergent thinking engine. Other engines consult it when the default answer is not good enough: it maps the consensus, generates away from it, attacks the survivors, judges blind, and returns a few scored ideas that are far from the middle and from each other. It also scores any engine's outputs for how close they sit to the consensus or to what that engine already shipped.

## Where it is right now

<!-- north-star-state {"week_of":"2026-11-30","week_target":3,"current":0,"current_as_of":"2026-11-30","current_source":"Control Center growth_engine_proposals approved by Krish this ISO week whose evidence carries a divergence-engine spark label","urgency":5,"urgency_reason":"under 40% of the week's target two weeks running (0% now)"} --> **North Star number: U5, stalled.** Engine-made ideas Krish approves per week, across the fleet: 0, against 3 this week, on the way to 5 by 28 December 2026. Everything else pauses unless it moves the number.

v0.1 on `main`. MCP server, HTTP API, CLI and library. 30 tests pass (29 November). The novelty gate is calibrated on real embeddings. A live run against the Claude API works end to end (`provoke`, about $0.15). The live benchmark passed 3 of 3 against a prompt-matched single call (18 November): further from the consensus every time, usefulness held, originality mixed. A full `diverge` costs about $1. Details in [docs/integration-plan.md](docs/integration-plan.md#benchmark-result).

**Docs.** [docs/WHEN-TO-USE.md](docs/WHEN-TO-USE.md) tells any session in any repository when and how to consult it; [docs/GUIDE.md](docs/GUIDE.md) goes deeper; [docs/ROADMAP.md](docs/ROADMAP.md) is the path to done.

**North Star (Ruling, Krish, 2026-11-18).** Engine-made ideas Krish approves per week across the fleet ([docs/NORTH_STAR.md](docs/NORTH_STAR.md)). Counted by Control Center's North Star reader since 18 November; [docs/approvals.md](docs/approvals.md) keeps the weeks before it and the readings since.

**Next.** Control Center bumps its divergence-engine pin so every spark's ready-made `evidenceLabel` reaches every caller on its route, and the consumers copy it instead of building the label. Phases 1 to 5 of [docs/ROADMAP.md](docs/ROADMAP.md) are merged and live; decisions so far are in [docs/DECISIONS.md](docs/DECISIONS.md). The closeout notes in `now-notes/` since 18 November are not folded in here yet: this repository does not run the fleet's closeout fold.

**Live (18 November).** Control Center hosts it (control-center#963 merged, migration applied). All four consumers are on main: growth-heartside, growth-mindmake, growth-makeyourmindup and content-engine, each with an at-will command. The canon sentence and four skill lines are admitted (ai-harness#284). The gate calibrates itself on the first `divergent_score` call against Control Center's embedder.

**Waiting on Krish.**
- Revoke the API key used for the 18 November benchmark run (he is doing this).
