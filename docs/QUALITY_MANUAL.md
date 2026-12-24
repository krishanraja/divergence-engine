# Quality manual

**What this repository makes.** Ideas outside what everyone else would say, each with a mechanism, a reason and a first step. It also scores any draft for how close it sits to the obvious answer, or to what the caller has already shipped.

**What 11 out of 10 means.** On 20 real venture problems, Krish reads the engine's best idea beside the best one from a single well-written prompt, unlabelled, and marks each "would run" or "would not". The engine wins at least 14, and at least one of its ideas in four gets a yes. The bar is a proposal. Krish's own number is ideas he approves: 5 a week by 28 December 2026 ([North Star](NORTH_STAR.md)).

**Where it stands, 24 December 2026.** Unproven where it counts. Krish approved the first two ideas put to him, on 18 November, and had decided none since by 22 December ([approvals](approvals.md)). The paid benchmark of 18 November beat the single prompt on 3 problems of 3, on a score that includes the distance the engine selects for. On originality alone it won one, tied one and lost one.

## How to use this

1. Pick one part and read its entry, then the source file it names. [The README](../README.md#pipeline) shows where each stage sits.
2. Follow [The loop](#the-loop). Change one thing.
3. Prove it with the named check. Where the check misses the bar, use the named judge.
4. Write the reading back into **Last result** with its date. If something got through, add a row to the misses table.

This repository is public. How many ideas are waiting, and whose they are, stays in Control Center.

## The parts

### The spark

- **Bar.** Krish approves it. It has all four parts: title, mechanism, why it is not obvious, first step. It breaks none of the caller's own rules.
- **Good.** "The dated miss report", 18 November: ask leaders to correct a judgement written down before their news. Approved the same day ([run](runs/2026-11-18-mindmake-u5-plays.md)).
- **Bad.** "Answer the people already posting", 18 November, the third spark of [the other run](runs/2026-11-18-heartside-u5-plays.md). It would have sold AI-made art into communities that ban it. The judge gave it 4.5 out of 5 for usefulness.
- **Check.** Blocks the merge: `npm test` runs `test/engine.test.ts`, with scripted replies. It holds that an idea with a part missing is rejected, that a consensus answer is never returned, and that the call ceiling is never passed. It cannot tell a good idea from a poor one, or see a caller's rules.
- **Judge.** Krish, on Control Center's list. He has no part in making it.
- **Last result.** 2 approved of 2 decided, both on 18 November. None decided since, as of 22 December.
- **Raise it.** Get answers before changing a prompt: every yes and no is a test case this repository does not have. Then put the caller's rules in `context`, which the generator reads today and the judge is never shown.
- **Stop when.** One idea in four is approved over 20 decided.

### The novelty gate

- **Bar.** Every reworded consensus answer is rejected and every new idea passes, at the balanced setting. The build set this on 18 November, on 15 hand-written lines of each kind.
- **Good.** "Give regular customers a rewards card" is rejected, and "Rent the ovens overnight to ceramic artists" passes. Both are in `src/calibration.ts`.
- **Bad.** 18 November: the first factor tried, 1.0, rejected half of the good ideas ([README](../README.md#the-novelty-gate-and-how-it-was-calibrated)).
- **Check.** Blocks the merge: `npm test` runs `test/calibration.test.ts`, on the local embedder's recorded vectors and on the word-matching fallback. It also fails if the default local embedder is swapped for one nobody has measured. It misses the hosted embedder and any real output. Run by hand: `npm run calibrate`, on the live embedder, free after one download.
- **Judge.** None independent. One author wrote both sides of the set and the factors were fitted to it.
- **Last result.** 24 December, embedded as a run embeds them: 15 of 15 and 15 of 15. The margin is thin. Rewordings reach 0.797 spreads, the factor is 0.8, new ideas start at 0.817. The same text embedded in a different batch moves by nearly 0.02 in distance, and in two other batchings one idea landed on the wrong side.
- **Raise it.** Add real rejected and approved ideas to `CALIBRATION_CASES`, run `npm run calibrate:record`, and refit. Embedding every text alone would take out the batch effect. It would not widen the gap: rewordings then reach 0.773 and new ideas start at 0.793, so the factor has to move with it.
- **Stop when.** 50 real lines of each kind separate with a gap wider than the batch effect.

### The judge and the score

- **Bar.** Its usefulness and originality agree with Krish's yes or no at least 8 times in 10. The bar is a proposal.
- **Good.** On 3 December it gave the cheaper generators' ideas less for originality than the single prompt's on all three problems, and that kept them out ([comparison](benchmarks/2026-12-03-mixed-comparison.md)).
- **Bad.** The usefulness floor rejected nothing in either saved run of 18 November, so it let through the idea that broke a venture's rules. Specificity was 5 for five of the six ideas returned.
- **Check.** Blocks the merge: `npm test` holds the arithmetic in `test/units.test.ts` and the floor in `test/engine.test.ts`. Both feed it made-up scores, so neither tests the judge. If a judge call fails, the run carries on, ranks by distance alone and says so only as a count of warnings.
- **Judge.** Weak: it comes from the same model family that wrote the ideas. It is not told who wrote what. In a full run it reads them twice, shuffled.
- **Last result.** Never measured against a person. It does not give one answer for everything: benchmark means ran from 2.2 to 4.4 for originality and 3.0 to 4.6 for usefulness.
- **Raise it.** Have Krish mark the ideas of the next benchmark run, which are now saved, and count how often the two agree. Change the rubric in `src/prompts.ts` only after that.
- **Stop when.** It agrees 8 times in 10 on 40 marked ideas.

### The attack and the rewrite

- **Bar.** The attack names a real conventional twin and a flaw that matters. The rewrite answers the flaw without moving toward the consensus.
- **Good.** The dated miss report is a rewrite. The attack called its first version a stale email with a confession on top ([run](runs/2026-11-18-mindmake-u5-plays.md)).
- **Bad.** 18 November: four rewrites in the Heartside run slid back toward the consensus. The guard threw them away and kept the originals.
- **Check.** Blocks the merge: `npm test` holds that guard in `test/engine.test.ts`, with a rewrite that passes the gate and still sits nearer the consensus than its original. In `challenge` the slide is only reported, as `regressed`. Nothing checks that the twin or the flaw is right.
- **Judge.** Krish, through the finished spark. Nobody marks the attack by itself.
- **Last result.** Never measured apart from the rest. The benchmark ran the whole pipeline, so it cannot say whether this stage earns its calls: up to 12 of the 23 to 29 in a run.
- **Raise it.** Run the benchmark once with `dialecticRounds` at 0 beside the full run. Cut the stage if the score holds.
- **Stop when.** That comparison is done.

### The quick run

- **Bar.** `provoke` returns ideas outside the consensus and unlike each other, in two calls, for about $0.15.
- **Good.** "Bake for dinner, not breakfast", 18 November: 12 generated, 1 rejected, 4 returned ([README](../README.md#verification-status)).
- **Bad.** None recorded.
- **Check.** Blocks the merge: `npm test` holds the two calls and that no consensus copy is returned. A quick run is never attacked or judged, so its score is distance alone.
- **Judge.** The calling engine's own gate, then Krish.
- **Last result.** One measured run: $0.15 and 85 seconds, 18 November. It has never been compared with a plain prompt. The benchmark's single prompt is close to what it is.
- **Raise it.** Add it as a fourth arm in `bench/bench.mts`: two more calls a problem. It is the move callers are told to use by default.
- **Stop when.** It beats the single prompt, or loses to it and is replaced by it.

### The consensus map

- **Bar.** It lists what most people would really say, ten answers across the whole spread, and the assumptions they share. Every later stage measures from it.
- **Good.** The Mindmake map of 18 November named cold email, warm introductions and dinners, and the shared belief that reach is the problem ([run](runs/2026-11-18-mindmake-u5-plays.md)).
- **Bad.** None recorded. Nobody has compared a map with what people say.
- **Check.** None yet: a map with a missing answer lets that answer through as new. It should be a set of problems with real people's first answers, and the share of them the map covers.
- **Judge.** Anyone who knows the field, reading the list before the ideas.
- **Last result.** Never measured.
- **Raise it.** Pass what is already known as `cliches`. They become forbidden ground beside the map, for nothing.
- **Stop when.** It covers 9 in 10 of the answers a caller already knows are common.

### The lenses

- **Bar.** Each of the twelve gives ideas the others do not, and they survive the gate. No number is set for one lens.
- **Good.** Both approved ideas came through mixed routes: a hybrid of first principles and far analogy, and a rewrite from a conceptual blend.
- **Bad.** 18 November: the constraint lens produced a spark with an empty reason, now rejected (de1a3f7).
- **Check.** Blocks the merge: `npm test` holds that the picker favours a lens that keeps producing survivors, and that one seed gives one result. Neither says which lens is worth keeping.
- **Judge.** The gate decides survival. Control Center also counts Krish's own yes or no toward the lens, once its database holds the column for it.
- **Last result.** Per namespace, in Control Center's `divergent_lens_stats`. Read live there. No reading is recorded here.
- **Raise it.** Read that table once there are 20 decisions, and rewrite the weakest lens in `src/lenses.ts`.
- **Stop when.** Every lens keeps at least half the average share of its ideas.

### The sameness score

- **Bar.** A draft that is the obvious answer, a repeat or on the kill list is flagged, with the reason, and a fresh one is not. With a known consensus it costs nothing.
- **Good.** The internal auditor scored its repeated finding on 29 November and got an answer with no model call to pay for ([when to use it](WHEN-TO-USE.md)).
- **Bad.** 18 November: two callers' first drafts sent a name or everyday words as `bannedWords`. Almost every idea would have been rejected. Review caught both before they ran (72804b6).
- **Check.** Blocks the merge: `npm test` holds the flags for a copy, a repeat and a banned word in `test/engine.test.ts`. It does not hold a caller's own list to puffery.
- **Judge.** The caller, reading what was flagged.
- **Last result.** "Outside the consensus" was 100% for every arm on every problem in all three benchmark runs, the plain prompt's ideas included. There it told nothing apart. It catches rewording, so do not read a pass as original.
- **Raise it.** Use the distance, `remoteness`, instead of the yes or no. Pass five or more consensus answers: with fewer the result says `calibrationReliable: false`.
- **Stop when.** A caller's real repeats are flagged and its approved drafts are not.

### The memory

- **Bar.** An idea handed out or shipped is never handed back in the same namespace. A memory that cannot be read stops the call.
- **Good.** The same idea offered twice to one namespace is rejected the second time, and accepted in another (`test/engine.test.ts`).
- **Bad.** Until 19 December one corrupt line read as an empty memory: every idea scored as new and the next save wrote over the history (b7db0af).
- **Check.** Blocks the merge: `npm test` holds the repeat, the namespaces and the corrupt file. The hosted memory is Control Center's own code and tests.
- **Judge.** None needed. What was shipped is a fact.
- **Last result.** Holds in tests, 24 December. How much each caller has recorded is read live in Control Center's `divergent_memory`.
- **Raise it.** Nothing in the code. A caller that ships must call `record`; the engine cannot know otherwise.
- **Stop when.** It is there now. Leave it alone.

### The benchmark

- **Bar.** The same pass rule every time, against a well-written single prompt, on an embedder the gate was measured on, with every idea kept.
- **Good.** 3 December: it failed the cheaper generators 0 of 3, and they did not go live (c81ed46).
- **Bad.** The same day another run printed PASS while its embedder had fallen back to word matching and only 2 of its 81 calls had reached the models under test ([comparison](benchmarks/2026-12-03-mixed-comparison.md)).
- **Check.** Blocks the merge: `npm test` runs `test/bench-verdict.test.ts`, which replays the saved runs through the pass rule. It does not see which models answered. Run by hand: `npm run bench`, which is live and paid.
- **Judge.** The engine's own judge scores every arm, blind and in one pass. A person has never marked a benchmark idea.
- **Last result.** 18 November: 3 of 3, 0.736 against 0.668. The prompts, the lenses and the score have not changed since. The single prompt alone moved from 0.668 to 0.706 between two runs, so a small win may be noise.
- **Raise it.** Have Krish or another person mark the saved ideas. Then all five problems with two judge passes, before 20 real ones: about $21 at the $1.07 a problem of 3 December.
- **Stop when.** The verdict matches a person's.

### The package

- **Bar.** What Control Center installs is what this source builds, every door answers, and every spark carries the label that gets it counted.
- **Good.** Control Center has installed this repository's 21 December commit (7fccd5f) since 22 December, so its callers now get `evidenceLabel` ready made.
- **Bad.** That field merged on 29 November and reached no caller for 23 days, because the pin had not moved.
- **Check.** Blocks the merge: `npm run check:dist` compares `dist` with the source, and `npm test` holds the label. No test starts the MCP server, the HTTP server or the command line, and nothing here sees the pin.
- **Judge.** None needed.
- **Last result.** 24 December: `dist` is current. By hand, the MCP server listed its seven tools, and the HTTP server refused a call with no token and scored one with no key.
- **Raise it.** A test that starts both servers on the word-matching embedder and scores one idea. It needs no key.
- **Stop when.** That test exists.

## The loop

[AGENTS.md](../AGENTS.md) owns the rules. To raise a part:

1. Write the idea, reply or line that shows the fault into the part's test. Watch it fail.
2. Change one thing.
3. Run `npm run typecheck`, `npm test`, `npm run build` and `npm run check:dist`. All are free. Commit `dist` with the source.
4. After a change to the gate, run `npm run calibrate`. After a change to the calibration set or the embedder, run `npm run calibrate:record` too, and raise the floors in `test/calibration.test.ts` if the reading is better.
5. After a change to a prompt, a lens or the score, nothing free can tell you whether the ideas got better. Say so in the pull request. `npm run bench` can, at about $3.20 for three problems. It spends, so ask Krish first, and save the result under `docs/benchmarks`.
6. Callers get nothing until Control Center moves its pin. Then write the reading back here.

## Focus on

- Decisions. Two ideas have ever been decided (`docs/approvals.md`), and no other part can be tuned without more.
- The caller's own rules. Two of the first six ideas needed a fix or broke a venture's rules, and both read well ([guide](GUIDE.md#what-to-do-with-what-comes-back)).
- The judge against a person. Its score picks the portfolio, and no person has checked it.
- Whether the full run is worth about $1. The single prompt "already captures most of the gain" on originality ([benchmark result](integration-plan.md#benchmark-result)).

## Avoid

- Trusting a benchmark before checking which embedder and models ran (3 December).
- Cheaper model families for generation. They won 0 of 3 problems, for a 27% saving (c81ed46).
- Reading distance as originality. The research the design rests on found the two only weakly related ([README](../README.md#what-the-reference-repos-actually-do-and-what-this-engine-takes-from-them)).
- Reading an unreadable memory as an empty one (b7db0af).
- Passing the ideas on as a menu. Reduce them to one ([guide](GUIDE.md#what-to-do-with-what-comes-back)).
- Private counts in this repository. They were taken out twice on 22 December (320fbf7, 27b18e6).

## Misses that became checks

| Date | What got through | The check that stops it now |
|---|---|---|
| 18 November | A spark with no reason it was not obvious | `test/engine.test.ts`, the four parts |
| 18 November | Two ideas that broke a venture's own rules | No check yet here. Each caller checks its own rules |
| 18 November | Everyday words sent as `bannedWords`, in two drafts | No check yet here. The guide says what to send |
| 3 December | A benchmark pass measured on word matching | `test/bench-verdict.test.ts`, and the benchmark refuses to start |
| 3 December | A benchmark whose mixed models were barely called | No check yet. Read the model counts by hand |
| 19 December | A corrupt memory read as empty | `test/units.test.ts` |
| 24 December | The calibration test passed whatever the gate did | `test/calibration.test.ts` |
| 24 December | The guard against a rewrite sliding to the consensus could be switched off with every test passing | `test/engine.test.ts` |
| 24 December | "Same seed, same portfolio" compared two lengths | `test/engine.test.ts`, the whole report |
| 24 December | Paid benchmark runs kept the averages and lost the ideas | `bench/bench.mts` saves them. No test runs it |

## Open

- **Krish:** say yes or no to the newest spark on Control Center's list. It is the next step in [NOW.md](../NOW.md).
- **Krish:** whether 20 of his answers may be kept as a private test set for the judge. They cannot live in this public repository.
- **Krish:** whether a clean rerun of the 3 December probe is worth about $3.20. Without an answer it is not run.
- **A Control Center session:** its gate factors were measured once for its own embedder and are read back ever after (`ensureCalibrated`). A change to the gate or the calibration set here is not measured again there until that row is cleared.
- **A session here:** the thin margin in the gate, and a test that starts the two servers.
