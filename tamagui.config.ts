import { gray, grayDark } from '@tamagui/colors';
import { defaultConfig } from '@tamagui/config/v5';
import { animationsReanimated } from '@tamagui/config/animations-reanimated';
import { animationsCSS } from '@tamagui/config/animations-css';
import { createAnimations as createCSSAnimations } from '@tamagui/animations-css/extras';
import { createAnimations as createReanimatedAnimations } from '@tamagui/animations-reanimated';
import { createInterFont } from '@tamagui/font-inter';
import { shorthands as legacyShorthands } from '@tamagui/shorthands';
import { shorthands as v4Shorthands } from '@tamagui/shorthands/v4';
import { createFont, createTamagui } from 'tamagui';
import { Platform } from 'react-native';

const webAnimations = {
  ...animationsCSS,
  ...createCSSAnimations({
    instant: '0ms linear',
    smooth: '300ms cubic-bezier(0.25, 0.1, 0.25, 1)',
    rolling: '1000ms linear',
  }),
};

const nativeAnimations = {
  ...animationsReanimated,
  ...createReanimatedAnimations({
    instant: { damping: 50, mass: 1.2, stiffness: 550 },
    smooth: { type: 'timing', duration: 300 },
    rolling: { type: 'timing', duration: 1000 },
  }),
};

const animations = Platform.OS === 'web' ? webAnimations : nativeAnimations;

const shorthands = { ...v4Shorthands, ...legacyShorthands };
const bodyFont = createInterFont();
const headingFont = createInterFont();
// Used by code snippets. Without this, `fontFamily="mono"` reaches CSS as an
// unknown family and the browser falls back to a serif.
const monoFont = createFont({
  ...bodyFont,
  family: Platform.select({
    web: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    ios: 'Menlo',
    default: 'monospace',
  }),
});

const themes = Object.fromEntries(
  Object.entries(defaultConfig.themes).map(([name, theme]) => {
    const isLight = name.startsWith('light');
    const isDark = name.startsWith('dark');
    if (!isLight && !isDark) return [name, theme];
    const colorScale = isLight ? gray : grayDark;
    const colorTokens = Object.fromEntries(
      Array.from({ length: 12 }, (_, index) => {
        const colorIndex = index + 1;
        const grayKey = `gray${colorIndex}` as keyof typeof colorScale;
        return [`color${colorIndex}`, colorScale[grayKey]];
      })
    );
    return [
      name,
      {
        ...theme,
        ...colorTokens,
        color: colorScale.gray12,
        colorHover: colorScale.gray11,
        colorPress: colorScale.gray10,
        colorFocus: colorScale.gray11,
      },
    ];
  })
) as typeof defaultConfig.themes;

const appConfig = {
  ...defaultConfig,
  animations,
  shorthands,
  fonts: { ...defaultConfig.fonts, body: bodyFont, heading: headingFont, mono: monoFont },
  themes,
  media: {
    xs: { maxWidth: 660 },
    gtXs: { minWidth: 661 },
    sm: { maxWidth: 860 },
    gtSm: { minWidth: 861 },
    md: { maxWidth: 980 },
    gtMd: { minWidth: 981 },
    lg: { maxWidth: 1120 },
    gtLg: { minWidth: 1121 },
    short: { maxHeight: 820 },
    tall: { minHeight: 820 },
    hoverNone: { hover: 'none' },
    touch: { pointer: 'coarse' },
  },
  settings: {
    ...defaultConfig.settings,
    onlyAllowShorthands: false,
    styleCompat: 'legacy' as const,
    remBaseFontSize: 16,
    defaultPosition: 'relative' as const,
  },
};

export const config = createTamagui(appConfig);
export type Conf = typeof appConfig;
declare module 'tamagui' {
  interface TamaguiCustomConfig extends Conf {}
}
export default config;
