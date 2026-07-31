import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import {
  CumulativeGraph,
  type CumulativeGraphValue,
} from '@/components/ui/cumulative-graph';
import { InstallCommand } from '@/components/ui/install-command';

const SAMPLE_VALUES: CumulativeGraphValue[] = buildSampleSeries();

function buildSampleSeries(): CumulativeGraphValue[] {
  const start = new Date('2026-01-01').getTime();
  const end = new Date('2026-05-30').getTime();
  const days = Math.round((end - start) / 86_400_000);
  const series: CumulativeGraphValue[] = [];
  for (let i = 0; i <= days; i++) {
    const t = i / days;
    const trend = 480 + t * 280;
    const noise = Math.sin(i * 0.32) * 18 + Math.cos(i * 0.18) * 12;
    const dip = i > 50 && i < 80 ? -(80 - i) * 1.2 : 0;
    const value = Math.max(470, trend + noise + dip);
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    series.push({ date, value: Number(value.toFixed(2)) });
  }
  return series;
}

export default function CumulativeGraphShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s cumulative-graph`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Cumulative Graph
          </Text>
          <Text fontSize={15} color="$color10">
            A bordered card with a smooth green line, dashed gridlines labeled on
            the right, monthly x-axis ticks, and a chip duration selector.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes{' '}
            <Text fontFamily="$mono">components/ui/cumulative-graph.tsx</Text>{' '}
            into your project. Requires <Text fontFamily="$mono">tamagui</Text>,{' '}
            <Text fontFamily="$mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="$mono">react-native-svg</Text>, and{' '}
            <Text fontFamily="$mono">dayjs</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Default"
            description="A smooth green line plot inside a bordered card. The right-side dashed gridlines label the peak, midpoint, and trough."
            code={`<CumulativeGraph values={values} />`}
          >
            <View width="100%" maxWidth={520}>
              <CumulativeGraph values={SAMPLE_VALUES} />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Duration toggle"
            description="The chip radio at the bottom filters the visible range. The line animates each time you switch."
            code={`<CumulativeGraph
  values={values}
  defaultDuration="3M"
/>`}
          >
            <View width="100%" maxWidth={520}>
              <CumulativeGraph values={SAMPLE_VALUES} defaultDuration="3M" />
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
