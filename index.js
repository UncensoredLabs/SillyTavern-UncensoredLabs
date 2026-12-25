/**
 * UncensoredLabs provider extension for SillyTavern (Custom Provider API v1).
 *
 * Adds "UncensoredLabs" to the Chat Completion source list under "Custom Providers".
 * Built on SillyTavern's Custom (OpenAI-compatible) connection: this extension never
 * connects on its own and never reads or stores API keys (keys stay in SillyTavern's
 * built-in secret storage).
 *
 * Based on https://github.com/SillyTavern/Extension-ProviderExample (AGPL-3.0).
 */

/* global SillyTavern */

import { adjustUncensoredLabsRequest } from './logic.js';

/** @typedef {import('../../../custom-providers.js').CustomProviderDefaults} CustomProviderDefaults */
/** @typedef {import('../../../custom-providers.js').ModelSetup} ModelSetup */
/** @typedef {import('../../../custom-providers.js').AuthPolicy} AuthPolicy */
/** @typedef {import('../../../custom-providers.js').CustomProviderControls} CustomProviderControls */
/** @typedef {import('../../../custom-providers.js').Registration} Registration */

// ===== 1: identity ==========================================================
const PROVIDER_ID = 'uncensoredlabs';
const PROVIDER_LABEL = 'UncensoredLabs';

// ===== 2: connection ========================================================
/** @type {CustomProviderDefaults} */
const CONNECTION = {
    custom_url: 'https://uncensoredlabs.dev/v1',
    custom_model: 'qwen4-35b-a3b-abliterated',
};

// ===== 3: models, key and links =============================================
/** @type {ModelSetup} */
const MODELS = {
    mode: 'discover',
    suggestions: [
        { id: 'qwen4-35b-a3b-abliterated', label: 'Qwen4 35B A3B Abliterated (Free Tier)' },
        { id: 'mistral-5-nano-abliterated', label: 'Mistral 5 Nano Abliterated (Free Tier)' },
        { id: 'deepseek-v4.1-flash-1214-abliterated', label: 'DeepSeek V4.1 Flash 1214 Abliterated' },
        { id: 'deepseek-v4.1-flash-1214', label: 'DeepSeek V4.1 Flash 1214' },
        { id: 'kimi-k3.1-pro-abliterated', label: 'Kimi K3.1 Pro Abliterated' },
        { id: 'kimi-k3.1-pro', label: 'Kimi K3.1 Pro' },
        { id: 'glm-5.4-abliterated', label: 'GLM-5.4 Abliterated' },
        { id: 'glm-5.3-abliterated', label: 'GLM-5.3 Abliterated' },
        { id: 'glm-5.3-flash-abliterated', label: 'GLM-5.3 Flash Abliterated' },
        { id: 'minimax-m3.1-flash', label: 'MiniMax M3.1 Flash' },
    ],
};

/** @type {AuthPolicy} */
const AUTH = { mode: 'bearer', required: true };

const LINKS = {
    documentationUrl: 'https://uncensoredlabs.dev/docs',
    supportUrl: 'https://uncensoredlabs.dev',
    note: 'OpenAI-compatible API with Zero Data Retention and free-tier abliterated models. Create an API key at uncensoredlabs.dev.',
};

// ===== 4: controls ==========================================================
/** @type {CustomProviderControls} */
const CONTROLS = {
    hide: [],
    show: ['reasoning_effort', 'show_thoughts', 'function_calling', 'inline_media'],
};

// ===== 5 & 6: provider settings & per-request adjustments ===================
const DEFAULT_SETTINGS = {
    reasoningEffortOverride: 'auto',
};

const OWN_INPUTS = [
    {
        key: 'reasoningEffortOverride',
        label: 'Reasoning effort override',
        options: [
            { value: 'auto', label: 'Use SillyTavern setting (normalized per model)' },
            { value: 'none', label: 'None (when supported by model)' },
            { value: 'low', label: 'Low' },
            { value: 'high', label: 'High' },
            { value: 'max', label: 'Max' },
        ],
    },
];

// ===== Lifecycle & wiring ===================================================

const SETTINGS_KEY = `provider_${PROVIDER_ID}`;
const LOG_PREFIX = `[Provider: ${PROVIDER_LABEL}]`;
/** @type {Registration|null} */
let registration = null;

function getSettings() {
    const { extensionSettings } = SillyTavern.getContext();
    const saved = extensionSettings[SETTINGS_KEY] ??= {};
    Object.assign(saved, { ...DEFAULT_SETTINGS, ...saved });
    return saved;
}

function isActive() {
    return Boolean(registration) && SillyTavern.getContext().customProviders.active() === registration.id;
}

/**
 * @param {object} request
 * @param {{customProviderId: string|null}} [context]
 */
function onRequestReady(request, context) {
    if (registration && context?.customProviderId === registration.id) {
        adjustUncensoredLabsRequest(request, getSettings());
    }
}

function renderOwnInputs() {
    const slot = document.getElementById('custom_provider_extension_settings');
    if (!slot || !isActive() || slot.childElementCount) {
        return;
    }

    const settings = getSettings();
    for (const input of OWN_INPUTS) {
        const label = document.createElement('label');
        label.textContent = input.label;
        const select = document.createElement('select');
        select.className = 'text_pole';
        for (const option of input.options) {
            select.add(new Option(option.label, option.value));
        }
        select.value = settings[input.key];
        select.addEventListener('change', () => {
            settings[input.key] = select.value;
            SillyTavern.getContext().saveSettingsDebounced();
        });
        label.append(select);
        slot.append(label);
    }
}

export function onActivate() {
    if (registration) {
        return;
    }

    const { customProviders, eventSource, eventTypes } = SillyTavern.getContext();
    if (!customProviders || customProviders.apiVersion !== 1) {
        console.warn(`${LOG_PREFIX} This SillyTavern version does not support Custom providers (API version 1). Nothing was added.`);
        return;
    }

    try {
        registration = customProviders.register(PROVIDER_ID, {
            label: PROVIDER_LABEL,
            defaults: CONNECTION,
            models: MODELS,
            auth: AUTH,
            controls: CONTROLS,
            ...LINKS,
        });
    } catch (error) {
        console.error(`${LOG_PREFIX} Could not register the provider:`, error);
        return;
    }

    eventSource.on(eventTypes.CHAT_COMPLETION_SETTINGS_READY, onRequestReady);
    eventSource.on(eventTypes.CUSTOM_CONNECTION_CHANGED, renderOwnInputs);
    eventSource.on(eventTypes.CHATCOMPLETION_SOURCE_CHANGED, renderOwnInputs);
    renderOwnInputs();
}

export function onDisable() {
    if (!registration) {
        return;
    }

    const { eventSource, eventTypes } = SillyTavern.getContext();
    eventSource.removeListener(eventTypes.CHAT_COMPLETION_SETTINGS_READY, onRequestReady);
    eventSource.removeListener(eventTypes.CUSTOM_CONNECTION_CHANGED, renderOwnInputs);
    eventSource.removeListener(eventTypes.CHATCOMPLETION_SOURCE_CHANGED, renderOwnInputs);
    registration.unregister();
    registration = null;
    document.getElementById('custom_provider_extension_settings')?.replaceChildren();
}
