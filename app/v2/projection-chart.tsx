import { useRef, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { OptionList } from '@/components/v2/option-list';
import { ProjectionChart, type ProjectionSeries } from '@/components/v2/projection-chart';

/** ₹1,28,000 → ₹1.28L, ₹88,000 → ₹88K. */
const inr = (v: number) => {
  const trim = (n: number) => String(Math.round(n * 100) / 100);
  if (Math.abs(v) >= 1e5) return `₹${trim(v / 1e5)}L`;
  if (Math.abs(v) >= 1e3) return `₹${trim(v / 1e3)}K`;
  return `₹${Math.round(v)}`;
};

const k = (values: number[]) => values.map((v) => v * 1000);

const SWINGS: (ProjectionSeries & { title: string; body: string; low: string; high: string })[] = [
  {
    id: 'small',
    label: 'small swing',
    title: 'small',
    body: 'less risk, less return',
    low: '-2%',
    high: '+8%',
    values: k([100, 99.4, 98.6, 97.8, 98.4, 99.4, 100.4, 101, 101.8, 104, 105.6, 106.8, 108]),
  },
  {
    id: 'medium',
    label: 'medium swing',
    title: 'medium',
    body: 'medium risk, medium return',
    low: '-6%',
    high: '+16%',
    values: k([100, 97.5, 95, 94, 95.5, 97.5, 99.5, 101.5, 101.5, 105.5, 109.5, 113, 116]),
  },
  {
    id: 'big',
    label: 'big swing',
    title: 'big',
    body: 'high risk, high return',
    low: '-12%',
    high: '+28%',
    values: k([100, 95, 91, 88, 91, 96.5, 93, 100, 108, 112, 115, 111, 128]),
  },
];

const SERIES: ProjectionSeries[] = SWINGS.map(({ id, label, values }) => ({ id, label, values }));

// The curves from the Figma "Answers · Q6 (graph reacts)" frames.
const Q6: (ProjectionSeries & { title: string; body: string })[] = [
  {
    id: 'small',
    label: 'small swing',
    title: 'small',
    body: 'less risk, less return',
    values: k([100, 99.53, 99, 98, 99.42, 101, 102.18, 103, 102, 103.96, 106, 107.14, 108]),
  },
  {
    id: 'medium',
    label: 'medium swing',
    title: 'medium',
    body: 'medium risk, medium return',
    values: k([100, 98.3, 96.5, 94, 96.21, 99, 101.82, 104, 101, 105.26, 110, 113.21, 116]),
  },
  {
    id: 'big',
    label: 'big swing',
    title: 'big',
    body: 'high risk, high return',
    values: k([100, 95, 90.36, 88, 91.94, 97, 93, 100.36, 108, 112.47, 115, 111, 128]),
  },
];

const QUARTERS: ProjectionSeries[] = [
  { id: 'low', values: [500, 470, 520, 560, 610] },
  { id: 'mid', values: [500, 540, 590, 620, 700] },
  { id: 'high', values: [500, 580, 560, 690, 820] },
];

export default function ProjectionChartShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Projection Chart
          </Text>
          <Text fontSize={15} color="color10">
            Several possible paths of a value over time. The lines draw in on mount, and
            selectedId highlights one of them so a list of options can drive the chart.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s projection-chart`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/projection-chart.tsx</Text> into your
            project. Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Driven by options"
            description="Pick a row to highlight its line. The others fade back. Tap it again to clear. The chart's screen reader label describes the highlighted path, or the whole range and the hint when none is. The rows are a radio group: Tab to it, arrow keys move."
            code={`const [selected, setSelected] = useState<string | null>(null);

<ProjectionChart
  series={series}
  selectedId={selected}
  base={100000}
  format={inr}
  hint="pick a swing below to see it here"
  startLabel="today"
  endLabel="1 year"
  footnote="these are example ranges, not promises."
/>

{options.map((o) => (
  <OptionRow
    key={o.id}
    selected={o.id === selected}
    onPress={() => setSelected(o.id === selected ? null : o.id)}
  />
))}`}
          >
            <SelectionDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Focus mode"
            description="Focus mode shows every path in thin grey until one is picked. Picking a row fades in the gain and loss bands and colours that path where it already is: green above the base and red below it, with a shaded area, a low marker and an end marker with pills. The other grey paths fade out. Picking another row morphs the line, area, markers and pills to the new path on the UI thread; clearing the pick reverses it. idleColor sets the grey, morphDuration the morph (450ms). Reduced motion snaps."
            code={`const [selected, setSelected] = useState<string | null>(null);

<ProjectionChart
  mode="focus"
  series={series}
  selectedId={selected}
  base={100000}
  min={88000}
  max={128000}
  format={inr}
  hint="pick a swing below to see it here"
  startLabel="Today"
  endLabel="1 year"
  footnote="these are example ranges, not promises."
  fontFamily="Figtree"
  upColor="#12B76A"
  downColor="#F04438"
  gainLabelColor="#067647"
  lossLabelColor="#B42318"
  upTint="#E7F8EF"
  upTextColor="#067647"
  downTint="#FEECEB"
  downTextColor="#B42318"
/>

<OptionList
  value={selected}
  onValueChange={setSelected}
  radioStyle="filled"
  indicatorColor="#0164FD"
  selectedColor="#1F1F1F"
  selectedBorderWidth={1.5}
  gap={12}
>
  {series.map((s) => (
    <OptionList.Item
      key={s.id}
      value={s.id}
      title={s.title}
      description={s.body}
      minHeight={58}
      paddingVertical={0}
      titleProps={{ fontWeight: '500', lineHeight: '20px', letterSpacing: 0.16 }}
      descriptionProps={{ color: '#8A8F9C' }}
    />
  ))}
</OptionList>`}
          >
            <FocusDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Focus mode, empty idle"
            description={'idle="none" keeps the plot empty until a series is picked, then draws it in from the left after the bands fade in. Later picks still morph.'}
            code={`<ProjectionChart mode="focus" idle="none" series={series} selectedId={selected} />`}
          >
            <FocusDemo idle="none" />
          </ComponentPreview>

          <ComponentPreview
            title="Draw-in"
            description="Lines draw in from the start label when the chart mounts or its data changes. Stays still with reduced motion."
            code={`<ProjectionChart
  key={replay}
  series={series}
  format={inr}
  startLabel="today"
  endLabel="1 year"
  duration={1600}
/>`}
          >
            <ReplayDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Custom styling"
            description="Straight segments, a fixed scale, your own colors and a shorter plot."
            code={`<ProjectionChart
  series={quarters}
  selectedId="mid"
  min={400}
  max={850}
  format={(v) => \`$\${v}\`}
  startLabel="Q1"
  endLabel="Q4"
  height={110}
  smoothing={0}
  lineColor="blue5"
  selectedColor="blue10"
  baselineColor="blue8"
/>`}
          >
            <Frame>
              <ProjectionChart
                series={QUARTERS}
                selectedId="mid"
                min={400}
                max={850}
                format={(v) => `$${v}`}
                startLabel="Q1"
                endLabel="Q4"
                height={110}
                smoothing={0}
                lineColor="blue5"
                selectedColor="blue10"
                baselineColor="blue8"
              />
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function SelectionDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((s) => (s === id ? null : id));
  const rows = useRef<(HTMLElement | null)[]>([]);
  const current = SWINGS.findIndex((s) => s.id === selected);

  // Radio group keys: arrows move and select, Home/End jump to the ends.
  const onKey = (i: number, key: string) => {
    const last = SWINGS.length - 1;
    const to =
      key === 'ArrowDown' || key === 'ArrowRight'
        ? i === last ? 0 : i + 1
        : key === 'ArrowUp' || key === 'ArrowLeft'
          ? i === 0 ? last : i - 1
          : key === 'Home'
            ? 0
            : key === 'End'
              ? last
              : -1;
    if (to < 0) return false;
    setSelected(SWINGS[to].id);
    rows.current[to]?.focus();
    return true;
  };

  return (
    <Frame>
      <Text
        fontFamily="PT Serif Bold"
        fontSize={28}
        lineHeight="34px"
        color="color12"
        ta="center"
      >
        which yearly swing{'\n'}feels okay?
      </Text>
      <Text fontSize={15} color="color11" ta="center" marginTop={8} marginBottom={20}>
        how ₹1L could move over one year
      </Text>
      <ProjectionChart
        series={SERIES}
        selectedId={selected}
        base={100000}
        format={inr}
        hint="pick a swing below to see it here"
        startLabel="today"
        endLabel="1 year"
        footnote="these are example ranges, not promises."
      />
      <YStack role="radiogroup" aria-label="Yearly swing" gap={12} marginTop={12}>
        {SWINGS.map((s, i) => (
          <OptionRow
            key={s.id}
            ref={(node: any) => {
              rows.current[i] = node;
            }}
            title={s.title}
            body={s.body}
            low={s.low}
            high={s.high}
            selected={s.id === selected}
            tabStop={current < 0 ? i === 0 : i === current}
            onPress={() => toggle(s.id)}
            onArrow={(key) => onKey(i, key)}
          />
        ))}
      </YStack>
    </Frame>
  );
}

