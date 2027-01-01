import { FIELD_BUTTON_HEIGHT } from '@/design/FieldButton';
import {
  ASK_BOTTOM,
  homeLayout,
  RAIL_HEIGHT,
  thingHeight,
  WORDS_BOTTOM,
  WORDS_SIDE,
  wordsHeight,
} from '@/features/home/layout';

const INSETS = { top: 24, bottom: 16 };

function hangingAt(width: number, height: number, fontScale = 1) {
  const layout = homeLayout({ width, height, fontScale }, INSETS);
  if (layout.kind !== 'hanging') throw new Error(`Expected threads at ${width} by ${height}`);
  const boxes = Object.values(layout.things).map(({ left, thread }) => {
    const top = layout.railTop + RAIL_HEIGHT / 2 + thread;
    return { left, right: left + layout.thingWidth, top, bottom: top + thingHeight(fontScale) };
  });
  return { ...layout, boxes };
}

describe.each([
  [320, 600, 1],
  [360, 640, 1],
  [360, 740, 1.3],
  [384, 832, 1],
  [412, 915, 1],
  [430, 932, 1],
  [800, 1280, 1],
])('on a screen of %i by %i, with text at %f', (width, height, fontScale) => {
  const { boxes, scene, column, titleSize } = hangingAt(width, height, fontScale);

  it('keeps every thing inside the screen', () => {
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
    }
  });

  it('keeps the things apart from each other', () => {
    for (const [index, a] of boxes.entries()) {
      for (const b of boxes.slice(index + 1)) {
        const apart =
          a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
        expect(apart).toBe(true);
      }
    }
  });

  it('leaves Eyrem free, between the things and its words', () => {
    for (const box of boxes) expect(scene.top).toBeGreaterThanOrEqual(box.bottom);
    expect(scene.top + scene.height).toBeLessThanOrEqual(
      height - INSETS.bottom - WORDS_BOTTOM - wordsHeight(fontScale),
    );
    expect(scene.left + scene.width / 2).toBeCloseTo(width / 2);
  });

  it('keeps its longest title on one line, above the way to the chat', () => {
    // "Okay okay, enough." in the letters of Daylight, measured in a browser at the size 38.
    const longest = (337 / 38) * titleSize * fontScale;
    expect(longest).toBeLessThanOrEqual(column.width - 2 * WORDS_SIDE);
    expect(WORDS_BOTTOM).toBeGreaterThan(ASK_BOTTOM + FIELD_BUTTON_HEIGHT);
  });
});

it('becomes a list when the names are too large to hang side by side', () => {
  expect(homeLayout({ width: 360, height: 800, fontScale: 1.3 }, INSETS).kind).toBe('hanging');
  expect(homeLayout({ width: 360, height: 800, fontScale: 1.5 }, INSETS).kind).toBe('list');
  expect(homeLayout({ width: 320, height: 800, fontScale: 1.3 }, INSETS).kind).toBe('list');
});

it('becomes a list when the screen is too short', () => {
  expect(homeLayout({ width: 390, height: 480, fontScale: 1 }, INSETS).kind).toBe('list');
});
