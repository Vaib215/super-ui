import { useEffect, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import Animated, { css, useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import {
  Text,
  View,
  XStack,
  YStack,
  useTheme,
  type ColorTokens,
  type TextProps,
  type XStackProps,
} from 'tamagui';

export type SpinnerSize = 'sm' | 'md' | 'lg';

const SIZES: Record<SpinnerSize, { size: number; stroke: number; fontSize: number; gap: number }> =
  {
    sm: { size: 16, stroke: 2, fontSize: 13, gap: 6 },
    md: { size: 22, stroke: 2.25, fontSize: 16, gap: 10 },
    lg: { size: 32, stroke: 3, fontSize: 18, gap: 12 },
  };

const SPIN = css.keyframes({
  from: { transform: [{ rotate: '0deg' }] },
  to: { transform: [{ rotate: '360deg' }] },
});

export type SpinnerProps = Omit<XStackProps, 'children'> & {
  /** Preset or diameter in px. */
  size?: SpinnerSize | number;
  /** Arc color. Theme token or CSS color. */
  color?: ColorTokens | (string & {});
  /** Color of the full ring behind the arc. Hidden by default. */
  trackColor?: ColorTokens | (string & {});
  /** Stroke width in px. Defaults to the size preset. */
  thickness?: number;
  /** How much of the circle the arc covers, 0..1. */
  arc?: number;
  /** Milliseconds per turn. */
  duration?: number;
  /** Stops the rotation where it is. */
  paused?: boolean;
  /** Text (or any node) shown beside the spinner, e.g. "verifying…". Announced politely when it changes. */
  label?: ReactNode;
  /** Put the label after the spinner or below it. */
  labelPosition?: 'end' | 'bottom';
  /** Props for the label text. */
  labelProps?: TextProps;
};

/**
 * Indeterminate arc spinner. The rotation is a CSS animation (UI thread on
 * native, real CSS on web), so it costs no JS per frame. When the OS asks for
 * reduced motion the arc stays still.
 */
export function Spinner({
  size = 'md',
  color = 'blue10',
  trackColor,
  thickness,
  arc = 0.75,
  duration = 800,
  paused = false,
  label,
  labelPosition = 'end',
  labelProps,
  'aria-label': ariaLabel,
  ...rest
}: SpinnerProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const preset = typeof size === 'number' ? null : SIZES[size];
  const diameter = typeof size === 'number' ? size : preset!.size;
  const stroke = thickness ?? preset?.stroke ?? Math.max(2, diameter / 10);
  const fontSize = preset?.fontSize ?? Math.max(12, Math.round(diameter * 0.7));
  const gap = preset?.gap ?? Math.round(diameter * 0.4);

  const r = (diameter - stroke) / 2;
  const c = 2 * Math.PI * r;
  const textLabel = typeof label === 'string' || typeof label === 'number' ? String(label) : null;
  const a11yLabel = ariaLabel ?? textLabel ?? 'Loading';

  // iOS has no live regions: announce label changes (not the first one).
  const lastLabel = useRef(textLabel);
  useEffect(() => {
    if (lastLabel.current === textLabel) return;
    lastLabel.current = textLabel;
    if (Platform.OS === 'ios' && textLabel) AccessibilityInfo.announceForAccessibility(textLabel);
  }, [textLabel]);

  const Stack = labelPosition === 'bottom' ? YStack : XStack;

  return (
    <Stack ai="center" gap={gap} {...(rest as XStackProps)}>
      <View role="progressbar" aria-label={a11yLabel} aria-busy>
        <Animated.View
          aria-hidden
          style={[
            { width: diameter, height: diameter },
            reducedMotion
              ? { transform: [{ rotate: '-45deg' }] }
              : {
                  animationName: SPIN,
                  animationDuration: `${duration}ms`,
                  animationIterationCount: 'infinite',
                  animationTimingFunction: 'linear',
                  animationPlayState: paused ? 'paused' : 'running',
                },
          ]}
        >
          <Svg width={diameter} height={diameter}>
            {trackColor ? (
              <Circle
                cx={diameter / 2}
                cy={diameter / 2}
                r={r}
                stroke={resolveColor(theme, trackColor)}
                strokeWidth={stroke}
                fill="none"
              />
            ) : null}
            <Circle
              cx={diameter / 2}
              cy={diameter / 2}
              r={r}
              stroke={resolveColor(theme, color)}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${c * Math.min(Math.max(arc, 0.05), 0.95)} ${c}`}
              fill="none"
            />
          </Svg>
        </Animated.View>
      </View>
      {label == null ? null : (
        // Polite live region so a changed label ("verifying…" → "almost there…") is read out.
        <View aria-live="polite">
          {textLabel != null ? (
            <Text fontSize={fontSize} color="color10" {...labelProps}>
              {label}
            </Text>
          ) : (
            label
          )}
        </View>
      )}
    </Stack>
  );
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}
