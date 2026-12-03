import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import { FleetProvider, RoleRouterProvider, FleetError, extractJson } from "../src/llm/fleet.js";
import { DollarBudget, DollarBudgetProvider, DollarBudgetExceededError, type LLMProvider } from "../src/llm/provider.js";
import { ScriptedProvider } from "../src/llm/scripted.js";

const Schema = z.object({ ideas: z.array(z.object({ title: z.string() })) });

function route(replies: Array<{ status?: number; body: Record<string, unknown> }>, seen: any[] = []) {
  let i = 0;
  return (async (url: string, init: any) => {
    seen.push({ url, init, body: JSON.parse(init.body) });
    const r = replies[Math.min(i++, replies.length - 1)]!;
    return new Response(JSON.stringify(r.body), { status: r.status ?? 200 });
  }) as unknown as typeof fetch;
}
const ok = (text: string, cost = 0.001) => ({ body: { ok: true, text, usage: { input_tokens: 100, output_tokens: 50 }, cost_usd: cost } });

test("the fleet provider asks the route for JSON with the schema in the system prompt and reads its cost", async () => {
  const seen: any[] = [];
  const p = new FleetProvider("bedrock/deepseek.v3.2", { token: "t", baseUrl: "https://cc.test/", fetcher: route([ok('```json\n{"ideas":[{"title":"a"}]}\n```')], seen) });
  const res = await p.structured({ role: "diverge", system: "Be bold.", user: "Problem", schema: Schema, maxTokens: 20000 });
  assert.deepEqual(res.data, { ideas: [{ title: "a" }] });
  assert.equal(seen[0].url, "https://cc.test/api/models/divergence-engine");
  assert.equal(seen[0].init.headers.Authorization, "Bearer t");
  assert.equal(seen[0].body.model, "bedrock/deepseek.v3.2");
  assert.equal(seen[0].body.json, true);
  assert.equal(seen[0].body.max_tokens, 8000, "capped at the route's own ceiling");
  assert.match(seen[0].body.system, /JSON Schema/);
  assert.equal(p.cost(res.usage), 0.001);
  assert.equal(res.usage.model, "fleet/bedrock/deepseek.v3.2");
});

test("a reply that fails the schema gets one repair, and both calls are paid for", async () => {
  const seen: any[] = [];
  const p = new FleetProvider("m", { token: "t", fetcher: route([ok('{"ideas":"nope"}'), ok('{"ideas":[{"title":"b"}]}')], seen) });
  const res = await p.structured({ role: "probe", system: "s", user: "u", schema: Schema });
  assert.deepEqual(res.data, { ideas: [{ title: "b" }] });
  assert.equal(seen.length, 2);
  assert.match(seen[1].body.user, /did not match the schema/);
  assert.ok(Math.abs(p.cost(res.usage) - 0.002) < 1e-12);
  const bad = new FleetProvider("m", { token: "t", fetcher: route([ok("no json here")]) });
  await assert.rejects(bad.structured({ role: "probe", system: "s", user: "u", schema: Schema }), /no valid output/);
});

test("a refusal from the route is an error with its code, and no token refuses before calling", async () => {
  const p = new FleetProvider("m", { token: "t", fetcher: route([{ status: 429, body: { ok: false, error: "daily_cap_reached" } }]) });
  await assert.rejects(p.structured({ role: "probe", system: "s", user: "u", schema: Schema }), (e: unknown) => e instanceof FleetError && e.code === "daily_cap_reached");
  const seen: any[] = [];
  const none = new FleetProvider("m", { token: "", fetcher: route([ok("{}")], seen) });
  const prev = process.env.DIVERGENT_FLEET_TOKEN;
  delete process.env.DIVERGENT_FLEET_TOKEN;
  await assert.rejects(none.structured({ role: "probe", system: "s", user: "u", schema: Schema }), /no_token/);
  if (prev !== undefined) process.env.DIVERGENT_FLEET_TOKEN = prev;
  assert.equal(seen.length, 0);
});

test("extractJson takes a fence or surrounding words", () => {
  assert.deepEqual(extractJson('Here:\n{"a":1}\nDone'), { a: 1 });
  assert.deepEqual(extractJson('```\n{"a":2}\n```'), { a: 2 });
  assert.throws(() => extractJson("nothing"));
});

test("the router sends each role down its roster in turn: fleet entries to the route, the rest to Claude", async () => {
  const claudeModels: string[] = [];
  const claude: LLMProvider = {
    name: "claude",
    async structured(req) {
      claudeModels.push(req.model ?? "?");
      return { data: { ideas: [] } as never, usage: { inputTokens: 1000, outputTokens: 1000, model: req.model ?? "?" } };
    },
    cost: (u) => (u.costUsd ?? 0) + 0.05,
  };
  const fleetModels: string[] = [];
  const router = new RoleRouterProvider(claude, {
    model: "claude-opus-5-5",
    roleModels: { probe: ["claude-opus-5-5", "fleet/bedrock/deepseek.v3.2", "fleet/bedrock/qwen.qwen3-next-80b-a3b"] },
    fleetFactory: (m) => ({
      name: "fake-fleet",
      async structured(req) {
        fleetModels.push(m);
        return { data: { ideas: [] } as never, usage: { inputTokens: 1, outputTokens: 1, model: `fleet/${m}`, costUsd: 0.0005 } };
      },
      cost: (u) => u.costUsd ?? 0,
    }),
  });
  const call = (role: "probe" | "judge") => router.structured({ role, system: "s", user: "u", schema: Schema });
  const usages = [];
  for (let i = 0; i < 4; i++) usages.push((await call("probe")).usage);
  await call("judge");
  assert.deepEqual(claudeModels, ["claude-opus-5-5", "claude-opus-5-5", "claude-opus-5-5"]);
  assert.deepEqual(fleetModels, ["bedrock/deepseek.v3.2", "bedrock/qwen.qwen3-next-80b-a3b"]);
  assert.equal(router.cost(usages[1]!), 0.0005, "a fleet call costs what the route said");
  assert.equal(router.cost(usages[0]!), 0.05, "a Claude call is priced by the Claude provider");
});

test("the dollar budget stops before the call that could pass it, across every provider sharing it", async () => {
  const budget = new DollarBudget(1);
  const scripted = (cost: number): LLMProvider => {
    const inner = new ScriptedProvider({ probe: () => ({ ideas: [] }) });
    return { name: "s", structured: (r) => inner.structured(r), cost: () => cost };
  };
  const a = new DollarBudgetProvider(scripted(0.4), budget, () => 0.4);
  const b = new DollarBudgetProvider(scripted(0.4), budget, () => 0.4);
  await a.structured({ role: "probe", system: "s", user: "u", schema: Schema });
  await b.structured({ role: "probe", system: "s", user: "u", schema: Schema });
  assert.ok(Math.abs(budget.spentUsd - 0.8) < 1e-12);
  await assert.rejects(a.structured({ role: "probe", system: "s", user: "u", schema: Schema }), DollarBudgetExceededError);
  assert.equal(budget.calls, 2, "the refused call was never made");
});
