import { CARD, homeLayout, type HomeLayout } from '@/features/home/layout';
import { HOVER_HEIGHT, ROBOT_BOTTOM, ROBOT_RATIO, ROBOT_TOP } from '@/robot/seat';

const INSETS = { top: 24, bottom: 16 };

function orbitOf(width: number, height: number) {
  const layout = homeLayout({ width, height, fontScale: 1 }, INSETS);
  if (layout.kind !== 'orbit') throw new Error(`Expected an orbit at ${width} by ${height}`);
  return layout;
}

function boxesOf({ column, stage, cards }: Extract<HomeLayout, { kind: 'orbit' }>) {
  return Object.values(cards).map(({ left, top }) => ({
    left: column.left + left,
    right: column.left + left + CARD.width,
    top: stage.top + top,
    bottom: stage.top + top + CARD.height,
  }));
}

describe.each([
  [320, 600],
  [360, 640],
  [390, 844],
  [412, 915],
  [430, 932],
  [800, 1280],
])('on a screen of %i by %i', (width, height) => {
  const layout = orbitOf(width, height);
  const boxes = boxesOf(layout);

  it('keeps every card inside the screen', () => {
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
      expect(box.bottom).toBeLessThanOrEqual(height - INSETS.bottom);
    }
  });

  it('keeps the cards apart from each other', () => {
    for (const [index, a] of boxes.entries()) {
      for (const b of boxes.slice(index + 1)) {
        const apart =
          a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
        expect(apart).toBe(true);
      }
    }
  });

  it('never hides a card behind the robot, even when it hovers', () => {
    const { seat } = layout;
    const robot = {
      top: seat.y + seat.width * ROBOT_RATIO * ROBOT_TOP - HOVER_HEIGHT,
      bottom: seat.y + seat.width * ROBOT_RATIO * ROBOT_BOTTOM,
    };
    for (const box of boxes) {
      expect(box.bottom <= robot.top + 0.01 || box.top >= robot.bottom - 0.01).toBe(true);
    }
  });

  it('puts the robot in the middle', () => {
    expect(layout.seat.x + layout.seat.width / 2).toBeCloseTo(width / 2);
  });
});

it('becomes a list when the text is large', () => {
  expect(homeLayout({ width: 390, height: 844, fontScale: 1.31 }, INSETS).kind).toBe('list');
  expect(homeLayout({ width: 390, height: 844, fontScale: 1.3 }, INSETS).kind).toBe('orbit');
});

it('becomes a list when the screen is too short', () => {
  expect(homeLayout({ width: 390, height: 480, fontScale: 1 }, INSETS).kind).toBe('list');
});
