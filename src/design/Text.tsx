import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular';
import { HankenGrotesk_600SemiBold } from '@expo-google-fonts/hanken-grotesk/600SemiBold';
import { HankenGrotesk_800ExtraBold } from '@expo-google-fonts/hanken-grotesk/800ExtraBold';
import { SourceSerif4_600SemiBold } from '@expo-google-fonts/source-serif-4/600SemiBold';
import { Text as NativeText, StyleSheet, type TextProps } from 'react-native';

import { useLook, type Colour } from './look';

export const FONTS = {
  HankenGrotesk_400Regular,
  HankenGrotesk_600SemiBold,
  HankenGrotesk_800ExtraBold,
  SourceSerif4_600SemiBold,
};

type Props = TextProps & { variant?: keyof typeof variants; color?: Colour };

/** The title and the brand take the title font of the look. */
export function Text({ variant = 'body', color = 'text', style, ...rest }: Props) {
  const { palette } = useLook();
  const isTitle = variant === 'title' || variant === 'brand';

  return (
    <NativeText
      {...rest}
      style={[
        variants[variant],
        isTitle && { fontFamily: palette.titleFont },
        { color: palette[color] },
        style,
      ]}
    />
  );
}

const variants = StyleSheet.create({
  title: { fontSize: 38, lineHeight: 44, letterSpacing: -1.1 },
  brand: { fontSize: 25, lineHeight: 30, letterSpacing: -0.7 },
  heading: {
    fontFamily: 'HankenGrotesk_600SemiBold',
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  spoken: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 18, lineHeight: 27 },
  body: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 16, lineHeight: 22 },
  strong: { fontFamily: 'HankenGrotesk_600SemiBold', fontSize: 16, lineHeight: 22 },
  small: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 14, lineHeight: 19 },
});
