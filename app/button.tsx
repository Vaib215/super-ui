import { ArrowRight, Copy, Plus, Trash2 } from '@tamagui/lucide-icons-2';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';

export default function ButtonShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s button`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Button
          </Text>
          <Text fontSize={15} color="$color10">
            Pill-shaped filled button and a link variant with a wavy underline.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/button.tsx</Text> into your project.
            Requires <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Filled (default)"
            description="Dark pill button, white text. Hover/press darkens slightly."
            code={`<Button onPress={() => {}}>Get Started</Button>`}
          >
            <Button onPress={() => {}}>Get Started</Button>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Lighter background, not pressable, cursor not-allowed on web."
            code={`<Button disabled>Next</Button>`}
          >
            <Button disabled>Next</Button>
          </ComponentPreview>

          <ComponentPreview
            title="Secondary variant"
            description="Muted background and dark text. Use for secondary actions beside a primary filled button."
            code={`<Button variant="secondary" onPress={() => {}}>Cancel</Button>`}
          >
            <Button variant="secondary" onPress={() => {}}>
              Cancel
            </Button>
          </ComponentPreview>

          <ComponentPreview
            title="Filled vs Secondary"
            description="Pair a primary filled button with a secondary action."
            code={`<XStack gap="$3">
  <Button variant="secondary">Cancel</Button>
  <Button>Confirm</Button>
</XStack>`}
          >
            <XStack gap="$3">
              <Button variant="secondary">Cancel</Button>
              <Button>Confirm</Button>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="With icon"
            description="Pass any icon component to `icon` (renders before the label) or `iconAfter` (after). Icon size and color follow the button's size/variant."
            code={`<Button icon={Plus}>Add account</Button>
<Button iconAfter={ArrowRight}>Continue</Button>
<Button variant="secondary" icon={Copy}>Copy Email</Button>`}
          >
            <YStack gap="$3" ai="flex-start">
              <Button icon={Plus}>Add account</Button>
              <Button iconAfter={ArrowRight}>Continue</Button>
              <Button variant="secondary" icon={Copy}>
                Copy Email
              </Button>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Image / URL as icon"
            description="`icon` and `iconAfter` also accept an image source — a remote URL string, a `{ uri }` object, or a local `require(...)`. Useful for brand logos."
            code={`<Button icon="https://svgl.app/library/openai_dark.svg">Continue with OpenAI</Button>`}
          >
            <Button icon="https://svgl.app/library/openai_dark.svg">Continue with OpenAI</Button>
          </ComponentPreview>

          <ComponentPreview
            title="Icon-only sizes"
            description="`icon` works across all sizes — icon scales with the button size."
            code={`<Button size="small" icon={Trash2} variant="secondary">Delete</Button>
<Button size="medium" icon={Trash2} variant="secondary">Delete</Button>
<Button size="large" icon={Trash2} variant="secondary">Delete</Button>`}
          >
            <YStack gap="$3" ai="flex-start">
              <Button size="small" icon={Trash2} variant="secondary">
                Delete
              </Button>
              <Button size="medium" icon={Trash2} variant="secondary">
                Delete
              </Button>
              <Button size="large" icon={Trash2} variant="secondary">
                Delete
              </Button>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Link with icon"
            description="`icon` and `iconAfter` also work on the link variant. The squiggle underline only spans the text, not the icon."
            code={`<Button variant="link" iconAfter={ArrowRight}>Learn more</Button>`}
          >
            <Button variant="link" iconAfter={ArrowRight}>
              Learn more
            </Button>
          </ComponentPreview>

          <ComponentPreview
            title="Link variant"
            description="Text with a wavy underline drawn via react-native-svg (works on iOS, Android, web)."
            code={`<Button variant="link" onPress={() => {}}>Not My PAN</Button>`}
          >
            <Button variant="link" onPress={() => {}}>Not My PAN</Button>
          </ComponentPreview>

          <ComponentPreview
            title="Link disabled"
            description="Dimmed text and underline."
            code={`<Button variant="link" disabled>Not My PAN</Button>`}
          >
            <Button variant="link" disabled>Not My PAN</Button>
          </ComponentPreview>

          <ComponentPreview
            title="As a link (href)"
            description="Pass href instead of onPress to navigate via expo-router. Works on both filled and link variants."
            code={`<Button href="/input">Go to Input</Button>
<Button variant="link" href="/otp-input">Not My PAN</Button>`}
          >
            <YStack gap="$3" ai="flex-start">
              <Button href="/input">Go to Input</Button>
              <Button variant="link" href="/otp-input">
                Not My PAN
              </Button>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="small, medium (default), large."
            code={`<Button size="small">Small</Button>
<Button size="medium">Medium</Button>
<Button size="large">Large</Button>`}
          >
            <YStack gap="$3" ai="flex-start">
              <Button size="small">Small</Button>
              <Button size="medium">Medium</Button>
              <Button size="large">Large</Button>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Inline (inside text)"
            description="Pass `inline` to render the button as inline text so it flows inside a paragraph. Uses a wavy underline on web and a solid underline on native (RN doesn't support wavy natively)."
            code={`<Text fontSize={14} textAlign="center" lineHeight={20} color="$color9">
  By verifying your mobile number you agree to our{'\\n'}
  <Button inline size="small" onPress={() => {}}>Terms & Conditions</Button>
  {' '}and{' '}
  <Button inline size="small" onPress={() => {}}>Privacy Policy</Button>
</Text>`}
          >
            <Text fontSize={14} textAlign="center" lineHeight={20} color="$color9">
              By verifying your mobile number you agree to our{'\n'}
              <Button inline size="small" onPress={() => {}}>
                Terms & Conditions
              </Button>
              {' '}and{' '}
              <Button inline size="small" onPress={() => {}}>
                Privacy Policy
              </Button>
            </Text>
          </ComponentPreview>

          <ComponentPreview
            title="In a row"
            description="Primary action + link side-by-side."
            code={`<XStack gap="$4" ai="center">
  <Button>Continue</Button>
  <Button variant="link">Not My PAN</Button>
</XStack>`}
          >
            <XStack gap="$4" ai="center">
              <Button>Continue</Button>
              <Button variant="link">Not My PAN</Button>
            </XStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
