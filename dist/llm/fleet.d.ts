import type { z } from "zod";
import { type AnthropicProviderOptions } from "./anthropic.js";
import type { CallUsage, LLMProvider, Role, StructuredRequest, StructuredResponse } from "./provider.js";
/**
 * A provider that calls Control Center's fleet model route (POST /api/models/<caller>), so
 * this repository holds no model key: the route holds Bedrock's and OpenRouter's, caps the
 * caller's dollars per day and keeps no prompt or answer. The route has no schema mode, so
 * the schema goes into the system prompt and the answer is validated here, with one repair
 * call when it does not parse.
 */
export interface FleetProviderOptions {
    /** Default https://controlcenter.krishraja.com. */
    baseUrl?: string;
    /** The caller name the bearer belongs to. Default divergence-engine. */
    caller?: string;
    /** The bearer. Default the DIVERGENT_FLEET_TOKEN environment variable. */
    token?: string;
    fetcher?: typeof fetch;
}
export declare const FLEET_PREFIX = "fleet/";
export declare class FleetError extends Error {
    readonly status: number;
    readonly code: string;
    constructor(status: number, code: string);
}
/** The first JSON object in a reply, tolerating a code fence or a sentence around it. */
export declare function extractJson(text: string): unknown;
export declare class FleetProvider implements LLMProvider {
    private readonly model;
    readonly name = "fleet";
    private readonly baseUrl;
    private readonly caller;
    private readonly token;
    private readonly fetcher;
    constructor(model: string, opts?: FleetProviderOptions);
    private call;
    structured<S extends z.ZodType>(req: StructuredRequest<S>): Promise<StructuredResponse<z.infer<S>>>;
    cost(usage: CallUsage): number;
}
/**
 * Sends each call to the model its role's roster names next: a `fleet/<model>` entry goes
 * to the fleet model route, anything else to the Anthropic provider. The rosters are the
 * ones resolveRoleModels already reads (DIVERGENT_MODEL, DIVERGENT_MODEL_<ROLE>), so a
 * mixed-family roster is one environment variable, e.g.
 * DIVERGENT_MODEL_PROBE=claude-opus-5-5,fleet/bedrock/openai.gpt-oss-120b-1:0
 */
export declare class RoleRouterProvider implements LLMProvider {
    private readonly claude;
    readonly name = "router";
    private readonly models;
    private readonly cursor;
    private readonly fleet;
    constructor(claude: LLMProvider, opts?: AnthropicProviderOptions & {
        fleet?: FleetProviderOptions;
        fleetFactory?: (model: string) => LLMProvider;
    });
    private readonly makeFleet;
    /** The model the next call for this role goes to. */
    next(role: Role): string;
    private providerFor;
    structured<S extends z.ZodType>(req: StructuredRequest<S>): Promise<StructuredResponse<z.infer<S>>>;
    cost(usage: CallUsage): number;
}
