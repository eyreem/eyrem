import { FIELD_BUTTON_HEIGHT } from '@/design/FieldButton';
import { columnOf } from '@/design/screen';

import { DRAWING_RATIO } from './TopicDrawing';
import type { TopicId } from './topics';

export const HEADER_HEIGHT = 56;
export const RAIL_HEIGHT = 12;
/** The drawing at the end of a thread. Its name is written below. */
export const DRAWING_WIDTH = 60;
/** Room on each side of the words and of the way to the chat. */
export const WORDS_SIDE = 20;
/** Room between the way to the chat and the edge of the screen. */
export const ASK_BOTTOM = 12;
/** Room between the last line of words and the edge of the screen. The way to the chat is below. */
export const WORDS_BOTTOM = ASK_BOTTOM + FIELD_BUTTON_HEIGHT + 12;

/** On a screen less high than this, the keyboard takes the place of Eyrem and of the title. */
export const HIGH_SCREEN = 700;

/** Room around Eyrem next to a title: to the side of the screen, and below. */
export const EYREM_RIGHT = 36;
export const EYREM_BOTTOM = 12;

const GAP = 12;
/** "Messages", the longest name, at the normal text size. */
const LONGEST_NAME = 66;
const WIDEST_THING = 100;
const SHORTEST_THREAD = 44;
const LONGEST_THREAD = 130;
const SMALLEST_SCENE = 150;
/** The title of the home, and the longest thing Eyrem says in it at that size. */
const TITLE_SIZE = 38;
const LONGEST_TITLE = 340;
/** The tallest of the two resting poses, for a width of 1. */
const SCENE_RATIO = 330 / 320;

/** Where each thread is tied, a quarter of the width apart, and its length next to the longest. */
const THREADS: Record<TopicId, { at: number; length: number }> = {
  gmail: { at: 0.14, length: 0.45 },
  messages: { at: 0.38, length: 0.93 },
  notes: { at: 0.62, length: 0.33 },
  tasks: { at: 0.86, length: 1 },
};

type Screen = { width: number; height: number; fontScale: number };
type Insets = { top: number; bottom: number };

export type HomeLayout = { column: { left: number; width: number } } & (
  | {
      kind: 'hanging';
      railTop: number;
      thingWidth: number;
      /** `left` is where the box of the thing starts, `thread` is how far it hangs. */
      things: Record<TopicId, { left: number; thread: number }>;
      scene: { left: number; top: number; width: number; height: number };
      /** Smaller on a narrow screen, where a second line would fall on what is below. */
      titleSize: number;
    }
  | { kind: 'list' }
);

/**
 * Decides where everything goes on the home screen: things hang from a rail, Eyrem rests below,
 * then come its words, and the way to the chat at the bottom. When the names are too large to hang
 * side by side, or on a very short screen, the home becomes a simple list that scrolls.
 */
export function homeLayout({ width, height, fontScale }: Screen, insets: Insets): HomeLayout {
  const column = columnOf(width);
  const railTop = insets.top + HEADER_HEIGHT;
  const threadTop = railTop + RAIL_HEIGHT / 2;
  const wordsTop = height - insets.bottom - WORDS_BOTTOM - wordsHeight(fontScale);

  // The threads and the scene share the height that the rest leaves free.
  const free = wordsTop - threadTop - thingHeight(fontScale) - 2 * GAP;
  const wanted = column.width * 0.84 * SCENE_RATIO;
  const longest = Math.min(LONGEST_THREAD, Math.max(SHORTEST_THREAD, free - wanted));
  const sceneHeight = Math.min(wanted, free - longest);

  const betweenThreads = column.width * (THREADS.messages.at - THREADS.gmail.at);
  const thingWidth = Math.min(WIDEST_THING, Math.floor(betweenThreads));
  if (LONGEST_NAME * fontScale > thingWidth || sceneHeight < SMALLEST_SCENE) {
    return { kind: 'list', column };
  }

  const hang = (topic: TopicId) => ({
    left: column.left + THREADS[topic].at * column.width - thingWidth / 2,
    thread: THREADS[topic].length * longest,
  });
  const things = {
    gmail: hang('gmail'),
    messages: hang('messages'),
    notes: hang('notes'),
    tasks: hang('tasks'),
  };

  const sceneWidth = sceneHeight / SCENE_RATIO;
  const spare = free - longest - sceneHeight;
  const scene = {
    left: (width - sceneWidth) / 2,
    top: wordsTop - GAP - sceneHeight - spare / 2,
    width: sceneWidth,
    height: sceneHeight,
  };

  const titleSize = Math.min(
    TITLE_SIZE,
    (TITLE_SIZE * (column.width - 2 * WORDS_SIDE)) / (LONGEST_TITLE * fontScale),
  );

  return { kind: 'hanging', column, railTop, thingWidth, things, scene, titleSize };
}

/** Where Eyrem is next to the title of a screen, in its column. */
export function eyremByTitle(columnWidth: number): { left: number; width: number } {
  const width = Math.min(142, columnWidth * 0.36);
  return { left: columnWidth - EYREM_RIGHT - width, width };
}

/** A drawing and one line under it. */
export function thingHeight(fontScale: number): number {
  return DRAWING_WIDTH * DRAWING_RATIO + 4 + 20 * fontScale;
}

/** A title on one line, and two lines under it. */
export function wordsHeight(fontScale: number): number {
  return 44 * fontScale + 4 + 2 * 22 * fontScale;
}
