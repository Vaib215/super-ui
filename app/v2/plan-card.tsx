import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { PlanCard, type PlanCardStat } from '@/components/v2/plan-card';

const noop = () => {};

const STATS: PlanCardStat[] = [
  { label: 'Avg. Yearly Returns', value: '₹12,00,000', tone: 'positive' },
  { label: 'Annual XIRR', value: '120%', tone: 'positive' },
  { label: 'Max Drawdown', value: '-12%', tone: 'negative' },
];

const PLANS = [
  { value: '25k', title: '₹25K', returns: '₹13,500', xirr: '54%', dd: '-22%', investors: '1,204' },
  { value: '1l', title: '₹1L', returns: '₹82,000', xirr: '68%', dd: '-18%', investors: '3,410' },
  { value: '10l', title: '₹10L', returns: '₹12,00,000', xirr: '120%', dd: '-12%', investors: '5,332', recommended: true },
  { value: '25l', title: '₹25L', returns: '₹31,00,000', xirr: '124%', dd: '-11%', investors: '233' },
];

export default function PlanCardShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Plan Card
          </Text>
          <Text fontSize={15} color="color10">
            An option in an amount or plan picker: a big title with a caption, a Select button, a
            row of stats tinted by sign and a footer with meta text and a details link. Mark one
            as recommended, or group them into a single-choice list.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s plan-card`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/plan-card.tsx</Text>,{' '}
            <Text fontFamily="mono">button.tsx</Text>, <Text fontFamily="mono">stat-strip.tsx</Text>{' '}
            and <Text fontFamily="mono">text-link.tsx</Text> into your project. Requires{' '}
            <Text fontFamily="mono">tamagui</Text>, <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-svg</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Stats take a tone: positive values are green, negative red."
            code={`<PlanCard
  title="₹10L"
  caption="3 strategies"
  stats={[
    { label: 'Avg. Yearly Returns', value: '₹12,00,000', tone: 'positive' },
    { label: 'Annual XIRR', value: '120%', tone: 'positive' },
    { label: 'Max Drawdown', value: '-12%', tone: 'negative' },
  ]}
  meta="233 active investors"
  onSelect={select}
  onDetails={openDetails}
/>`}
          >
            <Frame>
              <PlanCard
                title="₹10L"
                caption="3 strategies"
                stats={STATS}
                meta="233 active investors"
                onSelect={noop}
                onDetails={noop}
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Recommended"
            description="Accent border, a badge sitting on the top edge, tinted stats and an accent Select button. Change the badge text with badge and the accent with accentColor / accentTint."
            code={`<PlanCard
  recommended
  title="₹10L"
  caption="3 strategies"
  stats={stats}
  meta="5,332 active investors"
  onSelect={select}
  onDetails={openDetails}
/>

<PlanCard recommended badge="Most popular" accentColor="green10" accentTint="green2" … />`}
          >
            <Frame>
              <YStack gap="6">
                <PlanCard
                  recommended
                  title="₹10L"
                  caption="3 strategies"
                  stats={STATS}
                  meta="5,332 active investors"
                  onSelect={noop}
                  onDetails={noop}
                />
                <PlanCard
                  recommended
                  badge="Most popular"
                  accentColor="green10"
                  accentTint="green2"
                  title="₹1L"
                  caption="2 strategies"
                  stats={[
                    { label: 'Avg. Yearly Returns', value: '₹82,000', tone: 'positive' },
                    { label: 'Annual XIRR', value: '68%', tone: 'positive' },
                    { label: 'Max Drawdown', value: '-18%', tone: 'negative' },
                  ]}
                  meta="3,410 active investors"
                  onSelect={noop}
                  onDetails={noop}
                />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Figma match"
            description="AC1 · select your basket: the brand colours passed as props (the defaults are theme tokens). positiveColor / negativeColor tint the stat values, linkColor sets the Details link apart from the accent, statDividerColor / accentDividerColor the stat dividers, buttonColor the plain cards' Select button. In the app also pass fontFamily (figtree)."
            code={`const brand = {
  accentColor: '#0164FD',
  accentTint: '#EEF4FF',
  accentDividerColor: '#D6E3FA',
  statsTint: '#F6F7F9',
  statDividerColor: '#E1E4EA',
  positiveColor: '#067647',
  negativeColor: '#B42318',
  linkColor: '#0150CA',
  buttonColor: '#111111',
} as const;

