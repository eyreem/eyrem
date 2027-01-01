import Svg, { Path } from 'react-native-svg';

const PATHS = {
  mail: 'M3 5.500h18v13H3zM3.500 6.500l8.500 6.500 8.500-6.500',
  chat: 'M4 4.500h16v12H9.500L5.500 20v-3.500H4zM9.500 10.500h.01M14.500 10.500h.01',
  note: 'M5.500 3h9l4 4v14h-13zM14 3v4.500h4.500M9 12.500h6M9 16.500h4',
  task: 'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM8.500 12l2.500 2.500 4.500-5',
  back: 'M14.500 6l-6 6 6 6',
  next: 'M9.500 6l6 6-6 6',
  close: 'M6.500 6.500l11 11M17.500 6.500l-11 11',
  plus: 'M12 5v14M5 12h14',
  open: 'M6.500 17.500l11-11M9 6.500h8.500V15',
  tick: 'M6 12.500l4 4 8-9',
  bell: 'M6.500 16.500V11a5.500 5.500 0 0 1 11 0v5.500L19 18H5zM10.200 20.500h3.600',
  spark:
    'M12 3c.7 5.500 3.500 8.300 9 9-5.500.7-8.300 3.500-9 9-.7-5.500-3.500-8.300-9-9 5.500-.7 8.300-3.500 9-9z',
  sliders:
    'M3 6h4M11 6h10M3 12h10M17 12h4M3 18h4M11 18h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  planet:
    'M6 12a6 6 0 1 0 12 0 6 6 0 1 0-12 0M7 15.500C3.500 19 2.500 21 3.500 21.500c1.800.9 7-2.500 11.500-7S22 4.700 20.700 3.300C19.900 2.500 17.500 3.500 14.500 6',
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
