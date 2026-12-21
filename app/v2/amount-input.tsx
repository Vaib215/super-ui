import { Lock } from '@tamagui/lucide-icons-2';
import { useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { AmountInput } from '@/components/v2/amount-input';
import { Button } from '@/components/v2/button';
import { Numpad, useNumpad } from '@/components/v2/numpad';

const PRESETS = [10000, 25000, 50000, 100000];
const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const rupees = (n: number) => `₹${inr.format(n)}`;

export default function AmountInputShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }} keyboardShouldPersistTaps="handled">
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Amount Input
          </Text>
          <Text fontSize={15} color="color10">
            A large, centred amount with an underline as wide as the text. It formats as you type
            (Indian grouping by default), shrinks to fit narrow screens, checks a minimum and maximum,
            and offers quick-pick chips that set or add to the amount. Type with the system number pad,
            a physical keyboard on the web, or a bound Numpad.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s amount-input`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/amount-input.tsx</Text> and{' '}
            <Text fontFamily="mono">components/v2/chip.tsx</Text> into your project. Requires{' '}
            <Text fontFamily="mono">tamagui</Text>, <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">expo-haptics</Text> and <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="The add-money sheet: amount, quick-pick chips and a summary of what the amount changes, passed as children. Tap the amount to type; the chip matching the amount is highlighted."
            code={`const [amount, setAmount] = useState<number | null>(25000);

<AmountInput
  value={amount}
  onChangeValue={setAmount}
  presets={[10000, 25000, 50000, 100000]}
  presetLabel={(_, formatted) => \`+\${formatted}\`}
>
  <Summary current={104820} adding={amount ?? 0} />
</AmountInput>
<Button disabled={!amount}>Add ₹{format(amount)}</Button>`}
          >
            <Frame>
              <AddMoney />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="With the Numpad"
            description="Spread useNumpad().inputProps on the input: the system keyboard stays hidden, Numpad keys type into it, and chips keep the numpad in step (AmountInput calls onChangeText with the new digits). Whole numbers only, as the Numpad has no decimal key."
            code={`const numpad = useNumpad({ maxLength: 9, defaultVisible: true, hideOnBlur: false });
const [amount, setAmount] = useState<number | null>(null);

<AmountInput
  {...numpad.inputProps}
  onChangeValue={setAmount}
  presets={[500, 1000, 5000]}
  presetMode="add"
/>
<Numpad numpad={numpad} />`}
          >
            <Frame>
              <WithNumpad />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Minimum and maximum"
            description="Below min or above max, the underline and amount turn red and an error line (role alert) replaces the hint. Customise the text with minMessage / maxMessage, or pass error yourself."
            code={`<AmountInput
  defaultValue={50}
  min={100}
  max={200000}
  hint="Min ₹100 · Max ₹2,00,000"
/>`}
          >
            <Frame>
              <YStack gap="6">
                <AmountInput defaultValue={50} min={100} max={200000} hint="Min ₹100 · Max ₹2,00,000" />
                <AmountInput defaultValue={500000} min={100} max={200000} hint="Min ₹100 · Max ₹2,00,000" />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Add mode"
            description='presetMode="add" adds each chip to the amount, and the chip you pressed stays highlighted until the amount changes another way.'
            code={`<AmountInput
  defaultValue={null}
  presetMode="add"
  presets={[1000, 5000, 10000]}
/>`}
          >
            <Frame>
              <AmountInput defaultValue={null} presetMode="add" presets={[1000, 5000, 10000]} />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Other currencies"
            description="prefix, suffix, locale (grouping and decimal point) and decimals. With decimals the decimal pad opens and a comma is read as the point."
            code={`<AmountInput prefix="$" locale="en-US" decimals={2} defaultValue={1250.5} />
<AmountInput prefix="€" locale="de-DE" decimals={2} defaultValue={980} />
<AmountInput prefix="" suffix=" USDC" locale="en-US" defaultValue={2500} />`}
          >
            <Frame>
              <YStack gap="6">
                <AmountInput prefix="$" locale="en-US" decimals={2} defaultValue={1250.5} accessibilityLabel="Amount in dollars" />
                <AmountInput prefix="€" locale="de-DE" decimals={2} defaultValue={980} accessibilityLabel="Amount in euros" />
                <AmountInput prefix="" suffix=" USDC" locale="en-US" defaultValue={2500} accessibilityLabel="Amount in USDC" />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Shrinks to fit"
            description="Long amounts scale down to the width (never below minFontSize) instead of wrapping or clipping. Try typing more digits."
            code={`<AmountInput defaultValue={1250000000} fontSize={40} minFontSize={20} />`}
          >
            <YStack width={240} alignSelf="center">
              <AmountInput defaultValue={1250000000} />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            code={`<AmountInput disabled defaultValue={25000} presets={[10000, 25000]} />`}
          >
            <Frame>
              <AmountInput disabled defaultValue={25000} presets={[10000, 25000]} />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="The real field is a hidden TextInput named by accessibilityLabel (default Amount) whose value is read as the formatted amount; the visual copy is hidden from screen readers. Errors are announced (role alert). Chips are buttons with aria-pressed and names like “Set to ₹25,000” or “Add ₹1,000”; on phones a chip press also announces the new amount. The caret stops blinking with reduced motion."
            code={`<AmountInput accessibilityLabel="Amount to add" />`}
          >
            <Frame>
              <AmountInput accessibilityLabel="Amount to add" defaultValue={null} />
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

