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
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Text, View, XStack, YStack, type ViewProps } from 'tamagui';

import { Radio } from './radio';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export type CumulativeGraphValue = { date: string; value: number };
export type CumulativeGraphDuration = '1M' | '3M' | '6M' | 'Max';

export type CumulativeGraphProps = Omit<ViewProps, 'children'> & {
  values: CumulativeGraphValue[];
  title?: string;
  duration?: CumulativeGraphDuration;
  defaultDuration?: CumulativeGraphDuration;
  onDurationChange?: (duration: CumulativeGraphDuration) => void;
  selectedDate?: string;
  defaultSelectedDate?: string;
  onSelectDate?: (date: string | undefined) => void;
  height?: number;
  gridLineCount?: number;
  yAxisWidth?: number;
  formatValue?: (value: number) => string;
  formatDate?: (date: string) => string;
  formatTooltipDate?: (date: string) => string;
  durations?: CumulativeGraphDuration[];
};

type Point = { date: string; value: number; x: number; y: number };

const DEFAULT_DURATIONS: CumulativeGraphDuration[] = ['1M', '3M', '6M', 'Max'];
const LINE_COLOR = '#16A34A';
const GRID_COLOR = '#D1D5DB';
const Y_LABEL_COLOR = '#9CA3AF';
const X_LABEL_COLOR = '#111827';

const filterByDuration = (
  values: CumulativeGraphValue[],
  duration: CumulativeGraphDuration
): CumulativeGraphValue[] => {
  if (duration === 'Max' || values.length === 0) return values;
  const last = dayjs(values[values.length - 1].date);
  const months = duration === '1M' ? 1 : duration === '3M' ? 3 : 6;
  const cutoff = last.subtract(months, 'month');
  return values.filter((v) => !dayjs(v.date).isBefore(cutoff));
};

