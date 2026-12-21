import { useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { RangeTrack } from '@/components/v2/range-track';

export default function RangeTrackShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Range Track
          </Text>
          <Text fontSize={15} color="color10">
            Where something started and where it ends: two dots joined by a line, with a label,
            value and caption under each end. While live the line is dashed and the end dot
            pulses; once closed it turns solid. Add a footer for actions.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s range-track`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/range-track.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-svg</Text> and{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="state='live': dashed grey line to a green end dot with a pulsing halo; the end value is green. The footer holds a v2 Button."
            code={`<RangeTrack
  state="live"
  start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75 · 11:42 am' }}
  end={{ label: 'Exit', value: 'Live', caption: 'Waiting for target ₹165' }}
  footer={
    <Button variant="secondary" height={46} borderRadius={10} onPress={exit}>
      Exit manually
    </Button>
  }
/>`}
          >
            <Phone>
              <RangeTrack
                state="live"
                start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75 · 11:42 am' }}
                end={{ label: 'Exit', value: 'Live', caption: 'Waiting for target ₹165' }}
                footer={
                  <Button
                    variant="secondary"
                    height={46}
                    borderRadius={10}
                    borderColor="color6"
                    textProps={{ fontWeight: '500' }}
                    onPress={() => {}}
                  >
                    Exit manually
                  </Button>
                }
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Closed"
            description="state='closed': solid dark line between two dark dots, values in the text color."
            code={`<RangeTrack
  state="closed"
  start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75 · 9:32 am' }}
  end={{ label: 'Exit', value: '₹161.40', caption: 'Sold 75 · 10:14 am · target hit' }}
/>`}
          >
            <Phone>
              <RangeTrack
                state="closed"
                start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75 · 9:32 am' }}
                end={{ label: 'Exit', value: '₹161.40', caption: 'Sold 75 · 10:14 am · target hit' }}
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Loss"
            description="Color either side's value with valueColor, and the end dot with endDotColor."
            code={`<RangeTrack
  state="closed"
  endDotColor="red10"
  start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75 · 9:32 am' }}
  end={{
    label: 'Exit',
    value: '₹131.20',
    valueColor: 'red10',
    caption: 'Sold 75 · 2:05 pm · stop hit',
  }}
/>`}
          >
            <Phone>
              <RangeTrack
                state="closed"
                endDotColor="red10"
                start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75 · 9:32 am' }}
                end={{
                  label: 'Exit',
                  value: '₹131.20',
                  valueColor: 'red10',
                  caption: 'Sold 75 · 2:05 pm · stop hit',
                }}
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Progress marker and footer"
            description="progress (0–1) places a marker on the line, e.g. how close the price is to the target. Anything can go in the footer."
            code={`<RangeTrack
  progress={0.62}
  start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75' }}
  end={{ label: 'Target', value: '₹165.00', caption: 'Now ₹156.40 · 62% there' }}
  footer={
    <XStack gap="3">
      <Button variant="secondary" size="sm" flex={1}>Edit target</Button>
      <Button size="sm" flex={1}>Exit now</Button>
    </XStack>
  }
/>`}
          >
            <Phone>
              <ProgressDemo />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Without the card"
            description="card={false} drops the border and padding so it sits inside your own layout. Sides take any node."
            code={`<RangeTrack
  card={false}
  pulse={false}
  start={{ label: 'Sign-up', value: '2 Sep' }}
  end={{
    label: 'Goal',
    value: <Text fontSize={20} fontWeight="500" color="blue10">₹5,00,000</Text>,
    caption: 'on track',
  }}
/>`}
          >
            <Phone>
              <RangeTrack
                card={false}
                pulse={false}
                endDotColor="blue10"
                start={{ label: 'Sign-up', value: '2 Sep' }}
                end={{
                  label: 'Goal',
                  value: (
                    <Text fontSize={20} lineHeight="26px" fontWeight="500" color="blue10">
                      ₹5,00,000
                    </Text>
                  ),
                  caption: 'on track',
                }}
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="When every label, value and caption is text, the track and labels are read as one line, e.g. 'Live. Entry, ₹142.40, Bought 75 · 11:42 am. Exit, Live, Waiting for target ₹165.' Pass aria-label to word it yourself. The dots and line are hidden; the footer stays separate so its buttons remain reachable. The pulse stops under reduced motion."
            code={`<RangeTrack
  aria-label="Open position: bought 75 at ₹142.40, waiting for ₹165"
  start={...}
  end={...}
/>`}
          >
            <Phone>
              <RangeTrack
                aria-label="Open position: bought 75 at ₹142.40, waiting for ₹165"
                start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75 · 11:42 am' }}
                end={{ label: 'Exit', value: 'Live', caption: 'Waiting for target ₹165' }}
              />
            </Phone>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function ProgressDemo() {
  const [price, setPrice] = useState(156.4);
  const entry = 142.4;
  const target = 165;
  const p = (price - entry) / (target - entry);
  return (
    <RangeTrack
      progress={p}
      start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75' }}
      end={{
        label: 'Target',
        value: '₹165.00',
        valueColor: 'color12',
        caption: `Now ₹${price.toFixed(2)} · ${Math.round(p * 100)}% there`,
      }}
      footer={
        <XStack gap="3">
          <Button
            variant="secondary"
            size="sm"
            flexGrow={1}
            flexShrink={1}
            flexBasis={0}
            onPress={() => setPrice((v) => Math.max(entry, +(v - 2.5).toFixed(2)))}
          >
            Price −2.50
          </Button>
          <Button
            size="sm"
            flexGrow={1}
            flexShrink={1}
            flexBasis={0}
            onPress={() => setPrice((v) => Math.min(target, +(v + 2.5).toFixed(2)))}
          >
            Price +2.50
          </Button>
        </XStack>
      }
    />
  );
}

function Phone({ children }: { children: ReactNode }) {
  return (
    <View width="100%" maxWidth={393} alignSelf="center">
      {children}
    </View>
  );
}
