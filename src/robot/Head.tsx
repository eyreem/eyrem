import { Circle, Ellipse, Path } from 'react-native-svg';

import { Line, Shape } from '@/design/ink';
import { useLook } from '@/design/look';

export type Mood = 'happy' | 'surprised' | 'asleep' | 'crazy' | 'thinking';

/** The part of the drawing that a head fills, with the middle of the face at 0, 0. */
export const HEAD_BOX = { left: -100, top: -106, width: 200, height: 176 };

/** The head without its eyes, which move on their own. */
export function Head() {
  const { palette } = useLook();
  const ink = { stroke: palette.outline, strokeWidth: 4.5 };

  return (
    <>
      <Line d="M33-56L49-83" color="stem" width={6} />
      <Circle cx={52} cy={-90} r={8.5} fill={palette.ball} stroke={palette.stem} strokeWidth={5} />
      <Ellipse
        cx={-76}
        cy={-1}
        rx={14}
        ry={24}
        transform="rotate(8 -76 -1)"
        fill={palette.body}
        {...ink}
      />
      <Line d="M-82-12q-4 11 0 23" />
      <Shape d="M-76 4C-79-38-44-60 2-60 51-60 79-34 78 7 77 45 44 60-2 60-49 60-74 42-76 4Z" />
      <Path
        d="M-61 4C-63-26-40-39 0-38 41-37 61-22 60 9 59 37 36 45 0 44-39 43-59 34-61 4Z"
        fill={palette.visor}
      />
      <Line d="M-22-49q14-6 32-5M-8-44q8-2 15-1M-54 41q7 7 15 9M40 48q9-3 15-9" width={2.6} />
      <Ellipse
        cx={78}
        cy={11}
        rx={15}
        ry={26}
        transform="rotate(10 78 11)"
        fill={palette.body}
        {...ink}
      />
      <Ellipse
        cx={80}
        cy={12}
        rx={6.5}
        ry={15}
        transform="rotate(10 80 12)"
        fill={palette.ear}
        {...ink}
      />
    </>
  );
}

export function Eyes({ mood }: { mood: Mood }) {
  const { palette } = useLook();

  switch (mood) {
    case 'happy':
      return <Line d="M-39 9q12-21 25 0M13 12q13-21 26 0" color="eye" width={6.5} />;
    case 'asleep':
      return <Line d="M-39 1q12 15 25 0M13 4q13 15 26 0" color="eye" width={6} />;
    case 'surprised':
      return (
        <>
          <Ellipse cx={-27} cy={3} rx={8} ry={13} fill={palette.eye} />
          <Ellipse cx={25} cy={6} rx={8} ry={13} fill={palette.eye} />
        </>
      );
    case 'thinking':
      return (
        <>
          <Ellipse cx={-27} cy={2} rx={7.5} ry={9} fill={palette.eye} />
          <Ellipse cx={25} cy={5} rx={7.5} ry={9} fill={palette.eye} />
        </>
      );
    case 'crazy':
      return (
        <Path
          d="M-27-15q2 16 18 18-16 2-18 18-2-16-18-18 16-2 18-18zM25-12q2 16 18 18-16 2-18 18-2-16-18-18 16-2 18-18z"
          fill={palette.eye}
        />
      );
  }
}

/** The height of the mouth in the head, where it opens and closes. */
export const MOUTH_Y = 27;

/** Only there while it talks. */
export function Mouth() {
  const { palette } = useLook();
  return <Ellipse cx={-1} cy={MOUTH_Y} rx={10} ry={7} fill={palette.eye} />;
}
