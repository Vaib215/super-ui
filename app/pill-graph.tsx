import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { PillGraph, type PillGraphValue } from '@/components/ui/pill-graph';

function buildSeries(count: number, seed = 1): PillGraphValue[] {
  const series: PillGraphValue[] = [];
  let x = seed;
  for (let i = 0; i < count; i++) {
    x = (x * 9301 + 49297) % 233280;
    const rand = x / 233280;
    const sign = rand > 0.5 ? 1 : -1;
    const magnitude = 0.2 + Math.abs(Math.sin(i * 0.7 + seed)) * 0.9;
    series.push({ id: `p${i}`, value: sign * magnitude });
  }
  return series;
}

const SAMPLE_VALUES = buildSeries(48, 3);
const SAMPLE_SHORT = buildSeries(20, 7);

export default function PillGraphShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s pill-graph`;

  const [selected, setSelected] = useState<PillGraphValue | null>(null);

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Pill Graph
          </Text>
          <Text fontSize={15} color="$color10">
            Horizontally scrollable pill chart. Green pills rise above the
            baseline for positive values, pink pills fall below for negative
            values. Tap any pill to activate it. The view starts scrolled to
            the right edge so the most recent entries are visible first.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/pill-graph.tsx</Text>{' '}
            into your project. Requires{' '}
            <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">react-native</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Default — starts at the right edge"
            description="Values fill left-to-right; on mount the scroller jumps to the far right so the newest entries are in view. Drag horizontally to explore older ones."
            code={`<PillGraph
  values={values}
  defaultSelectedId="p42"
  onSelect={(v) => console.log(v.id)}
/>`}
          >
            <View width="100%" maxWidth={520}>
              <PillGraph
                values={SAMPLE_VALUES}
                defaultSelectedId="p42"
                onSelect={setSelected}
              />
              <XStack mt="$2" jc="center">
                <Text fontSize={12} color="$color10">
                  Selected:{' '}
                  <Text fontFamily="$mono" color="$color12">
                    {selected ? `${selected.id} (${selected.value.toFixed(2)})` : 'none'}
                  </Text>
                </Text>
              </XStack>
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Start scrolled to the left"
            description="Pass `initialScroll='start'` to begin from the earliest value instead of the latest."
            code={`<PillGraph
  values={values}
  initialScroll="start"
  defaultSelectedId="p3"
/>`}
          >
            <View width="100%" maxWidth={520}>
              <PillGraph
                values={SAMPLE_SHORT}
                initialScroll="start"
                defaultSelectedId="p3"
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Custom colors and sizing"
            description="Tune pill width, gap, and the four palette slots to match your app."
            code={`<PillGraph
  values={values}
  pillWidth={12}
  pillGap={8}
  height={130}
  positiveColor="#7DD3FC"
  negativeColor="#FDBA74"
  activeColor="#0369A1"
  lineColor="#CBD5E1"
/>`}
          >
            <View width="100%" maxWidth={520}>
              <PillGraph
                values={SAMPLE_VALUES}
                pillWidth={12}
                pillGap={8}
                height={130}
                positiveColor="#7DD3FC"
                negativeColor="#FDBA74"
                activeColor="#0369A1"
                lineColor="#CBD5E1"
              />
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
