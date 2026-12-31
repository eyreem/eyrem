# Design system

How Eyrem looks and moves. The values live in the code. This page says how to use them. The original design is a Figma file named Eyrem.

## Three looks

Daylight is light. Midnight is dark blue, Mulberry is dark plum, the colours of the first design. The app follows the phone, with Daylight or Midnight, until the person picks a look in the header. All palettes have the same names, in [look.tsx](../src/design/look.tsx), so a screen never asks which look is on.

| Name | Use |
| --- | --- |
| `canvas`, `surface` | The screen, and what sits on it: cards, menus |
| `text`, `soft` | Main words, and secondary words |
| `line`, `edge` | A quiet border, and the border while a finger presses |
| `accent`, `onAccent` | The main action, and the words on it |
| `tint`, `tintEdge` | The background and border of a chosen item |
| `icon`, `gold` | The square behind an icon, and the warm icon colour |
| `glow` | The light behind the robot |

Words have a contrast of at least 4.5 to 1 in every look. The lowest measured pair is `gold` on `icon` in Daylight, at 4.9. A new pair must be measured before it is used.

The light in the robot's eyes is the same in every look. It is in [drawing.ts](../src/robot/drawing.ts).

## Words

Use `Text` from [Text.tsx](../src/design/Text.tsx), never the one from React Native, so that every word has a font and a colour.

| Variant | Font | Size | Use |
| --- | --- | --- | --- |
| `title` | Space Grotesk bold | 33 | The one title of a screen |
| `brand` | Space Grotesk bold | 23 | The name in the header |
| `strong` | Inter semibold | 15 | Names, buttons |
| `body` | Inter | 14 | Sentences |
| `small` | Inter | 12 | A short line under a name |
| `label` | Space Mono bold | 11 | One or two words, in capitals |

Text grows with the phone's setting. Only the name in the header stops, at 1.4 times, so the header keeps its height. Above 1.3 times the normal size, the home becomes a list that scrolls.

## Space and touch

- The app stays in a column of at most 440 points, in the middle of a wide screen.
- Whatever can be tapped is at least 48 points high and wide.
- An icon alone always has a spoken label.
- `Button` has words, `IconButton` a drawing. A screen has one `main` button at most, for what it is made for.
- What was just saved is said in a bar with Undo. The bar stays until the next change: nobody has to be fast.

## Movement

- Movement says something: where a card leads, that the robot heard a tap. It is never only decoration, except for the robot, which is the character of the app.
- Endless movement uses `useLoop` from [motion.ts](../src/design/motion.ts). It stops in the background and when the phone asks for less motion.
- Springs always give their `mass`. The library's default is 4, which makes things fly past their place.
- Nothing waits for an animation to be complete: if the phone stops it, the action still happens.

## The robot

One robot lives above all the screens. A screen says where it sits with `sitAt`, and the robot goes there by itself.

| Mood | When |
| --- | --- |
| Happy | Most of the time |
| Surprised | Just after a tap, and while a finger holds it |
| Asleep | After 25 seconds without a touch |
| Crazy | While the crazy mode is on |

It also hops, still happy, when a task is finished: a screen asks for it with `playWith('cheer')`.

It never covers words. [homeLayout](../src/features/home/layout.ts) sizes it to the space that the cards leave free, and the tests check it on six screen sizes.
