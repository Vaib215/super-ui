import { ChevronLeft } from '@tamagui/lucide-icons-2';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Numpad, useNumpad } from '@/components/v2/numpad';
import { OtpInput, type OtpStatus } from '@/components/v2/otp-input';

export default function OtpInputShowcase() {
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
            Otp Input
          </Text>
          <Text fontSize={15} color="color10">
            A row of boxes for one-time codes, with a blinking caret, paste and SMS autofill,
            verifying, error and success states, and a resend countdown.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s otp-input`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/otp-input.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text> and{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Tap the boxes and type, or paste a code. The active box gets a dark border and a blinking caret. onComplete fires once the last box fills."
            code={`<OtpInput onComplete={(code) => verify(code)}>
  <OtpInput.Resend seconds={24} onResend={sendAgain} />
</OtpInput>`}
          >
            <DefaultDemo />
          </ComponentPreview>

          <ComponentPreview
            title="With the numpad"
            description="Spread useNumpad().inputProps on the input to hide the system keyboard and type with the Numpad. Try 123456, or anything else to see the error."
            code={`const [status, setStatus] = useState<OtpStatus>('idle');
const numpad = useNumpad({
  maxLength: 6,
  defaultVisible: true,
  onValueChange: () => setStatus('idle'),
  onComplete: async (code) => {
    setStatus('verifying');
    setStatus((await verify(code)) ? 'success' : 'error');
  },
});

<OtpInput {...numpad.inputProps} status={status}>
  {status === 'idle' ? (
    <OtpInput.Resend seconds={24} onResend={numpad.clear} />
  ) : (
    <OtpInput.Message>{messages[status]}</OtpInput.Message>
  )}
</OtpInput>
<Numpad.Dock>
  <Numpad numpad={numpad} disabled={status === 'verifying'} />
</Numpad.Dock>`}
          >
            <CodeScreen />
          </ComponentPreview>

          <ComponentPreview
            title="States"
            description="status is idle, verifying, error or success. Error shakes the row and turns it red. Verifying and success lock the input."
            code={`<OtpInput value="482915" status="verifying">
  <OtpInput.Message>verifying…</OtpInput.Message>
</OtpInput>

<OtpInput value="482916" status="error">
  <OtpInput.Message>that code didn't work</OtpInput.Message>
</OtpInput>

<OtpInput value="482915" status="success">
  <OtpInput.Message>verified</OtpInput.Message>
</OtpInput>

<OtpInput value="48" disabled />`}
          >
            <StatesDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Resend countdown"
            description="Counts down from seconds, then becomes a pressable link. It is a button throughout (aria-disabled while counting) and its name carries the time left, but it is not a live region, so the countdown is not read out every second. Return a promise from onResend to show a sending label until it settles; the countdown then restarts. Both labels are props."
            code={`<OtpInput.Resend
  seconds={5}
  onResend={() => api.sendCode()}
  label="send a new code"
  countdownLabel={(time) => \`new code in \${time}\`}
/>`}
          >
            <YStack gap="4" ai="center">
              <OtpInput.Resend seconds={5} onResend={() => new Promise((r) => setTimeout(r, 800))} />
              <OtpInput.Resend
                seconds={8}
                label="send a new code"
                countdownLabel={(time) => `new code in ${time}`}
              />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Length, size and secure"
            description="length sets the number of boxes. cellWidth, cellHeight, cellGap and fontSize resize them; boxes shrink to fit narrow screens. secure shows dots."
            code={`<OtpInput length={4} cellWidth={60} cellHeight={64} cellGap={14} fontSize={28} />
<OtpInput length={4} secure defaultValue="12" />`}
          >
            <YStack gap="5" ai="center">
              <OtpInput length={4} cellWidth={60} cellHeight={64} cellGap={14} fontSize={28} />
              <OtpInput length={4} secure defaultValue="12" />
            </YStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function DefaultDemo() {
  const [done, setDone] = useState<string | null>(null);
  return (
    <OtpInput onComplete={setDone} onValueChange={() => setDone(null)}>
      {done ? (
        <OtpInput.Message>completed: {done}</OtpInput.Message>
      ) : (
        <OtpInput.Resend seconds={24} />
      )}
    </OtpInput>
  );
}

function StatesDemo() {
  const [key, setKey] = useState(0);
  return (
    <YStack gap="6" ai="center">
      <OtpInput value="482915" status="verifying">
        <OtpInput.Message>verifying…</OtpInput.Message>
      </OtpInput>
      <YStack gap="3" ai="center">
        <OtpInput key={key} value="482916" status="error">
          <OtpInput.Message>that code didn't work</OtpInput.Message>
        </OtpInput>
        <Button size="small" variant="secondary" onPress={() => setKey((k) => k + 1)}>
          Shake again
        </Button>
      </YStack>
      <OtpInput value="482915" status="success">
        <OtpInput.Message>verified</OtpInput.Message>
      </OtpInput>
      <OtpInput value="48" disabled />
    </YStack>
  );
}

const MESSAGES: Record<Exclude<OtpStatus, 'idle'>, string> = {
  verifying: 'verifying…',
  error: "that code didn't work. try again",
  success: "you're in",
};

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
        enter the code
      </Text>
      <Text marginTop={8} fontSize={15} lineHeight="20px" color="color11" textAlign="center">
        sent to +91 98765 43210
      </Text>
      <OtpInput {...numpad.inputProps} status={status} marginTop={28} paddingHorizontal={16}>
        {status === 'idle' ? (
          <OtpInput.Resend seconds={24} onResend={numpad.clear} />
        ) : (
          <OtpInput.Message>{MESSAGES[status]}</OtpInput.Message>
        )}
      </OtpInput>
      {status === 'success' ? (
        <XStack jc="center" marginTop={16}>
          <Button size="small" variant="secondary" onPress={numpad.clear}>
            start over
          </Button>
        </XStack>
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
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <View
      width="100%"
      maxWidth={393}
      height={720}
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
