import { Minus, Plus, Shuffle } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { SlidingNumber } from '@/components/ui/sliding-number';

const money = (v: number) =>
  v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function SignedCurrency({
  value,
  fontSize = 34,
  color,
  ...rest
}: {
  value: number;
  fontSize?: number;
  color?: string;
  stagger?: number;
  duration?: number;
  staggerFrom?: 'right' | 'left';
  slideFrom?: 'top' | 'bottom' | 'auto';
}) {
  const sign = value >= 0 ? '+' : '-';
  const abs = Math.abs(value);
  return (
    <SlidingNumber
      value={abs}
      prefix={`${sign}$`}
      format={money}
      fontSize={fontSize}
      color={color}
      {...rest}
    />
  );
}

function CurrencyDemo() {
  const [value, setValue] = useState(476.78);
  return (
    <YStack gap="$3" ai="center">
      <SignedCurrency value={value} color={value >= 0 ? '$green11' : '$red11'} />
      <XStack gap="$2">
        <Button
          size="small"
          variant="secondary"
          icon={Minus}
          onPress={() => setValue((v) => Number((v - 50).toFixed(2)))}
        >
          50
        </Button>
        <Button
          size="small"
          variant="secondary"
          icon={Plus}
          onPress={() => setValue((v) => Number((v + 50).toFixed(2)))}
        >
          50
        </Button>
        <Button
          size="small"
          variant="secondary"
          icon={Shuffle}
          onPress={() => setValue(Number((Math.random() * 2000 - 1000).toFixed(2)))}
        >
          Random
        </Button>
      </XStack>
    </YStack>
  );
}

function StaggerDemo() {
  const [value, setValue] = useState(123456);
  const bump = () => setValue((v) => v + Math.floor(Math.random() * 90000) + 10000);
  return (
    <YStack gap="$4" ai="center">
      <YStack gap="$1" ai="center">
        <Text fos={11} col="$color10">
          staggerFrom="right"
        </Text>
        <SlidingNumber value={value} fontSize={30} staggerFrom="right" />
      </YStack>
      <YStack gap="$1" ai="center">
        <Text fos={11} col="$color10">
          staggerFrom="left"
        </Text>
        <SlidingNumber value={value} fontSize={30} staggerFrom="left" />
      </YStack>
      <Button size="small" onPress={bump}>
        Bump
      </Button>
    </YStack>
  );
}

function DirectionDemo() {
  const [value, setValue] = useState(1000);
  return (
    <YStack gap="$4" ai="center">
      <XStack gap="$5" ai="center" fw="wrap" jc="center">
        <YStack gap="$1" ai="center">
          <Text fos={11} col="$color10">
            auto
          </Text>
          <SlidingNumber value={value} fontSize={26} slideFrom="auto" />
        </YStack>
        <YStack gap="$1" ai="center">
          <Text fos={11} col="$color10">
            top
          </Text>
          <SlidingNumber value={value} fontSize={26} slideFrom="top" />
        </YStack>
        <YStack gap="$1" ai="center">
          <Text fos={11} col="$color10">
            bottom
          </Text>
          <SlidingNumber value={value} fontSize={26} slideFrom="bottom" />
        </YStack>
      </XStack>
      <XStack gap="$2">
        <Button size="small" variant="secondary" onPress={() => setValue((v) => v - 111)}>
          −111
        </Button>
        <Button size="small" variant="secondary" onPress={() => setValue((v) => v + 111)}>
          +111
        </Button>
      </XStack>
    </YStack>
  );
}

function StylingDemo() {
  const [value, setValue] = useState(9.8);
  return (
    <YStack gap="$3" ai="center">
      <SlidingNumber
        value={value}
        prefix="★ "
        format={(v) => v.toFixed(1)}
        fontSize={48}
        fontWeight="700"
        color="$orange10"
      />
      <XStack gap="$2">
        <Button
          size="small"
          variant="secondary"
          onPress={() =>
            setValue((v) => Math.max(0, Number((v - 0.3).toFixed(1))))
          }
        >
          −0.3
        </Button>
        <Button
          size="small"
          variant="secondary"
          onPress={() =>
            setValue((v) => Math.min(10, Number((v + 0.3).toFixed(1))))
          }
        >
          +0.3
        </Button>
      </XStack>
    </YStack>
  );
}

export default function SlidingNumberShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s sliding-number`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Sliding Number
          </Text>
          <Text fontSize={15} color="$color10">
            Digit-by-digit ticker. Only the characters that change slide — the rest stay
            put. Staggers across positions so multi-digit updates feel like a carry
            rolling through, not a hard swap.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/sliding-number.tsx</Text> into
            your project. Requires <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Signed currency"
            description="Value drives an absolute amount; prefix carries the sign. Colour is derived at the call site so the whole component recolours on flip."
            code={`const [value, setValue] = useState(476.78);
const sign = value >= 0 ? '+' : '-';
const abs = Math.abs(value);
const money = (v: number) =>
  v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

<SlidingNumber
  value={abs}
  prefix={\`\${sign}$\`}
  format={money}
  fontSize={34}
  color={value >= 0 ? '$green11' : '$red11'}
/>`}
          >
            <CurrencyDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Stagger direction"
            description="`staggerFrom` picks which end goes first. Right feels like a carry propagating left; left feels like the leading digits update first."
            code={`<SlidingNumber value={value} staggerFrom="right" />
<SlidingNumber value={value} staggerFrom="left" />`}
          >
            <StaggerDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Slide direction"
            description="`slideFrom='auto'` uses `'bottom'` when the numeric value grows and `'top'` when it shrinks. Force one side to override."
            code={`<SlidingNumber value={value} slideFrom="auto" />
<SlidingNumber value={value} slideFrom="top" />
<SlidingNumber value={value} slideFrom="bottom" />`}
          >
            <DirectionDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Styling"
            description="Standard font props plus `prefix` / `suffix`. `color` accepts Tamagui tokens or raw colour strings."
            code={`<SlidingNumber
  value={9.8}
  prefix="★ "
  format={(v) => v.toFixed(1)}
  fontSize={48}
  fontWeight="700"
  color="$orange10"
/>`}
          >
            <StylingDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Tuning speed"
            description="`duration` is the per-character slide (ms); `stagger` is the delay between adjacent changed characters."
            code={`<SlidingNumber value={value} duration={300} stagger={30} />
<SlidingNumber value={value} duration={800} stagger={120} />`}
          >
            <TuningDemo />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function TuningDemo() {
  const [value, setValue] = useState(2468);
  return (
    <YStack gap="$4" ai="center">
      <YStack gap="$1" ai="center">
        <Text fos={11} col="$color10">
          duration=300, stagger=30
        </Text>
        <SlidingNumber value={value} fontSize={26} duration={300} stagger={30} />
      </YStack>
      <YStack gap="$1" ai="center">
        <Text fos={11} col="$color10">
          duration=800, stagger=120
        </Text>
        <SlidingNumber value={value} fontSize={26} duration={800} stagger={120} />
      </YStack>
      <Button
        size="small"
        onPress={() => setValue((v) => v + Math.floor(Math.random() * 9000) + 1000)}
      >
        Bump
      </Button>
    </YStack>
  );
}
