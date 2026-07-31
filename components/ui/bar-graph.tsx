import { isWeb } from '@tamagui/constants';
import { Calendar, Info } from '@tamagui/lucide-icons-2';
import dayjs from 'dayjs';
import { useId, useMemo, useState } from 'react';
import type { GestureResponderEvent, LayoutChangeEvent } from 'react-native';
import Svg, { Defs, Line, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';
import { Text, View, XStack, YStack, type ViewProps } from 'tamagui';

import useUI from '@/hooks/use-ui';
import { Radio } from './radio';
import { Vr } from './typography';

export type BarGraphValue = { date: string; value: number };
export type BarGraphDuration = '1Y' | '3Y' | 'Max';

export type BarGraphSuperMonth = {
  date: string;
  value: number;
  label?: string;
};

export type BarGraphRecovery = {
  from: string;
  to: string;
  label?: string;
};

export type BarGraphProps = Omit<ViewProps, 'children'> & {
  values: BarGraphValue[];
  superMonth?: BarGraphSuperMonth;
  recoveryRange?: BarGraphRecovery;
  selectedDate?: string;
  defaultSelectedDate?: string;
  onSelectDate?: (date: string) => void;
  duration?: BarGraphDuration;
  defaultDuration?: BarGraphDuration;
  onDurationChange?: (duration: BarGraphDuration) => void;
  averagePayout?: number;
  payoutMonths?: { current: number; total: number };
  instruction?: string;
  footnote?: string;
  height?: number;
  durations?: BarGraphDuration[];
  formatValue?: (value: number) => string;
  formatHeaderDate?: (date: string) => string;
  formatShortValue?: (value: number) => string;
  recoveryLegendLabel?: string;
  averagePayoutLabel?: string;
  payoutMonthsLabel?: string;
};

const DEFAULT_DURATIONS: BarGraphDuration[] = ['1Y', '3Y', 'Max'];

const GREEN = '#16A34A';
const GREEN_DARK = '#15803D';
const ORANGE = '#EA580C';
const SUPER_GRADIENT_FALLBACK = '#C05D1F';
const RECOVERY_BG = '#EFEFEF';
const RECOVERY_BORDER = '#9CA3AF';
const MUTED = '#6B7280';

const defaultFormatValue = (v: number) => '₹ ' + v.toLocaleString('en-IN');

const defaultFormatHeaderDate = (date: string) => {
  const parsed = dayjs(date);
  return parsed.isValid() ? parsed.format("MMM 'YY") : date;
};

const defaultFormatShortValue = (v: number) => {
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (v >= 1000) return Math.round(v / 1000) + 'K';
  return String(v);
};

const filterByDuration = (
  values: BarGraphValue[],
  duration: BarGraphDuration
): BarGraphValue[] => {
  if (duration === 'Max' || values.length === 0) {
    return values;
  }
  let last = dayjs(values[0].date);
  for (const v of values) {
    const d = dayjs(v.date);
    if (d.isValid() && d.isAfter(last)) last = d;
  }
  const years = duration === '1Y' ? 1 : 3;
  const cutoff = last.subtract(years, 'year');
  return values.filter((v) => {
    const d = dayjs(v.date);
    return d.isValid() && !d.isBefore(cutoff);
  });
};

const getRecoveryRange = (values: BarGraphValue[]): BarGraphRecovery | undefined => {
  const sortedValues = [...values]
    .filter((value) => dayjs(value.date).isValid())
    .sort((left, right) => dayjs(left.date).valueOf() - dayjs(right.date).valueOf());
  let runStart: string | undefined;
  let runLength = 0;
  let previousMonth: dayjs.Dayjs | undefined;
  let longestRange: (BarGraphRecovery & { length: number }) | undefined;

  for (const value of sortedValues) {
    const month = dayjs(value.date).startOf('month');
    const continuesRun =
      value.value === 0 && runLength > 0 && month.diff(previousMonth, 'month') === 1;

    if (value.value === 0) {
      if (!continuesRun) {
        runStart = value.date;
        runLength = 0;
      }
      runLength += 1;

      if (runLength >= 2 && (!longestRange || runLength > longestRange.length)) {
        longestRange = {
          from: runStart ?? value.date,
          to: value.date,
          label: `${runLength} M`,
          length: runLength,
        };
      }
    } else {
      runStart = undefined;
      runLength = 0;
    }

    previousMonth = month;
  }

  return longestRange;
};

type Bar = {
  date: string;
  value: number;
  x: number;
  w: number;
  y: number;
  h: number;
  cx: number;
  isSuper?: boolean;
};

export function BarGraph({
  values,
  superMonth,
  recoveryRange,
  selectedDate: selectedProp,
  defaultSelectedDate,
  onSelectDate,
  duration: durationProp,
  defaultDuration = 'Max',
  onDurationChange,
  averagePayout,
  payoutMonths,
  instruction = 'Click a timeline bar to view the Monthly Payout Order performance for that month.',
  footnote = 'Average monthly payout is based on xyz..',
  height = 200,
  durations = DEFAULT_DURATIONS,
  formatValue = defaultFormatValue,
  formatHeaderDate = defaultFormatHeaderDate,
  formatShortValue = defaultFormatShortValue,
  recoveryLegendLabel = 'Max Recovery Months',
  averagePayoutLabel = 'Avg. monthly payout',
  payoutMonthsLabel = 'No. of payout months',
  ...rest
}: BarGraphProps) {
  const [internalDuration, setInternalDuration] = useState<BarGraphDuration>(defaultDuration);
  const superGradientId = useId().replace(/:/g, '');
  const isControlledDuration = durationProp !== undefined;
  const duration = isControlledDuration ? durationProp : internalDuration;

  const [internalSelected, setInternalSelected] = useState<string | undefined>(defaultSelectedDate);
  const isControlledSelected = selectedProp !== undefined;
  const selectedDate = isControlledSelected ? selectedProp : internalSelected;
  const [showSuperMonthTooltip, setShowSuperMonthTooltip] = useState(false);

  const selectDuration = (d: BarGraphDuration) => {
    if (!isControlledDuration) setInternalDuration(d);
    onDurationChange?.(d);
  };

  const selectDate = (d: string) => {
    if (!isControlledSelected) setInternalSelected(d);
    onSelectDate?.(d);
  };

  const filteredValues = useMemo(
    () => filterByDuration(values, duration),
    [values, duration]
  );

  const visibleRecoveryRange = useMemo(
    () => recoveryRange ?? getRecoveryRange(filteredValues),
    [filteredValues, recoveryRange]
  );

  const positiveFilteredValues = useMemo(
    () => filteredValues.filter((value) => value.value > 0),
    [filteredValues]
  );

  const filteredSuper = useMemo(
    () =>
      superMonth && filteredValues.some((value) => value.date === superMonth.date)
        ? superMonth
        : positiveFilteredValues.reduce<BarGraphSuperMonth | undefined>(
            (best, value) => (!best || value.value > best.value ? value : best),
            undefined
          ),
    [filteredValues, positiveFilteredValues, superMonth]
  );

  const visibleAveragePayout = useMemo(
    () =>
      averagePayout ??
      (positiveFilteredValues.length > 0
        ? Math.round(
            positiveFilteredValues.reduce((sum, value) => sum + value.value, 0) /
              positiveFilteredValues.length
          )
        : undefined),
    [averagePayout, positiveFilteredValues]
  );

  const visiblePayoutMonths = useMemo(
    () =>
      payoutMonths ?? {
        current: positiveFilteredValues.length,
        total: filteredValues.length,
      },
    [filteredValues.length, payoutMonths, positiveFilteredValues.length]
  );

  const [chartSize, setChartSize] = useState({ width: 0, height: 0 });
  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height: h } = e.nativeEvent.layout;
    setChartSize((prev) =>
      prev.width === width && prev.height === h ? prev : { width, height: h }
    );
  };

  const X_AXIS_HEIGHT = 22;
  const TOP_PAD = 28;

  const layout = useMemo(() => {
    if (filteredValues.length === 0 || chartSize.width === 0) {
      return {
        bars: [] as Bar[],
        axisTicks: [] as { date: string; x: number }[],
        recoveryBounds: null as { left: number; right: number } | null,
        usableHeight: 0,
      };
    }

    const allDates = filteredValues.map((v) => dayjs(v.date));
    if (filteredSuper) allDates.push(dayjs(filteredSuper.date));
    const minMonth = allDates
      .filter((d) => d.isValid())
      .reduce((acc, d) => (d.isBefore(acc) ? d : acc), allDates[0])
      .startOf('month');
    let maxMonth = allDates
      .filter((d) => d.isValid())
      .reduce((acc, d) => (d.isAfter(acc) ? d : acc), allDates[0])
      .startOf('month');

    if (visibleRecoveryRange) {
      const rTo = dayjs(visibleRecoveryRange.to).startOf('month');
      if (rTo.isValid() && rTo.isAfter(maxMonth)) maxMonth = rTo;
    }

    const monthSpan = Math.max(maxMonth.diff(minMonth, 'month') + 1, 1);
    const usableHeight = Math.max(chartSize.height - X_AXIS_HEIGHT - TOP_PAD, 1);
    const allValues = filteredValues.map((v) => v.value);
    if (filteredSuper) allValues.push(filteredSuper.value);
    const maxValue = Math.max(...allValues, 1);

    const stepX = chartSize.width / monthSpan;
    const barWidth = Math.max(stepX * 0.6, 2);

    const bars: Bar[] = filteredValues.map((v) => {
      const d = dayjs(v.date).startOf('month');
      const monthIdx = d.diff(minMonth, 'month');
      const scaledHeight = (Math.max(v.value, 0) / maxValue) * usableHeight;
      const h = v.value > 0 ? Math.max(scaledHeight, 2) : 0;
      const x = monthIdx * stepX + (stepX - barWidth) / 2;
      return {
        date: v.date,
        value: v.value,
        x,
        w: barWidth,
        y: TOP_PAD + (usableHeight - h),
        h,
        cx: x + barWidth / 2,
      };
    });

    if (filteredSuper) {
      const d = dayjs(filteredSuper.date).startOf('month');
      const monthIdx = d.diff(minMonth, 'month');
      const scaledHeight = (Math.max(filteredSuper.value, 0) / maxValue) * usableHeight;
      const h = filteredSuper.value > 0 ? Math.max(scaledHeight, 2) : 0;
      const x = monthIdx * stepX + (stepX - barWidth) / 2;
      bars.push({
        date: filteredSuper.date,
        value: filteredSuper.value,
        x,
        w: barWidth,
        y: TOP_PAD + (usableHeight - h),
        h,
        cx: x + barWidth / 2,
        isSuper: true,
      });
    }

    const axisTicks: { date: string; x: number }[] = [];
    const regularBars = bars.filter((bar) => !bar.isSuper);
    const tickCount = Math.min(5, regularBars.length);
    for (let index = 0; index < tickCount; index++) {
      const barIndex =
        tickCount === 1 ? 0 : Math.round((index * (regularBars.length - 1)) / (tickCount - 1));
      const bar = regularBars[barIndex];
      axisTicks.push({ date: bar.date, x: bar.cx });
    }

    let recoveryBounds: { left: number; right: number } | null = null;
    if (visibleRecoveryRange) {
      const from = dayjs(visibleRecoveryRange.from).startOf('month');
      const to = dayjs(visibleRecoveryRange.to).startOf('month');
      if (from.isValid() && to.isValid() && !from.isAfter(maxMonth) && !to.isBefore(minMonth)) {
        const fromClamped = from.isBefore(minMonth) ? minMonth : from;
        const toClamped = to.isAfter(maxMonth) ? maxMonth : to;
        const fromIdx = fromClamped.diff(minMonth, 'month');
        const toIdx = toClamped.diff(minMonth, 'month');
        recoveryBounds = {
          left: fromIdx * stepX,
          right: (toIdx + 1) * stepX,
        };
      }
    }

    return { bars, axisTicks, recoveryBounds, usableHeight };
  }, [filteredValues, filteredSuper, visibleRecoveryRange, chartSize]);

  const findNearestBar = (x: number): Bar | null => {
    if (layout.bars.length === 0) return null;
    let nearest: Bar | null = null;
    let nearestDist = Infinity;
    for (const bar of layout.bars) {
      const d = Math.abs(bar.cx - x);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = bar;
      }
    }
    return nearest;
  };

  const handleResponderMove = (e: GestureResponderEvent) => {
    const bar = findNearestBar(e.nativeEvent.locationX);
    if (bar && bar.date !== selectedDate) selectDate(bar.date);
  };

  const updateFromClientX = (target: HTMLElement, clientX: number) => {
    if (!target?.getBoundingClientRect) return;
    const rect = target.getBoundingClientRect();
    const bar = findNearestBar(clientX - rect.left);
    if (bar && bar.date !== selectedDate) selectDate(bar.date);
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

  const webHandlers = isWeb
    ? {
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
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
        onResponderRelease: handleResponderMove,
        onResponderTerminationRequest: () => false,
      }
    : {};

  const selectedBar = layout.bars.find((b) => b.date === selectedDate);
  const headerBar = selectedBar ?? layout.bars[Math.floor(layout.bars.length / 2)];

  const superBar = layout.bars.find((b) => b.isSuper);
  const { isDesktop } = useUI();

  const legendAndDuration = (
    <XStack ai="center" jc="space-between" gap="$3">
      {visibleRecoveryRange ? (
        <XStack ai="center" gap="$2" flex={1}>
          <View
            w={20}
            h={14}
            br={2}
            backgroundColor={RECOVERY_BG}
            borderWidth={1}
            borderColor={RECOVERY_BORDER}
            borderStyle="dashed"
          />
          <Text fos={13} col="$color12">
            {recoveryLegendLabel}
          </Text>
        </XStack>
      ) : (
        <View flex={1} />
      )}
      {visibleRecoveryRange ? <Vr mx="$2" /> : null}
      <Radio
        variant="chip"
        size="small"
        layout="inline"
        value={duration}
        onValueChange={(v) => selectDuration(v as BarGraphDuration)}
        options={durations.map((d) => ({ value: d, label: d }))}
      />
    </XStack>
  );

  return (
    <YStack gap="$3" bw={1} boc="$color6" br="$6" bg="$color1" p="$4" {...rest}>
      {isDesktop ? legendAndDuration : null}

      {instruction ? (
        <Text fos={13} col={MUTED} ta="center" px="$3" lh={18}>
          {instruction}
        </Text>
      ) : null}

      {headerBar ? (
        <XStack jc="center" ai="center" gap="$2">
          <Calendar size={16} color={GREEN_DARK} />
          <Text fos={16} fontWeight="600" col={GREEN_DARK}>
            {formatHeaderDate(headerBar.date)}
          </Text>
          <Text fos={16} col={GREEN_DARK}>
            :
          </Text>
          <Text fos={16} fontWeight="700" col={GREEN_DARK}>
            {formatValue(headerBar.value)}
          </Text>
        </XStack>
      ) : null}

      <View
        h={height}
        onLayout={handleLayout}
        pos="relative"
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
            <Defs>
              <LinearGradient id={superGradientId} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#F39F58" />
                <Stop offset="7.55%" stopColor="#C05D1F" />
                <Stop offset="13.4%" stopColor="#D77834" />
                <Stop offset="46.43%" stopColor="#CF6D2C" />
                <Stop offset="90.57%" stopColor="#943C0F" />
                <Stop offset="100%" stopColor="#B5541B" />
              </LinearGradient>
            </Defs>

            {layout.recoveryBounds ? (
              <>
                <Rect
                  x={layout.recoveryBounds.left}
                  y={TOP_PAD}
                  width={layout.recoveryBounds.right - layout.recoveryBounds.left}
                  height={layout.usableHeight}
                  fill={RECOVERY_BG}
                />
                <Line
                  x1={layout.recoveryBounds.left}
                  y1={TOP_PAD}
                  x2={layout.recoveryBounds.left}
                  y2={TOP_PAD + layout.usableHeight}
                  stroke={RECOVERY_BORDER}
                  strokeWidth={1}
                  strokeDasharray="3,3"
                />
                <Line
                  x1={layout.recoveryBounds.right}
                  y1={TOP_PAD}
                  x2={layout.recoveryBounds.right}
                  y2={TOP_PAD + layout.usableHeight}
                  stroke={RECOVERY_BORDER}
                  strokeWidth={1}
                  strokeDasharray="3,3"
                />
              </>
            ) : null}

            {layout.bars.map((bar) => {
              const isSelected = bar.date === selectedDate;
              const fill = bar.isSuper
                ? `url(#${superGradientId})`
                : isSelected
                  ? GREEN_DARK
                  : GREEN;
              return (
                <Rect
                  key={`${bar.date}-${bar.isSuper ? 's' : 'b'}`}
                  x={bar.x}
                  y={bar.y}
                  width={bar.w}
                  height={bar.h}
                  rx={1.5}
                  ry={1.5}
                  fill={fill}
                />
              );
            })}
          </Svg>
        ) : null}

        {layout.recoveryBounds && visibleRecoveryRange ? (
          <View
            pos="absolute"
            l={(layout.recoveryBounds.left + layout.recoveryBounds.right) / 2 - 40}
            t={6}
            w={80}
            ai="center"
            pointerEvents="none">
            <Text fos={11} col="$color12" fontWeight="600" numberOfLines={1}>
              {visibleRecoveryRange.label ?? '2 M'}
            </Text>
          </View>
        ) : null}

        {superBar && filteredSuper ? (
          <YStack
            pos="absolute"
            l={superBar.cx - 45}
            t={Math.max(superBar.y - 22, 0)}
            w={90}
            ai="center"
            gap={2}
            pointerEvents="none">
            <Text fos={11} fontWeight="600" col="$color12" numberOfLines={1} lh={12}>
              Super Month
            </Text>
            <Svg width={8} height={6}>
              <Polygon points="0,0 8,0 4,6" fill={SUPER_GRADIENT_FALLBACK} />
            </Svg>
          </YStack>
        ) : null}

        {layout.axisTicks.map((tick) => (
          <Text
            key={tick.date}
            pos="absolute"
            l={Math.min(Math.max(tick.x - 25, 0), Math.max(chartSize.width - 50, 0))}
            b={2}
            w={50}
            ta="center"
            fos={11}
            col={MUTED}
            pointerEvents="none">
            {dayjs(tick.date).format(duration === '1Y' ? 'MMM' : 'MMM YY')}
          </Text>
        ))}
      </View>

      <XStack w="100%">
        <YStack
          flex={1}
          flexBasis={0}
          minWidth={0}
          ai="center"
          jc="flex-start"
          py="$3"
          gap={8}>
          <YStack w="100%" ai="center" jc="center">
            {visibleAveragePayout != null ? (
              <Text fos={15} lh={18} fontWeight="700" col={GREEN_DARK} ta="center">
                {formatValue(visibleAveragePayout)}
              </Text>
            ) : (
              <Text fos={15} lh={18} fontWeight="700" col={GREEN_DARK} ta="center">
                —
              </Text>
            )}
          </YStack>
          <Text fos={11} lh={16} col={MUTED} ta="center">
            {averagePayoutLabel}
          </Text>
        </YStack>
        <Vr h={32} alignSelf="center" />

        <YStack
          flex={1}
          flexBasis={0}
          minWidth={0}
          ai="center"
          jc="flex-start"
          py="$3"
          gap={8}>
          <YStack w="100%" ai="center" jc="center">
            {visiblePayoutMonths ? (
              <Text fos={15} lh={18} fontWeight="700" col={GREEN_DARK} ta="center">
                {visiblePayoutMonths.current}/{visiblePayoutMonths.total}
              </Text>
            ) : (
              <Text fos={15} lh={18} fontWeight="700" col={GREEN_DARK} ta="center">
                —
              </Text>
            )}
          </YStack>
          <Text fos={11} lh={16} col={MUTED} ta="center">
            {payoutMonthsLabel}
          </Text>
        </YStack>
        {filteredSuper ? <Vr h={32} alignSelf="center" /> : null}

        {filteredSuper ? (
          <YStack
            flex={1}
            flexBasis={0}
            minWidth={0}
            ai="center"
            jc="flex-start"
            py="$3"
            gap={8}>
            <YStack w="100%" ai="center" jc="center">
              <Text fos={15} lh={18} fontWeight="700" col={ORANGE} ta="center">
                {dayjs(filteredSuper.date).format('MMM YY')} :{' '}
                {formatShortValue(filteredSuper.value)}
              </Text>
            </YStack>
            <XStack
              w="100%"
              ai="center"
              jc="center"
              gap={4}
              pos="relative"
              cursor="pointer"
              accessibilityRole="button"
              accessibilityLabel="Highest Payout Month"
              onPress={() => setShowSuperMonthTooltip((visible) => !visible)}
              onHoverIn={() => setShowSuperMonthTooltip(true)}
              onHoverOut={() => setShowSuperMonthTooltip(false)}>
              <Text fos={11} lh={16} col={MUTED} ta="center">
                {filteredSuper.label ?? 'Super Month'}
              </Text>
              <Info size={11} color={MUTED} />
              {showSuperMonthTooltip ? (
                <View
                  pos="absolute"
                  b={22}
                  w={136}
                  bg="$color12"
                  br="$2"
                  px="$2"
                  py="$1"
                  zIndex={10}
                  pointerEvents="none">
                  <Text fos={11} lh={15} color="$color1" ta="center">
                    Highest Payout Month
                  </Text>
                </View>
              ) : null}
            </XStack>
          </YStack>
        ) : null}
      </XStack>

      {!isDesktop ? legendAndDuration : null}

      {footnote ? (
        <Text fos={12} col={MUTED} ta="center" px="$3">
          {footnote}
        </Text>
      ) : null}
    </YStack>
  );
}
