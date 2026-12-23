import { BarChart3, LineChart, List, Table } from '@tamagui/lucide-icons-2';
import { useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { SegmentedControl } from '@/components/v2/segmented-control';

const PERIODS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

const DOCS = [
  { value: 'terms', label: 'Terms & MITC' },
  { value: 'charges', label: 'Charges' },
  { value: 'risk', label: 'Risk' },
];

export default function SegmentedControlShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Segmented Control
          </Text>
          <Text fontSize={15} color="color10">
            A row of mutually exclusive options. The track variant slides a white thumb across a grey
            pill on the UI thread; the pills variant lays out separate pills and scrolls sideways when
            they overflow. Arrow keys move the selection on the web, with a light haptic tick on phones.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s segmented-control`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/segmented-control.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">expo-haptics</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Track variant: equal-width segments, a white thumb that springs to the selection, and a darker, heavier label on the selected one."
            code={`const [period, setPeriod] = useState('week');

<SegmentedControl
  aria-label="Period"
  value={period}
  onValueChange={setPeriod}
  options={[
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ]}
/>`}
          >
            <Frame>
              <Controlled initial="week" />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Pills (Figma match)"
            description={`variant="pills": separate pills that hug their labels, here the tabs of the "C2 · fine print" sheet at the defaults (30pt pills, 14pt side padding, 13/16 medium labels, 8pt apart). The selected pill is solid; the rest are light grey.`}
            code={`<SegmentedControl
  variant="pills"
  aria-label="Documents"
  defaultValue="terms"
  options={[
    { value: 'terms', label: 'Terms & MITC' },
    { value: 'charges', label: 'Charges' },
    { value: 'risk', label: 'Risk' },
  ]}
/>`}
          >
            <Frame>
              <SegmentedControl variant="pills" aria-label="Documents" defaultValue="terms" options={DOCS} />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Overflowing pills"
            description="When the pills don't fit they scroll sideways, and the selected pill scrolls into view. Pass scrollable={false} to wrap them onto more lines instead."
            code={`<SegmentedControl
  variant="pills"
  aria-label="Category"
  defaultValue="all"
  options={[
    { value: 'all', label: 'All' },
    { value: 'equity', label: 'Equity' },
    { value: 'debt', label: 'Debt' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'gold', label: 'Gold' },
    { value: 'international', label: 'International' },
    { value: 'index', label: 'Index funds' },
  ]}
/>`}
          >
            <Frame>
              <SegmentedControl
                variant="pills"
                aria-label="Category"
                defaultValue="all"
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'equity', label: 'Equity' },
                  { value: 'debt', label: 'Debt' },
                  { value: 'hybrid', label: 'Hybrid' },
                  { value: 'gold', label: 'Gold' },
                  { value: 'international', label: 'International' },
                  { value: 'index', label: 'Index funds' },
                ]}
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="sm, md (default, as in the design) and lg, for both variants."
            code={`<SegmentedControl size="sm" options={periods} />
<SegmentedControl size="md" options={periods} />
<SegmentedControl size="lg" options={periods} />
<SegmentedControl variant="pills" size="sm" options={docs} />`}
          >
            <Frame>
              <YStack gap="4">
                {(['sm', 'md', 'lg'] as const).map((size) => (
                  <SegmentedControl key={size} size={size} aria-label={`Period ${size}`} options={PERIODS} defaultValue="week" />
                ))}
                {(['sm', 'md', 'lg'] as const).map((size) => (
                  <SegmentedControl
                    key={`p-${size}`}
                    variant="pills"
                    size={size}
                    aria-label={`Documents ${size}`}
                    options={DOCS}
                    defaultValue="charges"
                  />
                ))}
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Hug content, icons"
            description="fullWidth={false} sizes each segment to its label; the thumb measures and slides between unequal widths. Icons go before the label; icon-only options need an accessibilityLabel."
            code={`<SegmentedControl
  fullWidth={false}
  aria-label="Chart type"
  options={[
    { value: 'line', label: 'Line', icon: LineChart },
    { value: 'bars', label: 'Bars', icon: BarChart3 },
    { value: 'table', label: 'Table view', icon: Table },
  ]}
/>

<SegmentedControl
  fullWidth={false}
  size="sm"
  aria-label="Layout"
  options={[
    { value: 'chart', icon: LineChart, label: null, accessibilityLabel: 'Chart' },
    { value: 'list', icon: List, label: null, accessibilityLabel: 'List' },
  ]}
/>`}
          >
            <Frame>
              <YStack gap="4" ai="flex-start">
                <SegmentedControl
                  fullWidth={false}
                  aria-label="Chart type"
                  options={[
                    { value: 'line', label: 'Line', icon: LineChart },
                    { value: 'bars', label: 'Bars', icon: BarChart3 },
                    { value: 'table', label: 'Table view', icon: Table },
                  ]}
                />
                <SegmentedControl
                  fullWidth={false}
                  size="sm"
                  aria-label="Layout"
                  options={[
                    { value: 'chart', icon: LineChart, label: null, accessibilityLabel: 'Chart' },
                    { value: 'list', icon: List, label: null, accessibilityLabel: 'List' },
                  ]}
                />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Disable one option (skipped by arrow keys) or the whole control."
            code={`<SegmentedControl
  options={[
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month', disabled: true },
  ]}
/>
<SegmentedControl disabled options={periods} defaultValue="week" />`}
          >
            <Frame>
              <YStack gap="4">
                <SegmentedControl
                  aria-label="Period, month unavailable"
                  options={[
                    { value: 'day', label: 'Day' },
                    { value: 'week', label: 'Week' },
                    { value: 'month', label: 'Month', disabled: true },
                  ]}
                />
                <SegmentedControl disabled aria-label="Period, disabled" options={PERIODS} defaultValue="week" />
                <SegmentedControl
                  variant="pills"
                  aria-label="Documents, risk unavailable"
                  options={[...DOCS.slice(0, 2), { value: 'risk', label: 'Risk', disabled: true }]}
                />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Switching content"
            description='As tabs (the default semantics), pair each value with a panel. Use semantics="radio" when the control sets a value rather than switching views.'
            code={`const [doc, setDoc] = useState('terms');

<SegmentedControl variant="pills" value={doc} onValueChange={setDoc} options={docs} />
<Text role="tabpanel">{copy[doc]}</Text>

<SegmentedControl semantics="radio" aria-label="Order type" options={types} />`}
          >
            <Frame>
              <Panels />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Custom colors"
            description="trackColor, thumbColor, activeTextColor and inactiveTextColor, e.g. on a dark surface."
            code={`<SegmentedControl
  trackColor="color11"
  thumbColor="color1"
  activeTextColor="color12"
  inactiveTextColor="color5"
  options={periods}
/>`}
          >
            <Frame>
              <YStack backgroundColor="color12" padding="4" borderRadius={12}>
                <SegmentedControl
                  aria-label="Period on dark"
                  trackColor="color11"
                  thumbColor="color1"
                  activeTextColor="color12"
                  inactiveTextColor="color5"
                  options={PERIODS}
                  defaultValue="month"
                />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="tablist / tab with aria-selected (or radiogroup / radio with aria-checked). One segment is in the Tab order; Left / Right / Home / End move and select, skipping disabled options. Each segment is one accessible element on iOS and Android, and the thumb is hidden from screen readers. With reduced motion the thumb jumps instead of springing."
            code={`<SegmentedControl aria-label="Period" options={periods} />`}
          >
            <Frame>
              <SegmentedControl aria-label="Period" options={PERIODS} />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Liquid Glass"
            description="On iOS 26+ the track thumb is Liquid Glass (expo-glass-effect): the same fill and shadow under glass tinted with the fill, and while dragged it rises above the labels as a glass-rimmed lens that magnifies the labels sliding through it, then settles back. Android, web, older iOS and Reduce Transparency show the flat thumb, as here. glass={false} opts out; GlassProvider from glass.tsx sets the default for every v2 component. Chip, Button, NavHeader.Back, HeroHeader, Metric (glass pill), Carousel.Prev / Next, MediaCard and VideoSheet take the same prop. Their pressable glass surfaces also take the liquid press: they swell under the finger, lean after it while held and spring back."
            code={`import { GlassProvider } from '@/components/v2/glass';

// Glass thumb on iOS 26+, flat elsewhere; glass={false} keeps it flat.
<SegmentedControl options={periods} />
<SegmentedControl glass={false} options={periods} />

// App-wide default. A component's own glass prop wins.
<GlassProvider enabled={false}>
  <App />
</GlassProvider>`}
          >
            <Frame>
              <SegmentedControl aria-label="Period with glass" options={PERIODS} defaultValue="month" />
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <YStack width="100%" maxWidth={393} alignSelf="center">
      {children}
    </YStack>
  );
}

function Controlled({ initial }: { initial: string }) {
  const [period, setPeriod] = useState(initial);
  return <SegmentedControl aria-label="Period" value={period} onValueChange={setPeriod} options={PERIODS} />;
}

const COPY: Record<string, string> = {
  terms: 'Most important terms and conditions: what you agree to, how to cancel, and who to contact.',
  charges: 'A flat fee per order, plus exchange and regulatory charges passed on at cost.',
  risk: 'Prices move. You can lose part or all of what you put in, and past returns do not repeat.',
};

function Panels() {
  const [doc, setDoc] = useState('terms');
  return (
    <YStack gap="4">
      <SegmentedControl variant="pills" aria-label="Documents" value={doc} onValueChange={setDoc} options={DOCS} />
      <Text role="tabpanel" fontSize={14} lineHeight="20px" color="color11">
        {COPY[doc]}
      </Text>
      <SegmentedControl
        semantics="radio"
        size="sm"
        aria-label="Order type"
        defaultValue="market"
        options={[
          { value: 'market', label: 'Market' },
          { value: 'limit', label: 'Limit' },
        ]}
      />
    </YStack>
  );
}
