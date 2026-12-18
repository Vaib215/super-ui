import { ArrowRight, Mail, Plus } from '@tamagui/lucide-icons-2';
import { useEffect, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';

export default function ButtonShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Button
          </Text>
          <Text fontSize={15} color="color10">
            Full-width action button with a near-black fill and square-ish corners. Primary,
            secondary and ghost variants, three sizes, icons, and disabled and loading states.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s button`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/button.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Primary"
            description="The default: full width, 52pt tall, near-black fill with a regular-weight 15pt label. Enter or Space activates it on web, with a focus ring for keyboard users."
            code={`<Button onPress={next}>next</Button>`}
          >
            <Frame>
              <Button onPress={() => {}}>next</Button>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Light grey fill with white text, as on a question screen before an answer is picked. Tap an option to enable it."
            code={`const [picked, setPicked] = useState(false);

<Button disabled={!picked} onPress={submit}>continue</Button>`}
          >
            <DisabledDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Variants"
            description="secondary is an outline; ghost has no fill until hovered or pressed."
            code={`<Button variant="primary">let's begin</Button>
<Button variant="secondary">maybe later</Button>
<Button variant="ghost">skip for now</Button>`}
          >
            <Frame gap="3">
              <Button variant="primary">let's begin</Button>
              <Button variant="secondary">maybe later</Button>
              <Button variant="ghost">skip for now</Button>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled variants"
            code={`<Button variant="primary" disabled>continue</Button>
<Button variant="secondary" disabled>continue</Button>
<Button variant="ghost" disabled>continue</Button>`}
          >
            <Frame gap="3">
              <Button variant="primary" disabled>
                continue
              </Button>
              <Button variant="secondary" disabled>
                continue
              </Button>
              <Button variant="ghost" disabled>
                continue
              </Button>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="sm (40), md (52, default) and lg (60)."
            code={`<Button size="sm">small</Button>
<Button size="md">medium</Button>
<Button size="lg">large</Button>`}
          >
            <Frame gap="3">
              <Button size="sm">small</Button>
              <Button size="md">medium</Button>
              <Button size="lg">large</Button>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Loading"
            description="A spinner replaces the label (keeping the width and the accessible name), or sits beside loadingText. The button reports aria-busy and ignores presses while loading. With reduced motion on, the arc stays still. Tap to try."
            code={`<Button loading={sending} onPress={send}>send code</Button>
<Button variant="secondary" loading loadingText="verifying…">verify</Button>`}
          >
            <LoadingDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Icons"
            description="Pass an icon component (sized and colored for you) or any element as icon / iconAfter."
            code={`<Button iconAfter={ArrowRight}>get started</Button>
<Button variant="secondary" icon={Mail}>continue with email</Button>`}
          >
            <Frame gap="3">
              <Button iconAfter={ArrowRight}>get started</Button>
              <Button variant="secondary" icon={Mail}>
                continue with email
              </Button>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Inline width"
            description="fullWidth={false} sizes to the label."
            code={`<XStack gap="2">
  <Button fullWidth={false} size="sm" icon={Plus}>add</Button>
  <Button fullWidth={false} size="sm" variant="secondary">cancel</Button>
  <Button fullWidth={false} size="sm" variant="ghost">help</Button>
</XStack>`}
          >
            <XStack gap="2" flexWrap="wrap" jc="center">
              <Button fullWidth={false} size="sm" icon={Plus}>
                add
              </Button>
              <Button fullWidth={false} size="sm" variant="secondary">
                cancel
              </Button>
              <Button fullWidth={false} size="sm" variant="ghost">
                help
              </Button>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Custom colors"
            description="Spread any Tamagui prop onto the root; color sets the label and icon."
            code={`<Button backgroundColor="blue10" color="white" iconAfter={ArrowRight}>
  open account
</Button>
<Button textProps={{ fontFamily: 'PT Serif Bold', fontSize: 18 }}>
  read the story
</Button>`}
          >
            <Frame gap="3">
              <Button backgroundColor="blue10" color="white" iconAfter={ArrowRight}>
                open account
              </Button>
              <Button textProps={{ fontFamily: 'PT Serif Bold', fontSize: 18 }}>
                read the story
              </Button>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

const OPTIONS = ['wait it out', 'add more money'];

function DisabledDemo() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <Frame gap="3">
      <YStack role="radiogroup" aria-label="Pick an answer" gap="3">
        {OPTIONS.map((label, i) => (
          <XStack
            key={label}
            role="radio"
            aria-checked={picked === label}
            tabIndex={picked === label || (picked == null && i === 0) ? 0 : -1}
            onPress={() => setPicked(label)}
            onKeyDown={(e: any) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setPicked(label);
              } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const next =
                  (i + (e.key === 'ArrowDown' ? 1 : OPTIONS.length - 1)) % OPTIONS.length;
                setPicked(OPTIONS[next]);
                (
                  e.currentTarget?.parentElement?.children?.[next] as HTMLElement | undefined
                )?.focus();
              }
            }}
            outlineStyle="focus-visible:solid"
            outlineWidth="focus-visible:2px"
            outlineColor="focus-visible:blue8"
            outlineOffset={2}
            height={52}
            paddingHorizontal={16}
            ai="center"
            borderWidth={1}
            borderRadius={4}
            borderColor={picked === label ? 'color12' : 'color5'}
            cursor="pointer"
          >
            <Text fontSize={16} color="color12">
              {label}
            </Text>
          </XStack>
        ))}
      </YStack>
      <Button disabled={!picked} onPress={() => setPicked(null)} marginTop="3">
        continue
      </Button>
    </Frame>
  );
}

function LoadingDemo() {
  const [sending, setSending] = useState(false);
  useEffect(() => {
    if (!sending) return;
    const t = setTimeout(() => setSending(false), 2000);
    return () => clearTimeout(t);
  }, [sending]);
  const send = () => setSending(true);
  return (
    <Frame gap="3">
      <Button loading={sending} onPress={send}>
        send code
      </Button>
      <Button variant="secondary" loading loadingText="verifying…">
        verify
      </Button>
      <Button variant="ghost" loading>
        retry
      </Button>
    </Frame>
  );
}

function Frame({ children, gap }: { children: React.ReactNode; gap?: '3' }) {
  return (
    <YStack width="100%" maxWidth={345} alignSelf="center" gap={gap}>
      {children}
    </YStack>
  );
}
