import { LegendList, type LegendListRef } from '@legendapp/list/react-native';
import { isWeb } from '@tamagui/constants';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { Text, View, XStack, YStack } from 'tamagui';

import { Sheet } from './sheet';

const triggerTickHaptic = () => {
  if (isWeb) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(8);
    }
    return;
  }
  Haptics.selectionAsync().catch(() => {});
};

const triggerConfirmHaptic = () => {
  if (isWeb) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }
    return;
  }
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

const ITEM_HEIGHT = 36;
const VISIBLE_COUNT = 7;
const PADDING = ITEM_HEIGHT * Math.floor(VISIBLE_COUNT / 2);

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();

const range = (start: number, end: number) => {
  const out: number[] = [];
  for (let i = start; i <= end; i++) out.push(i);
  return out;
};

type WheelItemProps<T extends string | number> = {
  item: T;
  index: number;
  scrollY: SharedValue<number>;
  align: 'left' | 'center' | 'right';
  format?: (item: T) => string;
};

function WheelItem<T extends string | number>({
  item,
  index,
  scrollY,
  align,
  format,
}: WheelItemProps<T>) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 3) * ITEM_HEIGHT,
      (index - 2) * ITEM_HEIGHT,
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
      (index + 2) * ITEM_HEIGHT,
      (index + 3) * ITEM_HEIGHT,
    ];
    const opacity = interpolate(
      scrollY.value,
      inputRange,
      [0.15, 0.3, 0.55, 1, 0.55, 0.3, 0.15],
      Extrapolation.CLAMP,
    );
    const scale = interpolate(
      scrollY.value,
      inputRange,
      [0.7, 0.8, 0.92, 1, 0.92, 0.8, 0.7],
      Extrapolation.CLAMP,
    );
    const rotateX = interpolate(
      scrollY.value,
      inputRange,
      [55, 40, 20, 0, -20, -40, -55],
      Extrapolation.CLAMP,
    );
    return {
      opacity,
      transform: [{ perspective: 800 }, { rotateX: `${rotateX}deg` }, { scale }],
    };
  });

  return (
    <Animated.View
      style={[
        { height: ITEM_HEIGHT, justifyContent: 'center' },
        animatedStyle,
      ]}
    >
      <Text
        fontSize={22}
        textAlign={align}
        color="#000"
        px={8}
        fontVariant={['tabular-nums']}
        numberOfLines={1}
      >
        {format ? format(item) : String(item)}
      </Text>
    </Animated.View>
  );
}

type WheelProps<T extends string | number> = {
  data: T[];
  selectedIndex: number;
  onChange: (index: number) => void;
  width?: number;
  align?: 'left' | 'center' | 'right';
  format?: (item: T) => string;
};

function Wheel<T extends string | number>({
  data,
  selectedIndex,
  onChange,
  width,
  align = 'center',
  format,
}: WheelProps<T>) {
  const listRef = useRef<LegendListRef>(null);
  const scrollY = useSharedValue(selectedIndex * ITEM_HEIGHT);
  const lastReportedIndex = useRef(selectedIndex);
  const lastTickIndex = useRef(selectedIndex);

  useEffect(() => {
    if (lastReportedIndex.current === selectedIndex) return;
    lastReportedIndex.current = selectedIndex;
    listRef.current?.scrollToOffset({
      offset: selectedIndex * ITEM_HEIGHT,
      animated: true,
    });
  }, [selectedIndex]);

  const snapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const snapToNearest = (y: number) => {
    const idx = Math.max(0, Math.min(data.length - 1, Math.round(y / ITEM_HEIGHT)));
    const target = idx * ITEM_HEIGHT;
    if (Math.abs(target - y) > 0.5) {
      listRef.current?.scrollToOffset({ offset: target, animated: true });
    }
    if (idx !== lastReportedIndex.current) {
      lastReportedIndex.current = idx;
      onChange(idx);
    }
  };

  const handleMomentumEnd = (e: { nativeEvent: { contentOffset: { y: number } } }) => {
    if (snapTimer.current) clearTimeout(snapTimer.current);
    snapToNearest(e.nativeEvent.contentOffset.y);
  };

  const handleScrollEndDrag = (e: { nativeEvent: { contentOffset: { y: number } } }) => {
    if (snapTimer.current) clearTimeout(snapTimer.current);
    const y = e.nativeEvent.contentOffset.y;
    snapTimer.current = setTimeout(() => snapToNearest(y), 120);
  };

  const handleScroll = (e: { nativeEvent: { contentOffset: { y: number } } }) => {
    const y = e.nativeEvent.contentOffset.y;
    scrollY.value = y;
    if (snapTimer.current) clearTimeout(snapTimer.current);
    const idx = Math.max(0, Math.min(data.length - 1, Math.round(y / ITEM_HEIGHT)));
    if (idx !== lastTickIndex.current) {
      lastTickIndex.current = idx;
      triggerTickHaptic();
    }
    snapTimer.current = setTimeout(() => snapToNearest(y), 140);
  };

  const spacer = <View height={PADDING} />;

  return (
    <View
      width={width}
      height={ITEM_HEIGHT * VISIBLE_COUNT}
      overflow={isWeb ? 'hidden' : undefined}
    >
      <LegendList
        ref={listRef as never}
        data={data}
        keyExtractor={(_: T, i: number) => String(i)}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        scrollEventThrottle={16}
        estimatedItemSize={ITEM_HEIGHT}
        estimatedHeaderSize={PADDING}
        recycleItems={false}
        initialScrollIndex={selectedIndex}
        ListHeaderComponent={spacer}
        ListFooterComponent={spacer}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumEnd}
        onScrollEndDrag={handleScrollEndDrag}
        style={isWeb ? ({ scrollbarWidth: 'none' } as object) : undefined}
        renderItem={({ item, index }: { item: T; index: number }) => (
          <WheelItem
            item={item}
            index={index}
            scrollY={scrollY}
            align={align}
            format={format}
          />
        )}
      />
    </View>
  );
}

