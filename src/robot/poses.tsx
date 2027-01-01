import type { ReactNode } from 'react';
import { Ellipse, Path } from 'react-native-svg';

import { Line, Shape } from '@/design/ink';
import { useLook } from '@/design/look';

/** Something Eyrem is doing. The layers are listed from the back to the front. */
type Pose = {
  width: number;
  height: number;
  /** Stays still: the moon, the books, the table. */
  scenery: ReactNode;
  /** Shines and fades: stars, or the strokes of a good idea. */
  sparkle: ReactNode;
  /** The body, behind the head. */
  behind?: ReactNode;
  head: { x: number; y: number; scale: number; turn: number };
  /** The arms, and what they hold. */
  before: ReactNode;
};

/** An arm or a leg: a thick round stroke with an outline of its own. */
function Limb({ d, width }: { d: string; width: number }) {
  return (
    <>
      <Line d={d} width={width + 9} />
      <Line d={d} color="body" width={width} />
    </>
  );
}

type PawProps = { x: number; y: number; width?: number; turn?: number };

function Paw({ x, y, width = 22, turn = 0 }: PawProps) {
  const { palette } = useLook();
  return (
    <Ellipse
      rx={width}
      ry={15}
      transform={`translate(${x} ${y}) rotate(${turn})`}
      fill={palette.body}
      stroke={palette.outline}
      strokeWidth={4.5}
    />
  );
}

function Star({ x, y, size }: { x: number; y: number; size: number }) {
  const { palette } = useLook();
  return (
    <Path
      d="M0-10C1-3 3-1 10 0 3 1 1 3 0 10-1 3-3 1-10 0-3-1-1-3 0-10z"
      transform={`translate(${x} ${y}) scale(${size})`}
      fill={palette.accent}
    />
  );
}

function Crescent() {
  const { palette } = useLook();
  return (
    <Path d="M162 12A136 136 0 1 0 302 176A110.900 110.900 0 1 1 162 12Z" fill={palette.accent} />
  );
}

const TABLE = <Line d="M6 184Q116 182 226 184.500" color="stem" width={3.5} />;

/** Leans on a table. */
const waiting: Pose = {
  width: 230,
  height: 200,
  scenery: (
    <>
      {TABLE}
      <Shape d="M72 184C72 152 90 138 122 138 158 138 176 154 176 184Z" />
    </>
  ),
  sparkle: <Line d="M36 64L21 59M44 52L33 39M58 46L54 30" color="spark" width={5} />,
  head: { x: 124, y: 92, scale: 0.86, turn: 7 },
  before: (
    <>
      <Paw x={88} y={172} width={25} />
      <Paw x={144} y={172} width={25} />
    </>
  ),
};

const clipboard: Pose = {
  width: 230,
  height: 200,
  scenery: (
    <>
      {TABLE}
      <Shape d="M92 184C92 152 108 138 138 138 172 138 188 154 188 184Z" />
    </>
  ),
  sparkle: <Line d="M60 66L45 61M68 54L57 41M82 48L78 32" color="spark" width={5} />,
  head: { x: 140, y: 92, scale: 0.86, turn: 7 },
  before: (
    <>
      <Shape d="M14 110L24 183 40 183 30 108Z" />
      <Shape d="M26 108L86 105 101 183 38 183Z" />
      <Shape d="M42 101L45 112 73 110 70 99 62 99Q57 91 50 100Z" fill="metal" />
      <Shape d="M46 124L62 123 65 138 49 139Z" fill="accent" width={3} />
      <Line d="M50 131l5 5 9-13" color="onAccent" width={3.6} />
      <Line d="M71 130L83 129M75 158L89 157" width={3.6} />
      <Line d="M52 152L67 151 70 166 55 167Z" width={3.4} />
      <Limb d="M176 166Q150 178 122 166" width={24} />
      <Paw x={115} y={165} turn={8} />
    </>
  ),
};

const notebook: Pose = {
  width: 230,
  height: 200,
  scenery: (
    <>
      {TABLE}
      <Shape d="M96 184C96 152 112 138 142 138 176 138 190 154 190 184Z" />
    </>
  ),
  sparkle: <Line d="M65 58L50 51M74 47L64 33M89 42L87 26" color="spark" width={5} />,
  head: { x: 142, y: 90, scale: 0.86, turn: 7 },
  before: (
    <>
      <Shape d="M20 122Q44 116 70 134 94 120 138 124L137 134 72 142Z" />
      <Shape d="M14 126L66 142 76 194 34 184Z" fill="accent" />
      <Shape d="M66 142L140 132 142 184 76 194Z" fill="accent" />
      <Line d="M62 149l12-2M64 160l12-2M66 171l12-2M68 182l12-2" color="onAccent" width={4} />
      <Shape d="M38 92L48 88 62 122 58 131 50 126Z" fill="accent" />
      <Line d="M50 126L62 122" />
      <Paw x={56} y={132} width={15} turn={20} />
      <Limb d="M182 160Q172 178 150 168" width={22} />
      <Paw x={146} y={166} width={19} turn={-8} />
    </>
  ),
};

