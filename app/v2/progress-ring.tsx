import { Gift, Minus, Plus } from '@tamagui/lucide-icons-2';
import { useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { ProgressRing } from '@/components/v2/progress-ring';
import { TextLink } from '@/components/v2/text-link';

const AMBER = '#D9A531';

export default function ProgressRingShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Progress Ring
          </Text>
          <Text fontSize={15} color="color10">
            A ring of short rounded segments, one per step, with finished ones filled, the one in
            progress highlighted and a fraction in the middle. Turn segments off for a continuous
            ring. Fills smoothly when the value changes.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s progress-ring`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/progress-ring.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-svg</Text> and{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="variant='dark' on a navy card: 3 of 13 done in bright blue, the month in progress in white, the rest dim. segmentColors pins the last slot (a bonus month) to amber. The card is written inline."
            code={`<ProgressRing
  variant="dark"
  total={13}
  value={3}
  caption="Counted"
  segmentColors={{ 12: '#D9A531' }}
  size={92}
/>`}
          >
            <Phone>
              <PlanCard />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Light"
            description="variant='light' (default) for white surfaces. Pick any colors with color, currentColor and trackColor."
            code={`<ProgressRing total={12} value={5} caption="months" />
<ProgressRing
  total={8}
  value={6}
  caption="lessons"
  color="green10"
  currentColor="orange9"
/>`}
          >
            <XStack gap="6" jc="center" flexWrap="wrap">
              <ProgressRing total={12} value={5} caption="months" />
              <ProgressRing
                total={8}
                value={6}
                caption="lessons"
                color="green10"
                currentColor="orange9"
              />
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Continuous"
            description="segmented={false} draws one arc from 12 o'clock with a round end."
            code={`<ProgressRing segmented={false} total={10} value={7} caption="complete" />
<ProgressRing
  segmented={false}
  total={100}
  value={68}
  variant="dark"
  thickness={10}
>
  <Text color="#fff" fontSize={20} fontWeight="600">68%</Text>
</ProgressRing>`}
          >
            <XStack gap="6" jc="center" flexWrap="wrap">
              <ProgressRing segmented={false} total={10} value={7} caption="complete" />
              <NavyTile>
                <ProgressRing segmented={false} total={100} value={68} variant="dark" thickness={10}>
                  <Text color="#fff" fontSize={20} fontWeight="600">
                    68%
                  </Text>
                </ProgressRing>
              </NavyTile>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="size sets the diameter; thickness, gap and text scale with it unless you set them."
            code={`<ProgressRing size={56} total={6} value={2} />
<ProgressRing size={96} total={10} value={7} />
<ProgressRing size={140} total={20} value={11} caption="days" gap={4} />`}
          >
            <XStack gap="6" jc="center" ai="center" flexWrap="wrap">
              <ProgressRing size={56} total={6} value={2} />
              <ProgressRing size={96} total={10} value={7} />
              <ProgressRing size={140} total={20} value={11} caption="days" gap={4} />
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Interactive"
            description="Change the value and the ring fills (or empties) on the UI thread, segment by segment. Screen readers hear the new value."
            code={`const [value, setValue] = useState(3);

<ProgressRing total={13} value={value} caption="Counted" />
<Stepper value={value} onChange={setValue} min={0} max={13} />`}
          >
            <StepperDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Custom centre"
            description="Pass children to replace the fraction, or showValue={false} for just the caption. cornerRadius up to half the thickness gives fully round ends."
            code={`<ProgressRing total={7} value={4} cornerRadius={4} thickness={8}>
  <Text fontSize={11} color="color10">STREAK</Text>
  <Text fontSize={20} fontWeight="600">4 days</Text>
</ProgressRing>`}
          >
            <XStack gap="6" jc="center" flexWrap="wrap">
              <ProgressRing total={7} value={4} cornerRadius={4} thickness={8} size={110}>
                <Text fontSize={11} letterSpacing={1} color="color10">
                  STREAK
                </Text>
                <Text fontSize={20} lineHeight="24px" fontWeight="600" color="color12">
                  4 days
                </Text>
              </ProgressRing>
              <ProgressRing total={5} value={5} showValue={false} caption="all done" size={110} />
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="The ring is a progressbar with min 0, max total and the value, read as 'value of total caption' (e.g. '3 of 13 counted'). Pass valueText for a better phrase and aria-label to name it. The drawing and centre text are hidden from screen readers."
            code={`<ProgressRing
  total={13}
  value={3}
  aria-label="Profitable months"
  valueText="3 of 13 months counted, December in progress"
/>`}
          >
            <XStack jc="center">
              <ProgressRing
                total={13}
                value={3}
                aria-label="Profitable months"
                valueText="3 of 13 months counted, December in progress"
                caption="Counted"
              />
            </XStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function PlanCard() {
  return (
    <YStack borderRadius={18} overflow="hidden" padding={20} paddingBottom={18}>
      <Navy id="pr-card" />
      <XStack ai="center" gap={12}>
        <YStack flex={1} minWidth={0}>
          <Text fontSize={11} lineHeight="14px" letterSpacing={1.6} color="rgba(255,255,255,0.6)">
            12 + 1 PROFITABLE MONTHS
          </Text>
          <Text marginTop={8} fontSize={30} lineHeight="36px" fontWeight="500" color="#fff">
            Month 4
          </Text>
          <Text marginTop={10} fontSize={14} lineHeight="18px" color="rgba(255,255,255,0.72)">
            December in progress
          </Text>
        </YStack>
        <ProgressRing
          variant="dark"
          total={13}
          value={3}
          caption="Counted"
          segmentColors={{ 12: AMBER }}
          size={92}
          aria-label="Profitable months"
        />
      </XStack>
      <View height={1} marginVertical={18} backgroundColor="rgba(255,255,255,0.1)" />
      <XStack ai="center" gap={12}>
        <View
          aria-hidden
          width={32}
          height={32}
          borderRadius={8}
          ai="center"
          jc="center"
          backgroundColor="rgba(217,165,49,0.16)"
        >
          <Gift size={16} color={AMBER} />
        </View>
        <YStack flex={1} minWidth={0} gap={2}>
          <Text fontSize={14} lineHeight="18px" fontWeight="600" color="#fff">
            +1 free month earned
          </Text>
          <Text fontSize={12} lineHeight="16px" color="rgba(255,255,255,0.6)">
            From referral · your plan is now 12 + 1 months
          </Text>
        </YStack>
      </XStack>
    </YStack>
  );
}

function StepperDemo() {
  const [value, setValue] = useState(3);
  const step = (d: number) => setValue((v) => Math.min(13, Math.max(0, v + d)));
  return (
    <YStack ai="center" gap="4">
      <ProgressRing total={13} value={value} caption="Counted" size={120} />
      <XStack ai="center" gap="4">
        <StepButton label="Decrease" disabled={value === 0} onPress={() => step(-1)}>
          <Minus size={18} />
        </StepButton>
        <Text width={64} ta="center" fontSize={15} color="color12">
          {value} / 13
        </Text>
        <StepButton label="Increase" disabled={value === 13} onPress={() => step(1)}>
          <Plus size={18} />
        </StepButton>
      </XStack>
      <XStack gap="3">
        <TextLink size="sm" icon={null} onPress={() => setValue(0)}>
          reset
        </TextLink>
        <TextLink size="sm" icon={null} onPress={() => setValue(13)}>
          fill
        </TextLink>
      </XStack>
    </YStack>
  );
}

function StepButton({
  label,
  disabled,
  onPress,
  children,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <View
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onPress={disabled ? undefined : onPress}
      onKeyDown={(e: any) => {
        if (disabled || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        onPress();
      }}
      width={40}
      height={40}
      borderRadius={999}
      borderWidth={1}
      borderColor="color6"
      backgroundColor="color1 hover:color3"
      opacity={disabled ? 0.4 : 1}
      ai="center"
      jc="center"
      cursor={disabled ? 'not-allowed' : 'pointer'}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
    >
      {children}
    </View>
  );
}

function NavyTile({ children }: { children: ReactNode }) {
  return (
    <View borderRadius={14} overflow="hidden" padding={16}>
      <Navy id="pr-tile" />
      {children}
    </View>
  );
}

/** Navy gradient behind the dark examples. */
function Navy({ id }: { id: string }) {
  return (
    <View position="absolute" inset={0} aria-hidden>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#1C2766" />
            <Stop offset="1" stopColor="#0C1440" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

function Phone({ children }: { children: ReactNode }) {
  return (
    <View width="100%" maxWidth={393} alignSelf="center">
      {children}
    </View>
  );
}
