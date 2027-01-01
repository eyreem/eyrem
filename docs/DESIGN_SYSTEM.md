# Design system

How Eyrem looks and moves. The values live in the code. This page says how to use them.

The idea: a drawing in ink. Flat colours, thick outlines, one bright colour, plain words, and a small robot that is always busy with something.

## Three looks

Midnight is black with butter yellow. Daylight is paper with cobalt blue. Mulberry is dark plum with pink. The app follows the phone, with Daylight or Midnight, until the person picks a look in the header. All palettes have the same names, in [look.tsx](../src/design/look.tsx), so a screen never asks which look is on.

| Name | Use |
| --- | --- |
| `canvas`, `surface` | The screen, and what sits on it: buttons, fields, the calendar |
| `text`, `soft` | Main words, and secondary words |
| `line` | A thin rule between two things |
| `accent`, `onAccent` | The one bright colour, and what is written on it |
| `warm` | Late, and nothing else |
| `body` to `metal` | The ink drawings only |

Words have a contrast of at least 4.5 to 1 in every look. The lowest measured pair is `warm` on `surface` in Daylight, at 5.0. A new pair must be measured before it is used.

## Buttons

Buttons are flat, and squeeze under the finger.

| Part | Use |
| --- | --- |
| `Button` | Words. With `selected` it is one choice among others, and the chosen one is filled. With `quiet` it has no background, for a button that many rows repeat |
| `IconButton` | A drawing alone, always with a spoken label |
| `MainButton` | The one thing a screen is for, so one on a screen at most. A tick shows for a moment when its work is done |
| `FieldButton` | Looks like a field and its main button, and opens the page where one writes: a new note, the chat |
| `SoftPressable` | The squeeze, for all of them |

Filled with `accent` means "chosen", "done", or the main button. It is never the only sign: screen readers hear "selected" or "checked".

A list has no boxes: its rows are separated by thin rules.

## Words

Use `Text` from [Text.tsx](../src/design/Text.tsx), never the one from React Native, so that every word has a font and a colour.

| Variant | Size | Use |
| --- | --- | --- |
| `title` | 38 | The one title of a screen |
| `brand` | 25 | The name in the header |
| `heading` | 20 | A part of a screen |
| `strong` | 16 | Names, buttons |
| `spoken` | 18 | What Eyrem says in the chat |
| `body` | 16 | Sentences |
| `small` | 14 | A short line under a title |

Everything is in Hanken Grotesk. Only `title` and `brand` change with the look: extra bold at night, Source Serif 4 by day.

Text grows with the phone's setting. The name in the header and the days of the week stop earlier, because they have no room to grow. When the names no longer fit under the things that hang on the home, it becomes a list that scrolls.

## Space and touch

- The app stays in a column of at most 440 points, in the middle of a wide screen.
- Whatever can be tapped is at least 48 points high. Only the seven days of the week can be narrower, on a small screen.
- Nothing moves because a word is longer: two choices side by side are two equal halves, and hours and dates have a place of their own.
- What was just saved is said in a bar with Undo. The bar stays until the next change: nobody has to be fast.

## Plans and tasks

A bar at the bottom goes between the two. It leaves its place while the keyboard is open or while something is being changed, because the form needs the room. On a short screen the keyboard also takes the place of the title.

The form at the bottom always says where a new task goes: "Add to Sat 2", "Add to Backend".

## Notes

What must be seen hangs, as on the home: a hung note is a sheet of paper on a thread, under a rail. All the papers have the same size, with room for three lines of a title, so a long one moves nothing. With many of them, they slide along the rail. The others are a plain list. The search has its place above the rail, so it stays where it is when the rail leaves during a search.

`Hanging` is the thread, its swing and its pull, for the home and for the notes.

The page of a note has no title and no Save button, only the words. At the bottom Eyrem writes along, and says whether they are safe: "Saving…", "Saved". When the phone refuses, two buttons take its place: "Try again" and "Leave without saving".

## Activity

All the changes are tied on one thread. It comes out of the ball that Eyrem holds, falls along the side of the list, and goes through the days down to the oldest change. A change is a knot. Once undone, the knot is open and the words are softer, but they stay.

A row is as high with Undo as without it, so nothing moves when the button leaves. With large text the hour goes above the words and Undo below.

It opens from the header of the home, and not from a thread: it is not a thing of every day.

## The chat

No bubbles. What the person writes is on a paper with a folded corner, a little turned, like the notes. What Eyrem says is written straight on the page, a little larger, and comes word by word.

Eyrem stands on the field, and never leaves its place. Next to it is the one line where it speaks about itself: "Let me think…", "I’m listening.", or what went wrong, with "Try again". That place is as high as Eyrem, so nothing moves when the button comes or leaves. Only on a short screen does the keyboard take the place of both.

- The button that sends is the one that stops, in the same place and of the same size.
- The page follows the last words, unless the person went up to read.
- A new day starts a new page. The days before are one tap above it.

The first time, a screen says what leaves the phone and asks for the code. One button does both: "Agree and connect".

## Movement

- Movement says something: where a door leads, that the robot heard a tap. It is never only decoration, except for Eyrem and what hangs around it, which are the character of the app.
- Endless movement uses `useLoop` from [motion.ts](../src/design/motion.ts). It stops in the background and when the phone asks for less motion.
- Springs always give their `mass`. The library's default is 4, which makes things fly past their place.
- Nothing waits for an animation to be complete: if the phone stops it, the action still happens.

## Eyrem

Eyrem is drawn by the app, in the colours of the look, so there is no picture to load. [ink.tsx](../src/design/ink.tsx) has the two strokes that every drawing is made of.

A pose is what it is doing. Each screen gives one, from [poses.tsx](../src/robot/poses.tsx).

| Pose | Where |
| --- | --- |
| `moon`, `books` | It rests: on the home, and when nothing is left to do. The moon is for dark looks, the books for Daylight |
| `clipboard` | Tasks |
| `notebook` | Notes, and the plans. Small, under a note that is being written |
| `thread` | Activity |
| `waiting` | The chat, Gmail and Messages |

A mood is how it feels, whatever the pose.

| Mood | When |
| --- | --- |
| Happy | Most of the time |
| Surprised | Just after a tap, and while a finger holds it |
| Asleep | Until the first touch, and after 25 seconds without one |
| Crazy | While the crazy mode is on |

In a conversation it also does something, whatever the pose. Thinking, its eyes are open and look around above, and bubbles come out of its head. Talking, it has a mouth. It does not fall asleep before the end.

It also hops, still happy, when a task is finished: a screen asks for it with `playWith('cheer')`.

## The home

The four topics hang from a rail. Each one swings at its own pace, and its thread stretches under the finger. A tap goes in through it. Eyrem rests below, above what it says: what is left to do today. At the bottom is the way to the chat.

A title of Eyrem is written smaller on a narrow screen, so that it stays on one line.

[homeLayout](../src/features/home/layout.ts) shares the height between them, and the tests check it on many screen sizes.
