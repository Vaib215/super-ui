import { ArrowLeft, ArrowRight, TrendingDown, TrendingUp, X } from '@tamagui/lucide-icons-2';
import dayjs from 'dayjs';
import Svg, { Circle as SvgCircle, Path } from 'react-native-svg';
import { Button, Sheet, Text, View, XStack, YStack } from 'tamagui';
import { StockNewsAnalysis } from '@/components/news';

const arcPoint = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};

const BigGauge = ({
  scale,
  isPositive,
}: {
  scale: 'LOW' | 'MEDIUM' | 'HIGH';
  isPositive: boolean;
}) => {
  const angleByScale = scale === 'LOW' ? -65 : scale === 'HIGH' ? 65 : 0;
  const W = 160;
  const H = 95;
  const cx = W / 2;
  const cy = H - 10;
  const r = 60;
  const sw = 16;
  const colors = isPositive
    ? ['#DF3E2A', '#F5A623', '#3A7E2F']
    : ['#3A7E2F', '#F5A623', '#DF3E2A'];
  const segments: [number, number, string][] = [
    [-90, -30, colors[0]],
    [-30, 30, colors[1]],
    [30, 90, colors[2]],
  ];
  const segPath = (a1: number, a2: number) => {
    const [x1, y1] = arcPoint(cx, cy, r, a1);
    const [x2, y2] = arcPoint(cx, cy, r, a2);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  const needleA = ((angleByScale - 90) * Math.PI) / 180;
  const needleLen = r - 6;
  const nx = cx + Math.cos(needleA) * needleLen;
  const ny = cy + Math.sin(needleA) * needleLen;

  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {segments.map(([a1, a2, color], i) => (
        <Path
          key={i}
          d={segPath(a1, a2)}
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="butt"
          fill="none"
        />
      ))}
      <Path
        d={`M ${cx} ${cy} L ${nx} ${ny}`}
        stroke="black"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <SvgCircle cx={cx} cy={cy} r={6} fill="black" />
    </Svg>
  );
};

export const NewsSheet = ({
  open,
  onOpenChange,
  newsList,
  index,
  onIndexChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newsList: StockNewsAnalysis[];
  index: number;
  onIndexChange: (i: number) => void;
}) => {
  const news = newsList[index];
  if (!news) return null;

  const isPositive = news.impactDirection === 'BULLISH';
  const isNegative = news.impactDirection === 'BEARISH';
  const impactColor = isPositive ? '#3A7E2F' : isNegative ? '#DF3E2A' : '#F5A623';
  const impactLabel = isPositive
    ? 'Positive Impact'
    : isNegative
      ? 'Negative Impact'
      : 'Neutral Impact';
  const TrendIcon = isNegative ? TrendingDown : TrendingUp;
  const atFirst = index === 0;
  const atLast = index === newsList.length - 1;

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      modal
      snapPointsMode="percent"
      snapPoints={[95]}
      dismissOnSnapToBottom
      transition="smooth">
      <Sheet.Overlay bg="rgba(0,0,0,0.6)" />
      <Sheet.Frame bg="white" btlr="$4" btrr="$4" bw={1} boc={impactColor} ov="hidden">
        <YStack pos="absolute" t={0} l={0} r={0} ai="center" zi={10}>
          <XStack
            bg={impactColor}
            ai="center"
            gap="$2"
            bblr="$4"
            bbrr="$4"
            px="$3"
            py="$1"
            pos="relative">
            <View h="80%" aspectRatio={1.3} bg={impactColor} pos="absolute" t={0} l={'$-4.5'}>
              <View btrr="$6" w="100%" h="100%" bg="white" />
            </View>
            <TrendIcon size={12} color="white" strokeWidth={2.5} />
            <Text
              color="white"
              tt="uppercase"
              fos={10}
              letterSpacing={0.8}
              style={{ fontFamily: 'JakartaSansBold' }}>
              {impactLabel}
            </Text>
            <View h="80%" aspectRatio={1.3} bg={impactColor} pos="absolute" t={0} r={'$-4.5'}>
              <View btlr="$6" w="100%" h="100%" bg="white" />
            </View>
          </XStack>
        </YStack>

        <View pos="absolute" t="$3" r="$3" zi={20}>
          <Button
            size="$2"
            circular
            chromeless
            icon={<X size={20} color="black" />}
            onPress={() => onOpenChange(false)}
          />
        </View>

        <Sheet.ScrollView contentContainerStyle={{ paddingTop: 40, paddingBottom: 24 }}>
          <YStack px="$4" gap="$3">
            <YStack ai="center" gap="$2" mt="$2">
              <BigGauge scale={news.impactScale} isPositive={isPositive} />
              <Text
                color={impactColor}
                tt="uppercase"
                fos={13}
                letterSpacing={1.4}
                style={{ fontFamily: 'JakartaSansBold' }}>
                {news.impactScale === 'MEDIUM' ? 'Mid Impact' : `${news.impactScale} Impact`}
              </Text>
            </YStack>

            <XStack ai="center" gap="$1.5">
              <Text
                fos={10}
                tt="uppercase"
                letterSpacing={1}
                style={{ fontFamily: 'JakartaSansSemiBold' }}>
                {news.source || 'News'}
              </Text>
              <View h={3} w={3} bg="black" br={100} />
              <Text
                fos={10}
                letterSpacing={1}
                style={{ fontFamily: 'JakartaSansSemiBold' }}>
                {dayjs(news.publishedAt).format('DD.MM.YYYY')}
              </Text>
            </XStack>

            {news.title ? (
              <Text fos={18} lineHeight={24} style={{ fontFamily: 'InterSemiBold' }}>
                {news.title}
              </Text>
            ) : null}

            {news.longSummary ? (
              <Text fos={14} lineHeight={21} style={{ fontFamily: 'InterRegular' }}>
                {news.longSummary}
              </Text>
            ) : null}

            {news.bulletPoints?.length ? (
              <YStack gap="$2">
                {news.bulletPoints.map((bp, i) => (
                  <XStack key={i} gap="$2" pr="$2">
                    <Text fos={14} lineHeight={21}>
                      •
                    </Text>
                    <Text
                      fos={14}
                      lineHeight={21}
                      f={1}
                      style={{ fontFamily: 'InterRegular' }}>
                      {bp}
                    </Text>
                  </XStack>
                ))}
              </YStack>
            ) : null}
          </YStack>
        </Sheet.ScrollView>

        <YStack px="$4" pb="$4" pt="$2" gap="$3" bg="white">
          <Button
            bg="black"
            br={10}
            h={56}
            hoverStyle={{ bg: '#222' }}
            pressStyle={{ bg: '#333' }}>
            <Button.Text color="white" fos={15} style={{ fontFamily: 'InterSemiBold' }}>
              Read Full Article
            </Button.Text>
            <Button.Icon>
              <ArrowRight size={18} color="white" />
            </Button.Icon>
          </Button>
          <XStack jc="flex-end" gap="$2">
            <Button
              w={44}
              h={44}
              p={0}
              bg="$color3"
              br={8}
              disabled={atFirst}
              opacity={atFirst ? 0.4 : 1}
              icon={<ArrowLeft size={18} color="black" />}
              onPress={() => !atFirst && onIndexChange(index - 1)}
            />
            <Button
              w={44}
              h={44}
              p={0}
              bg="black"
              br={8}
              disabled={atLast}
              opacity={atLast ? 0.4 : 1}
              icon={<ArrowRight size={18} color="white" />}
              onPress={() => !atLast && onIndexChange(index + 1)}
            />
          </XStack>
        </YStack>
      </Sheet.Frame>
    </Sheet>
  );
};
