import { columnOf } from '@/design/screen';

/** Where the robot sits on the screen, in points from the top left corner. */
export type Seat = { x: number; y: number; width: number };

/** Height of the robot's picture for a width of 1. */
export const ROBOT_RATIO = 816 / 880;

/** Where the robot starts and ends in its picture, from the antenna to the feet. */
export const ROBOT_TOP = 0.06;
export const ROBOT_BOTTOM = 0.98;

/** How far it rises when it hovers, in points at the size it is drawn. */
export const HOVER_HEIGHT = 11;

const CORNER_WIDTH = 88;
const CORNER_MARGIN = 16;

/** On every screen but the home, the robot waits in the top right corner. */
export function cornerSeat(screenWidth: number, topInset: number): Seat {
  const { left, width } = columnOf(screenWidth);
  return { x: left + width - CORNER_WIDTH - CORNER_MARGIN, y: topInset + 4, width: CORNER_WIDTH };
}
