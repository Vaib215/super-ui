import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Switch } from '@/components/ui/switch';

export default function SwitchShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s switch`;

  const [notifications, setNotifications] = useState(true);
  const [airplane, setAirplane] = useState(false);

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Switch
          </Text>
          <Text fontSize={15} color="$color10">
            Toggle between on and off. Pill-shaped track with inset shadows for depth.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/switch.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Default"
            description="On and off states. Click to toggle."
            code={`<Switch defaultChecked />
<Switch />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Switch defaultChecked />
              <Switch />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="With label"
            description="Pass a string or a node as the label. Pressing the label toggles."
            code={`<Switch defaultChecked label="Notifications" />
<Switch label="Airplane mode" />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Switch defaultChecked label="Notifications" />
              <Switch label="Airplane mode" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Controlled"
            description="Pass `checked` and `onCheckedChange` to control the state."
            code={`const [notifications, setNotifications] = useState(true);

<Switch
  checked={notifications}
  onCheckedChange={setNotifications}
  label="Push notifications"
/>`}
          >
            <Switch
              checked={notifications}
              onCheckedChange={setNotifications}
              label="Push notifications"
            />
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="small, medium (default), large."
            code={`<Switch size="small" defaultChecked label="Small" />
<Switch size="medium" defaultChecked label="Medium" />
<Switch size="large" defaultChecked label="Large" />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Switch size="small" defaultChecked label="Small" />
              <Switch size="medium" defaultChecked label="Medium" />
              <Switch size="large" defaultChecked label="Large" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Not pressable, dimmed appearance."
            code={`<Switch disabled defaultChecked label="Notifications" />
<Switch disabled label="Airplane mode" />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Switch disabled defaultChecked label="Notifications" />
              <Switch disabled label="Airplane mode" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Custom colors"
            description="Override `onColor` and `offColor` to match your brand."
            code={`<Switch defaultChecked onColor="#3B82F6" label="Blue" />
<Switch defaultChecked onColor="#F97316" label="Orange" />
<Switch defaultChecked onColor="#22C55E" label="Green" />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Switch defaultChecked onColor="#3B82F6" label="Blue" />
              <Switch defaultChecked onColor="#F97316" label="Orange" />
              <Switch defaultChecked onColor="#22C55E" label="Green" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Settings row"
            description="Typical settings list pattern with label and switch."
            code={`const [airplane, setAirplane] = useState(false);

<XStack width="100%" ai="center" jc="space-between">
  <Text fontSize={15} color="$color12">Airplane mode</Text>
  <Switch checked={airplane} onCheckedChange={setAirplane} />
</XStack>`}
          >
            <View width="100%" maxWidth={280}>
              <XStack width="100%" ai="center" jc="space-between">
                <Text fontSize={15} color="$color12">
                  Airplane mode
                </Text>
                <Switch checked={airplane} onCheckedChange={setAirplane} />
              </XStack>
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
