# Hype Bot Telegram

We're gonna ruin out telegram group chat with this thing

## Requirements

- Node.js 26+ (runs TypeScript directly, no build step). `.node-version` pins it for fnm, nvm, etc.
- pnpm

## Setup

```sh
pnpm install          # also installs the lefthook git hooks
cp .env.example .env
```

Fill in `.env`:

| Variable                   | What it is                                                   |
| -------------------------- | ------------------------------------------------------------ |
| `BOT_TOKEN`                | Telegram bot token from [@BotFather](https://t.me/BotFather) |
| `GEMINI_TOKEN`             | Google Gemini API key (used by `askhb`)                      |
| `FIREBASE_SERVICE_ACCOUNT` | Firebase service account JSON, base64-encoded                |

To encode the Firebase service account:

```sh
base64 -w0 firebase-credentials.json   # macOS: base64 -i firebase-credentials.json
```

On a host that injects env vars itself, set the same three variables there. `.env` is optional and gets skipped when it doesn't exist.

## Running

```sh
pnpm start   # run the bot
pnpm dev     # run and restart on file changes
```

When it's connected, you'll see:

```
✅ HypeBot online as @YourBotName (2026-01-01T00:00:00.000Z)
```

## Scripts

| Script           | Does              |
| ---------------- | ----------------- |
| `pnpm typecheck` | `tsc --noEmit`    |
| `pnpm lint`      | oxlint            |
| `pnpm fmt`       | format with oxfmt |
| `pnpm fmt:check` | check formatting  |
| `pnpm test`      | vitest            |

On every commit, lefthook formats the staged files and lints them. Lint errors block the commit.
