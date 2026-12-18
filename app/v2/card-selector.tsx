import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { CardSelector, useCardSelectorItem } from '@/components/v2/card-selector';

const STYLES = [
  { value: 'careful', subtitle: 'small swings', bars: [16, 24, 20, -16, 28, 20, 14] },
  { value: 'moderate', subtitle: 'some swings', bars: [20, 40, 28, -26, 48, 32, 24] },
  { value: 'growth', subtitle: 'big swings', bars: [24, 60, 16, -44, 72, 40, 32] },
];

export default function CardSelectorShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Card Selector
          </Text>
          <Text fontSize={15} color="color10">
            A row of joined cards to pick one from, each with a title, a subtitle and a mini bar
            histogram. The selection slides between cards with an accent bar and a soft glow.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s card-selector`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/card-selector.tsx</Text> into your
            project. Requires <Text fontFamily="mono">tamagui</Text> and{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Your match"
            description="Bars share one scale across cards, so bigger swings read taller. highlight replaces the subtitle while a card is selected. It is a radio group: Tab focuses the selected card, arrow keys (and Home/End) move the selection, and each card reads as “title, subtitle”."
            code={`const [style, setStyle] = useState('moderate');

<CardSelector value={style} onValueChange={setStyle} aria-label="Investing style">
  <CardSelector.Item
    value="careful"
    title="careful"
    subtitle="small swings"
    bars={[16, 24, 20, -16, 28, 20, 14]}
  />
  <CardSelector.Item
    value="moderate"
    title="moderate"
    subtitle="some swings"
    highlight="your match"
    bars={[20, 40, 28, -26, 48, 32, 24]}
  />
  <CardSelector.Item
    value="growth"
    title="growth"
    subtitle="big swings"
    bars={[24, 60, 16, -44, 72, 40, 32]}
  />
</CardSelector>`}
          >
            <MatchDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Controlled"
            description="Own the value and drive it from outside. null shows no selection."
            code={`const [value, setValue] = useState<string | null>(null);

<CardSelector value={value} onValueChange={setValue}>{items}</CardSelector>
<Button onPress={() => setValue('growth')}>growth</Button>
<Button onPress={() => setValue(null)}>clear</Button>`}
          >
            <ControlledDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Custom visual"
            description="Pass children instead of bars. useCardSelectorItem tells the visual whether its card is selected."
            code={`function Price({ amount }) {
  const { selected } = useCardSelectorItem();
  return (
    <Text fontSize={22} fontWeight="700" color={selected ? 'color12' : 'color8'}>
      {amount}
    </Text>
  );
}

<CardSelector defaultValue="yearly" accentColor="green9">
  <CardSelector.Item value="monthly" title="monthly" subtitle="cancel anytime">
    <Price amount="₹299" />
  </CardSelector.Item>
  <CardSelector.Item value="yearly" title="yearly" subtitle="billed once" highlight="2 months free">
    <Price amount="₹2,990" />
  </CardSelector.Item>
</CardSelector>`}
          >
            <Frame>
              <CardSelector defaultValue="yearly" accentColor="green9" aria-label="Plan">
                <CardSelector.Item value="monthly" title="monthly" subtitle="cancel anytime">
                  <Price amount="₹299" />
                </CardSelector.Item>
                <CardSelector.Item
                  value="yearly"
                  title="yearly"
                  subtitle="billed once"
                  highlight="2 months free"
                >
                  <Price amount="₹2,990" />
                </CardSelector.Item>
              </CardSelector>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Four cards, disabled, no glow"
            description="Any number of cards. Disabled cards are skipped by taps and arrow keys."
            code={`<CardSelector
  defaultValue="q2"
  glow={false}
  accentColor="color12"
  selectedBackgroundColor="color2"
>
  <CardSelector.Item value="q1" title="Q1" subtitle="+4%" bars={[3, 5, -2, 4]} />
  <CardSelector.Item value="q2" title="Q2" subtitle="+7%" bars={[4, -1, 6, 5]} />
  <CardSelector.Item value="q3" title="Q3" subtitle="-2%" bars={[-3, 2, -4, 1]} />
  <CardSelector.Item value="q4" title="Q4" subtitle="soon" disabled />
</CardSelector>`}
          >
            <Frame>
              <CardSelector
                defaultValue="q2"
                glow={false}
                accentColor="color12"
                selectedBackgroundColor="color2"
                aria-label="Quarter"
              >
                <CardSelector.Item value="q1" title="Q1" subtitle="+4%" bars={[3, 5, -2, 4]} />
                <CardSelector.Item value="q2" title="Q2" subtitle="+7%" bars={[4, -1, 6, 5]} />
                <CardSelector.Item value="q3" title="Q3" subtitle="-2%" bars={[-3, 2, -4, 1]} />
                <CardSelector.Item value="q4" title="Q4" subtitle="soon" disabled />
              </CardSelector>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function styleItems(match?: string) {
  return STYLES.map((s) => (
    <CardSelector.Item
      key={s.value}
      value={s.value}
      title={s.value}
      subtitle={s.subtitle}
      highlight={s.value === match ? 'your match' : undefined}
      bars={s.bars}
    />
  ));
}

function MatchDemo() {
  const [style, setStyle] = useState('moderate');
  return (
    <Frame>
      <Text
        fontFamily="PT Serif Bold"
        fontSize={28}
        lineHeight="34px"
        color="color12"
        ta="center"
        marginBottom="6"
      >
        {`you're a\n${style} investor`}
      </Text>
      <CardSelector value={style} onValueChange={setStyle} aria-label="Investing style">
        {styleItems('moderate')}
      </CardSelector>
      <Text fontSize={12} color="color9" ta="center" marginTop="5">
        based on your answers
      </Text>
    </Frame>
  );
}

function ControlledDemo() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Frame>
      <CardSelector value={value} onValueChange={setValue} aria-label="Investing style">
        {styleItems()}
      </CardSelector>
      <XStack gap="2" jc="center" flexWrap="wrap" marginTop="5">
        {STYLES.map((s) => (
          <Button
            key={s.value}
            size="small"
            variant={s.value === value ? undefined : 'secondary'}
            onPress={() => setValue(s.value)}
          >
            {s.value}
          </Button>
        ))}
        <Button size="small" variant="secondary" onPress={() => setValue(null)}>
          clear
        </Button>
      </XStack>
    </Frame>
  );
}

function Price({ amount }: { amount: string }) {
  const { selected } = useCardSelectorItem();
  return (
    <Text
      fontSize={22}
      fontWeight="700"
      color={selected ? 'color12' : 'color8'}
      paddingHorizontal={16}
      paddingBottom={18}
      transition="smooth"
    >
      {amount}
    </Text>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={360} alignSelf="center">
      {children}
    </View>
  );
}
