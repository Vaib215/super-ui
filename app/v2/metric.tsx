import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { Metric } from '@/components/v2/metric';

export default function MetricShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Metric
          </Text>
          <Text fontSize={15} color="color10">
            A key number: a small label, a big value colored by sign and a change pill or delta.
            Add a header with a tag, a row of stats underneath, a serif face, or a dark tone for
            hero backgrounds. Can count up to the value on mount.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s metric`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/metric.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-worklets</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="signed adds + / − and colors the value; the change pill reads its tone from the leading sign."
            code={`<Metric
  title="NIFTY 24,500 CE"
  subtitle="Options · NSE · 75 qty"
  trailing={<Metric.Tag>BUY</Metric.Tag>}
  label="Profit so far"
  value={1240}
  signed
  change="+11.6%"
/>`}
          >
            <Frame>
              <Metric
                title="NIFTY 24,500 CE"
                subtitle="Options · NSE · 75 qty"
                trailing={<Metric.Tag>BUY</Metric.Tag>}
                label="Profit so far"
                value={1240}
                signed
                change="+11.6%"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="With stats"
            description="Metric.Stats adds a hairline and value-over-label columns. Values starting with − or + are tinted."
            code={`<Metric label="December so far" value={2840} signed>
  <Metric.Stats>
    <Metric.Stat value="18" label="Trades" />
    <Metric.Stat value="12" label="Won" />
    <Metric.Stat value="−₹1,120" label="Biggest loss" />
  </Metric.Stats>
</Metric>`}
          >
            <Frame>
              <Metric label="December so far" value={2840} signed>
                <Metric.Stats>
                  <Metric.Stat value="18" label="Trades" />
                  <Metric.Stat value="12" label="Won" />
                  <Metric.Stat value="−₹1,120" label="Biggest loss" />
                </Metric.Stats>
              </Metric>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Serif, inline delta"
            description='Plain surface, serif title and value, an eyebrow label and a plain-text delta right after the value (changeVariant="text", changePlacement="inline").'
            code={`<Metric
  surface="plain"
  serif
  title="performance"
  eyebrow
  label="Value after 3 years"
  value={65500}
  change="+₹40,500"
  changeVariant="text"
  changeTone="accent"
  changePlacement="inline"
/>`}
          >
            <Frame>
              <View backgroundColor="color1" padding={20} borderRadius={16}>
                <Metric
                  surface="plain"
                  serif
                  title="performance"
                  eyebrow
                  label="Value after 3 years"
                  value={65500}
                  change="+₹40,500"
                  changeVariant="text"
                  changeTone="accent"
                  changePlacement="inline"
                />
              </View>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Figma match"
            description='The performance summary from the basket details screen: a 10/14 uppercase eyebrow, a 34/42 Fraunces SemiBold value and a 14/20 plain-text change on the same baseline, 10px apart, in the brand link blue (changeColor). Pass your loaded Fraunces face as valueFontFamily and the body font as fontFamily (left out here: this site loads neither, so it uses serif).'
            code={`<Metric
  surface="plain"
  eyebrow
  label="Value after 3 years"
  value={280000}
  valueFontFamily="Fraunces_600SemiBold"
  fontFamily="figtree"
  change="+₹1,80,000"
  changeVariant="text"
  changePlacement="inline"
  changeColor="#0150CA"
/>`}
          >
            <Frame>
              <View backgroundColor="white1" padding={24} borderRadius={16}>
                <Metric
                  surface="plain"
                  eyebrow
                  label="Value after 3 years"
                  value={280000}
                  serif
                  change="+₹1,80,000"
                  changeVariant="text"
                  changePlacement="inline"
                  changeColor="#0150CA"
                />
              </View>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Dark hero"
            description='tone="dark" for dark or image backgrounds: white text and a translucent pill with an arrow. align="center" stacks the change under the value.'
            code={`<Metric
  tone="dark"
  surface="plain"
  align="center"
  size="xl"
  label="Current value"
  value={104820}
  change="+₹4,820 · 4.82% since 2 Sep"
