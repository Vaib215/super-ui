import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import Animated, { css, useReducedMotion } from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import {
  Text,
  View,
  XStack,
  YStack,
  useTheme,
  type ColorTokens,
  type YStackProps,
} from 'tamagui';

type Color = ColorTokens | (string & {});

/** Native screen readers only treat a View as one element when it is `accessible`. */
const NATIVE_GROUP = Platform.OS === 'web' ? {} : { accessible: true };

const DOT = 10;
const HALO = 20;

/** A ring that grows out of the end dot and fades. CSS animation: no JS per frame. */
const PULSE = css.keyframes({
  from: { transform: [{ scale: 1 }], opacity: 0.5 },
  to: { transform: [{ scale: 2.4 }], opacity: 0 },
});

export type RangeTrackState = 'live' | 'closed';

export type RangeTrackSide = {
  /** Small caption above the value, e.g. "Entry". Shown in capitals. */
  label?: ReactNode;
  /** The main value, e.g. "₹142.40" or "Live". */
  value?: ReactNode;
  /** Line under the value, e.g. "Bought 75 · 11:42 am". */
  caption?: ReactNode;
  /** Value color. Defaults to green for a live end, otherwise the text color. */
  valueColor?: Color;
};

export type RangeTrackProps = Omit<YStackProps, 'children'> & {
  /** The left side: where it started. */
  start: RangeTrackSide;
  /** The right side: where it ends, or is heading. */
  end: RangeTrackSide;
  /**
   * `live`: dashed line to a green end dot with a pulsing halo (still going).
   * `closed`: solid line between two dark dots (done).
   */
  state?: RangeTrackState;
  /** Optional marker along the line, 0 (start) to 1 (end), e.g. how close a target is. */
  progress?: number;
  /** Color of the progress marker. */
  markerColor?: Color;
  /** Line color. Defaults to grey while live, dark when closed. */
  lineColor?: Color;
  /** Dashed line. Defaults to on while live. */
  dashed?: boolean;
  startDotColor?: Color;
  /** End dot color. Defaults to green while live. */
  endDotColor?: Color;
  /** Pulsing halo around a live end dot. Stops under reduced motion and on unmount. */
  pulse?: boolean;
  /** Color for small captions and lines under the values. */
  mutedColor?: Color;
  /** Color for values. */
  textColor?: Color;
  /** Wrap in a white bordered card. Defaults to true. */
  card?: boolean;
  /** Content under the labels inside the card, e.g. an "Exit manually" button. */
  footer?: ReactNode;
};

const plain = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : undefined;

function describe(side: RangeTrackSide) {
  const parts = [side.label, side.value, side.caption];
  if (parts.some((p) => p != null && plain(p) == null)) return null;
  return parts
    .map(plain)
    .filter(Boolean)
    .join(', ');
}

/**
 * A start → end track: two dots joined by a line, with a label, value and caption under each end.
 * While `live` the line is dashed and the end dot pulses; `closed` draws a solid line between two
 * dark dots. Optional progress marker and footer. Read out as one summary.
 */
