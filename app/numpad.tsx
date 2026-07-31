import { Fingerprint } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Numpad, type NumpadKey } from '@/components/ui/numpad';
import { OtpInput } from '@/components/ui/otp-input';

const MAX = 6;

export default function NumpadShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s numpad`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Numpad
          </Text>
          <Text fontSize={15} color="$color10">
            A 3×4 numeric keypad with digits 0–9 and a backspace. Renders as a plain
            Tamagui view so you can drop it anywhere — at the bottom of a screen, inside
            a sheet, or paired with an OtpInput. Built on{' '}
            <Text fontFamily="$mono">react-native-keyboard-controller</Text> so it
            dismisses any active system keyboard on press.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/numpad.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text>,{' '}
            <Text fontFamily="$mono">react-native-keyboard-controller</Text>, and{' '}
            <Text fontFamily="$mono">@tamagui/lucide-icons-2</Text>. Wrap your root in{' '}
            <Text fontFamily="$mono">{'<KeyboardProvider />'}</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Default"
            description="Plain numpad. Calls onKeyPress(digit) and onBackspace()."
            code={`const [value, setValue] = useState('');

<Numpad
  onKeyPress={(d) => setValue((v) => (v + d).slice(0, 6))}
  onBackspace={() => setValue((v) => v.slice(0, -1))}
/>`}
          >
            <DefaultDemo />
          </ComponentPreview>

          <ComponentPreview
            title="With OtpInput"
            description="Compose with OtpInput by setting suppressNativeKeyboard so the OS keyboard never appears. Drive value with the numpad."
            code={`const [value, setValue] = useState('');

<OtpInput value={value} onChangeText={setValue} suppressNativeKeyboard autoFocus />
<Numpad
  onKeyPress={(d) => setValue((v) => (v + d).slice(0, 6))}
  onBackspace={() => setValue((v) => v.slice(0, -1))}
/>`}
          >
            <OtpDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Custom accessory"
            description="The bottom-left cell is empty by default. Pass an `accessory` node + onAccessoryPress to add a biometric, decimal, or any custom action."
            code={`<Numpad
  accessory={<Fingerprint size={28} color="$color12" />}
  onAccessoryPress={() => unlockWithBiometrics()}
  onKeyPress={(d) => ...}
  onBackspace={() => ...}
/>`}
          >
            <AccessoryDemo />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function DefaultDemo() {
  const [value, setValue] = useState('');
  return (
    <YStack gap="$3" width="100%" maxWidth={360}>
      <View
        height={72}
        ai="center"
        jc="center"
        borderRadius="$5"
        backgroundColor="$color2"
        borderWidth={1}
        borderColor="$color5"
      >
        <Text fontSize={32} fontWeight="500" color="$color12" letterSpacing={2}>
          {value || '—'}
        </Text>
      </View>
      <Numpad
        onKeyPress={(d) => setValue((v) => (v + d).slice(0, MAX))}
        onBackspace={() => setValue((v) => v.slice(0, -1))}
      />
      <XStack jc="center">
        <Button variant="secondary" size="small" onPress={() => setValue('')}>
          Clear
        </Button>
      </XStack>
    </YStack>
  );
}

function OtpDemo() {
  const [value, setValue] = useState('');
  return (
    <YStack gap="$5" width="100%" maxWidth={360} ai="center">
      <OtpInput
        value={value}
        onChangeText={setValue}
        length={MAX}
        suppressNativeKeyboard
      />
      <Numpad
        onKeyPress={(d: NumpadKey) => setValue((v) => (v + d).slice(0, MAX))}
        onBackspace={() => setValue((v) => v.slice(0, -1))}
      />
    </YStack>
  );
}

function AccessoryDemo() {
  const [value, setValue] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  return (
    <YStack gap="$3" width="100%" maxWidth={360}>
      <View
        height={56}
        ai="center"
        jc="center"
        borderRadius="$5"
        backgroundColor={unlocked ? '$green3' : '$color2'}
        borderWidth={1}
        borderColor={unlocked ? '$green7' : '$color5'}
      >
        <Text fontSize={14} color={unlocked ? '$green11' : '$color11'}>
          {unlocked ? 'Unlocked via biometrics' : value || 'Enter PIN'}
        </Text>
      </View>
      <Numpad
        accessory={<Fingerprint size={28} color="$color12" />}
        onAccessoryPress={() => setUnlocked(true)}
        onKeyPress={(d) => {
          setUnlocked(false);
          setValue((v) => (v + d).slice(0, MAX));
        }}
        onBackspace={() => setValue((v) => v.slice(0, -1))}
      />
    </YStack>
  );
}
