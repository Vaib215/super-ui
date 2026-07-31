import { Heart, Star } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { Checkbox } from '@/components/ui/checkbox';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';

export default function CheckboxShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s checkbox`;

  const [taxes, setTaxes] = useState(true);
  const [agree, setAgree] = useState(false);

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Checkbox
          </Text>
          <Text fontSize={15} color="$color10">
            Square checkbox with an optional label. Clicking the label toggles the box.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/checkbox.tsx</Text> into your project.
            Requires <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Checked / Unchecked"
            description="Click either the box or the label to toggle."
            code={`<Checkbox defaultChecked label="I pay taxes in India" />
<Checkbox label="I pay taxes in India" />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Checkbox defaultChecked label="I pay taxes in India" />
              <Checkbox label="I pay taxes in India" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Controlled"
            description="Pass `checked` and `onCheckedChange` to control the state."
            code={`const [taxes, setTaxes] = useState(true);

<Checkbox
  checked={taxes}
  onCheckedChange={setTaxes}
  label="I pay taxes in India"
/>`}
          >
            <Checkbox
              checked={taxes}
              onCheckedChange={setTaxes}
              label="I pay taxes in India"
            />
          </ComponentPreview>

          <ComponentPreview
            title="Without label"
            description="Render just the box if you need to lay out the label yourself."
            code={`<Checkbox defaultChecked />
<Checkbox />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Checkbox defaultChecked />
              <Checkbox />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Not pressable, dimmed appearance."
            code={`<Checkbox disabled defaultChecked label="I pay taxes in India" />
<Checkbox disabled label="I pay taxes in India" />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Checkbox disabled defaultChecked label="I pay taxes in India" />
              <Checkbox disabled label="I pay taxes in India" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="small, medium (default), large."
            code={`<Checkbox size="small" defaultChecked label="Small" />
<Checkbox size="medium" defaultChecked label="Medium" />
<Checkbox size="large" defaultChecked label="Large" />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Checkbox size="small" defaultChecked label="Small" />
              <Checkbox size="medium" defaultChecked label="Medium" />
              <Checkbox size="large" defaultChecked label="Large" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Ghost variant"
            description="No box — just a check icon. Faint when unchecked, highlighted when checked."
            code={`<Checkbox variant="ghost" defaultChecked label="Deposit" />
<Checkbox variant="ghost" label="Deposit" />`}
          >
            <YStack gap="$3" ai="flex-start">
              <Checkbox variant="ghost" defaultChecked label="Deposit" />
              <Checkbox variant="ghost" label="Deposit" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Custom icon"
            description="Pass an `icon` to replace the default check. Use a render function to receive size/color/strokeWidth."
            code={`<Checkbox
  variant="ghost"
  defaultChecked
  label="Favorite"
  icon={({ size, color, strokeWidth }) => (
    <Heart size={size} color={color} strokeWidth={strokeWidth} />
  )}
/>
<Checkbox
  defaultChecked
  label="Starred"
  icon={({ size, color, strokeWidth }) => (
    <Star size={size} color={color} strokeWidth={strokeWidth} />
  )}
/>`}
          >
            <YStack gap="$3" ai="flex-start">
              <Checkbox
                variant="ghost"
                defaultChecked
                label="Favorite"
                icon={({ size, color, strokeWidth }) => (
                  <Heart size={size} color={color} strokeWidth={strokeWidth} />
                )}
              />
              <Checkbox
                variant="ghost"
                label="Favorite"
                icon={({ size, color, strokeWidth }) => (
                  <Heart size={size} color={color} strokeWidth={strokeWidth} />
                )}
              />
              <Checkbox
                defaultChecked
                label="Starred"
                icon={({ size, color, strokeWidth }) => (
                  <Star size={size} color={color} strokeWidth={strokeWidth} />
                )}
              />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Terms acceptance"
            description="Typical opt-in pattern."
            code={`const [agree, setAgree] = useState(false);

<Checkbox
  checked={agree}
  onCheckedChange={setAgree}
  label="I agree to the terms and conditions"
/>`}
          >
            <Checkbox
              checked={agree}
              onCheckedChange={setAgree}
              label="I agree to the terms and conditions"
            />
          </ComponentPreview>

          <ComponentPreview
            title="Rich label"
            description="Pass any React node as the label — e.g. styled text with a link."
            code={`<Checkbox
  defaultChecked
  label={
    <Text fontSize={16} color="$color12">
      I agree to the{' '}
      <Text color="$blue10" textDecorationLine="underline">
        terms of service
      </Text>
    </Text>
  }
/>`}
          >
            <Checkbox
              defaultChecked
              label={
                <Text fontSize={16} color="$color12">
                  I agree to the{' '}
                  <Text color="$blue10" textDecorationLine="underline">
                    terms of service
                  </Text>
                </Text>
              }
            />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
