import { ChevronLeft, Fingerprint } from '@tamagui/lucide-icons-2';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, Platform, ScrollView, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, View, XStack, YStack, useTheme } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Numpad, useNumpad, type NumpadKey } from '@/components/v2/numpad';
import { OtpInput, type OtpStatus } from '@/components/v2/otp-input';
import { formatWithMask, PhoneInput } from '@/components/v2/phone-input';

export default function NumpadShowcase() {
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
            Numpad
          </Text>
          <Text fontSize={15} color="color10">
            An iOS-style numeric keypad that works on its own or as the keyboard for an input.
            It slides in and out like the system keyboard, and Numpad.Dock keeps a button pinned
            above whichever keyboard is showing.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s numpad`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/numpad.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-keyboard-controller</Text> (with{' '}
            <Text fontFamily="mono">KeyboardProvider</Text> at the root),{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-safe-area-context</Text>,{' '}
            <Text fontFamily="mono">expo-haptics</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Phone entry"
            description="useNumpad binds the keypad to the field and caps it at 10 digits. The system keyboard stays hidden, and Numpad.Dock pins the button above the keypad."
            code={`const numpad = useNumpad({ maxLength: 10, defaultVisible: true });

<View flex={1}>
  <Content>
    <PhoneInput {...numpad.inputProps} prefix="+91" mask="##### #####" />
  </Content>
  <Numpad.Dock>
    <Button disabled={numpad.value.length < 10}>send code</Button>
    <Numpad numpad={numpad} />
  </Numpad.Dock>
</View>`}
          >
            <PhoneScreen />
          </ComponentPreview>

          <ComponentPreview
            title="Code entry"
            description="The same hook drives an OtpInput. onComplete starts verifying, which locks the keypad. Try 123456, or any other code to see the error."
            code={`const [status, setStatus] = useState<OtpStatus>('idle');
const numpad = useNumpad({
  maxLength: 6,
  defaultVisible: true,
  onValueChange: () => setStatus('idle'),
  onComplete: (code) => {
    setStatus('verifying');
    verify(code).then((ok) => setStatus(ok ? 'success' : 'error'));
  },
});

<OtpInput {...numpad.inputProps} status={status}>
  {status === 'idle' ? (
    <OtpInput.Resend seconds={24} onResend={numpad.clear} />
  ) : (
    <OtpInput.Message>verifying…</OtpInput.Message>
  )}
</OtpInput>
<Numpad numpad={numpad} disabled={status === 'verifying'} />`}
          >
            <CodeScreen />
          </ComponentPreview>

          <ComponentPreview
            title="Numpad or system keyboard"
            description="One screen, both keyboards. Numpad.Dock follows the system keyboard through react-native-keyboard-controller, so the button rides above either one. Opens full screen so the system keyboard has room."
            code={`const [useSystem, setUseSystem] = useState(false);

<PhoneInput
  {...numpad.inputProps}
  // Let the system keyboard open instead of the numpad.
  showSoftInputOnFocus={useSystem}
/>
<Numpad.Dock>
  <Button>send code</Button>
  <Numpad numpad={numpad} visible={!useSystem && numpad.visible} />
</Numpad.Dock>`}
          >
            <FullScreenDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Standalone"
            description="Without a controller, handle onKeyPress and onBackspace yourself. Hold backspace to keep deleting."
            code={`const [pin, setPin] = useState('');

<Numpad
  onKeyPress={(key) => setPin((p) => (p + key).slice(0, 4))}
  onBackspace={() => setPin((p) => p.slice(0, -1))}
/>`}
          >
            <StandaloneDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Slide in and out"
            description="The visible prop animates the keypad's height, so content above moves with it like a keyboard. Bound to a plain TextInput, it opens on focus and closes on blur."
            code={`const numpad = useNumpad({ maxLength: 8 });

<TextInput {...numpad.inputProps} placeholder="Tap to type" />
<Numpad numpad={numpad} />

// Or drive it yourself:
<Numpad visible={open} onKeyPress={...} />`}
          >
            <SlideDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Accessory, no letters, disabled"
            description="Fill the bottom-left cell with accessory. letters={false} hides the ABC row. disabled dims the digits and ignores presses."
            code={`<Numpad
  letters={false}
  accessory={<Fingerprint size={24} color="color12" />}
  accessoryLabel="Use fingerprint"
  onAccessoryPress={unlock}
/>

<Numpad disabled />`}
          >
            <VariantsDemo />
          </ComponentPreview>

          <ApiReference />
        </YStack>
      </ScrollView>
    </View>
  );
}

// ── Demos ────────────────────────────────────────────────────────

const PHONE_MASK = '##### #####';

function PhoneScreen({ onSend }: { onSend?: (digits: string) => void }) {
  const numpad = useNumpad({ maxLength: 10, defaultVisible: true, hideOnBlur: false });
  const [sent, setSent] = useState<string | null>(null);
  return (
    <DeviceFrame>
      <ScreenHeader
        title="enter your phone number"
        subtitle={sent ? `sent to +91 ${formatWithMask(sent, PHONE_MASK)}` : "we'll send you a 6-digit code"}
      />
      <YStack paddingHorizontal={24} gap={14} marginTop={28}>
        <PhoneInput {...numpad.inputProps} label="mobile number" prefix="+91" mask={PHONE_MASK} />
        <FinePrint />
      </YStack>
      <View flex={1} />
      <Numpad.Dock safeArea={false}>
        <View paddingHorizontal={24} paddingBottom={16}>
          <Button
            borderRadius={4}
            disabled={numpad.value.length < 10}
            onPress={() => {
              setSent(numpad.value);
              onSend?.(numpad.value);
            }}
          >
            send code
          </Button>
        </View>
        <Numpad numpad={numpad} safeArea={false} paddingBottom={34} />
      </Numpad.Dock>
    </DeviceFrame>
  );
}

function CodeScreen() {
  const [status, setStatus] = useState<OtpStatus>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const numpad = useNumpad({
    maxLength: 6,
    defaultVisible: true,
    hideOnBlur: false,
    onValueChange: () => setStatus('idle'),
    onComplete: (code) => {
      setStatus('verifying');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus(code === '123456' ? 'success' : 'error'), 1400);
    },
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <DeviceFrame>
      <ScreenHeader title="enter the code" subtitle="sent to +91 98765 43210" />
      <OtpInput {...numpad.inputProps} status={status} marginTop={28} paddingHorizontal={16}>
        {status === 'idle' ? (
          <OtpInput.Resend seconds={24} onResend={numpad.clear} />
        ) : status === 'verifying' ? (
          <OtpInput.Message>verifying…</OtpInput.Message>
        ) : status === 'error' ? (
          <OtpInput.Message>that code didn't work. try again</OtpInput.Message>
        ) : (
          <OtpInput.Message>you're in</OtpInput.Message>
        )}
      </OtpInput>
      {status === 'success' ? (
        <View alignSelf="center" marginTop={16}>
          <Button size="small" variant="secondary" onPress={() => numpad.clear()}>
            start over
          </Button>
        </View>
      ) : null}
      <View flex={1} />
      <Numpad.Dock safeArea={false}>
        <Numpad
          numpad={numpad}
          safeArea={false}
          paddingBottom={34}
          disabled={status === 'verifying' || status === 'success'}
        />
      </Numpad.Dock>
    </DeviceFrame>
  );
}

function FullScreenDemo() {
  const [open, setOpen] = useState(false);
  return (
    <YStack ai="center" gap="3">
      <Text fontSize={14} color="color11" textAlign="center">
        Switch keyboards and watch the button follow.
      </Text>
      <Button size="small" onPress={() => setOpen(true)}>
        Open full screen
      </Button>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <FullScreenPhone onClose={() => setOpen(false)} />
      </Modal>
    </YStack>
  );
}

function FullScreenPhone({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [useSystem, setUseSystem] = useState(false);
  const numpad = useNumpad({ maxLength: 10, defaultVisible: true, hideOnBlur: false });
  const refocus = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(refocus.current), []);

  const switchKeyboard = (system: boolean) => {
    setUseSystem(system);
    const input = numpad.inputRef.current;
    if (system && input) {
      // Refocus so the system keyboard opens with the new setting.
      input.blur();
      clearTimeout(refocus.current);
      refocus.current = setTimeout(() => input.focus(), 60);
    }
  };

  return (
    <View flex={1} backgroundColor="color1" paddingTop={insets.top}>
      <ScreenHeader title="enter your phone number" subtitle="we'll send you a 6-digit code" onBack={onClose} />
      <YStack paddingHorizontal={24} gap={14} marginTop={28}>
        <PhoneInput
          {...numpad.inputProps}
          showSoftInputOnFocus={useSystem}
          label="mobile number"
          prefix="+91"
          mask={PHONE_MASK}
        />
        <XStack gap="2" jc="center">
          <Button size="small" variant={useSystem ? 'secondary' : undefined} onPress={() => switchKeyboard(false)}>
            numpad
          </Button>
          <Button size="small" variant={useSystem ? undefined : 'secondary'} onPress={() => switchKeyboard(true)}>
            system keyboard
          </Button>
        </XStack>
      </YStack>
      <View flex={1} />
      <Numpad.Dock>
        <View paddingHorizontal={24} paddingBottom={16}>
          <Button borderRadius={4} disabled={numpad.value.length < 10} onPress={onClose}>
            send code
          </Button>
        </View>
        <Numpad numpad={numpad} visible={!useSystem && numpad.visible} />
      </Numpad.Dock>
    </View>
  );
}

function StandaloneDemo() {
  const [pin, setPin] = useState('');
  const [last, setLast] = useState<NumpadKey | 'backspace' | null>(null);
  return (
    <YStack width="100%" maxWidth={393} alignSelf="center" gap="4">
      <XStack gap="3" jc="center" height={24} ai="center">
        {Array.from({ length: 4 }, (_, i) => (
          <View
            key={i}
            width={14}
            height={14}
            borderRadius={7}
            borderWidth={1.5}
            borderColor="color12"
            backgroundColor={i < pin.length ? 'color12' : 'transparent'}
          />
        ))}
      </XStack>
      <Text fontSize={12} color="color10" textAlign="center">
        last key: {last ?? '—'}
      </Text>
      <View borderRadius={12} overflow="hidden">
        <Numpad
          safeArea={false}
          onKeyPress={(key) => {
            setLast(key);
            setPin((p) => (p + key).slice(0, 4));
          }}
          onBackspace={() => {
            setLast('backspace');
            setPin((p) => p.slice(0, -1));
          }}
        />
      </View>
    </YStack>
  );
}

function SlideDemo() {
  const numpad = useNumpad({ maxLength: 8 });
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  return (
    <YStack width="100%" maxWidth={393} alignSelf="center" gap="4">
      <YStack gap="2">
        <Text fontSize={13} color="color10">
          Bound to a plain TextInput
        </Text>
        <TextInput
          {...numpad.inputProps}
          placeholder="Tap to type"
          placeholderTextColor={theme.color8?.val}
          style={{
            height: 48,
            borderWidth: 1,
            borderRadius: 6,
            paddingHorizontal: 14,
            fontSize: 18,
            borderColor: theme.color6?.val,
            color: theme.color12?.val,
          }}
        />
        <View borderRadius={12} overflow="hidden">
          <Numpad numpad={numpad} safeArea={false} />
        </View>
      </YStack>
      <YStack gap="2">
        <XStack ai="center" jc="space-between">
          <Text fontSize={13} color="color10">
            Driven by the visible prop
          </Text>
          <Button size="small" variant="secondary" onPress={() => setOpen((o) => !o)}>
            {open ? 'Hide' : 'Show'}
          </Button>
        </XStack>
        <View borderRadius={12} overflow="hidden">
          <Numpad visible={open} safeArea={false} />
        </View>
      </YStack>
    </YStack>
  );
}

function VariantsDemo() {
  const [unlocked, setUnlocked] = useState(false);
  return (
    <YStack width="100%" maxWidth={393} alignSelf="center" gap="4">
      <Text fontSize={13} color="color10" textAlign="center">
        {unlocked ? 'accessory pressed' : 'press the fingerprint'}
      </Text>
      <View borderRadius={12} overflow="hidden">
        <Numpad
          safeArea={false}
          letters={false}
          accessory={<Fingerprint size={24} color="color12" />}
          accessoryLabel="Use fingerprint"
          onAccessoryPress={() => setUnlocked((u) => !u)}
        />
      </View>
      <View borderRadius={12} overflow="hidden">
        <Numpad safeArea={false} disabled />
      </View>
    </YStack>
  );
}

// ── API reference ────────────────────────────────────────────────

const API: [string, string][] = [
  ['useNumpad(options)', 'Controller. Options: value / defaultValue / onValueChange, maxLength, onComplete, visible / defaultVisible / onVisibleChange, showOnFocus (true), hideOnBlur (true).'],
  ['numpad.inputProps', 'Spread on a TextInput, OtpInput or PhoneInput: ref, value, onChangeText, onFocus, onBlur and showSoftInputOnFocus={false}.'],
  ['numpad.value, setValue, clear, press, backspace', 'Read or edit the bound value.'],
  ['numpad.visible, show, hide', 'Open or close the keypad yourself.'],
  ['<Numpad numpad={numpad} />', 'Bound keypad. Focuses the input on the first press and dismisses the system keyboard (KeyboardController.dismiss) when it opens.'],
  ['<Numpad onKeyPress onBackspace />', 'Standalone. Also: visible, disabled, haptics (true), repeatBackspace (true), accessory, letters, safeArea, keyHeight (48), trayColor, keyColor, keyPressColor, textColor.'],
  ['<Numpad.Dock>', 'Bottom-of-screen container. Pads itself by the system keyboard height (react-native-keyboard-controller) or the bottom safe area, so its children sit above whichever keyboard is showing. keyboardOffset for tab bars.'],
  ['Web', 'When bound (or hardwareKeyboard), the physical keyboard’s digits and Backspace type into the keypad that was used last. Pressing keys never steals focus from the input, and bound keys stay out of the Tab order. Standalone keys are focusable buttons (Enter or Space presses them).'],
  ['Accessibility', 'The tray is a group named "Number pad". Each key is a button named by its digit; backspace is "Delete" and the accessory uses accessoryLabel.'],
];

function ApiReference() {
  return (
    <YStack gap="3">
      <Text fontSize={20} fontWeight="600" color="color12">
        API
      </Text>
      {API.map(([name, body]) => (
        <YStack key={name} gap="1" paddingVertical="2" borderTopWidth={1} borderColor="color4">
          <Text fontFamily="mono" fontSize={13} color="color12">
            {name}
          </Text>
          <Text fontSize={14} color="color11">
            {body}
          </Text>
        </YStack>
      ))}
    </YStack>
  );
}

// ── Screen chrome ────────────────────────────────────────────────

function DeviceFrame({ children }: { children: ReactNode }) {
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

function ScreenHeader({ title, subtitle, onBack }: { title: string; subtitle: string; onBack?: () => void }) {
  return (
    <YStack>
      <View
        marginLeft={24}
        marginTop={8}
        width={40}
        height={40}
        borderRadius={20}
        borderWidth={1}
        borderColor="color5"
        ai="center"
        jc="center"
        // Only a real button when it does something; otherwise it is screen decoration.
        {...(onBack
          ? {
              role: 'button' as const,
              'aria-label': 'Back',
              tabIndex: 0,
              cursor: 'pointer',
              onPress: onBack,
              onKeyDown: (e: any) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                onBack();
              },
            }
          : { 'aria-hidden': true })}
        outlineStyle="focus-visible:solid"
        outlineWidth="focus-visible:2px"
        outlineColor="focus-visible:blue8"
        outlineOffset={2}
      >
        <ChevronLeft size={20} color="color12" aria-hidden />
      </View>
      <Text
        marginTop={28}
        fontFamily="PT Serif Bold"
        fontSize={28}
        lineHeight="34px"
        letterSpacing={-0.6}
        color="color12"
        textAlign="center"
        paddingHorizontal={24}
      >
        {title}
      </Text>
      <Text marginTop={8} fontSize={15} lineHeight="20px" color="color11" textAlign="center">
        {subtitle}
      </Text>
    </YStack>
  );
}

function FinePrint() {
  return (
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
  );
}