/>`}
          >
            <Frame>
              <View
                paddingVertical={36}
                paddingHorizontal={16}
                borderRadius={16}
                backgroundColor="#0c1a4d"
                style={
                  Platform.OS === 'web'
                    ? ({ backgroundImage: 'linear-gradient(180deg, #0b1640 0%, #1a2f8a 100%)' } as object)
                    : undefined
                }
              >
                <Metric
                  tone="dark"
                  surface="plain"
                  align="center"
                  size="xl"
                  label="Current value"
                  value={104820}
                  change="+₹4,820 · 4.82% since 2 Sep"
                />
              </View>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Count up"
            description="countUp counts from countFrom (0) to the value on mount, on the UI thread, using the built-in formatter (currency, decimals, grouping). Off under reduced motion."
            code={`<Metric label="Total returns" value={124850} signed countUp countDuration={1200} />`}
          >
            <CountUpDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Rolling"
            description="rolling rolls the value like an odometer when it changes: only the changed digits move, up when it grows and down when it shrinks, and the green / red cross-fades when the sign flips. It uses RollingNumber, installed with metric. With countUp it counts up on mount, then rolls on later changes."
            code={`<Metric label="Today" value={pnl} signed rolling change={change} />`}
          >
            <RollingDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Change fade-in"
            description="changeDelay fades the change in after a wait (e.g. once a chart above has drawn), and changeVisible fades it in or out on demand. It never remounts and its space is kept, so nothing pops or shifts."
            code={`<Metric label="Total value" value="₹1,04,820" change="+₹4,820 · 4.82% since 2 sep" changeDelay={1600} />
<Metric ... changeVisible={drawn} />`}
          >
            <ChangeFadeDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Sizes and signs"
            description="sm, md (default), lg and xl. Negative values get a real minus sign and red; leave signed off for a neutral value."
            code={`<Metric size="sm" label="Today" value={-860} signed change="−0.7%" />
<Metric size="md" label="Invested" value={250000} change="12 orders" changeTone="neutral" />
<Metric size="lg" label="Balance" value={1284.5} currency="$" decimals={2} grouping="western" />`}
          >
            <Frame>
              <YStack gap="4">
                <Metric size="sm" label="Today" value={-860} signed change="−0.7%" />
                <Metric
                  size="md"
                  label="Invested"
                  value={250000}
                  change="12 orders"
                  changeTone="neutral"
                />
                <Metric
                  size="lg"
                  label="Balance"
                  value={1284.5}
                  currency="$"
                  decimals={2}
                  grouping="western"
                />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="The title is a heading. The label, value and change read as one element on native; on the web they follow in order. A counting value exposes its final number to screen readers from the first frame; the moving digits are hidden."
            code={`<Metric label="Profit so far" value={1240} signed change="+11.6%" />`}
          >
            <Frame>
              <Metric surface="plain" label="Profit so far" value={1240} signed change="+11.6%" />
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function CountUpDemo() {
  const [run, setRun] = useState(0);
  return (
    <Frame>
      <YStack gap="4" ai="center">
        <Metric
          key={run}
          label="Total returns"
          value={124850}
          signed
          countUp
          countDuration={1200}
          change="+18.2%"
        />
        <Button size="sm" variant="secondary" fullWidth={false} onPress={() => setRun((r) => r + 1)}>
          Replay
        </Button>
      </YStack>
    </Frame>
  );
}

const ROLLING = [
  { label: 'Today', value: 2840, change: '+1.2%' },
  { label: 'This week', value: 11960, change: '+4.9%' },
  { label: 'This month', value: -6215, change: '−2.4%' },
];

function RollingDemo() {
  const [i, setI] = useState(0);
  const p = ROLLING[i];
  return (
    <Frame>
      <YStack gap="4" ai="center">
        <Metric label={p.label} value={p.value} signed rolling change={p.change} />
        <Button
          size="sm"
          variant="secondary"
          fullWidth={false}
          alignSelf="center"
          onPress={() => setI((n) => (n + 1) % ROLLING.length)}
        >
          Next period
        </Button>
      </YStack>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={393} alignSelf="center">
      {children}
    </View>
  );
}

function ChangeFadeDemo() {
  const [run, setRun] = useState(0);
  return (
    <YStack gap="4" width="100%" maxWidth={380}>
      <Metric
        key={run}
        label="Total value"
        value="₹1,04,820"
        change="+₹4,820 · 4.82% since 2 sep"
        changeDelay={1600}
        changePlacement="below"
      />
      <Button size="sm" variant="secondary" onPress={() => setRun((r) => r + 1)}>
        Replay
      </Button>
    </YStack>
  );
}