export type DatePickerSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value?: Date;
  onChange: (date: Date) => void;
  minYear?: number;
  maxYear?: number;
};

export function DatePickerSheet({
  open,
  onOpenChange,
  value,
  onChange,
  minYear = 1900,
  maxYear = new Date().getFullYear(),
}: DatePickerSheetProps) {
  const initial = value ?? new Date(2000, 0, 1);
  const [day, setDay] = useState(initial.getDate());
  const [month, setMonth] = useState(initial.getMonth());
  const [year, setYear] = useState(initial.getFullYear());

  useEffect(() => {
    if (!open) return;
    const d = value ?? new Date(2000, 0, 1);
    setDay(d.getDate());
    setMonth(d.getMonth());
    setYear(d.getFullYear());
  }, [open, value]);

  const years = useMemo(() => range(minYear, maxYear), [minYear, maxYear]);
  const days = useMemo(() => range(1, daysInMonth(month, year)), [month, year]);

  useEffect(() => {
    const max = daysInMonth(month, year);
    if (day > max) setDay(max);
  }, [month, year, day]);

  const handleDone = () => {
    triggerConfirmHaptic();
    onChange(new Date(year, month, day));
    onOpenChange(false);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      snapPointsMode="fit"
      maxWidth={420}
      disableDrag
      showCloseButton={false}
    >
      <YStack px="$4" pt="$2" pb="$4" gap="$4" ai="center" w="100%">
        <YStack
          w="100%"
          maxWidth={360}
          h={ITEM_HEIGHT * VISIBLE_COUNT}
          position="relative"
        >
          <View
            position="absolute"
            left={0}
            right={0}
            top={PADDING}
            h={ITEM_HEIGHT}
            bg="$color3"
            br="$3"
            pointerEvents="none"
          />
          <XStack flex={1} ai="center" jc="space-between">
            <Wheel
              data={days}
              selectedIndex={day - 1}
              onChange={(i) => setDay(days[i])}
              width={70}
              align="right"
              format={(n) => String(n)}
            />
            <Wheel
              data={MONTHS}
              selectedIndex={month}
              onChange={(i) => setMonth(i)}
              width={140}
              align="left"
            />
            <Wheel
              data={years}
              selectedIndex={Math.max(0, years.indexOf(year))}
              onChange={(i) => setYear(years[i])}
              width={80}
              align="left"
              format={(n) => String(n)}
            />
          </XStack>
        </YStack>
        <YStack w="100%" maxWidth={360}>
          <View
            onPress={handleDone}
            cursor="pointer"
            bg="#000"
            br={999}
            py={16}
            ai="center"
            pressStyle={{ opacity: 0.85 }}
          >
            <Text col="white" fos={17} fontWeight="600">
              Done
            </Text>
          </View>
        </YStack>
      </YStack>
    </Sheet>
  );
}

export const formatDateDDMMYYYY = (d: Date) => {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

export const parseDateDDMMYYYY = (s: string): Date | undefined => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim());
  if (!m) return undefined;
  const dd = parseInt(m[1], 10);
  const mm = parseInt(m[2], 10) - 1;
  const yyyy = parseInt(m[3], 10);
  const d = new Date(yyyy, mm, dd);
  if (d.getFullYear() !== yyyy || d.getMonth() !== mm || d.getDate() !== dd) return undefined;
  return d;
};
