export class BudgetExceededError extends Error {
    limit;
    constructor(limit) {
        super(`Model call budget of ${limit} exhausted`);
        this.limit = limit;
        this.name = "BudgetExceededError";
    }
}
export class RefusalError extends Error {
    role;
    category;
    constructor(role, category) {
        super(`Model declined the ${role} call${category ? ` (${category})` : ""}`);
        this.role = role;
        this.category = category;
        this.name = "RefusalError";
    }
}
/**
 * Wraps a provider with a hard call ceiling and usage accounting.
 * The ceiling is checked before each call, so a run can never exceed it.
 */
export class MeteredProvider {
    inner;
    maxCalls;
    calls = 0;
    inputTokens = 0;
    outputTokens = 0;
    costUsd = 0;
    constructor(inner, maxCalls) {
        this.inner = inner;
        this.maxCalls = maxCalls;
    }
    get name() {
        return this.inner.name;
    }
    get remaining() {
        return Math.max(0, this.maxCalls - this.calls);
    }
    async structured(req) {
        if (this.calls >= this.maxCalls)
            throw new BudgetExceededError(this.maxCalls);
        this.calls++;
        const res = await this.inner.structured(req);
        this.inputTokens += res.usage.inputTokens;
        this.outputTokens += res.usage.outputTokens;
        this.costUsd += this.inner.cost(res.usage);
        return res;
    }
    cost(usage) {
        return this.inner.cost(usage);
    }
}
export class DollarBudgetExceededError extends Error {
    limitUsd;
    spentUsd;
    constructor(limitUsd, spentUsd) {
        super(`Dollar budget of $${limitUsd} would be passed (spent $${spentUsd.toFixed(4)})`);
        this.limitUsd = limitUsd;
        this.spentUsd = spentUsd;
        this.name = "DollarBudgetExceededError";
    }
}
/** One dollar meter shared by every provider in a run, so several providers cannot pass it together. */
export class DollarBudget {
    limitUsd;
    spentUsd = 0;
    calls = 0;
    constructor(limitUsd) {
        this.limitUsd = limitUsd;
    }
}
/**
 * Wraps a provider with a hard dollar stop. Before each call it adds a cautious estimate
 * of that call's worst cost and refuses when the shared meter would pass the limit, so a
 * run never spends past it as long as each call costs no more than its estimate.
 */
export class DollarBudgetProvider {
    inner;
    budget;
    worstCaseUsd;
    constructor(inner, budget, worstCaseUsd) {
        this.inner = inner;
        this.budget = budget;
        this.worstCaseUsd = worstCaseUsd;
    }
    get name() {
        return this.inner.name;
    }
    async structured(req) {
        const worst = this.worstCaseUsd(req);
        if (this.budget.spentUsd + worst > this.budget.limitUsd)
            throw new DollarBudgetExceededError(this.budget.limitUsd, this.budget.spentUsd);
        this.budget.calls++;
        const res = await this.inner.structured(req);
        this.budget.spentUsd += this.inner.cost(res.usage);
        return res;
    }
    cost(usage) {
        return this.inner.cost(usage);
    }
}
//# sourceMappingURL=provider.js.map