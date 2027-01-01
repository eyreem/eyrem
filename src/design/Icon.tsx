import Svg, { Path } from 'react-native-svg';

const PATHS = {
  back: 'M14.500 6l-6 6 6 6',
  next: 'M9.500 6l6 6-6 6',
  down: 'M6 9.500l6 6 6-6',
  close: 'M6.500 6.500l11 11M17.500 6.500l-11 11',
  plus: 'M12 5v14M5 12h14',
  tick: 'M6 12.500l4 4 8-9',
  bell: 'M6.500 16.500V11a5.500 5.500 0 0 1 11 0v5.500L19 18H5zM10.200 20.500h3.600',
  calendar: 'M4 6h16v14H4zM4 10.500h16M8 3.500v4M16 3.500v4',
  folder: 'M3.500 6h6l2 2.500h9V19h-17z',
  done: 'M3.500 12a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0M8.500 12.300l2.500 2.500 4.500-5.300',
  pencil: 'M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3',
  pin: 'M8.500 4h7M10 4v5.500L6.500 14h11L14 9.500V4M12 14v6.500',
  bin: 'M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.500 11v5M13.500 11v5',
  history: 'M4.500 12a7.500 7.500 0 1 0 2.300-5.400L4.500 9M4.500 4.500V9H9M12 8v4.300l3 1.700',
  moon: 'M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10z',
  sun: 'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  talk: 'M4 5.500h16v11h-9l-4.500 3.500v-3.500H4zM8.500 11h.01M12 11h.01M15.500 11h.01',
  send: 'M4.500 11.500L20 4.500l-5 15.500-3.500-6.500zM11.500 13.500L20 4.500',
  stop: 'M6.500 6.500h11v11h-11z',
  spark:
    'M12 3c.7 5.500 3.500 8.300 9 9-5.500.7-8.300 3.500-9 9-.7-5.500-3.500-8.300-9-9 5.500-.7 8.300-3.500 9-9z',
} as const;

export type IconName = keyof typeof PATHS;

type Props = { name: IconName; color: string; size?: number; filled?: boolean };

/** A drawing only. The button around it carries the words for screen readers. */
export function Icon({ name, color, size = 20, filled = false }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path
        d={PATHS[name]}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