const buildPath = (
  values: CumulativeGraphValue[],
  width: number,
  height: number,
  paddingY: number
): { path: string; points: Point[]; min: number; max: number } => {
  if (values.length === 0 || width === 0 || height === 0) {
    return { path: '', points: [], min: 0, max: 0 };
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
    return { path: `M ${points[0].x} ${points[0].y}`, points, min, max };
  }

  const tension = 0.2;
  const segments: string[] = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`];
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

  return { path: segments.join(' '), points, min, max };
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

const defaultFormatValue = (v: number) => `₹${Math.round(v)}`;

const defaultFormatDate = (d: string) => {
  const parsed = dayjs(d);
  return parsed.isValid() ? parsed.format('MMM') : d;
};

const defaultFormatTooltipDate = (d: string) => {
  const parsed = dayjs(d);
  return parsed.isValid() ? parsed.format('DD MMM YYYY') : d;
};

export function CumulativeGraph({
  values,
  title = 'Cumulative Performance Basis 1 Lot / Trade',
  duration: durationProp,
  defaultDuration = 'Max',
  onDurationChange,
  selectedDate: selectedProp,
  defaultSelectedDate,
  onSelectDate,
  height = 220,
  gridLineCount = 3,
  yAxisWidth = 56,
  formatValue = defaultFormatValue,
  formatDate = defaultFormatDate,
  formatTooltipDate = defaultFormatTooltipDate,
  durations = DEFAULT_DURATIONS,
  ...rest
}: CumulativeGraphProps) {
  const [internalDuration, setInternalDuration] =
    useState<CumulativeGraphDuration>(defaultDuration);
  const isControlled = durationProp !== undefined;
  const duration = isControlled ? durationProp : internalDuration;

  const [internalSelected, setInternalSelected] = useState<string | undefined>(defaultSelectedDate);
  const isControlledSelected = selectedProp !== undefined;
  const selectedDate = isControlledSelected ? selectedProp : internalSelected;

  const selectDuration = (d: CumulativeGraphDuration) => {
    if (!isControlled) setInternalDuration(d);
    onDurationChange?.(d);
  };

  const selectDate = (d: string) => {
    if (!isControlledSelected) setInternalSelected(d);
    onSelectDate?.(d);
  };

  const clearSelected = () => {
    if (!isControlledSelected) setInternalSelected(undefined);
    onSelectDate?.(undefined);
  };

  const filteredValues = useMemo(() => filterByDuration(values, duration), [values, duration]);

  const [chartSize, setChartSize] = useState({ width: 0, height: 0 });
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height: h } = event.nativeEvent.layout;
    setChartSize((prev) =>
      prev.width === width && prev.height === h ? prev : { width, height: h }
    );
  };

  const paddingY = 12;
  const { path, points, min, max } = useMemo(
    () => buildPath(filteredValues, chartSize.width, chartSize.height, paddingY),
    [filteredValues, chartSize]
  );

  const gridValues = useMemo(() => {
    const count = Math.max(2, gridLineCount);
    if (max === min) return [max];
    const result: number[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      result.push(max - t * (max - min));
    }
    return result;
  }, [min, max, gridLineCount]);

  const usableHeight = Math.max(chartSize.height - paddingY * 2, 1);
  const valueToY = (v: number) => {
    const range = max - min || 1;
    return paddingY + (1 - (v - min) / range) * usableHeight;
  };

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

  const axisLabels = useMemo(() => pickAxisLabels(points, 5), [points]);

  const findNearestPoint = (x: number): Point | null => {
    if (points.length === 0) return null;
    let nearest: Point | null = null;
    let nearestDist = Infinity;
    for (const p of points) {
      const d = Math.abs(p.x - x);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = p;
      }
    }
    return nearest;
  };

  const handleResponderMove = (e: GestureResponderEvent) => {
    const p = findNearestPoint(e.nativeEvent.locationX);
    if (p && p.date !== selectedDate) selectDate(p.date);
  };

  const updateFromClientX = (target: HTMLElement, clientX: number) => {
    if (!target?.getBoundingClientRect) return;
    const rect = target.getBoundingClientRect();
    const p = findNearestPoint(clientX - rect.left);
    if (p && p.date !== selectedDate) selectDate(p.date);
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
    if (!e.pointerType || e.pointerType !== 'mouse') clearSelected();
  };

  const handlePointerLeave = (e: any) => {
    if (!e.pointerType || e.pointerType === 'mouse') clearSelected();
  };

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
        onResponderRelease: clearSelected,
        onResponderTerminate: clearSelected,
        onResponderTerminationRequest: () => false,
      }
    : {};

  const selectedPoint = selectedDate ? (points.find((p) => p.date === selectedDate) ?? null) : null;

  return (
    <YStack
      borderWidth={1}
      borderColor="$color6"
      borderRadius="$6"
      backgroundColor="white"
      padding="$5"
      gap="$4"
      {...rest}>
      <XStack ai="center" jc="center" gap="$2">
        <View width={16} height={2} backgroundColor={LINE_COLOR} br={1} />
        <Text fontSize={13} color="$color12">
          {title}
        </Text>
      </XStack>

      <YStack gap="$2">
        <XStack height={height}>
          <View
            flex={1}
            position="relative"
            onLayout={handleLayout}
            cursor="pointer"
            style={isWeb ? ({ touchAction: 'none', userSelect: 'none' } as object) : undefined}
            {...nativeResponderHandlers}
            {...webHandlers}>
            {chartSize.width > 0 ? (
              <Svg
                width={chartSize.width}
                height={chartSize.height}
                style={{ position: 'absolute', top: 0, left: 0 }}
                pointerEvents="none">
                {gridValues.map((gv, i) => {
                  const y = valueToY(gv);
                  return (
                    <Line
                      key={`grid-${i}`}
                      x1={0}
                      y1={y}
                      x2={chartSize.width}
                      y2={y}
                      stroke={GRID_COLOR}
                      strokeWidth={1}
                      strokeDasharray="4,4"
                    />
                  );
                })}
                {path ? (
                  <AnimatedPath
                    d={path}
                    stroke={LINE_COLOR}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    strokeDasharray={revealLength}
                    strokeDashoffset={revealLength}
                    animatedProps={pathAnimatedProps}
                  />
                ) : null}
                {selectedPoint ? (
                  <>
                    <Line
                      x1={selectedPoint.x}
                      y1={paddingY}
                      x2={selectedPoint.x}
                      y2={chartSize.height - paddingY}
                      stroke={LINE_COLOR}
                      strokeWidth={1}
                      strokeDasharray="3,3"
                      opacity={0.6}
                    />
                    <Circle
                      cx={selectedPoint.x}
                      cy={selectedPoint.y}
                      r={5}
                      fill="white"
                      stroke={LINE_COLOR}
                      strokeWidth={2}
                    />
                  </>
                ) : null}
              </Svg>
            ) : null}

            {selectedPoint
              ? (() => {
                  const tooltipWidth = 110;
                  const tooltipHeight = 44;
                  const gap = 12;
                  const fitsRight = selectedPoint.x + gap + tooltipWidth <= chartSize.width - 4;
                  const left = fitsRight
                    ? selectedPoint.x + gap
                    : Math.max(4, selectedPoint.x - gap - tooltipWidth);
                  const top = Math.max(
                    4,
                    Math.min(
                      selectedPoint.y - tooltipHeight / 2,
                      chartSize.height - tooltipHeight - 4
                    )
                  );
                  return (
                    <View
                      position="absolute"
                      left={left}
                      top={top}
                      w={tooltipWidth}
                      pointerEvents="none">
                      <YStack
                        bg="white"
                        br="$3"
                        px="$2"
                        py="$1"
                        ai="center"
                        gap={1}
                        bw={1}
                        boc="$color7">
                        <Text fos={13} fontWeight="700" col="$color12">
                          {formatValue(selectedPoint.value)}
                        </Text>
                        <Text fos={10} col="$color11">
                          {formatTooltipDate(selectedPoint.date)}
                        </Text>
                      </YStack>
                    </View>
                  );
                })()
              : null}
          </View>

          <YStack width={yAxisWidth} pl="$2" position="relative">
            {gridValues.map((gv, i) => {
              const y = valueToY(gv);
              return (
                <Text
                  key={`label-${i}`}
                  position="absolute"
                  left={8}
                  top={y - 9}
                  fontSize={13}
                  color={Y_LABEL_COLOR}>
                  {formatValue(gv)}
                </Text>
              );
            })}
          </YStack>
        </XStack>

        <XStack jc="space-between" pr={yAxisWidth}>
          {axisLabels.map((p, i) => (
            <Text key={`${p.date}-${i}`} fontSize={13} color={X_LABEL_COLOR}>
              {formatDate(p.date)}
            </Text>
          ))}
        </XStack>
      </YStack>

      <XStack jc="center">
        <Radio
          variant="chip"
          size="small"
          layout="inline"
          value={duration}
          onValueChange={(v) => selectDuration(v as CumulativeGraphDuration)}
          options={durations.map((d) => ({ value: d, label: d }))}
        />
      </XStack>
    </YStack>
  );
}