function OptionRow({
  ref,
  title,
  body,
  low,
  high,
  selected,
  tabStop,
  onPress,
  onArrow,
}: {
  ref?: React.Ref<any>;
  title: string;
  body: string;
  low: string;
  high: string;
  selected: boolean;
  tabStop: boolean;
  onPress: () => void;
  onArrow: (key: string) => boolean;
}) {
  return (
    <XStack
      ref={ref}
      role="radio"
      aria-checked={selected}
      aria-label={`${title}, ${body}, ${low} to ${high}`}
      tabIndex={tabStop ? 0 : -1}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={2}
      ai="center"
      gap={12}
      paddingVertical={12}
      paddingLeft={20}
      paddingRight={20}
      borderWidth={1}
      borderColor={selected ? 'color12' : 'color5'}
      borderRadius={4}
      backgroundColor="color1 hover:color2 press:color3"
      cursor="pointer"
      onPress={onPress}
      onKeyDown={(e: any) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPress();
        } else if (onArrow(e.key)) {
          e.preventDefault();
        }
      }}
    >
      <YStack aria-hidden flex={1}>
        <Text fontSize={16} color="color12">
          {title}
        </Text>
        <Text fontSize={12} color="color10">
          {body}
        </Text>
      </YStack>
      <Text aria-hidden fontFamily="mono" fontSize={12} color="color10">
        <Text fontFamily="mono" fontSize={12} color="red10">
          {low}
        </Text>{' '}
        to{' '}
        <Text fontFamily="mono" fontSize={12} color="green10">
          {high}
        </Text>
      </Text>
      <View
        aria-hidden
        width={20}
        height={20}
        borderRadius={10}
        borderWidth={selected ? 6 : 1.5}
        borderColor={selected ? 'color12' : 'color7'}
      />
    </XStack>
  );
}