<PlanCard.Group value={amount} onValueChange={setAmount} aria-label="Basket" gap={16}>
  <PlanCard
    {...brand}
    value="25k"
    title="₹25K"
    caption="basket of 5 algos"
    stats={[
      { label: 'Avg. Yearly Returns', value: '₹15,000', tone: 'positive' },
      { label: 'Annual XIRR', value: '60%', tone: 'positive' },
      { label: 'Max Drawdown', value: '−20%', tone: 'negative' },
    ]}
    meta="1,204 active investors"
    onDetails={openDetails}
  />
  <PlanCard {...brand} value="1l" recommended title="₹1L" … />
</PlanCard.Group>`}
          >
            <FigmaDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Picker group"
            description="PlanCard.Group makes a radio group: tap a card or its Select button, or Tab to the selected card's button and use the arrow keys. A selected card gets a thicker border and a checked button."
            code={`const [amount, setAmount] = useState('10l');

<PlanCard.Group value={amount} onValueChange={setAmount} aria-label="Starting amount">
  <PlanCard value="25k" title="₹25K" caption="3 strategies" stats={…} meta="1,204 active investors" onDetails={…} />
  <PlanCard value="1l" title="₹1L" caption="3 strategies" stats={…} meta="3,410 active investors" onDetails={…} />
  <PlanCard value="10l" recommended title="₹10L" caption="3 strategies" stats={…} meta="5,332 active investors" onDetails={…} />
  <PlanCard value="25l" title="₹25L" caption="3 strategies" stats={…} meta="233 active investors" onDetails={…} />
</PlanCard.Group>`}
          >
            <GroupDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Standalone selected"
            description="Outside a group, pass selected yourself. Select reads as a toggle button (aria-pressed)."
            code={`<PlanCard selected={picked} onSelect={() => setPicked(!picked)} title="₹5L" caption="2 strategies" stats={stats} />`}
          >
            <SelectedDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Card opens details"
            description={'pressable={false} with onPress makes the whole card its own button, e.g. to open details, while Select and Details keep their presses. It gets the same hover border, a darker border and a slight shrink while pressed, and on web role="button" named after the title, focusable, with Enter and Space. No haptic: it navigates.'}
            code={`<PlanCard
  pressable={false}
  onPress={() => openBasket('5l')}
  onSelect={() => select('5l')}
  onDetails={() => openBasket('5l')}
  title="₹5L"
  caption="2 strategies"
  stats={stats}
/>`}
          >
            <OpenDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Minimal and disabled"
            description="Every part but the title is optional. disabled dims the card and ignores presses."
            code={`<PlanCard title="₹50K" caption="1 strategy" meta="Opens Monday" onSelect={select} />
