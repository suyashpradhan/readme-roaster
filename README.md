# README Roaster

Paste your README, get a brutal critique from an AI staff engineer, and receive a rewritten version — streamed in real time.

## Stack

- Next.js 16 / React 19
- Tailwind CSS v4
- Vercel AI SDK (`@ai-sdk/anthropic`, `@ai-sdk/react`)
- Claude Haiku (`claude-haiku-4-5-20251001`)
- Upstash Redis (rate limiting)

## How it works

1. User pastes a README (max 3000 characters) into the textarea.
2. The client streams a POST to `/api/roast`.
3. The API rate-limits by IP (10 requests / day via Upstash sliding window), then streams a Claude completion.
4. Claude returns two sections: **The Roast** (up to 5 surgical bullet points) and **Rewritten README** (a corrected version).
5. The UI splits the stream on `## Rewritten README` and renders both sections as they arrive.

## Setup

**Requirements:** Node.js 20+

```bash
npm install
```

Create a `.env.local` with:

```
ANTHROPIC_API_KEY=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

Get an Upstash Redis database at [console.upstash.com](https://console.upstash.com) — the free tier is enough.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Limits

- README input capped at 3000 characters.
- 10 roasts per IP per day (sliding window).
- Claude output capped at 1024 tokens.
