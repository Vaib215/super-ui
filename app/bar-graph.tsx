import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import {
  BarGraph,
  type BarGraphValue,
} from '@/components/ui/bar-graph';
import { InstallCommand } from '@/components/ui/install-command';

const SAMPLE_VALUES: BarGraphValue[] = buildSampleSeries();

function buildSampleSeries(): BarGraphValue[] {
  const series: BarGraphValue[] = [];
  const start = new Date('2020-01-01');
  for (let i = 0; i < 72; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const yearIdx = d.getFullYear() - 2020;
    const monthIdx = d.getMonth();
    const sine = Math.sin(i * 0.65) * 4500;
    const cosine = Math.cos(i * 0.32) * 2200;
    const yearWave = Math.sin(yearIdx * 0.9) * 3000;
    const monthWave = (monthIdx % 5) * 800;
    let value = 7000 + sine + cosine + yearWave + monthWave;

    if (yearIdx === 2 && monthIdx >= 2 && monthIdx <= 4) value *= 0.05;
    if (yearIdx === 3) value *= 0.55;
    if (yearIdx === 4) value *= 0.45;
    if (yearIdx === 5) value *= 1.4;
    if (yearIdx === 6 && monthIdx === 5) value = 40000;

    value = Math.max(value, 0);
    if (Math.random() < 0.12) value = 0;
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    series.push({ date, value: Math.round(value) });
  }
  return series.filter((v) => v.value > 0);
}

export default function BarGraphShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s bar-graph`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Bar Graph
          </Text>
          <Text fontSize={15} color="$color10">
            Monthly payout timeline. Tap any bar to drill into that month, with
            optional Super Month highlight, Max Recovery band, footer stats,
            and 1Y / 3Y / Max duration filter.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/bar-graph.tsx</Text>{' '}
            into your project. Requires{' '}
            <Text fontFamily="$mono">tamagui</Text>,{' '}
            <Text fontFamily="$mono">react-native-svg</Text>,{' '}
            <Text fontFamily="$mono">dayjs</Text>, and{' '}
            <Text fontFamily="$mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Monthly payout timeline"
            description="Full layout from the spec — Super Month, Max Recovery band, stats row, and duration filter."
            code={`<BarGraph
  values={values}
  superMonth={{ date: '2026-06-01', value: 40000, label: 'Super Month' }}
  recoveryRange={{ from: '2022-03-01', to: '2022-05-01', label: '2 M' }}
  defaultSelectedDate="2025-05-01"
  averagePayout={7000}
  payoutMonths={{ current: 42, total: 66 }}
/>`}>
            <View width="100%" maxWidth={560}>
              <BarGraph
                values={SAMPLE_VALUES}
                superMonth={{
                  date: '2026-06-01',
                  value: 40000,
                  label: 'Super Month',
                }}
                recoveryRange={{
                  from: '2022-03-01',
                  to: '2022-05-01',
                  label: '2 M',
                }}
                defaultSelectedDate="2025-05-01"
                averagePayout={7000}
                payoutMonths={{ current: 42, total: 66 }}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Duration toggle"
            description="The chip radio filters the visible range. Switch to 1Y or 3Y to focus on a recent window."
            code={`<BarGraph
  values={values}
  defaultDuration="3Y"
  averagePayout={7000}
  payoutMonths={{ current: 28, total: 36 }}
/>`}>
            <View width="100%" maxWidth={560}>
              <BarGraph
                values={SAMPLE_VALUES}
                defaultDuration="3Y"
                averagePayout={7000}
                payoutMonths={{ current: 28, total: 36 }}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Bare timeline"
            description="Drop the stats row, recovery band, and Super Month for a plain monthly bar chart."
            code={`<BarGraph
  values={values}
  instruction={undefined}
  footnote={undefined}
/>`}>
            <View width="100%" maxWidth={560}>
              <BarGraph
                values={SAMPLE_VALUES}
                instruction={undefined}
                footnote={undefined}
              />
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