<PlanCard title="₹50L" caption="5 strategies" meta="Invite only" disabled onSelect={select} />`}
          >
            <Frame>
              <YStack gap="4">
                <PlanCard title="₹50K" caption="1 strategy" meta="Opens Monday" onSelect={noop} />
                <PlanCard
                  title="₹50L"
                  caption="5 strategies"
                  meta="Invite only"
                  disabled
                  onSelect={noop}
                />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="In a group the Select buttons are radios named by the title and caption (“₹10L, 3 strategies”) with roving tabindex and arrow keys; the card press is a pointer convenience on top. Each stat reads as one line, label then value. The details link is named “Details: ₹10L”."
            code={`<PlanCard.Group aria-label="Starting amount" …>`}
          >
            <Text fontSize={13} color="color10">
              Try it in the picker group above with Tab, arrow keys, Enter and Space.
            </Text>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function GroupDemo() {
  const [value, setValue] = useState('10l');
  return (
    <Frame>
      <YStack gap="4">
        <PlanCard.Group value={value} onValueChange={setValue} aria-label="Starting amount">
          {PLANS.map((p) => (
            <PlanCard
              key={p.value}
              value={p.value}
              recommended={p.recommended}
              title={p.title}
              caption="3 strategies"
              stats={[
                { label: 'Avg. Yearly Returns', value: p.returns, tone: 'positive' },
                { label: 'Annual XIRR', value: p.xirr, tone: 'positive' },
                { label: 'Max Drawdown', value: p.dd, tone: 'negative' },
              ]}
              meta={`${p.investors} active investors`}
              onDetails={noop}
            />
          ))}
        </PlanCard.Group>
        <Text fontSize={13} color="color10" ta="center">
          selected: {value}
        </Text>
      </YStack>
    </Frame>
  );
}

const BRAND = {
  accentColor: '#0164FD',
  accentTint: '#EEF4FF',
  accentDividerColor: '#D6E3FA',
  statsTint: '#F6F7F9',
  statDividerColor: '#E1E4EA',
  positiveColor: '#067647',
  negativeColor: '#B42318',
  linkColor: '#0150CA',
  buttonColor: '#111111',
} as const;

const FIGMA_PLANS = [
  { value: '25k', title: '₹25K', returns: '₹15,000', xirr: '60%', dd: '−20%', investors: '1,204' },
  { value: '1l', title: '₹1L', returns: '₹60,000', xirr: '60%', dd: '−20%', investors: '3,410', recommended: true },
  { value: '2l', title: '₹2L', returns: '₹1,20,000', xirr: '58%', dd: '−19%', investors: '2,118' },
];

function FigmaDemo() {
  const [value, setValue] = useState<string | null>(null);
  return (
    // The frame's Plans column: 393 wide, 28px on top, 16px sides, 16px between cards.
    <View width="100%" maxWidth={393} alignSelf="center" backgroundColor="white1" paddingTop={28} paddingHorizontal={16} paddingBottom={16}>
      <PlanCard.Group value={value} onValueChange={setValue} aria-label="Basket" gap={16}>
        {FIGMA_PLANS.map((p) => (
          <PlanCard
            key={p.value}
            {...BRAND}
            value={p.value}
            recommended={p.recommended}
            title={p.title}
            caption="basket of 5 algos"
            stats={[
              { label: 'Avg. Yearly Returns', value: p.returns, tone: 'positive' },
              { label: 'Annual XIRR', value: p.xirr, tone: 'positive' },
              { label: 'Max Drawdown', value: p.dd, tone: 'negative' },
            ]}
            meta={`${p.investors} active investors`}
            onDetails={noop}
          />
        ))}
      </PlanCard.Group>
    </View>
  );
}

function SelectedDemo() {
  const [picked, setPicked] = useState(true);
  return (
    <Frame>
      <PlanCard
        selected={picked}
        onSelect={() => setPicked((v) => !v)}
        title="₹5L"
        caption="2 strategies"
        stats={[
          { label: 'Avg. Yearly Returns', value: '₹4,10,000', tone: 'positive' },
          { label: 'Annual XIRR', value: '82%', tone: 'positive' },
          { label: 'Max Drawdown', value: '-15%', tone: 'negative' },
        ]}
        meta="812 active investors"
        onDetails={noop}
      />
    </Frame>
  );
}

function OpenDemo() {
  const [opened, setOpened] = useState(0);
  const [picked, setPicked] = useState(false);
  return (
    <Frame>
      <YStack gap="3">
        <PlanCard
          pressable={false}
          onPress={() => setOpened((n) => n + 1)}
          selected={picked}
          onSelect={() => setPicked((v) => !v)}
          onDetails={() => setOpened((n) => n + 1)}
          title="₹5L"
          caption="2 strategies"
          stats={STATS}
          meta="812 active investors"
        />
        <Text fontSize={13} color="color10">
          {opened === 0 ? 'Tap the card to open its details.' : `Details opened ${opened}×`}
        </Text>
      </YStack>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={393} alignSelf="center" paddingTop={10}>
      {children}
    </View>
  );
}
