import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import {
  CalendarGraph,
  type CalendarGraphColumns,
  type CalendarGraphValue,
} from '@/components/ui/calendar-graph';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Radio } from '@/components/ui/radio';

const SAMPLE_MONTH = '2026-03';

const SAMPLE_VALUES: CalendarGraphValue[] = [
  { date: '2026-03-02', pnl: 1200 },
  { date: '2026-03-04', pnl: 880 },
  { date: '2026-03-05', pnl: 420 },
  { date: '2026-03-08', pnl: 1450 },
  { date: '2026-03-10', pnl: 320 },
  { date: '2026-03-11', pnl: -510 },
  { date: '2026-03-12', pnl: 980 },
  { date: '2026-03-16', pnl: 760 },
  { date: '2026-03-17', pnl: -340 },
  { date: '2026-03-19', pnl: 1100 },
];

export default function CalendarGraphShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s calendar-graph`;

  const [columns, setColumns] = useState<CalendarGraphColumns>(7);

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Calendar Graph
          </Text>
          <Text fontSize={15} color="$color10">
            A monthly trade calendar that colors each day by P&amp;L outcome —
            profit, loss, or no trades. Configure rows of 7 (vertical) or 14
            (wide) days.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes{' '}
            <Text fontFamily="$mono">components/ui/calendar-graph.tsx</Text>{' '}
            into your project. Requires <Text fontFamily="$mono">tamagui</Text>{' '}
            and <Text fontFamily="$mono">dayjs</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="7 columns (default)"
            description="Standard weekly grid with one row per week. Selected day is outlined in green."
            code={`<CalendarGraph
  values={values}
  month="2026-03"
  defaultSelectedDate="2026-03-19"
/>`}
          >
            <View width="100%" maxWidth={360}>
              <CalendarGraph
                values={SAMPLE_VALUES}
                month={SAMPLE_MONTH}
                defaultSelectedDate="2026-03-19"
                columnsPerRow={7}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="14 columns (wide)"
            description="Pairs two weeks per row to produce a horizontally-oriented calendar — handy on wider screens."
            code={`<CalendarGraph
  values={values}
  month="2026-03"
  columnsPerRow={14}
/>`}
          >
            <View width="100%" maxWidth={560}>
              <CalendarGraph
                values={SAMPLE_VALUES}
                month={SAMPLE_MONTH}
                defaultSelectedDate="2026-03-19"
                columnsPerRow={14}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Interactive toggle"
            description="Drive columnsPerRow from external state to let the user flip between layouts."
            code={`const [columns, setColumns] = useState<7 | 14>(7);

<Radio
  variant="chip"
  size="small"
  layout="inline"
  value={String(columns)}
  onValueChange={(v) => setColumns(Number(v) as 7 | 14)}
  options={[
    { value: '7', label: '7 / row' },
    { value: '14', label: '14 / row' },
  ]}
/>
<CalendarGraph values={values} columnsPerRow={columns} />`}
          >
            <YStack
              width="100%"
              maxWidth={columns === 14 ? 560 : 360}
              gap="$3"
              ai="center"
            >
              <Radio
                variant="chip"
                size="small"
                layout="inline"
                value={String(columns)}
                onValueChange={(v) =>
                  setColumns(Number(v) as CalendarGraphColumns)
                }
                options={[
                  { value: '7', label: '7 / row' },
                  { value: '14', label: '14 / row' },
                ]}
              />
              <CalendarGraph
                values={SAMPLE_VALUES}
                month={SAMPLE_MONTH}
                defaultSelectedDate="2026-03-19"
                columnsPerRow={columns}
              />
            </YStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
