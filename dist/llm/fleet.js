import { toStrictJsonSchema } from "./jsonSchema.js";
import { resolveRoleModels } from "./anthropic.js";
export const FLEET_PREFIX = "fleet/";
/** The route's own ceiling on output tokens. */
const FLEET_MAX_OUTPUT = 8000;
export class FleetError extends Error {
    status;
    code;
    constructor(status, code) {
        super(`fleet model route answered ${status} ${code}`);
        this.status = status;
        this.code = code;
        this.name = "FleetError";
    }
}
/** The first JSON object in a reply, tolerating a code fence or a sentence around it. */
export function extractJson(text) {
    const t = text.trim().replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
    try {
        return JSON.parse(t);
    }
    catch {
        const a = t.indexOf("{");
        const b = t.lastIndexOf("}");
        if (a < 0 || b <= a)
            throw new Error("no JSON object in the reply");
        return JSON.parse(t.slice(a, b + 1));
    }
}
export class FleetProvider {
    model;
    name = "fleet";
    baseUrl;
    caller;
    token;
    fetcher;
    constructor(model, opts = {}) {
        this.model = model;
        this.baseUrl = (opts.baseUrl ?? process.env.DIVERGENT_FLEET_URL ?? "https://controlcenter.krishraja.com").replace(/\/$/, "");
        this.caller = opts.caller ?? "divergence-engine";
        this.token = opts.token ?? process.env.DIVERGENT_FLEET_TOKEN;
        this.fetcher = opts.fetcher ?? fetch;
    }
    async call(system, user, maxTokens, label) {
        if (!this.token)
            throw new FleetError(0, "no_token");
        const res = await this.fetcher(`${this.baseUrl}/api/models/${encodeURIComponent(this.caller)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.token}` },
            body: JSON.stringify({ model: this.model, system, user, max_tokens: maxTokens, json: true, label }),
        });
        const body = (await res.json().catch(() => ({})));
        if (!res.ok || !body.ok || typeof body.text !== "string")
            throw new FleetError(res.status, body.error ?? "bad_response");
        return {
            text: body.text,
            usage: {
                inputTokens: Number(body.usage?.input_tokens) || 0,
                outputTokens: Number(body.usage?.output_tokens) || 0,
                model: `${FLEET_PREFIX}${this.model}`,
                costUsd: Number(body.cost_usd) || 0,
            },
        };
    }
    async structured(req) {
        const schema = JSON.stringify(toStrictJsonSchema(req.schema));
        const system = `${req.system}\n\nReply with one JSON object and nothing else. It must match this JSON Schema exactly, every field present:\n${schema}`;
        const maxTokens = Math.min(req.maxTokens ?? 4000, FLEET_MAX_OUTPUT);
        const label = `divergent-${req.role}`;
        const first = await this.call(system, req.user, maxTokens, label);
        let usage = first.usage;
        const tryParse = (text) => {
            try {
                const r = req.schema.safeParse(extractJson(text));
                return r.success ? { ok: true, data: r.data } : { ok: false, why: r.error.message.slice(0, 800) };
            }
            catch (e) {
                return { ok: false, why: e.message };
            }
        };
        const parsed = tryParse(first.text);
        if (parsed.ok)
            return { data: parsed.data, usage };
        // One repair: the reply and what was wrong with it, asked again.
        const repairUser = `${req.user}\n\nYour previous reply did not match the schema (${parsed.why}). Reply again with only the corrected JSON object.`;
        const second = await this.call(system, repairUser, maxTokens, label);
        usage = {
            inputTokens: usage.inputTokens + second.usage.inputTokens,
            outputTokens: usage.outputTokens + second.usage.outputTokens,
            model: usage.model,
            costUsd: (usage.costUsd ?? 0) + (second.usage.costUsd ?? 0),
        };
        const again = tryParse(second.text);
        if (again.ok)
            return { data: again.data, usage };
        throw new Error(`${req.role} call on ${usage.model} returned no valid output: ${again.why}`);
    }
    cost(usage) {
        return usage.costUsd ?? 0;
    }
}
/**
 * Sends each call to the model its role's roster names next: a `fleet/<model>` entry goes
 * to the fleet model route, anything else to the Anthropic provider. The rosters are the
 * ones resolveRoleModels already reads (DIVERGENT_MODEL, DIVERGENT_MODEL_<ROLE>), so a
 * mixed-family roster is one environment variable, e.g.
 * DIVERGENT_MODEL_PROBE=claude-opus-5-5,fleet/bedrock/openai.gpt-oss-120b-1:0
 */
export class RoleRouterProvider {
    claude;
    name = "router";
    models;
    cursor = {};
    fleet = new Map();
    constructor(claude, opts = {}) {
        this.claude = claude;
        this.models = resolveRoleModels(opts);
        this.makeFleet = opts.fleetFactory ?? ((m) => new FleetProvider(m, opts.fleet));
    }
    makeFleet;
    /** The model the next call for this role goes to. */
    next(role) {
        const roster = this.models[role];
        const i = this.cursor[role] ?? 0;
        this.cursor[role] = i + 1;
        return roster[i % roster.length];
    }
    providerFor(model) {
        if (!model.startsWith(FLEET_PREFIX))
            return { provider: this.claude, model };
        const id = model.slice(FLEET_PREFIX.length);
        let p = this.fleet.get(id);
        if (!p)
            this.fleet.set(id, (p = this.makeFleet(id)));
        return { provider: p, model: id };
    }
    async structured(req) {
        const chosen = req.model ?? this.next(req.role);
        const { provider, model } = this.providerFor(chosen);
        return provider.structured({ ...req, model });
    }
    cost(usage) {
        if (usage.costUsd !== undefined)
            return usage.costUsd;
        return this.claude.cost(usage);
    }
}
//# sourceMappingURL=fleet.js.map