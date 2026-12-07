# ParaSense

ParaSense is a personal Telegram bot automation that studies an authorized chat and surfaces recurring patterns: themes, tone, active time windows, and repeated signals. It includes a managed React/Vite dashboard, an Express webhook endpoint, and MySQL/Drizzle persistence.

## Features

- Telegram webhook ingestion at `/api/telegram/webhook`
- Secret-token verification with `TELEGRAM_WEBHOOK_SECRET`
- Deterministic, local-first pattern extraction with no external AI provider required
- Dashboard readout for topic signals, mood, active window, and recurring words
- Safe environment placeholders; real bot credentials are never stored in the repository

## Local setup

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Set `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET`, and `DATABASE_URL` in `.env`. Register the public HTTPS URL with Telegram using its `setWebhook` method and pass the same secret token as `secret_token`.

The dashboard shows demo insight cards until a database-backed chat has been connected. The app only analyzes messages delivered to the configured bot/webhook.

## Scripts

- `pnpm dev` — development server
- `pnpm check` — TypeScript validation
- `pnpm build` — production client and server build
- `pnpm db:push` — generate and migrate the Drizzle schema

## Privacy

ParaSense is designed for a private, authorized Telegram chat. Keep the repository free of `.env` files and never paste a bot token into source code, issues, or screenshots.
