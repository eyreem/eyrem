import { Path } from 'react-native-svg';

import { useLook, type Colour } from './look';

type ShapeProps = { d: string; fill?: Colour; width?: number };

/** A filled shape with an ink outline, for the drawings of the app. */
export function Shape({ d, fill = 'body', width = 4.5 }: ShapeProps) {
  const { palette } = useLook();
  return (
    <Path
      d={d}
      fill={palette[fill]}
      stroke={palette.outline}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

type LineProps = { d: string; color?: Colour; width?: number };

/** A stroke of ink. */
export function Line({ d, color = 'outline', width = 3 }: LineProps) {
  const { palette } = useLook();
  return (
    <Path
      d={d}
      fill="none"
      stroke={palette[color]}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
