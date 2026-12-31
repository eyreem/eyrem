# Eyrem

A personal assistant for Android. The goal: a small golden robot that keeps tasks, notes and reminders, reads Gmail, and works by conversation, including in Darija written with Latin letters.

**Status: early work.** Today the app opens on an empty first screen. The rest is built one feature at a time, in the order given by the [plan](docs/PLAN.md).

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

It opens http://localhost:8081. This is only a quick preview on the computer: the app is made for Android, so a feature counts as working once it is tested on a phone.

## Check it

```sh
npm run check          # format, lint, types, unused code, tests
npm run check:release  # vulnerable packages, Expo diagnosis, production bundle
```

`npm run format` fixes the formatting.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app/` | Screens and navigation, nothing else |
| `src/design/` | Colours of the two looks |
| `tests/` | Tests |
| [docs/PLAN.md](docs/PLAN.md) | Decisions, risks, architecture, features |
| [AGENTS.md](AGENTS.md) | Engineering rules of the project |
