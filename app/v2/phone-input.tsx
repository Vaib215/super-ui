import { ChevronLeft } from '@tamagui/lucide-icons-2';
import { useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Numpad, useNumpad } from '@/components/v2/numpad';
import { formatWithMask, PhoneInput } from '@/components/v2/phone-input';

export default function PhoneInputShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 64 }}
        // Let numpad taps through without blurring the bound input.
        keyboardShouldPersistTaps="handled"
      >
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Phone Input
          </Text>
          <Text fontSize={15} color="color10">
            A phone number field with a floating label, a fixed prefix and digit grouping as you
            type. The value is plain digits; the mask only changes what is shown.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s phone-input`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/phone-input.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="prefix sits before a thin divider. mask groups the digits (# is a digit) and caps the length; the placeholder is drawn from it."
            code={`const [phone, setPhone] = useState('');

<PhoneInput
  label="mobile number"
  prefix="+91"
  mask="##### #####"
  value={phone}
  onValueChange={setPhone}
/>`}
          >
            <DefaultDemo />
          </ComponentPreview>

          <ComponentPreview
            title="With the numpad"
            description="Spread useNumpad().inputProps on the field: the system keyboard stays hidden and the Numpad types into it. Numpad.Dock keeps the button pinned above the keypad."
            code={`const numpad = useNumpad({ maxLength: 10, defaultVisible: true });

<PhoneInput {...numpad.inputProps} label="mobile number" prefix="+91" mask="##### #####" />
<Numpad.Dock>
  <Button disabled={numpad.value.length < 10}>send code</Button>
  <Numpad numpad={numpad} />
</Numpad.Dock>`}
          >
            <PhoneScreen />
          </ComponentPreview>

          <ComponentPreview
            title="States"
            description="Empty with placeholder, filled, error with a message, helper text, and disabled. The border darkens on focus."
            code={`<PhoneInput prefix="+91" mask="##### #####" />
<PhoneInput prefix="+91" mask="##### #####" defaultValue="9876543210" />
<PhoneInput prefix="+91" mask="##### #####" defaultValue="98765" error="enter all 10 digits" />
<PhoneInput prefix="+91" mask="##### #####" helperText="we never share your number" />
<PhoneInput prefix="+91" mask="##### #####" defaultValue="9876543210" disabled />`}
          >
            <YStack gap="5" width="100%" maxWidth={393} alignSelf="center">
              <PhoneInput label="mobile number" prefix="+91" mask="##### #####" />
              <PhoneInput label="mobile number" prefix="+91" mask="##### #####" defaultValue="9876543210" />
              <PhoneInput
                label="mobile number"
                prefix="+91"
                mask="##### #####"
                defaultValue="98765"
                error="enter all 10 digits"
              />
              <PhoneInput
                label="mobile number"
                prefix="+91"
                mask="##### #####"
                helperText="we never share your number"
              />
              <PhoneInput
                label="mobile number"
                prefix="+91"
                mask="##### #####"
                defaultValue="9876543210"
                disabled
              />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Other formats"
            description="Prefix and mask are free-form. Leave out prefix for no divider. formatWithMask is exported for showing the number elsewhere."
            code={`<PhoneInput prefix="+1" mask="(###) ###-####" />
<PhoneInput prefix="+44" mask="#### ######" label="phone" />
<PhoneInput mask="## ## ## ## ##" label="numéro" />

formatWithMask('2025550143', '(###) ###-####') // "(202) 555-0143"`}
          >
            <YStack gap="5" width="100%" maxWidth={393} alignSelf="center">
              <PhoneInput prefix="+1" mask="(###) ###-####" />
              <PhoneInput prefix="+44" mask="#### ######" label="phone" />
              <PhoneInput mask="## ## ## ## ##" label="numéro" />
            </YStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function DefaultDemo() {
  const [phone, setPhone] = useState('');
  const [complete, setComplete] = useState(false);
  return (
    <YStack gap="3" width="100%" maxWidth={393} alignSelf="center">
      <PhoneInput
        label="mobile number"
        prefix="+91"
        mask="##### #####"
        value={phone}
        onValueChange={(v) => {
          setPhone(v);
          setComplete(false);
        }}
        onComplete={() => setComplete(true)}
      />
      <Text fontSize={12} color="color10" fontFamily="mono">
        value: "{phone}"{complete ? '  · complete' : ''}
      </Text>
    </YStack>
  );
}

const MASK = '##### #####';

function PhoneScreen() {
  const numpad = useNumpad({ maxLength: 10, defaultVisible: true, hideOnBlur: false });
  const [sent, setSent] = useState<string | null>(null);
  return (
    <Frame>
      <View
        aria-hidden
        marginLeft={24}
        marginTop={8}
        width={40}
        height={40}
        borderRadius={20}
        borderWidth={1}
        borderColor="color5"
        ai="center"
        jc="center"
      >
        <ChevronLeft size={20} color="color12" />
      </View>
      <Text
        marginTop={28}
        fontFamily="PT Serif Bold"
        fontSize={28}
        lineHeight="34px"
        letterSpacing={-0.6}
        color="color12"
        textAlign="center"
      >
        enter your phone number
      </Text>
      <Text marginTop={8} fontSize={15} lineHeight="20px" color="color11" textAlign="center">
        {sent ? `code sent to +91 ${formatWithMask(sent, MASK)}` : "we'll send you a 6-digit code"}
      </Text>
      <YStack paddingHorizontal={24} gap={14} marginTop={28}>
        <PhoneInput {...numpad.inputProps} label="mobile number" prefix="+91" mask={MASK} />
        <Text fontSize={12} lineHeight="16px" color="color10" textAlign="center">
          by continuing, you agree to our{' '}
          <Text fontSize={12} fontWeight="600" color="color10">
            terms
          </Text>{' '}
          &{' '}
          <Text fontSize={12} fontWeight="600" color="color10">
            privacy policy
          </Text>
        </Text>
      </YStack>
      <View flex={1} />
      <Numpad.Dock safeArea={false}>
        <View paddingHorizontal={24} paddingBottom={16}>
          <Button borderRadius={4} disabled={numpad.value.length < 10} onPress={() => setSent(numpad.value)}>
            send code
          </Button>
        </View>
        <Numpad numpad={numpad} safeArea={false} paddingBottom={34} />
      </Numpad.Dock>
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <View
      width="100%"
      maxWidth={393}
      height={760}
      alignSelf="center"
      borderRadius={28}
      borderWidth={1}
      borderColor="color5"
      backgroundColor="color1"
      overflow="hidden"
      paddingTop={20}
    >
      {children}
    </View>
  );
}