/** Holds a ball of thread. The end of the thread leaves the drawing on the left, at `THREAD_END`. */
const thread: Pose = {
  width: 230,
  height: 200,
  scenery: (
    <>
      <Line d="M44 184Q136 182 226 184.500" color="stem" width={3.5} />
      <Shape d="M90 184C90 152 106 138 136 138 170 138 186 154 186 184Z" />
    </>
  ),
  sparkle: <Line d="M58 62L43 56M67 50L57 36M82 44L79 28" color="spark" width={5} />,
  head: { x: 138, y: 90, scale: 0.86, turn: -6 },
  before: (
    <>
      <Line d="M70 168Q36 166 0 180" color="stem" width={3.5} />
      <Shape d="M52 154a32 32 0 1 0 64 0 32 32 0 1 0-64 0Z" fill="accent" />
      <Line
        d="M58 138Q82 142 104 132M53 152Q84 160 114 146M58 170Q86 176 112 162M70 126Q62 150 76 182"
        color="onAccent"
        width={3.2}
      />
      <Paw x={62} y={172} width={19} turn={24} />
      <Limb d="M178 158Q160 180 126 172" width={22} />
      <Paw x={118} y={166} width={19} turn={-14} />
    </>
  ),
};

/** Where the thread of that pose leaves it, from the bottom, for a width of 1. */
export const THREAD_END = 20 / 230;

const moon: Pose = {
  width: 320,
  height: 300,
  scenery: (
    <>
      <Crescent />
      <Line
        d="M96 62l-10 15M108 58l-5 8M78 92l-13 21M70 128l-8 14M82 126l-5 9M84 184l15 20M98 186l13 18M112 192l8 11M150 262l15-21M164 266l16-22M180 266l12-16M206 262l7-10M258 232l10-7M270 226l6-5"
        color="canvas"
        width={3.4}
      />
    </>
  ),
  sparkle: (
    <>
      <Star x={262} y={34} size={1.1} />
      <Star x={292} y={82} size={0.9} />
      <Star x={22} y={236} size={0.9} />
      <Star x={232} y={74} size={0.55} />
    </>
  ),
  behind: (
    <>
      <Limb d="M212 128Q232 140 222 160" width={20} />
      <Limb d="M244 200Q262 148 290 186" width={23} />
      <Limb d="M188 176Q204 200 232 210" width={52} />
      <Limb d="M226 210Q250 136 270 204" width={25} />
      <Limb d="M270 204L282 206" width={22} />
    </>
  ),
  head: { x: 162, y: 122, scale: 0.74, turn: -17 },
  before: <Limb d="M128 172Q150 190 184 178" width={20} />,
};

const books: Pose = {
  width: 320,
  height: 330,
  scenery: (
    <>
      <Line d="M4 318Q160 316 316 318.500" color="stem" width={3.5} />
      <Shape d="M52 262Q34 266 34 290 34 314 52 316L286 314Q276 290 290 268Z" />
      <Shape d="M204 272Q186 292 202 316L288 314Q276 292 290 268Z" fill="page" />
      <Line d="M222 288l52-4M222 300l48-3" width={2.6} />
      <Shape d="M76 210Q58 214 58 236 58 260 76 262L264 262Q254 238 268 216Z" />
      <Shape d="M192 220Q174 240 190 264L266 262Q254 240 268 216Z" fill="page" />
      <Line d="M210 236l42-4M210 248l40-3" width={2.6} />
      <Line d="M74 226q-5 10 0 22M84 226q-5 10 0 22M140 282q-5 10 0 20M150 282q-5 10 0 20" />
      <Shape d="M74 268L104 268 104 322 89 308 74 324Z" fill="spark" />
    </>
  ),
  sparkle: <Line d="M57 143L40 144M60 129L45 120M71 118L62 104" color="spark" width={5} />,
  behind: <Shape d="M122 212C112 168 128 142 168 142 210 142 222 176 210 214Z" />,
  head: { x: 168, y: 88, scale: 0.84, turn: 5 },
  before: (
    <>
      <Limb d="M146 206Q128 222 130 244" width={34} />
      <Limb d="M186 206Q182 222 172 246" width={34} />
      <Shape d="M84 138Q110 130 134 152 160 134 192 142L190 152 136 164 88 148Z" fill="page" />
      <Shape d="M78 142L132 162 138 212 98 196Z" fill="accent" />
      <Shape d="M132 162L194 148 198 196 138 212Z" fill="accent" />
      <Line d="M126 168L131 202M140 167L145 201" color="onAccent" />
      <Paw x={92} y={180} width={17} turn={70} />
      <Limb d="M206 166Q226 186 204 184" width={20} />
      <Paw x={198} y={180} width={16} turn={80} />
    </>
  ),
};

export const POSES = { waiting, clipboard, notebook, thread, moon, books };

export type PoseName = keyof typeof POSES;

/** How it rests: on the moon at night, with a book by day. */
export const restingPose = (dark: boolean): PoseName => (dark ? 'moon' : 'books');
