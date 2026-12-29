# n8n-nodes-orvado

Official n8n community node for **[Orvado](https://orvado.dev)** — one OpenAI-compatible API key for video, image and chat models. Video jobs that end as `failed` are refunded in full.

## Supported Resources

- **Video** (`/v1/async/videos` with automatic polling): Kling 4.0, Kling 4.0 Flash, Kling 4.5 Preview, MAGI-2, Runway Gen-4.5, Runway Gen-4 Turbo, Seedance 2.6 / 2.6 Flash / 2.5 / 2.0 / 2.0 Fast / 2.0 Mini
- **Image** (`/v1/images/generations`): GPT Image 2.6 Sunburst & Flare, GPT Image 2.5, Nano Banana 3, Nano Banana Pro, Nano Banana 2.1 / 2 / 2 Lite
- **Chat** (`/v1/chat/completions`): GPT-6 Astra, GPT-6.1 Sol, GPT-6.3 Astra, Claude Opus 5.5, Claude Sonnet 5.5, Gemini 4 Neon / Hydrogen, Gemini 3.8 Flash
- **Catalog** (`/v1/pricing`): Live retail pricing JSON in USD

## Ready-to-Import Workflow Templates

All 6 workflow templates live in [`workflows/`](./workflows):

| Template | Use Case | Models Used | Live Pricing Highlight | File |
| --- | --- | --- | --- | --- |
| **Kling 4.0 Video Factory** | Batch text-to-video generation with async polling and structured output | `kling-4.0` | `$0.107/s` (720p), `$0.15/s` (1080p) | [`kling-4-video-factory.json`](./workflows/kling-4-video-factory.json) |
| **Seedance 2.6 Image-to-Video** | Generate a 16:9 keyframe image and animate it via `first_frame` | `gpt-image-2.6-sunburst` + `seedance-2.6` | `$0.02/1K` + `$0.222/s` (720p) | [`seedance-2.6-image-to-video.json`](./workflows/seedance-2.6-image-to-video.json) |
| **MAGI-2 UGC Video Pipeline** | Draft a vertical 9:16 script with GPT-6.1 Sol and render 1080p talking-head video | `gpt-6.1-sol` + `magi-2` | `$0.30/1M` in + `$0.072/s` (1080p) | [`magi-2-ugc-video.json`](./workflows/magi-2-ugc-video.json) |
| **GPT Image 2.6 Product Shots** | Multi-SKU studio product photography batch | `gpt-image-2.6-sunburst` | `$0.02` per 1K image | [`gpt-image-2.6-product-shots.json`](./workflows/gpt-image-2.6-product-shots.json) |
| **Nano Banana 3 E-Commerce Batch** | Mixed 1K catalog thumbnails and 2K hero lifestyle shots per SKU | `nano-banana-3` | `$0.025` (1K) / `$0.03` (2K) | [`nano-banana-3-ecommerce-batch.json`](./workflows/nano-banana-3-ecommerce-batch.json) |
| **Live Pricing Monitor** | Daily + on-demand `/v1/pricing` fetch filtered by modality (`video`, `image`, `text`) | Catalog `/v1/pricing` | Free endpoint, real-time USD | [`orvado-live-pricing-monitor.json`](./workflows/orvado-live-pricing-monitor.json) |

### 1-Click Import into n8n

1. Install `n8n-nodes-orvado` in n8n (**Settings → Community Nodes → Install**).
2. Download any template JSON from [`workflows/`](./workflows) (or open the raw GitHub URL).
3. In the n8n editor, open the **⋮** menu (top right) → **Import from File** (or **Import from URL**).
4. Select your **Orvado API** credential on the Orvado node(s) and click **Execute Workflow**.

## Installation

In n8n, open **Settings → Community Nodes → Install** and enter:

```
n8n-nodes-orvado
```

## Credentials

1. Create an account and API key at [orvado.dev/dashboard](https://orvado.dev/dashboard).
2. Add **Orvado API** credentials in n8n (Base URL defaults to `https://orvado.dev/v1`).

## Live Pricing Highlights (USD)

- **Video**: Runway Gen-4 Turbo `$0.032/s` · Kling 4.0 Flash `$0.071/s` · MAGI-2 `$0.072/s` (1080p) · Seedance 2.6 Flash `$0.079/s` · Kling 4.0 `$0.107/s` · Seedance 2.6 `$0.222/s`
- **Image**: GPT Image 2.6 `$0.02` (1K) · Nano Banana 3 `$0.025` (1K) / `$0.03` (2K)
- **Chat**: GPT-6.1 Sol `$0.30 / $1.50` per 1M tokens · Claude Sonnet 5.5 `$0.50 / $2.50` per 1M tokens

Check real-time USD rates anytime at [`https://orvado.dev/v1/pricing`](https://orvado.dev/v1/pricing).
