import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { Graph, type GraphValue } from '@/components/ui/graph';
import { InstallCommand } from '@/components/ui/install-command';

const SAMPLE_VALUES: GraphValue[] = buildSampleSeries();

function buildSampleSeries(): GraphValue[] {
  const start = new Date('2026-01-11').getTime();
  const end = new Date('2026-05-24').getTime();
  const days = Math.round((end - start) / 86_400_000);
  const series: GraphValue[] = [];
  let value = 1900;
  for (let i = 0; i <= days; i++) {
    const t = i / days;
    const trend = 1820 + t * 220;
    const noise = Math.sin(i * 0.45) * 28 + Math.sin(i * 0.21) * 18 + Math.cos(i * 0.11) * 14;
    const dip = i > 22 && i < 38 ? -(38 - i) * 4.2 : 0;
    value = Math.max(1680, trend + noise + dip);
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    series.push({ date, value: Number(value.toFixed(2)) });
  }
  series[60] = { date: series[60].date, value: 1978.7 };
  return series;
}

export default function GraphShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s graph`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Graph
          </Text>
          <Text fontSize={15} color="$color10">
            A line graph you can scrub by dragging on mobile or hovering on desktop.
            Best and worst duration ranges render as colored vertical bands, and the
            path animates whenever the duration toggle changes.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/graph.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text>,{' '}
            <Text fontFamily="$mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="$mono">react-native-svg</Text>, and{' '}
            <Text fontFamily="$mono">dayjs</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="With worst duration band"
            description="Drag on mobile or move the cursor on desktop to read the value at any point."
            code={`<Graph
  values={values}
  worstRange={{ from: '2026-02-04', to: '2026-02-21' }}
/>`}>
            <View width="100%" maxWidth={460}>
              <Graph
                values={SAMPLE_VALUES}
                worstRange={{ from: '2026-02-04', to: '2026-02-21' }}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Duration toggle"
            description="The chip radio filters the visible range. The line animates each time you switch."
            code={`<Graph
  values={values}
  defaultDuration="3M"
/>`}>
            <View width="100%" maxWidth={460}>
              <Graph values={SAMPLE_VALUES} defaultDuration="3M" />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Bare line"
            description="Omit `worstRange` for a plain scrubbable line graph."
            code={`<Graph values={values} />`}>
            <View width="100%" maxWidth={460}>
              <Graph values={SAMPLE_VALUES} />
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
