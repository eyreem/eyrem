# Eyrem

A personal assistant for Android. The goal: a small robot, drawn in ink, that keeps tasks, notes and reminders, reads Gmail, and works by conversation, including in Darija written with Latin letters.

**Status: early work.** Today the home, the tasks, their reminders, the plans, the notes and the history of changes work. Gmail and Messages lead to screens that are still empty. The rest is built one feature at a time, in the order given by the [plan](docs/PLAN.md).

## Run it on a phone

You need Node.js 22.13 or newer, and an Android phone with [Expo Go](https://expo.dev/go) for SDK 58.

```sh
npm ci
npm start
```

Open Expo Go and scan the QR code shown in the terminal. The phone and the computer must be on the same Wi-Fi.

## Preview it in a browser

```sh
npm run web
```

It opens http://localhost:8081. This is only a quick preview on the computer: the app is made for Android, so a feature counts as working once it is tested on a phone. Reminders never ring in the browser. Open it on the computer itself: a phone's browser refuses the database, because the address is not `https`. On a phone, use Expo Go.

## Run the server

Eyrem talks through a small server on Cloudflare, because an AI must never be reached with a key hidden in an app. The app does not use it yet. To try it on a computer you need a free Cloudflare account and Node.js 22.19 or newer.

```sh
cd server
npm ci
npx wrangler login
npx wrangler d1 migrations apply eyrem --local

token=$(openssl rand -hex 32)
echo "ACCESS_TOKEN_HASH=$(printf %s "$token" | sha256sum | cut -d' ' -f1)" > .env
echo "$token"    # write it down: only its hash is kept

npm run dev
```

It answers on http://localhost:8787. The AI itself is never on the computer, so each answer uses the free units of the account. [docs/API.md](docs/API.md) says what to send.

To put it online, in your own account: make a database with `npx wrangler d1 create eyrem`, write its id in `server/wrangler.jsonc`, then:

```sh
npx wrangler d1 migrations apply eyrem --remote

token=$(openssl rand -hex 32)    # not the one of the computer
echo "$token"
printf %s "$token" | sha256sum | cut -d' ' -f1 | npx wrangler secret put ACCESS_TOKEN_HASH
npx wrangler deploy
```

The first time, wrangler asks before it creates the server. To refuse a lost token, set the hash of a new one: the old one stops working within seconds. Never give the hash with `--secrets-file`: wrangler prefers the one it finds in `.env`.

## Check it

The server is checked too, so its packages must be there: `npm ci --prefix server`.

```sh
npm run check          # format, lint, types, unused code, tests
npm run check:release  # vulnerable packages, Expo diagnosis, production bundle
```

`npm run format` fixes the formatting.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app/` | Screens and navigation, nothing else |
| `src/features/` | One folder for each feature: its rules, its storage, its parts of the screen |
| `src/db/` | Opening the database, and the steps that build it |
| `src/robot/` | Eyrem: its drawing, poses, moods and movement |
| `src/design/` | Colours, words, icons and movement shared by all |
| `src/contract/` | What the app and the server say to each other |
| `server/` | The server: the token, the limit of the day, the AI |
| `tests/` | Tests |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | How to use the colours, words and movement |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | What is saved on the phone, and why |
| [docs/API.md](docs/API.md) | What the server accepts and answers |
| [docs/PLAN.md](docs/PLAN.md) | Decisions, risks, architecture, features |
| [AGENTS.md](AGENTS.md) | Engineering rules of the project |
