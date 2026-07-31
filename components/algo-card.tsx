import { Badge, type BadgeIconProps } from '@/components/ui/badge';
import { PulseBlink } from '@/components/ui/pulse-blink';
import { ChartUpIcon } from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react-native';
import { ArrowRight } from '@tamagui/lucide-icons-2';
import { router } from 'expo-router';
import { forwardRef, type ComponentRef, useEffect, useState } from 'react';
import Svg, { Line } from 'react-native-svg';
import { ScrollView, Text, View, XStack, YStack, YStackProps } from 'tamagui';
import Icon from './ui/icon';
import Image from './ui/image';
import { Small } from './ui/typography';

export type AlgoCardStat = {
  label: string;
  value: string;
};

export type AlgoCardOrder = {
  status: 'open' | 'closed';
  timestamp: string;
};

export type AlgoCardProps = {
  title: string;
  category?: string;
  categoryIcon?: IconSvgElement;
  image?: string;
  stats: AlgoCardStat[];
  order?: AlgoCardOrder;
  onArrowPress?: () => void;
  onPress?: () => void;
} & YStackProps;

export const AlgoCard = forwardRef<ComponentRef<typeof View>, AlgoCardProps>(function AlgoCard(
  {
    title,
    category,
    categoryIcon = ChartUpIcon,
    image,
    stats,
    order,
    onArrowPress,
    onPress,
    ...rest
  },
  ref
) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!order) return;
    const interval = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, [order]);

  const visibleOrder =
    order && (order.status === 'open' || isToday(order.timestamp, now)) ? order : undefined;
  const orderAge = visibleOrder ? formatRelativeTime(visibleOrder.timestamp, now) : null;

  return (
    <YStack
      ref={ref}
      br="$6"
      p="$3"
      m="$2"
      gap="$3"
      border="1px solid #33333320"
      pos="relative"
      cur="pointer"
      ov="hidden"
      onPress={onPress ?? (() => router.push('/algos/sdfsf'))}
      {...rest}>
      <XStack gap="$3" ai="flex-start">
        <Image
          src={image}
          style={{ width: 64, height: 64 }}
          contentFit="contain"
          mixBlendMode="multiply"
        />

        <YStack gap="$2" f={1}>
          <Text fos={'$6'} fow="600" color="$color12" lineHeight={24}>
            {title}
          </Text>
          {category || visibleOrder ? (
            <XStack gap="$2" flexWrap="wrap" ai="center">
              {category ? (
                <Badge
                  icon={(props: BadgeIconProps) => <Icon icon={categoryIcon} {...props} />}
                  variant="neutral">
                  <Text fow="500" fos="$2">
                    {category}
                  </Text>
                </Badge>
              ) : null}
              <View>
                {visibleOrder ? (
                  <Badge
                    size="small"
                    variant={visibleOrder.status === 'open' ? 'danger' : 'neutral'}
                    icon={visibleOrder.status === 'open' ? OpenOrderDot : undefined}>
                    {visibleOrder.status === 'open' ? 'Open Order' : 'Closed Order'}
                    {orderAge ? ` • ${orderAge}` : ''}
                  </Badge>
                ) : null}
              </View>
            </XStack>
          ) : null}
        </YStack>
      </XStack>

      {onArrowPress ? (
        <View
          onPress={onArrowPress}
          pos="absolute"
          top={0}
          right={0}
          bblr={'$12'}
          bg="$color3"
          ai="center"
          jc="center"
          cursor="pointer"
          hoverStyle={{ bg: '$color4' }}
          pressStyle={{ bg: '$color5' }}
          p={6}
          pl={16}
          pb={16}>
          <ArrowRight />
        </View>
      ) : null}
      <Svg width="100%" height={1}>
        <Line
          x1="0"
          y1="0.5"
          x2="100%"
          y2="0.5"
          stroke="#33333320"
          strokeWidth={1}
          strokeDasharray="8 4"
        />
      </Svg>
      <YStack gap="$1.5" w="100%">
        {stats.map((stat: AlgoCardStat) => (
          <XStack key={stat.label} ai="center" w="100%">
            <View flexBasis="75%" flexShrink={1} minWidth={0}>
              <Small color="$color11">{stat.label}</Small>
            </View>
            <View flexBasis="25%" flexShrink={0} minWidth={0}>
              <Small fontWeight="600" color="$color12" ta="left">
                {stat.value}
              </Small>
            </View>
          </XStack>
        ))}
      </YStack>
    </YStack>
  );
});

function OpenOrderDot({ color }: BadgeIconProps) {
  return (
    <PulseBlink duration={1000} minOpacity={0.2}>
      <View width={6} height={6} borderRadius={3} backgroundColor={color ?? '$red10'} />
    </PulseBlink>
  );
}

function formatRelativeTime(timestamp: string, now: number) {
  const time = Date.parse(timestamp);
  if (!Number.isFinite(time)) return '';

  const minutes = Math.max(0, Math.floor((now - time) / 60_000));
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function isToday(timestamp: string, now: number) {
  const date = new Date(timestamp);
  const today = new Date(now);
  if (!Number.isFinite(date.getTime())) return false;

  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}
