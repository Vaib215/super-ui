import { isWeb } from '@tamagui/constants';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import type { GestureResponderEvent, LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line, Path } from 'react-native-svg';
import { Text, View, XStack, YStack, type ViewProps } from 'tamagui';

import useUI from '@/hooks/use-ui';
import { Radio } from './radio';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export type GraphValue = { date: string; value: number };
export type GraphRange = { from: string; to: string };
export type GraphDuration = '1M' | '3M' | '6M' | 'Max';

export type GraphProps = Omit<ViewProps, 'children'> & {
  values: GraphValue[];
  duration?: GraphDuration;
  defaultDuration?: GraphDuration;
  onDurationChange?: (duration: GraphDuration) => void;
  worstRange?: GraphRange;
  height?: number;
  formatValue?: (value: number) => string;
  formatDate?: (date: string) => string;
  durations?: GraphDuration[];
};

type Point = { date: string; value: number; x: number; y: number };

const DEFAULT_DURATIONS: GraphDuration[] = ['1M', '3M', '6M', 'Max'];

const filterByDuration = (
  values: GraphValue[],
  duration: GraphDuration
): GraphValue[] => {
  if (duration === 'Max' || values.length === 0) return values;
  const last = dayjs(values[values.length - 1].date);
  const months = duration === '1M' ? 1 : duration === '3M' ? 3 : 6;
  const cutoff = last.subtract(months, 'month');
  return values.filter((v) => !dayjs(v.date).isBefore(cutoff));
};

