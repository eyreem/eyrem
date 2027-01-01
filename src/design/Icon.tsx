import Svg, { Path } from 'react-native-svg';

const PATHS = {
  back: 'M14.500 6l-6 6 6 6',
  next: 'M9.500 6l6 6-6 6',
  close: 'M6.500 6.500l11 11M17.500 6.500l-11 11',
  plus: 'M12 5v14M5 12h14',
  tick: 'M6 12.500l4 4 8-9',
  bell: 'M6.500 16.500V11a5.500 5.500 0 0 1 11 0v5.500L19 18H5zM10.200 20.500h3.600',
  calendar: 'M4 6h16v14H4zM4 10.500h16M8 3.500v4M16 3.500v4',
  moon: 'M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10z',
  sun: 'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  spark:
    'M12 3c.7 5.500 3.500 8.300 9 9-5.500.7-8.300 3.500-9 9-.7-5.500-3.500-8.300-9-9 5.500-.7 8.300-3.500 9-9z',
} as const;

export type IconName = keyof typeof PATHS;

type Props = { name: IconName; color: string; size?: number; filled?: boolean };

/** A drawing only. The button or card around it carries the words for screen readers. */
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
