/** Where the robot sits on the screen, in points from the top left corner. */
export type Seat = { x: number; y: number; width: number };

/** Height of the robot's picture for a width of 1. */
export const ROBOT_RATIO = 816 / 880;

/** How far it rises when it hovers, in points at the size it is drawn. */
export const HOVER_HEIGHT = 11;