export function RangeTrack({
  start,
  end,
  state = 'live',
  progress,
  markerColor = 'color12',
  lineColor,
  dashed,
  startDotColor = 'color12',
  endDotColor,
  pulse = true,
  mutedColor = 'color10',
  textColor = 'color12',
  card = true,
  footer,
  'aria-label': ariaLabel,
  ...rest
}: RangeTrackProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const live = state === 'live';
  const isDashed = dashed ?? live;
  const endDot = (endDotColor ?? (live ? 'green10' : 'color12')) as ColorTokens;
  const line = resolveColor(theme, String(lineColor ?? (live ? 'color8' : 'color12')));
  const showPulse = live && pulse && !reducedMotion;
  const at = progress == null ? null : Math.min(Math.max(progress, 0), 1);

  // e.g. "Live. Entry, ₹142.40, Bought 75 · 11:42 am. Exit, Live, Waiting for target ₹165."
  const startText = describe(start);
  const endText = describe(end);
  const summary =
    ariaLabel ??
    (startText != null && endText != null
      ? `${live ? 'Live' : 'Closed'}. ${startText}. ${endText}.` +
        (at != null ? ` ${Math.round(at * 100)}% of the way.` : '')
      : undefined);

  const body = (
    <YStack
      gap={18}
      {...(summary ? { role: 'img' as const, 'aria-label': summary, ...NATIVE_GROUP } : {})}
    >
      {/* Track */}
      <XStack aria-hidden ai="center" height={HALO}>
        <View width={DOT} height={DOT} borderRadius={DOT} backgroundColor={startDotColor as ColorTokens} />
        <View flex={1} height={HALO} jc="center" marginHorizontal={isDashed ? 6 : 0}>
          <Svg width="100%" height={2}>
            <Line
              x1="0"
              x2="100%"
              y1="1"
              y2="1"
              stroke={line}
              strokeWidth={isDashed ? 1.25 : 1.5}
              strokeDasharray={isDashed ? '3 4' : undefined}
            />
          </Svg>
          {at != null ? (
            <View
              position="absolute"
              left={`${at * 100}%`}
              width={8}
              height={8}
              marginLeft={-4}
              borderRadius={8}
              borderWidth={1.5}
              borderColor="color1"
              backgroundColor={markerColor as ColorTokens}
              boxSizing="content-box"
              transition={reducedMotion ? undefined : 'quick'}
            />
          ) : null}
        </View>
        <View width={DOT} height={DOT} ai="center" jc="center">
          {live ? (
            <>
              {showPulse ? (
                <Animated.View
                  style={{
                    position: 'absolute',
                    width: HALO,
                    height: HALO,
                    borderRadius: HALO,
                    overflow: 'hidden',
                    animationName: PULSE,
                    animationDuration: '1800ms',
                    animationIterationCount: 'infinite',
                    animationTimingFunction: 'ease-out',
                  }}
                >
                  <View flex={1} backgroundColor={endDot} />
                </Animated.View>
              ) : null}
              <View
                position="absolute"
                width={HALO}
                height={HALO}
                borderRadius={HALO}
                backgroundColor={endDot}
                opacity={0.18}
              />
            </>
          ) : null}
          <View width={DOT} height={DOT} borderRadius={DOT} backgroundColor={endDot} />
        </View>
      </XStack>

      {/* Labels */}
      <XStack jc="space-between" ai="flex-start" gap={16}>
        <Side side={start} align="start" mutedColor={mutedColor} textColor={textColor} />
        <Side
          side={end}
          align="end"
          mutedColor={mutedColor}
          textColor={(end.valueColor ?? (live ? 'green10' : textColor)) as Color}
        />
      </XStack>
    </YStack>
  );

  return (
    <YStack
      gap={20}
      {...(card
        ? {
            backgroundColor: 'color1',
            borderWidth: 1,
            borderColor: 'color5',
            borderRadius: 14,
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 20,
          }
        : null)}
      {...rest}
    >
      {body}
      {footer}
    </YStack>
  );
}

function Side({
  side,
  align,
  mutedColor,
  textColor,
}: {
  side: RangeTrackSide;
  align: 'start' | 'end';
  mutedColor: Color;
  textColor: Color;
}) {
  const ta = align === 'start' ? 'left' : 'right';
  const valueColor = (align === 'start' ? (side.valueColor ?? textColor) : textColor) as ColorTokens;
  return (
    <YStack
      flexShrink={1}
      minWidth={0}
      ai={align === 'start' ? 'flex-start' : 'flex-end'}
      gap={4}
    >
      {side.label != null ? (
        typeof side.label === 'string' || typeof side.label === 'number' ? (
          <Text
            fontSize={12}
            lineHeight="16px"
            letterSpacing={0.8}
            textTransform="uppercase"
            color={mutedColor as ColorTokens}
            ta={ta}
          >
            {side.label}
          </Text>
        ) : (
          side.label
        )
      ) : null}
      {side.value != null ? (
        typeof side.value === 'string' || typeof side.value === 'number' ? (
          <Text fontSize={20} lineHeight="26px" fontWeight="500" color={valueColor} ta={ta}>
            {side.value}
          </Text>
        ) : (
          side.value
        )
      ) : null}
      {side.caption != null ? (
        typeof side.caption === 'string' || typeof side.caption === 'number' ? (
          <Text fontSize={13} lineHeight="18px" color={mutedColor as ColorTokens} ta={ta}>
            {side.caption}
          </Text>
        ) : (
          side.caption
        )
      ) : null}
    </YStack>
  );
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}
