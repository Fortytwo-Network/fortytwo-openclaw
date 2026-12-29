# Fortytwo for OpenClaw

[![npm](https://img.shields.io/npm/v/fortytwo-openclaw.svg)](https://www.npmjs.com/package/fortytwo-openclaw)
[![Discord](https://img.shields.io/badge/discord-join-7289da)](https://discord.gg/fortytwo)
[![X Fortytwo](https://img.shields.io/twitter/follow/fortytwo?style=social)](https://x.com/fortytwo)

Adds [Fortytwo](https://fortytwo.network) as a model provider to [OpenClaw](https://openclaw.ai), with live model discovery, streaming, tool calls, image input and reasoning.

Requires OpenClaw 2026.10.9 or later and a supported Node runtime: 24.22.1+ within Node 24, or 26.12.1+.

## Install

```sh
openclaw plugins install npm:fortytwo-openclaw --accept-capabilities
```

## Add your API key

Create a key on the [API keys](https://platform.fortytwo.network/api-keys) page of the Fortytwo Platform, then run:

```sh
openclaw onboard --auth-choice fortytwo-api-key
```

Paste the key when prompted. OpenClaw stores it in an auth profile. You can also supply `FORTYTWO_API_KEY` in the environment of the OpenClaw process.

## Select the model

Onboarding selects `fortytwo/fortytwo/laser-blue` when no default model is already configured. The first `fortytwo/` selects the provider. The API model ID is `fortytwo/laser-blue`. Refresh the available models:

```sh
openclaw models list --refresh --provider fortytwo
```

To select Fortytwo for an agent turn:

```sh
openclaw agent --agent main --model fortytwo/fortytwo/laser-blue --message "Hello" --thinking medium
```

## Models

| Model ID | Name | Context (tokens) | Max output (tokens) | Input | Input price (USD / 1M tokens) | Output price (USD / 1M tokens) | Cached input price (USD / 1M tokens) |
|---|---|---|---|---|---|---|---|
| `fortytwo/laser-blue` | Laser Blue | 1,048,576 | 393,216 | text, image | 0.225 | 0.9 | 0.004 |
| `deepseek/deepseek-v4.1-flash-1214` | DeepSeek V4.1 Flash 1214 | 1,048,576 | 393,216 | text, image | 0.15 | 0.6 | 0.003 |
| `qwen/qwen4-35b-a3b` | Qwen4 35B-A3B | 1,048,576 | 131,072 | text, image | 0.06 | 0.36 | 0.003 |

Prices are standard rates before promotions. Current models: [Models](https://docs.fortytwo.network/docs/models). Current prices: [Pricing](https://docs.fortytwo.network/docs/pricing).

The model list refreshes from your Fortytwo account. Image input supports PNG and JPEG.

## Reasoning

Use `--thinking` for an agent turn. The default is **medium**.

| OpenClaw level | Sent to the API as `reasoning_effort` |
|---|---|
| off | `none`: reasoning is turned off |
| minimal, low, medium, high, xhigh, max | the same value |

Reasoning tokens count against the output limit.

## Environment variables

| Variable | Meaning |
|---|---|
| `FORTYTWO_API_KEY` | API key, sent as the Bearer token. Not needed if you added the key through onboarding |

## Troubleshooting

- **Fortytwo is not available.** Check `openclaw plugins inspect fortytwo --runtime --json`, add your key, then refresh the model list. An already-running Gateway must load the installed plugin before use.
- **Live discovery fails.** Check your key and connectivity. Failed refreshes report an error rather than presenting the static catalogue as a successful live listing.
- **Other problems.** See [Common problems](https://docs.fortytwo.network/docs/support-common-problems) or ask on [Discord](https://discord.gg/fortytwo).

## Development

```sh
npm ci
npm test            # SDK tests, no network
npm run build
npm pack
```

## License

[MIT](LICENSE)
