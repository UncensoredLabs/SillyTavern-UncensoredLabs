import test from 'node:test';
import assert from 'node:assert/strict';
import { adjustUncensoredLabsRequest, normalizeReasoningEffort } from './logic.js';

test('keeps supported reasoning_effort unchanged on models that allow none', () => {
    assert.equal(normalizeReasoningEffort('qwen4-35b-a3b-abliterated', 'none'), 'none');
    assert.equal(normalizeReasoningEffort('qwen4-35b-a3b-abliterated:free', 'none'), 'none');
    assert.equal(normalizeReasoningEffort('deepseek-v4.1-flash-1214-abliterated', 'max'), 'max');
});

test('omits reasoning_effort="none" on models that always reason', () => {
    assert.equal(normalizeReasoningEffort('glm-5.4-abliterated', 'none'), undefined);
    assert.equal(normalizeReasoningEffort('glm-5.3-abliterated', 'none'), undefined);
    assert.equal(normalizeReasoningEffort('kimi-k3.1-pro-abliterated', 'none'), undefined);
    assert.equal(normalizeReasoningEffort('mistral-5-nano-abliterated', 'none'), undefined);
    assert.equal(normalizeReasoningEffort('mistral-5-nano-abliterated:free', 'none'), undefined);
});

test('maps intermediate SillyTavern effort levels to supported UncensoredLabs values', () => {
    assert.equal(normalizeReasoningEffort('glm-5.3-flash-abliterated', 'minimal'), 'low');
    assert.equal(normalizeReasoningEffort('glm-5.3-flash-abliterated', 'medium'), 'high');
    assert.equal(normalizeReasoningEffort('kimi-k3.1-pro', 'xhigh'), 'max');
});

test('passes through reasoning_effort unchanged for unlisted/future models', () => {
    assert.equal(normalizeReasoningEffort('future-model-id', 'medium'), 'medium');
    assert.equal(normalizeReasoningEffort('future-model-id', 'none'), 'none');
});

test('adjustUncensoredLabsRequest applies override and deletes unsupported none', () => {
    const req1 = { model: 'glm-5.3-abliterated', reasoning_effort: 'none' };
    adjustUncensoredLabsRequest(req1, { reasoningEffortOverride: 'auto' });
    assert.equal('reasoning_effort' in req1, false);

    const req2 = { model: 'qwen4-35b-a3b-abliterated', reasoning_effort: 'low' };
    adjustUncensoredLabsRequest(req2, { reasoningEffortOverride: 'high' });
    assert.equal(req2.reasoning_effort, 'high');

    const req3 = { model: 'kimi-k3.1-pro-abliterated' };
    adjustUncensoredLabsRequest(req3, { reasoningEffortOverride: 'none' });
    assert.equal('reasoning_effort' in req3, false);
});
