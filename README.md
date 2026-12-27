# n8n-nodes-orvado

Official n8n community node for **[Orvado](https://orvado.dev)** — one OpenAI-compatible API key with automatic multi-supplier failover and automatic refunds on failed generations.

## Supported Resources

- **Video** (`/v1/async/videos` with automatic polling): Kling 4.0, Kling 4.0 Flash, Kling 4.5 Preview, MAGI-2, Runway Gen-4.5, Runway Gen-4 Turbo, Seedance 2.6 / 2.6 Flash / 2.5 / 2.0 / 2.0 Fast / 2.0 Mini
- **Image** (`/v1/images/generations`): GPT Image 2.6 Sunburst & Flare, GPT Image 2.5, Nano Banana 3, Nano Banana Pro, Nano Banana 2.1 / 2 / 2 Lite
- **Chat** (`/v1/chat/completions`): GPT-6 Astra, GPT-6.1 Sol, GPT-6.3 Astra, Claude Opus 5.5, Claude Sonnet 5.5, Gemini 4 Neon / Hydrogen, Gemini 3.8 Flash
- **Catalog** (`/v1/pricing`): Live retail pricing JSON in USD

## Installation

In n8n, open **Settings → Community Nodes → Install** and enter:

```
n8n-nodes-orvado
```

## Credentials

1. Create an account and API key at [orvado.dev/dashboard](https://orvado.dev/dashboard).
2. Add **Orvado API** credentials in n8n (Base URL defaults to `https://orvado.dev/v1`).

## Live Pricing

Check real-time USD rates anytime at [`https://orvado.dev/v1/pricing`](https://orvado.dev/v1/pricing).