const buildPath = (
  values: GraphValue[],
  width: number,
  height: number,
  paddingY: number
): { path: string; points: Point[] } => {
  if (values.length === 0 || width === 0 || height === 0) {
    return { path: '', points: [] };
  }
  const nums = values.map((v) => v.value);
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const range = max - min || 1;
  const usableHeight = Math.max(height - paddingY * 2, 1);
  const stepX = width / Math.max(values.length - 1, 1);

  const points: Point[] = values.map((v, i) => ({
    date: v.date,
    value: v.value,
    x: i * stepX,
    y: paddingY + (1 - (v.value - min) / range) * usableHeight,
  }));

  if (points.length === 1) {
    return { path: `M ${points[0].x} ${points[0].y}`, points };
  }

  const tension = 0.2;
  const segments: string[] = [
    `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`,
  ];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) * tension;
    const c1y = p1.y + (p2.y - p0.y) * tension;
    const c2x = p2.x - (p3.x - p1.x) * tension;
    const c2y = p2.y - (p3.y - p1.y) * tension;
    segments.push(
      `C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
    );
  }

  return { path: segments.join(' '), points };
};

const findRangeBounds = (
  range: GraphRange | undefined,
  values: GraphValue[],
  points: Point[]
): { left: number; right: number } | null => {
  if (!range || points.length === 0) return null;
  const from = dayjs(range.from);
  const to = dayjs(range.to);
  if (!from.isValid() || !to.isValid()) return null;

  let leftIdx = -1;
  let rightIdx = -1;
  for (let i = 0; i < values.length; i++) {
    const d = dayjs(values[i].date);
    if (!d.isValid()) continue;
    if (leftIdx === -1 && !d.isBefore(from)) leftIdx = i;
    if (!d.isAfter(to)) rightIdx = i;
  }

  if (leftIdx === -1 || rightIdx === -1 || rightIdx < leftIdx) return null;
  return { left: points[leftIdx].x, right: points[rightIdx].x };
};

const pickAxisLabels = (points: Point[], count: number): Point[] => {
  if (points.length === 0) return [];
  if (points.length <= count) return points;
  const step = (points.length - 1) / (count - 1);
  const result: Point[] = [];
  for (let i = 0; i < count; i++) {
    result.push(points[Math.round(i * step)]);
  }
  return result;
};

const defaultFormatValue = (v: number) =>
  v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const defaultFormatDate = (d: string) => {
  const parsed = dayjs(d);
  return parsed.isValid() ? parsed.format('DD MMM') : d;
};

const BG = '#B8E5C0';
const WORST_BG = '#F4C7C7';
const WORST_BORDER = '#D88787';
const LINE = '#1F2937';

export function Graph({
  values,
  duration: durationProp,
  defaultDuration = 'Max',
  onDurationChange,
  worstRange,
  height = 220,
  formatValue = defaultFormatValue,
  formatDate = defaultFormatDate,
  durations = DEFAULT_DURATIONS,
  ...rest
}: GraphProps) {
  const { isDesktop } = useUI();
  const [internalDuration, setInternalDuration] = useState<GraphDuration>(defaultDuration);
  const isControlled = durationProp !== undefined;
  const duration = isControlled ? durationProp : internalDuration;

  const selectDuration = (d: GraphDuration) => {
    if (!isControlled) setInternalDuration(d);
    onDurationChange?.(d);
  };

  const filteredValues = useMemo(
    () => filterByDuration(values, duration),
    [values, duration]
  );

  const [chartSize, setChartSize] = useState({ width: 0, height: 0 });
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height: h } = event.nativeEvent.layout;
    setChartSize((prev) =>
      prev.width === width && prev.height === h ? prev : { width, height: h }
    );
  };

  const paddingY = 14;
  const { path, points } = useMemo(
    () => buildPath(filteredValues, chartSize.width, chartSize.height, paddingY),
    [filteredValues, chartSize]
  );

  const worstBounds = useMemo(
    () => findRangeBounds(worstRange, filteredValues, points),
    [worstRange, filteredValues, points]
  );

  const lineLength = useMemo(() => {
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    }
    return total;
  }, [points]);
  const revealLength = lineLength * 1.25;

  const lineProgress = useSharedValue(1);

  useEffect(() => {
    if (!path || revealLength <= 0) return;
    lineProgress.value = 1;
    lineProgress.value = withTiming(0, {
      duration: 650,
      easing: Easing.out(Easing.cubic),
    });
  }, [lineProgress, path, revealLength]);

  const pathAnimatedProps = useAnimatedProps(() => ({
    strokeDashoffset: revealLength * lineProgress.value,
  }));

  const [scrubIdx, setScrubIdx] = useState<number | null>(null);

  const updateScrub = (locationX: number) => {
    if (points.length === 0) {
      setScrubIdx(null);
      return;
    }
    if (locationX < 0 || locationX > chartSize.width) {
      setScrubIdx(null);
      return;
    }
    let nearest = 0;
    let nearestDist = Infinity;
    for (let i = 0; i < points.length; i++) {
      const d = Math.abs(points[i].x - locationX);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = i;
      }
    }
    setScrubIdx(nearest);
  };

  const clearScrub = () => setScrubIdx(null);

  const handleResponderMove = (e: GestureResponderEvent) => {
    updateScrub(e.nativeEvent.locationX);
  };

  const updateFromClientX = (target: HTMLElement, clientX: number) => {
    if (!target?.getBoundingClientRect) return;
    const rect = target.getBoundingClientRect();
    updateScrub(clientX - rect.left);
  };

  const handlePointerDown = (e: any) => {
    const target = e.currentTarget as HTMLElement;
    if (target?.setPointerCapture && e.pointerId != null) {
      try {
        target.setPointerCapture(e.pointerId);
      } catch {}
    }
    updateFromClientX(target, e.clientX);
  };

  const handlePointerMove = (e: any) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.buttons === 0) return;
    updateFromClientX(e.currentTarget as HTMLElement, e.clientX);
  };

  const handlePointerEnd = (e: any) => {
    if (!e.pointerType || e.pointerType !== 'mouse') clearScrub();
  };

  const handlePointerLeave = (e: any) => {
    if (!e.pointerType || e.pointerType === 'mouse') clearScrub();
  };

  const axisLabels = useMemo(() => pickAxisLabels(points, 5), [points]);

  const scrubPoint = scrubIdx !== null && scrubIdx < points.length ? points[scrubIdx] : null;

  const tooltipWidth = 112;
  const tooltipLeft = scrubPoint
    ? Math.min(Math.max(scrubPoint.x + 10, 4), Math.max(chartSize.width - tooltipWidth - 4, 4))
    : 0;
  const tooltipTop = scrubPoint
    ? Math.max(Math.min(scrubPoint.y - 24, chartSize.height - 48), 4)
    : 0;

  const webHandlers = isWeb
    ? {
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
        onPointerUp: handlePointerEnd,
        onPointerCancel: handlePointerEnd,
        onPointerLeave: handlePointerLeave,
      }
    : {};

  const nativeResponderHandlers = !isWeb
    ? {
        onStartShouldSetResponder: () => true,
        onStartShouldSetResponderCapture: () => true,
        onMoveShouldSetResponder: () => true,
        onMoveShouldSetResponderCapture: () => true,
        onResponderGrant: handleResponderMove,
        onResponderMove: handleResponderMove,
        onResponderRelease: clearScrub,
        onResponderTerminate: clearScrub,
        onResponderTerminationRequest: () => false,
      }
    : {};

  return (
    <YStack gap="$2" {...rest}>
      {isDesktop ? (
        <XStack jc="space-between" ai="center" mb="$1">
          <XStack ai="center" gap="$4">
            <XStack ai="center" gap="$2">
              <View w={14} h={14} br={4} backgroundColor={WORST_BG} />
              <Text fos={15} col="$color12">
                Worst Duration
              </Text>
            </XStack>
            <XStack ai="center" gap="$2">
              <View w={14} h={14} br={4} backgroundColor={BG} />
              <Text fos={15} col="$color12">
                Best Duration
              </Text>
            </XStack>
          </XStack>
          <Radio
            variant="chip"
            size="small"
            layout="inline"
            value={duration}
            onValueChange={(v) => selectDuration(v as GraphDuration)}
            options={durations.map((d) => ({ value: d, label: d }))}
          />
        </XStack>
      ) : (
        <>
          <XStack gap="$4" jc="center" ai="center" mb="$1">
            <XStack ai="center" gap="$2">
              <View w={14} h={14} br={4} backgroundColor={WORST_BG} />
              <Text fos={15} col="$color12">
                Worst Duration
              </Text>
            </XStack>
            <XStack ai="center" gap="$2">
              <View w={14} h={14} br={4} backgroundColor={BG} />
              <Text fos={15} col="$color12">
                Best Duration
              </Text>
            </XStack>
          </XStack>
        </>
      )}

      <View
        h={height}
        backgroundColor={BG}
        br="$6"
        overflow="hidden"
        position="relative"
        onLayout={handleLayout}
        cursor={isWeb ? 'crosshair' : undefined}
        style={isWeb ? ({ touchAction: 'none', userSelect: 'none' } as object) : undefined}
        {...nativeResponderHandlers}
        {...webHandlers}
      >
        {worstBounds ? (
          <View
            pos="absolute"
            t={0}
            b={0}
            l={worstBounds.left}
            w={Math.max(worstBounds.right - worstBounds.left, 1)}
            backgroundColor={WORST_BG}
          />
        ) : null}

        {path && chartSize.width > 0 ? (
          <Svg
            width={chartSize.width}
            height={chartSize.height}
            style={{ position: 'absolute', top: 0, left: 0 }}
            pointerEvents="none">
            {worstBounds ? (
              <>
                <Line
                  x1={worstBounds.left}
                  y1={0}
                  x2={worstBounds.left}
                  y2={chartSize.height}
                  stroke={WORST_BORDER}
                  strokeWidth={1}
                  strokeDasharray="3,3"
                />
                <Line
                  x1={worstBounds.right}
                  y1={0}
                  x2={worstBounds.right}
                  y2={chartSize.height}
                  stroke={WORST_BORDER}
                  strokeWidth={1}
                  strokeDasharray="3,3"
                />
              </>
            ) : null}
            <AnimatedPath
              d={path}
              stroke={LINE}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeDasharray={revealLength}
              strokeDashoffset={revealLength}
              animatedProps={pathAnimatedProps}
            />
            {scrubPoint ? (
              <Line
                x1={scrubPoint.x}
                y1={0}
                x2={scrubPoint.x}
                y2={chartSize.height}
                stroke={LINE}
                strokeWidth={1}
                strokeDasharray="3,3"
                opacity={0.55}
              />
            ) : null}
          </Svg>
        ) : null}

        {scrubPoint ? (
          <>
            <View
              pos="absolute"
              l={scrubPoint.x - 4}
              t={scrubPoint.y - 4}
              w={8}
              h={8}
              br={4}
              backgroundColor={LINE}
              pointerEvents="none"
            />
            <View
              pos="absolute"
              l={tooltipLeft}
              t={tooltipTop}
              backgroundColor="white"
              br="$2"
              px="$2"
              py="$1"
              bw={1}
              boc="$color7"
              pointerEvents="none">
              <Text fos={11} col="$color10" fontWeight="600">
                {formatDate(scrubPoint.date)}
              </Text>
              <Text fos={12} col="$color12" fontWeight="600">
                {formatValue(scrubPoint.value)}
              </Text>
            </View>
          </>
        ) : null}
      </View>

      <XStack jc="space-between" px="$1">
        {axisLabels.map((p, i) => (
          <Text key={`${p.date}-${i}`} fos={12} col="$color11">
            {formatDate(p.date)}
          </Text>
        ))}
      </XStack>

      {!isDesktop ? (
        <XStack jc="center" mt="$2">
          <Radio
            variant="chip"
            size="small"
            layout="inline"
            value={duration}
            onValueChange={(v) => selectDuration(v as GraphDuration)}
            options={durations.map((d) => ({ value: d, label: d }))}
          />
        </XStack>
      ) : null}
    </YStack>
  );
}
