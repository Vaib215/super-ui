import useResponsiveness from '@/hooks/use-responsiveness';
import { ChevronRight, TrendingDown, TrendingUp } from '@tamagui/lucide-icons-2';
import dayjs from 'dayjs';
import Svg, { Circle as SvgCircle, Path } from 'react-native-svg';
import { Button, Circle, Text, View, XStack, YStack } from 'tamagui';

export type StockNewsAnalysis = {
  title?: string;
  shortSummary?: string;
  longSummary?: string;
  bulletPoints?: string[];
  source?: string;
  publishedAt: string | number | Date;
  impactDirection: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  impactScale: 'LOW' | 'MEDIUM' | 'HIGH';
};

const Gauge = ({ color, scale }: { color: string; scale: 'LOW' | 'MEDIUM' | 'HIGH' }) => {
  const angleByScale = scale === 'LOW' ? -65 : scale === 'HIGH' ? 65 : 0;
  const radius = 22;
  const cx = 30;
  const cy = 32;
  const startX = cx - radius;
  const startY = cy;
  const endX = cx + radius;
  const endY = cy;
  const needleAngle = (angleByScale - 90) * (Math.PI / 180);
  const needleLength = 18;
  const needleX = cx + Math.cos(needleAngle) * needleLength;
  const needleY = cy + Math.sin(needleAngle) * needleLength;

  return (
    <Svg width={60} height={40} viewBox="0 0 60 40">
      <Path
        d={`M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`}
        stroke="#E5E5E5"
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d={`M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`}
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={`${(Math.PI * radius * (angleByScale + 90)) / 180} 999`}
      />
      <Path
        d={`M ${cx} ${cy} L ${needleX} ${needleY}`}
        stroke="black"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <SvgCircle cx={cx} cy={cy} r={3} fill="black" />
    </Svg>
  );
};

export const News = ({ news, onPress }: { news: StockNewsAnalysis; onPress?: () => void }) => {
  const { desktop } = useResponsiveness();
  const isPositive = news.impactDirection === 'BULLISH';
  const isNegative = news.impactDirection === 'BEARISH';
  const impactColor = isPositive ? '#3A7E2F' : isNegative ? '#DF3E2A' : 'yellow11';
  const impactLabel = isPositive
    ? 'Positive Impact'
    : isNegative
      ? 'Negative Impact'
      : 'Neutral Impact';
  const impactScale = news.impactScale === 'MEDIUM' ? 'Mid Impact' : `${news.impactScale} Impact`;
  const summary = news.shortSummary || news.title || '';
  const TrendIcon = isNegative ? TrendingDown : TrendingUp;

  return (
    <XStack
      gap="4"
      cursor="pointer"
      opacity="press:0.85"
      ai="center"
      onPress={onPress}>
      <Circle boc="color10" bg="white" bw={1} size={12} />
      <YStack
        f={1}
        px="2"
        pt="1-5"
        bg="white"
        boxShadow="0 0 0 6px rgba(0, 0, 0, 0.05)"
        bw={1}
        boc={impactColor}
        br="4"
        ov="hidden"
        pos="relative">
        <XStack
          pos="absolute"
          top={0}
          r="4"
          bg={impactColor}
          gap="2"
          ai="center"
          bblr="4"
          bbrr="4">
          <View h="80%" aspectRatio={1.3} bg={impactColor} t={0} l="-4-5" pos="absolute">
            <View btrr="6" w="100%" h="100%" bg="white" />
          </View>
          <View ml="2">
            <TrendIcon size={desktop(16, 12)} color="white" strokeWidth={2.5} />
          </View>
          <Text
            color="white"
            mr="2"
            my="-1"
            letterSpacing={0.8}
            tt="uppercase"
            fos={desktop(10, 8)}
            style={{ fontFamily: 'JakartaSansBold' }}>
            {impactLabel}
          </Text>
          <View h="80%" aspectRatio={1.3} bg={impactColor} t={0} r="-4-5" pos="absolute">
            <View btlr="6" w="100%" h="100%" bg="white" />
          </View>
        </XStack>
        <XStack ai="center" gap="1-5">
          <Text
            fos={desktop(10, 8)}
            tt="uppercase"
            letterSpacing={1}
            style={{ fontFamily: 'JakartaSansSemiBold' }}>
            {news.source || 'News'}
          </Text>
          <View h="0-25" w="0-25" bg="black" br="12" />
          <Text
            fos={desktop(10, 8)}
            letterSpacing={1}
            style={{ fontFamily: 'JakartaSansSemiBold' }}>
            {dayjs(news.publishedAt).format('DD.MM.YYYY')}
          </Text>
        </XStack>

        <XStack py="2-5" gap="2-5" ai="center">
          <YStack ai="center" gap="2">
            <Gauge color={impactColor} scale={news.impactScale} />
            <Text
              tt="uppercase"
              fos={8}
              letterSpacing={1.2}
              color={impactColor}
              style={{ fontFamily: 'JakartaSansBold' }}>
              {impactScale}
            </Text>
          </YStack>
          <YStack fs={1} ai="flex-start" gap="2">
            <Text
              fos={desktop('5', '3')}
              numberOfLines={2}
              lineHeight="1"
              style={{ fontFamily: 'InterSemiBold' }}>
              {summary}
            </Text>
            <Button size="1" p={0} chromeless>
              <Button.Text
                fos={desktop('2', 10)}
                lineHeight="14px"
                letterSpacing={0.8}
                style={{ fontFamily: 'InterRegular' }}>
                Read More
              </Button.Text>
              <Button.Icon>
                <View ml="-1-5">
                  <ChevronRight size={12} />
                </View>
              </Button.Icon>
            </Button>
          </YStack>
        </XStack>
      </YStack>
    </XStack>
  );
};
