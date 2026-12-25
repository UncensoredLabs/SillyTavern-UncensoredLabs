# UncensoredLabs for SillyTavern

Adds **UncensoredLabs** (`https://uncensoredlabs.dev`) to SillyTavern's **Chat Completion Source** list under **Custom Providers**.

UncensoredLabs provides an OpenAI-compatible Chat Completions API with Zero Data Retention and standard + abliterated open-weight models, including a limited-time free tier on `qwen4-35b-a3b-abliterated` and `mistral-5-nano-abliterated`.

> **Affiliation & pricing notice:** This extension is maintained by UncensoredLabs. UncensoredLabs offers both pay-as-you-go usage and a rate-limited free tier (verified email required). See <https://uncensoredlabs.dev/models> for current pricing and model availability.

## Requirements

- SillyTavern **1.20.0** or newer (Custom Provider API v1).
- An UncensoredLabs account and API key: <https://uncensoredlabs.dev>

## Install

1. In SillyTavern, open **Extensions > Install extension**.
2. Paste `https://github.com/UncensoredLabs/SillyTavern-UncensoredLabs` and confirm.

## Connect

1. Open **API Connections** and set **API** to **Chat Completion**.
2. Under **Chat Completion Source**, pick **UncensoredLabs** in the **Custom Providers** group.
3. Enter your UncensoredLabs API key, or choose one saved previously.
4. Click **Connect**, then choose a model from the discovered `/v1/models` list.

## Settings

| Setting | What it does |
| --- | --- |
| Reasoning effort override | Overrides or normalizes `reasoning_effort` per model (`none`, `low`, `high`, `max`). Models that do not support `none` automatically omit `reasoning_effort` instead of sending an invalid value. |

## Data & Privacy

- This extension does not read, store, or transmit your API key itself; SillyTavern's built-in secret storage sends it to `https://uncensoredlabs.dev/v1` via `Authorization: Bearer <key>` only when you connect or generate a reply.
- Nothing is sent before you select UncensoredLabs, add a key, and connect.
- Chat prompts, character cards, and attached images (when inline media is enabled) are sent to `https://uncensoredlabs.dev/v1` under UncensoredLabs' Zero Data Retention policy.

## Good to know

- Free-tier models (`qwen4-35b-a3b-abliterated`, `mistral-5-nano-abliterated`, also addressable with `:free`) require a verified email and have free-tier rate/context limits (10 RPM, 2 concurrency, 262,144 max context, 32,768 max output).
- `glm-5.3-abliterated` is text + tools only (no image input). The other 9 live models (including `glm-5.4-abliterated`, `deepseek-v4.1-flash-1214-abliterated`, and `kimi-k3.1-pro-abliterated`) support text, streaming, tools, and images.
- `deepseek-v4.1-flash-1214`, `deepseek-v4.1-flash-1214-abliterated`, and `qwen4-35b-a3b-abliterated` support `reasoning_effort` values `none`, `low`, `high`, `max`; all other live models support `low`, `high`, `max`.

## Support

- Documentation: <https://uncensoredlabs.dev/docs>
- Models & pricing: <https://uncensoredlabs.dev/models>
- Extension issues: <https://github.com/UncensoredLabs/SillyTavern-UncensoredLabs/issues>
- Service support: <https://uncensoredlabs.dev>
- Problems with SillyTavern itself belong in the [SillyTavern issue tracker](https://github.com/SillyTavern/SillyTavern/issues).

## License

AGPL-3.0. Based on [SillyTavern/Extension-ProviderExample](https://github.com/SillyTavern/Extension-ProviderExample).
