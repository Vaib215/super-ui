import { BarChart3, PieChart, Wallet } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Tabs } from '@/components/ui/tabs';

type Mode = 'back' | 'forward';

function StatusCard({
  label,
  capital,
  marketLabel,
  marketValue,
}: {
  label: string;
  capital: string;
  marketLabel: string;
  marketValue: string;
}) {
  const isLive = label === 'Live';
  return (
    <YStack
      backgroundColor="$color2"
      borderRadius={16}
      borderWidth={1}
      borderColor="$color5"
      padding="$4"
      gap="$3"
      style={{ borderCurve: 'continuous' }}
    >
      <XStack ai="center" jc="space-between">
        <Text fontSize={15} fontWeight="600" color="$color12">
          Current Status
        </Text>
        <XStack ai="center" gap={6}>
          {isLive && (
            <View
              width={8}
              height={8}
              borderRadius={4}
              backgroundColor="#EF4444"
            />
          )}
          <Text
            fontSize={12}
            fontWeight="600"
            color={isLive ? '#EF4444' : '$color10'}
          >
            {label}
          </Text>
        </XStack>
      </XStack>
      <View height={1} backgroundColor="$color5" />
      <XStack ai="center" jc="space-between" gap="$3">
        <XStack ai="center" gap="$3" flex={1}>
          <Wallet size={18} color="$color12" />
          <YStack>
            <Text fontSize={14} fontWeight="600" color="$color12">
              Capital
            </Text>
            <Text fontSize={11} color="$color10">
              Paper Trading
            </Text>
          </YStack>
        </XStack>
        <Text
          fontSize={14}
          fontWeight="600"
          color="$color12"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {capital}
        </Text>
      </XStack>
      <XStack ai="center" jc="space-between" gap="$3">
        <XStack ai="center" gap="$3" flex={1}>
          <BarChart3 size={18} color="$color12" />
          <Text fontSize={14} fontWeight="600" color="$color12">
            {marketLabel}
          </Text>
        </XStack>
        <Text
          fontSize={14}
          fontWeight="600"
          color="$color12"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {marketValue}
        </Text>
      </XStack>
    </YStack>
  );
}

export default function TabsShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s tabs`;

  const [mode, setMode] = useState<Mode>('forward');
  const [period, setPeriod] = useState<'1d' | '1w' | '1m' | '1y'>('1w');
  const [strategy, setStrategy] = useState<'all' | 'algo' | 'live'>('all');

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Tabs
          </Text>
          <Text fontSize={15} color="$color10">
            Segmented control with two variants: `filled` (default) renders a
            dark pill behind the selected option, and `outlined` renders a flat
            row with a sliding underline.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/tabs.tsx</Text> into
            your project. Requires <Text fontFamily="$mono">tamagui</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Default"
            description="Two-option segmented control. First option is selected by default."
            code={`<Tabs
  options={[
    { value: 'back', label: 'Backtesting' },
    { value: 'forward', label: 'Forward Testing (1st July)' },
  ]}
/>`}
          >
            <Tabs
              options={[
                { value: 'back', label: 'Backtesting' },
                { value: 'forward', label: 'Forward Testing (1st July)' },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Outlined"
            description="Flat variant with an underline sliding beneath the selected option. Uses no container fill — great for section headers where a pill would feel too heavy."
            code={`const [strategy, setStrategy] = useState<'all' | 'algo' | 'live'>('all');

<Tabs
  variant="outlined"
  value={strategy}
  onValueChange={setStrategy}
  options={[
    { value: 'all', label: 'All' },
    { value: 'algo', label: 'Algo' },
    { value: 'live', label: 'Live' },
  ]}
/>`}
          >
            <Tabs
              variant="outlined"
              value={strategy}
              onValueChange={setStrategy}
              options={[
                { value: 'all', label: 'All' },
                { value: 'algo', label: 'Algo' },
                { value: 'live', label: 'Live' },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Controlled"
            description="Pass `value` and `onValueChange` to control the active tab from state."
            code={`const [mode, setMode] = useState<'back' | 'forward'>('forward');

<Tabs
  value={mode}
  onValueChange={setMode}
  options={[
    { value: 'back', label: 'Backtesting' },
    { value: 'forward', label: 'Forward Testing (1st July)' },
  ]}
/>`}
          >
            <Tabs
              value={mode}
              onValueChange={setMode}
              options={[
                { value: 'back', label: 'Backtesting' },
                { value: 'forward', label: 'Forward Testing (1st July)' },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Sliding content"
            description="Pass a `content` field on each option. The selected option's content is shown and slides left/right based on selection direction."
            code={`<Tabs
  defaultValue="forward"
  options={[
    {
      value: 'back',
      label: 'Backtesting',
      content: <StatusCard label="Historical" capital="₹ 1,00,000" market="NIFTY @ 2,310.20" />,
    },
    {
      value: 'forward',
      label: 'Forward Testing (1st July)',
      content: <StatusCard label="Live" capital="₹ 1,00,000" market="Analysing NIFTY" price="₹ 2,475.47" />,
    },
  ]}
/>`}
          >
            <View width="100%" maxWidth={340}>
              <Tabs
                defaultValue="forward"
                options={[
                  {
                    value: 'back',
                    label: 'Backtesting',
                    content: (
                      <StatusCard
                        label="Historical"
                        capital="₹ 1,00,000"
                        marketLabel="NIFTY 1Y avg"
                        marketValue="₹ 2,310.20"
                      />
                    ),
                  },
                  {
                    value: 'forward',
                    label: 'Forward Testing (1st July)',
                    content: (
                      <StatusCard
                        label="Live"
                        capital="₹ 1,00,000"
                        marketLabel="Analysing NIFTY"
                        marketValue="₹ 2,475.47"
                      />
                    ),
                  },
                ]}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="small, medium (default), large."
            code={`<Tabs size="small" options={[{ value: 'a', label: 'Daily' }, { value: 'b', label: 'Weekly' }]} />