function AddMoney() {
  const [amount, setAmount] = useState<number | null>(25000);
  const current = 104820;
  return (
    <YStack backgroundColor="white1" paddingHorizontal={20} paddingTop={28} paddingBottom={20} borderRadius={20}>
      <AmountInput
        value={amount}
        onChangeValue={setAmount}
        presets={PRESETS}
        presetLabel={(_, formatted) => `+${formatted}`}
        accessibilityLabel="Amount to add"
      >
        <YStack
          width="100%"
          marginTop={24}
          backgroundColor="color2"
          borderRadius={12}
          paddingHorizontal={16}
          paddingVertical={12}
          gap={8}
        >
          <XStack jc="space-between">
            <Text fontSize={13} lineHeight="18px" color="color11">
              Total value now
            </Text>
            <Text fontSize={13} lineHeight="18px" color="color12">
              {rupees(current)}
            </Text>
          </XStack>
          <XStack jc="space-between">
            <Text fontSize={13} lineHeight="18px" color="color11">
              After adding
            </Text>
            <Text fontSize={13} lineHeight="18px" fontWeight="500" color="green10">
              {rupees(current + (amount ?? 0))}
            </Text>
          </XStack>
        </YStack>
      </AmountInput>
      <XStack marginTop={16} gap={6} ai="center" jc="center">
        <Lock size={12} color="color9" />
        <Text fontSize={12} lineHeight="16px" color="color10">
          You'll complete this securely with your provider
        </Text>
      </XStack>
      <Button marginTop={16} disabled={!amount}>
        {amount ? `Add ${rupees(amount)}` : 'Enter an amount'}
      </Button>
      <Button marginTop={4} variant="ghost">
        Not now
      </Button>
    </YStack>
  );
}

function WithNumpad() {
  const numpad = useNumpad({ maxLength: 9, defaultVisible: true, hideOnBlur: false });
  const [amount, setAmount] = useState<number | null>(null);
  return (
    <YStack backgroundColor="white1" borderRadius={20} overflow="hidden">
      <YStack paddingHorizontal={20} paddingTop={28} paddingBottom={20}>
        <AmountInput
          {...numpad.inputProps}
          onChangeValue={setAmount}
          presets={[500, 1000, 5000]}
          presetMode="add"
          min={100}
          hint="Min ₹100"
        />
        <Button marginTop={24} disabled={!amount || amount < 100}>
          continue
        </Button>
      </YStack>
      <Numpad numpad={numpad} safeArea={false} />
    </YStack>
  );
}
