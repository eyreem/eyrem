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
| `src/features/` | One folder for each feature: its rules, its storage, its parts of the screen |
| `src/db/` | Opening the database, and the steps that build it |
| `src/robot/` | Eyrem: its drawing, poses, moods and movement |
| `src/design/` | Colours, words, icons and movement shared by all |
| `tests/` | Tests |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | How to use the colours, words and movement |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | What is saved on the phone, and why |
| [docs/PLAN.md](docs/PLAN.md) | Decisions, risks, architecture, features |
| [AGENTS.md](AGENTS.md) | Engineering rules of the project |