<Tabs size="medium" options={[{ value: 'a', label: 'Daily' }, { value: 'b', label: 'Weekly' }]} />
<Tabs size="large" options={[{ value: 'a', label: 'Daily' }, { value: 'b', label: 'Weekly' }]} />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Tabs
                size="small"
                options={[
                  { value: 'a', label: 'Daily' },
                  { value: 'b', label: 'Weekly' },
                ]}
              />
              <Tabs
                size="medium"
                options={[
                  { value: 'a', label: 'Daily' },
                  { value: 'b', label: 'Weekly' },
                ]}
              />
              <Tabs
                size="large"
                options={[
                  { value: 'a', label: 'Daily' },
                  { value: 'b', label: 'Weekly' },
                ]}
              />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="With leading content"
            description="Use the `leading` prop to render custom UI on the left of the tabs in the same row — e.g. a title + icon header. The leading content takes the remaining space; the tabs sit flush to the right."
            code={`<Tabs
  size="small"
  leading={
    <XStack ai="center" gap="$3">
      <View
        width={36}
        height={36}
        borderRadius={18}
        backgroundColor="#FFE7D6"
        ai="center"
        jc="center"
      >
        <PieChart size={20} color="#F97316" />
      </View>
      <YStack flex={1} minWidth={0}>
        <Text fontSize={14} fontWeight="600" color="$color12" numberOfLines={1}>
          Curvature Curve Spread Strategy
        </Text>
        <XStack ai="center" gap="$1.5">
          <BarChart3 size={12} color="$color10" />
          <Text fontSize={11} color="$color10">Option Buying</Text>
        </XStack>
      </YStack>
    </XStack>
  }
  options={[
    { value: 'back', label: 'Backtesting' },
    { value: 'forward', label: 'Forward Testing', sublabel: '1st July' },
  ]}
/>`}
          >
            <View
              width="100%"
              backgroundColor="$color2"
              borderWidth={1}
              borderColor="$color5"
              borderRadius={16}
              padding="$3"
              style={{ borderCurve: 'continuous' }}
            >
              <Tabs
                size="small"
                leading={
                  <XStack ai="center" gap="$3">
                    <View
                      width={36}
                      height={36}
                      borderRadius={18}
                      backgroundColor="#FFE7D6"
                      ai="center"
                      jc="center"
                    >
                      <PieChart size={20} color="#F97316" />
                    </View>
                    <YStack flex={1} minWidth={0}>
                      <Text
                        fontSize={14}
                        fontWeight="600"
                        color="$color12"
                        numberOfLines={1}
                      >
                        Curvature Curve Spread Strategy
                      </Text>
                      <XStack ai="center" gap="$1.5">
                        <BarChart3 size={12} color="$color10" />
                        <Text fontSize={11} color="$color10">
                          Option Buying
                        </Text>
                      </XStack>
                    </YStack>
                  </XStack>
                }
                options={[
                  { value: 'back', label: 'Backtesting' },
                  {
                    value: 'forward',
                    label: 'Forward Testing',
                    sublabel: '1st July',
                  },
                ]}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="With sublabel"
            description="Pass an optional `sublabel` on any option to render a smaller secondary line below the label inside the pill. The pill auto-grows to fit."
            code={`<Tabs
  options={[
    { value: 'back', label: 'Backtesting' },
    { value: 'forward', label: 'Forward Testing', sublabel: '1st July' },
  ]}
/>`}
          >
            <Tabs
              options={[
                { value: 'back', label: 'Backtesting' },
                { value: 'forward', label: 'Forward Testing', sublabel: '1st July' },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="More than two options"
            description="Add as many segments as you need. Selection stays a single pill."
            code={`const [period, setPeriod] = useState<'1d' | '1w' | '1m' | '1y'>('1w');

<Tabs
  size="small"
  value={period}
  onValueChange={setPeriod}
  options={[
    { value: '1d', label: '1D' },
    { value: '1w', label: '1W' },
    { value: '1m', label: '1M' },
    { value: '1y', label: '1Y' },
  ]}
/>`}
          >
            <Tabs
              size="small"
              value={period}
              onValueChange={setPeriod}
              options={[
                { value: '1d', label: '1D' },
                { value: '1w', label: '1W' },
                { value: '1m', label: '1M' },
                { value: '1y', label: '1Y' },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Full width"
            description="Stretches to fill the parent. Each segment gets equal width."
            code={`<Tabs
  fullWidth
  options={[
    { value: 'back', label: 'Backtesting' },
    { value: 'forward', label: 'Forward Testing' },
  ]}
/>`}
          >
            <View width="100%" maxWidth={340}>
              <Tabs
                fullWidth
                options={[
                  { value: 'back', label: 'Backtesting' },
                  { value: 'forward', label: 'Forward Testing' },
                ]}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Pass `disabled` on the group or per-option."
            code={`<Tabs
  disabled
  options={[{ value: 'a', label: 'Backtesting' }, { value: 'b', label: 'Forward Testing' }]}
/>

<Tabs
  options={[
    { value: 'a', label: 'Backtesting' },
    { value: 'b', label: 'Forward Testing', disabled: true },
  ]}
/>`}
          >
            <YStack gap="$3" ai="flex-start">
              <Tabs
                disabled
                options={[
                  { value: 'a', label: 'Backtesting' },
                  { value: 'b', label: 'Forward Testing' },
                ]}
              />
              <Tabs
                options={[
                  { value: 'a', label: 'Backtesting' },
                  { value: 'b', label: 'Forward Testing', disabled: true },
                ]}
              />
            </YStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