function FocusDemo({ idle }: { idle?: 'paths' | 'none' }) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <Frame>
      <ProjectionChart
        mode="focus"
        idle={idle}
        series={Q6}
        selectedId={selected}
        base={100000}
        min={88000}
        max={128000}
        format={inr}
        hint="pick a swing below to see it here"
        startLabel="Today"
        endLabel="1 year"
        footnote="these are example ranges, not promises."
        upColor="#12B76A"
        downColor="#F04438"
        gainLabelColor="#067647"
        lossLabelColor="#B42318"
        upTint="#E7F8EF"
        upTextColor="#067647"
        downTint="#FEECEB"
        downTextColor="#B42318"
      />
      <OptionList
        value={selected}
        onValueChange={setSelected}
        radioStyle="filled"
        indicatorColor="#0164FD"
        selectedColor="#1F1F1F"
        selectedBorderWidth={1.5}
        gap={12}
        marginTop={20}
        aria-label="Yearly swing"
      >
        {Q6.map((s) => (
          <OptionList.Item
            key={s.id}
            value={s.id}
            title={s.title}
            description={s.body}
            minHeight={58}
            paddingVertical={0}
            titleProps={{ fontWeight: '500', lineHeight: '20px', letterSpacing: 0.16 }}
            descriptionProps={{ color: '#8A8F9C' }}
          />
        ))}
      </OptionList>
      <Button variant="secondary" size="small" marginTop={12} disabled={selected == null} onPress={() => setSelected(null)}>
        Clear pick
      </Button>
    </Frame>
  );
}

function ReplayDemo() {
  const [replay, setReplay] = useState(0);
  return (
    <Frame>
      <ProjectionChart
        key={replay}
        series={SERIES}
        format={inr}
        startLabel="today"
        endLabel="1 year"
        duration={1600}
      />
      <XStack jc="center" marginTop="3">
        <Button size="small" variant="secondary" onPress={() => setReplay((r) => r + 1)}>
          Replay
        </Button>
      </XStack>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={345} alignSelf="center">
      {children}
    </View>
  );
}
