import { columnOf } from '@/design/screen';
import { HOVER_HEIGHT, ROBOT_BOTTOM, ROBOT_RATIO, ROBOT_TOP, type Seat } from '@/robot/seat';

import type { TopicId } from './topics';

export const CARD = { width: 128, height: 84 };
export const HEADER_HEIGHT = 56;

const GAP = 12;
/** Above this text size, cards around a robot would be too tight to read. */
const LARGEST_ORBIT_TEXT = 1.3;
const SMALLEST_STAGE = 330;
const LARGEST_STAGGER = 34;
const LIST_ROBOT_WIDTH = 116;

type Screen = { width: number; height: number; fontScale: number };
type Insets = { top: number; bottom: number };
type Point = { left: number; top: number };

export type HomeLayout = {
  column: { left: number; width: number };
  seat: Seat;
} & (
  | {
      kind: 'orbit';
      /** Cards are placed from the top left corner of the stage. */
      stage: { top: number; height: number };
      cards: Record<TopicId, Point>;
    }
  | {
      kind: 'list';
      /** Height kept for the robot between the header and the list. */
      robotSpace: number;
    }
);

/**
 * Decides where everything goes on the home screen.
 * Normally the cards float around the robot. With large text, or on a very short screen,
 * they become a simple list that scrolls.
 */
export function homeLayout({ width, height, fontScale }: Screen, insets: Insets): HomeLayout {
  const column = columnOf(width);
  const headerBottom = insets.top + HEADER_HEIGHT;

  const stageTop = headerBottom + introHeight(fontScale) + GAP;
  const available = height - insets.bottom - GAP - stageTop;

  if (fontScale > LARGEST_ORBIT_TEXT || available < SMALLEST_STAGE) {
    const seat = {
      x: (width - LIST_ROBOT_WIDTH) / 2,
      y: headerBottom,
      width: LIST_ROBOT_WIDTH,
    };
    return { kind: 'list', column, seat, robotSpace: seat.width * ROBOT_RATIO + GAP };
  }

  const stageHeight = Math.min(available, column.width * 1.3);
  const top = stageTop + (available - stageHeight) / 2;

  // The right cards sit a little lower than the left ones, as much as the height allows.
  const stagger = Math.min(LARGEST_STAGGER, (stageHeight - SMALLEST_STAGE) / 3);
  const left = column.width * 0.07;
  const right = column.width * 0.93 - CARD.width;
  const cards = {
    gmail: { left, top: 0 },
    messages: { left: right, top: stagger },
    notes: { left: left - 6, top: stageHeight - CARD.height - stagger },
    tasks: { left: right + 6, top: stageHeight - CARD.height },
  };

  // The robot fills the height that the cards leave free, so it never hides their words.
  const free = { top: cards.messages.top + CARD.height, bottom: cards.notes.top };
  const tallest = (free.bottom - free.top - HOVER_HEIGHT) / (ROBOT_BOTTOM - ROBOT_TOP);
  const robotHeight = Math.min(tallest, column.width * 0.66 * ROBOT_RATIO);
  const robotWidth = robotHeight / ROBOT_RATIO;
  const middle = (free.top + HOVER_HEIGHT + free.bottom) / 2;
  const seat = {
    x: (width - robotWidth) / 2,
    y: top + middle - (robotHeight * (ROBOT_TOP + ROBOT_BOTTOM)) / 2,
    width: robotWidth,
  };

  return { kind: 'orbit', column, seat, stage: { top, height: stageHeight }, cards };
}

/** The crazy mode button, the greeting on one line and the line under it. */
function introHeight(fontScale: number): number {
  return 58 + 60 * fontScale;
}
