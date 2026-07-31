import useChartPath from '@/hooks/use-chart-path';
import useQuery from '@/hooks/use-query';
import useResponsiveness from '@/hooks/use-responsiveness';
import { useStock } from '@/store/stock';
import { ChartResponse } from '@/types/charts.types';
import { generateAPIUrl } from '@/utils/ai';
import dayjs from 'dayjs';
import { Link } from 'expo-router';
import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Text, View, XStack, YStack } from 'tamagui';

const AnimatedPath = Animated.createAnimatedComponent(Path);

type ChartPoint = {
  date: string;
  x: number;
};

const getMonthGridLines = (points: ChartPoint[], width: number) => {
  const dates = points
    .map((point) => dayjs(point.date))
    .filter((date) => date.isValid())
    .sort((a, b) => a.valueOf() - b.valueOf());

  if (dates.length === 0) return [];

  const start = dates[0];
  const end = dates[dates.length - 1];
  const timeRange = end.valueOf() - start.valueOf() || 1;
  const lines: number[] = [];
  let month = start.startOf('month').add(1, 'month');

  while (month.isBefore(end)) {
    lines.push(((month.valueOf() - start.valueOf()) / timeRange) * width);
    month = month.add(1, 'month');
  }

  return lines;
};

export const Chart = ({ metric }: { metric: string }) => {
  const { symbol } = useStock();
  const { data } = useQuery<ChartResponse>({
    url: generateAPIUrl(
      `/api/stock/chart?metric=${encodeURIComponent(metric)}&symbol=${encodeURIComponent(symbol ?? '')}`
    ),
  });
  const { desktop } = useResponsiveness();
  const { path, points, chartSize, handleLayout } = useChartPath(data?.datasets?.[0]?.values);
  const monthGridLines = getMonthGridLines(points, chartSize.width);
  const lineProgress = useSharedValue(1);
  const lineLength = points.reduce((length, point, index) => {
    if (index === 0) return length;

    const previous = points[index - 1];
    return length + Math.hypot(point.x - previous.x, point.y - previous.y);
  }, 0);
  const revealLength = lineLength * 1.25;

  useEffect(() => {
    if (!path || revealLength <= 0) return;

    lineProgress.value = 1;
    lineProgress.value = withTiming(0, {
      duration: 1600,
      easing: Easing.out(Easing.cubic),
    });
  }, [lineProgress, path, revealLength]);

  const pathAnimatedProps = useAnimatedProps(() => ({
    strokeDashoffset: revealLength * lineProgress.value,
  }));

  return (
    <Link asChild href={`/stock/${symbol}/chart?metric=${encodeURIComponent(metric)}`}>
      <YStack
        bw={1}
        boc="$color8"
        br="$4"
        p="$2"
        gap="$2"
        m="$2.5"
        boxShadow="0 0 0 5px rgba(0,0,0,0.05)">
        <Text
          fos={desktop('$8', '$6')}
          tt="lowercase"
          style={{ fontFamily: 'PlayfairDisplayBold' }}>
          {metric} Chart
        </Text>

        <View h={desktop('$14', '$11')} aspectRatio={4 / 3} pos="relative" onLayout={handleLayout}>
          {monthGridLines.map((x) => (
            <View key={x} pos="absolute" l={x} b={0} h="100%" w={0.75} bg="$color6">
              <View h={4} w="100%" bg="black" mt="auto" />
            </View>
          ))}
          {monthGridLines.length === 0 ? (
            <XStack pos="absolute" b={0} h="100%" w="100%" jc="space-between">
              {new Array(12).fill(0).map((_, index) => (
                <View key={index} h="100%" w={0.75} bg="$color6">
                  <View h={4} w="100%" bg="black" mt="auto" />
                </View>
              ))}
            </XStack>
          ) : null}
          {path ? (
            <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
              <AnimatedPath
                d={path}
                stroke="black"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeDasharray={revealLength}
                strokeDashoffset={revealLength}
                fill="none"
                animatedProps={pathAnimatedProps}
              />
            </Svg>
          ) : null}
        </View>
      </YStack>
    </Link>
  );
};
