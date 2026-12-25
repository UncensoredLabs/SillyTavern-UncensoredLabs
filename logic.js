/**
 * Pure request-adjustment helpers for the UncensoredLabs SillyTavern provider extension.
 * Separated from index.js so unit tests can run directly under Node without a browser runtime.
 */

/**
 * Supported reasoning_effort values per live UncensoredLabs model ID.
 * Models not listed here pass reasoning_effort through unchanged so newly added models keep working.
 * @type {Record<string, readonly string[]>}
 */
export const MODEL_REASONING_EFFORTS = Object.freeze({
    'deepseek-v4.1-flash-1214': ['none', 'low', 'high', 'max'],
    'deepseek-v4.1-flash-1214-abliterated': ['none', 'low', 'high', 'max'],
    'qwen4-35b-a3b-abliterated': ['none', 'low', 'high', 'max'],
    'minimax-m3.1-flash': ['low', 'high', 'max'],
    'mistral-5-nano-abliterated': ['low', 'high', 'max'],
    'kimi-k3.1-pro': ['low', 'high', 'max'],
    'kimi-k3.1-pro-abliterated': ['low', 'high', 'max'],
    'glm-5.4-abliterated': ['low', 'high', 'max'],
    'glm-5.3-abliterated': ['low', 'high', 'max'],
    'glm-5.3-flash-abliterated': ['low', 'high', 'max'],
});

/**
 * Fallback mapping from SillyTavern reasoning_effort values to the nearest effort
 * supported by UncensoredLabs models (which expose low/high/max, and optionally none).
 * @type {Record<string, string[]>}
 */
const EFFORT_FALLBACKS = Object.freeze({
    none: ['none'],
    minimal: ['low', 'none'],
    low: ['low'],
    medium: ['high', 'low'],
    high: ['high'],
    xhigh: ['max', 'high'],
    max: ['max', 'high'],
});

/**
 * Normalizes a reasoning_effort value for a known UncensoredLabs model.
 * Returns `undefined` when the field should be omitted (e.g., `none` on an always-reasoning model),
 * or the unchanged value for unknown/unlisted models.
 *
 * @param {string|undefined} model
 * @param {string|undefined} effort
 * @returns {string|undefined}
 */
export function normalizeReasoningEffort(model, effort) {
    if (!effort || typeof effort !== 'string') {
        return effort;
    }

    const baseModel = typeof model === 'string' && model.endsWith(':free')
        ? model.slice(0, -':free'.length)
        : model;
    const supported = baseModel ? MODEL_REASONING_EFFORTS[baseModel] : undefined;
    if (!supported) {
        return effort;
    }

    if (supported.includes(effort)) {
        return effort;
    }

    if (effort === 'none' && !supported.includes('none')) {
        return undefined;
    }

    const candidates = EFFORT_FALLBACKS[effort] ?? [];
    for (const candidate of candidates) {
        if (supported.includes(candidate)) {
            return candidate;
        }
    }

    return undefined;
}

/**
 * Adjusts an outgoing SillyTavern Chat Completion request in place for UncensoredLabs.
 *
 * @param {Record<string, any>} request
 * @param {{ reasoningEffortOverride?: string }} [settings]
 */
export function adjustUncensoredLabsRequest(request, settings = {}) {
    if (!request || typeof request !== 'object') {
        return;
    }

    const override = settings?.reasoningEffortOverride;
    const requestedEffort = override && override !== 'auto'
        ? override
        : request.reasoning_effort;

    if (requestedEffort !== undefined) {
        const normalized = normalizeReasoningEffort(request.model, requestedEffort);
        if (normalized === undefined) {
            delete request.reasoning_effort;
        } else {
            request.reasoning_effort = normalized;
        }
    }
}
