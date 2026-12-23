import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack, type ColorTokens } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { StatStrip } from '@/components/v2/stat-strip';

export default function StatStripShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Stat Strip
          </Text>
          <Text fontSize={15} color="color10">
            A row of labelled values split by thin dividers, for credentials, key numbers or
            quick facts. Values shrink or wrap to fit narrow screens.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s stat-strip`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/stat-strip.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Columns size to their content, then share the spare room. Screen readers hear each item as one line, label then value; dividers are hidden."
            code={`<StatStrip>
  <StatStrip.Item label="Registration no." value="INH000030454" />
  <StatStrip.Item label="Member ID" value="7539" />
  <StatStrip.Item label="ISO certified" value="27001:2022" />
</StatStrip>`}
          >
            <Frame>
              <Credentials />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="small, medium (default: 11px labels, 13px values) and large (the Key figures card: 12/16 labels, 17/24 values, 16/6 padding, radius 20, 32px dividers)."
            code={`<StatStrip size="small">{items}</StatStrip>
<StatStrip size="medium">{items}</StatStrip>
<StatStrip size="large">{items}</StatStrip>`}
          >
            <Frame>
              <YStack gap="4">
                {(['small', 'medium', 'large'] as const).map((size) => (
                  <StatStrip key={size} size={size}>
                    <StatStrip.Item label="Users" value="2.4L+" />
                    <StatStrip.Item label="Rating" value="4.8" />
                    <StatStrip.Item label="Since" value="2019" />
                  </StatStrip>
                ))}
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Narrow screens"
            description='Pick a width. fit="shrink" (default) scales values down to stay on one line; fit="wrap" lets them break onto more lines. Labels are never cut off: they wrap instead.'
            code={`<StatStrip fit="shrink" minScale={0.7}>{items}</StatStrip>
<StatStrip fit="wrap">{items}</StatStrip>`}
          >
            <NarrowDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Two to four columns"
            description="Any number of items. Turn dividers off or recolor the parts."
            code={`<StatStrip>
  <StatStrip.Item label="Invested" value="₹50,000" />
  <StatStrip.Item label="Current" value="₹56,120" />
</StatStrip>

<StatStrip
  dividers={false}
  backgroundColor="blue2"
  labelColor="blue10"
  valueColor="blue12"
>
  <StatStrip.Item label="Trades" value="128" />
  <StatStrip.Item label="Win rate" value="62%" />
  <StatStrip.Item label="Avg hold" value="3d" />
  <StatStrip.Item label="Max dip" value="-6%" />
</StatStrip>`}
          >
            <Frame>
              <YStack gap="4">
                <StatStrip>
                  <StatStrip.Item label="Invested" value="₹50,000" />
                  <StatStrip.Item label="Current" value="₹56,120" />
                </StatStrip>
                <StatStrip
                  dividers={false}
                  backgroundColor="blue2"
                  labelColor="blue10"
                  valueColor="blue12"
                >
                  <StatStrip.Item label="Trades" value="128" />
                  <StatStrip.Item label="Win rate" value="62%" />
                  <StatStrip.Item label="Avg hold" value="3d" />
                  <StatStrip.Item label="Max dip" value="-6%" />
                </StatStrip>
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Figma match"
            description="BD2 Key figures is the large size, with the value colours set per item (valueColor on StatStrip.Item; the brand greens and reds are app colours, the defaults are tokens). The plan card's stats row is the second strip: every size value can be overridden (labelSize, labelLineHeight, valueSize, valueLineHeight, itemGap, itemPaddingHorizontal, dividerHeight) and items take their own padding."
            code={`// BD2 · Key figures
<StatStrip size="large">
  <StatStrip.Item label="Avg. Yearly Returns" value="₹60,000" valueColor="#067647" />
  <StatStrip.Item label="Annual XIRR" value="60%" valueColor="#067647" />
  <StatStrip.Item label="Max Drawdown" value="−20%" valueColor="#B42318" />
</StatStrip>

// AC1 · plan card stats row
<StatStrip
  backgroundColor="#F6F7F9"
  borderRadius={10}
  paddingVertical={12}
  paddingHorizontal={0}
  labelSize={11}
  labelLineHeight={14}
  valueSize={15}
  valueLineHeight={20}
  itemGap={3}
  dividerHeight={30}
  dividerColor="#E1E4EA"
>
  <StatStrip.Item paddingLeft={12} paddingRight={6} label="Avg. Yearly Returns" value="₹15,000" valueColor="#067647" />
  …
</StatStrip>`}
          >
            <Frame>
              <YStack gap="4">
                <StatStrip size="large">
                  <StatStrip.Item label="Avg. Yearly Returns" value="₹60,000" valueColor="#067647" />
                  <StatStrip.Item label="Annual XIRR" value="60%" valueColor="#067647" />
                  <StatStrip.Item label="Max Drawdown" value="−20%" valueColor="#B42318" />
                </StatStrip>
                <StatStrip
                  backgroundColor="#F6F7F9"
                  borderRadius={10}
                  paddingVertical={12}
                  paddingHorizontal={0}
                  labelSize={11}
                  labelLineHeight={14}
                  valueSize={15}
                  valueLineHeight={20}
                  itemGap={3}
                  dividerHeight={30}
                  dividerColor="#E1E4EA"
                >
                  {[
                    ['Avg. Yearly Returns', '₹15,000', '#067647'],
                    ['Annual XIRR', '60%', '#067647'],
                    ['Max Drawdown', '−20%', '#B42318'],
                  ].map(([label, value, color]) => (
                    <StatStrip.Item
                      key={label}
                      paddingLeft={12}
                      paddingRight={6}
                      label={label}
                      value={value}
                      valueColor={color as ColorTokens}
                    />
                  ))}
                </StatStrip>
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Left-aligned"
            description='align="start" left-aligns each column&apos;s label and value and drops the first column&apos;s left padding, so the strip lines up with content above it, here a summary total on a card. Defaults to "center".'
            code={`<YStack gap={12} padding={16} borderRadius={16} backgroundColor="white">
  <Text fontSize={30} fontWeight="600" color="green10">+₹2,840</Text>
  <StatStrip align="start" itemPaddingHorizontal={16} backgroundColor="transparent" paddingHorizontal={0}>
    <StatStrip.Item label="Trades" value="18" />
    <StatStrip.Item label="Won" value="12" />
    <StatStrip.Item label="Biggest loss" value="−₹1,120" valueColor="red10" />
  </StatStrip>
