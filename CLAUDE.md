# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start local dev server via wrangler
npm run deploy     # Deploy to Cloudflare Workers
npm run typecheck  # Type-check without emitting (tsc --noEmit)
```

Secrets are managed via wrangler (not stored in code):
```bash
wrangler secret put LINE_CHANNEL_SECRET
wrangler secret put LINE_CHANNEL_TOKEN
```

## Architecture

This is a **Cloudflare Worker** that acts as a LINE bot webhook, converting between Japanese wareki (元号) and seireki (西暦) years.

**Request flow:**
1. `POST /callback` receives a LINE webhook
2. `verifySignature` validates the `x-line-signature` HMAC-SHA256 header using `LINE_CHANNEL_SECRET`
3. Each text message event is passed to `handleEvent`, which calls `convertYear` from `warekiConverter.ts`
4. The result is sent back via LINE's reply API using `LINE_CHANNEL_TOKEN`

**Conversion logic (`src/warekiConverter.ts`):**
- `GENGO_OFFSETS` maps era names to their offset from seireki (e.g. 令和 → 2018, so 令和1 = 2019)
- `GENGO_STARTS` lists the first seireki year of each era — used for seireki→wareki conversion
- Era overlap years (e.g. 1989 = 昭和64/平成1) return both joined with `/`
- Keywords `いま`, `今`, `now` resolve to the current year and convert both ways
- Keywords `ヘルプ`, `へるぷ`, `help` are silently ignored (no reply sent)
- Input outside 1900–2099 returns empty string (bot replies with an error message)

There are no tests or build step — `wrangler dev` runs TypeScript directly via esbuild.
