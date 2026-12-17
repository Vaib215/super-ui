import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Button, Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { OtpInput } from '@/components/ui/otp-input';

export default function OtpInputShowcase() {
  const [code, setCode] = useState('');
  const [errorCode, setErrorCode] = useState('438653');
  const [error, setError] = useState<string | undefined>('Wrong OTP, Please enter a valid code');

  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/v1/add | sh -s otp-input`;

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            OTP Input
          </Text>
          <Text fontSize={15} color="color10">
            One-time code input. Single hidden field so the keyboard never re-opens between digits.
            Native autofill (iOS SMS code, Android sms-otp), backspace, paste, and shake-on-error.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/ui/otp-input.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text> and{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Empty"
            description="6 dots, single hidden TextInput keeps the keyboard open while you type."
            code={`<OtpInput value={code} onChangeText={setCode} />`}
          >
            <OtpInput value={code} onChangeText={setCode} />
          </ComponentPreview>

          <ComponentPreview
            title="Filled"
            description="Digits render as the value fills. Pre-fill via defaultValue."
            code={`<OtpInput defaultValue="438653" />`}
          >
            <OtpInput defaultValue="438653" />
          </ComponentPreview>

          <ComponentPreview
            title="Error state"
            description="Pass an error string to shake the row and show the message. Error clears on next keystroke."
            code={`<OtpInput
  value={code}
  onChangeText={setCode}
  error="Wrong OTP, Please enter a valid code"
/>`}
          >
            <YStack gap="3">
              <OtpInput
                value={errorCode}
                onChangeText={setErrorCode}
                error={error}
                onComplete={(v) => {
                  if (v !== '123456') setError('Wrong OTP, Please enter a valid code');
                }}
              />
              <XStack gap="2">
                <Button
                  size="2"
                  onPress={() => {
                                    setError('Wrong OTP, Please enter a valid code');
                                  }}
                >
                  Trigger error
                </Button>
                <Button
                  size="2"
                  onPress={() => {
                                    setError(undefined);
                                    setErrorCode('');
                                  }}
                >
                  Reset
                </Button>
              </XStack>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Outline variant"
            description="Bordered cells. The active cell has a darker, thicker border."
            code={`<OtpInput length={4} variant="outline" />`}
          >
            <OtpInput length={4} variant="outline" />
          </ComponentPreview>

          <ComponentPreview
            title="Custom length"
            description="length prop controls the number of cells."
            code={`<OtpInput length={4} />`}
          >
            <OtpInput length={4} />
          </ComponentPreview>

          <ComponentPreview
            title="Toggle visibility"
            description="Optional eye button masks/unmasks entered digits. Useful when the code is sensitive."
            code={`<OtpInput length={4} variant="outline" toggleVisibility />`}
          >
            <OtpInput length={4} variant="outline" toggleVisibility defaultValue="12" />
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Non-editable, dimmed."
            code={`<OtpInput defaultValue="123" disabled />`}
          >
            <OtpInput defaultValue="123" disabled />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
