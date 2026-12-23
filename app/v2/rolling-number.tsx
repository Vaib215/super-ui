import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { RollingNumber } from '@/components/v2/rolling-number';
import { StatStrip } from '@/components/v2/stat-strip';

const PERIODS = {
  Day: { total: 2840, trades: '18', won: '12', loss: '−₹1,120' },
  Week: { total: 11960, trades: '64', won: '41', loss: '−₹3,480' },
  Month: { total: -6215, trades: '241', won: '133', loss: '−₹12,400' },
} as const;
type Period = keyof typeof PERIODS;

export default function RollingNumberShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Rolling Number
          </Text>
          <Text fontSize={15} color="color10">
            A number that rolls like an odometer when it changes. Only the changed digits move,
            staggered from the right: up when the value grows, down when it shrinks. Digits that
            come or go fade while the rest glide, and the color cross-fades when the sign flips.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s rolling-number`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/rolling-number.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text> and{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Orders summary"
            description='Switch the period: the total and the strip roll to the new figures. The total is signed (green / red), with the rupee sign and Indian grouping built in. StatStrip takes rolling (and align="start" here). In the app pass fontFamily="figtree"; this site does not load it.'
            code={`const p = PERIODS[period];

<RollingNumber value={p.total} signed currency="₹" fontSize={30} lineHeight={36} fontWeight="600" fontFamily="figtree" />
<StatStrip align="start" rolling backgroundColor="transparent" paddingHorizontal={0} itemPaddingHorizontal={16}>
  <StatStrip.Item label="Trades" value={p.trades} />
  <StatStrip.Item label="Won" value={p.won} />
  <StatStrip.Item label="Biggest loss" value={p.loss} valueColor="red10" />
</StatStrip>`}
          >
            <OrdersDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Sign flip"
            description="signed prefixes + or a real minus (U+2212) and colors the value positiveColor / negativeColor (green10 / red10). The color cross-fades over 250 ms while the digits roll; the ₹ keeps its place."
            code={`<RollingNumber value={pnl} signed currency="₹" fontSize={34} fontWeight="600" />`}
          >
            <Cycle
              values={[2840, -1120]}
              render={(v) => <RollingNumber value={v} signed currency="₹" fontSize={34} fontWeight="600" />}
            />
          </ComponentPreview>

          <ComponentPreview
            title="More or fewer digits"
            description="Characters keep their identity by place from the right, so when the digit count changes the new digits and separators fade in (rolling up from 0) while the ₹ and the rest glide over."
            code={`<RollingNumber value={amount} currency="₹" fontSize={34} fontWeight="600" />`}
          >
            <Cycle
              values={[940, 2840, 104820]}
              render={(v) => <RollingNumber value={v} currency="₹" fontSize={34} fontWeight="600" />}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Formatting and strings"
            description="decimals, grouping (indian or western) and currency, or your own format. A string is rolled as-is; its digits (and a leading − or -) set the direction."
            code={`<RollingNumber value={balance} currency="$" decimals={2} grouping="western" fontSize={24} />
<RollingNumber value="27 Dec, 14:05" fontSize={24} fontWeight="500" color="color11" />`}
          >
            <YStack gap="4" ai="center">
              <Cycle
                values={[1284.5, 1312.75, 998.2]}
                render={(v) => (
                  <RollingNumber value={v} currency="$" decimals={2} grouping="western" fontSize={24} />
                )}
              />
              <Cycle
                values={['27 Dec, 14:05', '27 Dec, 14:12', '28 Dec, 09:30']}
                render={(v) => <RollingNumber value={v} fontSize={24} fontWeight="500" color="color11" />}
              />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="Screen readers get the whole value as one piece of text (an accessible label on native, a visually hidden copy on the web); the rolling glyphs are hidden from them. Under reduced motion the new value shows at once, color included."
            code={`<RollingNumber value={total} signed currency="₹" />`}
          >
            <RollingNumber value={2840} signed currency="₹" fontSize={24} />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function OrdersDemo() {
  const [period, setPeriod] = useState<Period>('Day');
  const p = PERIODS[period];
  return (
    <YStack width="100%" maxWidth={360} alignSelf="center" gap="4">
      <XStack gap="2" jc="center">
        {(Object.keys(PERIODS) as Period[]).map((key) => (
          <Button
            key={key}
            size="sm"
            fullWidth={false}
            variant={key === period ? 'primary' : 'secondary'}
            onPress={() => setPeriod(key)}
          >
            {key}
          </Button>
        ))}
      </XStack>
      <YStack gap={12} padding={16} borderRadius={16} backgroundColor="white" borderWidth={1} borderColor="color4">
        <Text fontSize={13} lineHeight="18px" color="color10">
          {`${period} P&L`}
        </Text>
        <RollingNumber value={p.total} signed currency="₹" fontSize={30} lineHeight={36} fontWeight="600" />
        <StatStrip align="start" rolling itemPaddingHorizontal={16} backgroundColor="transparent" paddingHorizontal={0}>
          <StatStrip.Item label="Trades" value={p.trades} />
          <StatStrip.Item label="Won" value={p.won} />
          <StatStrip.Item label="Biggest loss" value={p.loss} valueColor="red10" />
        </StatStrip>
      </YStack>
    </YStack>
  );
}

/** Steps through `values` on each press. */
function Cycle<T extends number | string>({ values, render }: { values: readonly T[]; render: (v: T) => React.ReactNode }) {
  const [i, setI] = useState(0);
  return (
    <YStack gap="4" ai="center">
      {render(values[i])}
      <Button
        size="sm"
        variant="secondary"
        fullWidth={false}
        alignSelf="center"
        onPress={() => setI((n) => (n + 1) % values.length)}
      >
        Next value
      </Button>
    </YStack>
  );
}