</YStack>`}
          >
            <Frame>
              <YStack gap={12} padding={16} borderRadius={16} backgroundColor="white" borderWidth={1} borderColor="color4">
                <Text fontSize={30} lineHeight="36px" fontWeight="600" color="green10">
                  +₹2,840
                </Text>
                <StatStrip align="start" itemPaddingHorizontal={16} backgroundColor="transparent" paddingHorizontal={0}>
                  <StatStrip.Item label="Trades" value="18" />
                  <StatStrip.Item label="Won" value="12" />
                  <StatStrip.Item label="Biggest loss" value="−₹1,120" valueColor="red10" />
                </StatStrip>
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Rolling values"
            description="rolling (on the strip, or per item) rolls plain values like an odometer when they change, e.g. on a period switch: only the changed digits move, staggered. It uses RollingNumber, installed with stat-strip. Rolling values keep their full size: they don't shrink to fit, so leave them room."
            code={`<StatStrip align="start" rolling itemPaddingHorizontal={16} backgroundColor="transparent" paddingHorizontal={0}>
  <StatStrip.Item label="Trades" value={p.trades} />
  <StatStrip.Item label="Won" value={p.won} />
  <StatStrip.Item label="Biggest loss" value={p.loss} valueColor="red10" />
</StatStrip>`}
          >
            <RollingDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Custom value"
            description="label and value take any node."
            code={`<StatStrip>
  <StatStrip.Item
    label="Today"
    value={<Text fontSize={13} fontWeight="600" color="green10">+1.8%</Text>}
  />
  <StatStrip.Item
    label="This month"
    value={<Text fontSize={13} fontWeight="600" color="red10">-0.6%</Text>}
  />
</StatStrip>`}
          >
            <Frame>
              <StatStrip>
                <StatStrip.Item
                  label="Today"
                  value={
                    <Text fontSize={13} fontWeight="600" color="green10">
                      +1.8%
                    </Text>
                  }
                />
                <StatStrip.Item
                  label="This month"
                  value={
                    <Text fontSize={13} fontWeight="600" color="red10">
                      -0.6%
                    </Text>
                  }
                />
              </StatStrip>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function Credentials(props: { fit?: 'shrink' | 'wrap' }) {
  return (
    <StatStrip {...props}>
      <StatStrip.Item label="Registration no." value="INH000030454" />
      <StatStrip.Item label="Member ID" value="7539" />
      <StatStrip.Item label="ISO certified" value="27001:2022" />
    </StatStrip>
  );
}

const PERIODS = [
  { trades: '18', won: '12', loss: '−₹1,120' },
  { trades: '64', won: '41', loss: '−₹3,480' },
  { trades: '241', won: '133', loss: '−₹12,400' },
];

function RollingDemo() {
  const [i, setI] = useState(0);
  const p = PERIODS[i];
  return (
    <Frame>
      <YStack gap="4">
        <StatStrip align="start" rolling itemPaddingHorizontal={16} backgroundColor="transparent" paddingHorizontal={0}>
          <StatStrip.Item label="Trades" value={p.trades} />
          <StatStrip.Item label="Won" value={p.won} />
          <StatStrip.Item label="Biggest loss" value={p.loss} valueColor="red10" />
        </StatStrip>
        <StatStrip size="large" rolling>
          <StatStrip.Item label="Trades" value={p.trades} />
          <StatStrip.Item label="Won" value={p.won} />
          <StatStrip.Item label="Biggest loss" value={p.loss} valueColor="red10" />
        </StatStrip>
        <Button size="small" variant="secondary" onPress={() => setI((n) => (n + 1) % PERIODS.length)}>
          Next period
        </Button>
      </YStack>
    </Frame>
  );
}

const WIDTHS = [360, 300, 240];

function NarrowDemo() {
  const [width, setWidth] = useState(300);
  return (
    <YStack gap="4" ai="center">
      <XStack gap="2">
        {WIDTHS.map((w) => (
          <Button
            key={w}
            size="small"
            variant={w === width ? undefined : 'secondary'}
            onPress={() => setWidth(w)}
          >
            {`${w}pt`}
          </Button>
        ))}
      </XStack>
      <YStack gap="3" width={width}>
        <Text fontSize={12} color="color10">
          shrink
        </Text>
        <Credentials fit="shrink" />
        <Text fontSize={12} color="color10">
          wrap
        </Text>
        <Credentials fit="wrap" />
      </YStack>
    </YStack>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={360} alignSelf="center">
      {children}
    </View>
  );
}
