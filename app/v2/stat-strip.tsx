import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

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
            description="small, medium (default, as in the design: 11px labels, 13px values) and large."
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
