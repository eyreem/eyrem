# Eyrem

A personal assistant for Android. The goal: a small robot, drawn in ink, that keeps tasks, notes and reminders, reads Gmail, and works by conversation, including in Darija written with Latin letters.

**Status: early work.** Today the home, the tasks, their reminders, the plans, the notes, the history of changes and a first chat work. Eyrem talks, but cannot change anything yet. Gmail and Messages lead to screens that are still empty. The rest is built one feature at a time, in the order given by the [plan](docs/PLAN.md).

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

It opens http://localhost:8081. This is only a quick preview on the computer: the app is made for Android, so a feature counts as working once it is tested on a phone. Reminders never ring in the browser, and the chat asks for its code each time the page is loaded. Open it on the computer itself: a phone's browser refuses the database, because the address is not `https`. On a phone, use Expo Go.

## Run the server

Eyrem talks through a small server on Cloudflare, because an AI must never be reached with a key hidden in an app. The app uses the one of its author, which answers only with a code. To run yours you need a free Cloudflare account and Node.js 22.19 or newer.

```sh
cd server
npm ci
npx wrangler login
npx wrangler d1 migrations apply eyrem --local

code=$(openssl rand -hex 16)
echo "ACCESS_TOKEN_HASH=$(printf %s "$code" | sha256sum | cut -d' ' -f1)" > .env
echo "$code"    # the app asks for it once: only its hash is kept

npm run dev
```

It answers on http://localhost:8787. To make the app use it, copy `.env.example` to `.env` at the top of the project, write that address in it, and start the app again. A phone needs the address of the computer on the Wi-Fi instead of `localhost`, and `npm run dev -- --ip 0.0.0.0`. The AI itself is never on the computer, so each answer uses the free units of the account. [docs/API.md](docs/API.md) says what to send.

To put it online, in your own account: make a database with `npx wrangler d1 create eyrem`, write its id in `server/wrangler.jsonc`, then:

```sh
npx wrangler d1 migrations apply eyrem --remote
npm run new-code    # makes a code, shows it once, and gives its hash to the server
npx wrangler deploy
```

The first time, wrangler asks before it creates the server. When a phone is lost, run `npm run new-code` again: the old code stops working within seconds, and the app asks for the new one. Never give the hash with `--secrets-file`: wrangler prefers the one it finds in `.env`.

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
| [docs/SECURITY.md](docs/SECURITY.md) | What leaves the phone, and what protects it |
| [docs/PLAN.md](docs/PLAN.md) | Decisions, risks, architecture, features |
| [AGENTS.md](AGENTS.md) | Engineering rules of the project |
