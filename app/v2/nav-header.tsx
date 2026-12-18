import { X } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { NavHeader } from '@/components/v2/nav-header';

export default function NavHeaderShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Nav Header
          </Text>
          <Text fontSize={15} color="color10">
            In-content header row with a round back button, an optional centered title, and a
            trailing text action or step counter.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s nav-header`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/nav-header.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text> and{' '}
            <Text fontFamily="mono">react-native-safe-area-context</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Step counter"
            description="Back on the left, progress on the right. The back button is announced as 'Back' (override with backLabel) and the counter as 'Step 5 of 6'. Use the back button to step through the flow."
            code={`<NavHeader
  onBack={() => setStep(step - 1)}
  trailing={<NavHeader.Step current={step} total={6} />}
/>`}
          >
            <StepDemo />
          </ComponentPreview>

          <ComponentPreview title="Back only" code={`<NavHeader onBack={router.back} />`}>
            <Frame>
              <NavHeader onBack={() => {}} />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Skip action"
            description="A muted text action with no back button, as on an intro carousel."
            code={`<NavHeader trailing={<NavHeader.Action onPress={skip}>skip</NavHeader.Action>} />`}
          >
            <SkipDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Centered title"
            description="The side slots share the width, so the title stays centered whatever sits on either side."
            code={`<NavHeader
  onBack={router.back}
  title="verify your number"
  trailing={<NavHeader.Action onPress={help}>help</NavHeader.Action>}
/>

<NavHeader
  title={<NavHeader.Title fontFamily="PT Serif Bold" fontSize={18}>your style</NavHeader.Title>}
  trailing={<NavHeader.Back aria-label="Close"><X size={18} color="color12" /></NavHeader.Back>}
/>`}
          >
            <Frame gap="5">
              <NavHeader
                onBack={() => {}}
                title="verify your number"
                trailing={<NavHeader.Action onPress={() => {}}>help</NavHeader.Action>}
              />
              <NavHeader
                title={
                  <NavHeader.Title fontFamily="PT Serif Bold" fontSize={18}>
                    your style
                  </NavHeader.Title>
                }
                trailing={
                  <NavHeader.Back aria-label="Close" onPress={() => {}}>
                    <X size={18} color="color12" />
                  </NavHeader.Back>
                }
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Custom step format and disabled action"
            description="format changes the visible text only; screen readers still hear 'Step 2 of 4' unless you pass accessibleLabel."
            code={`<NavHeader
  onBack={router.back}
  trailing={<NavHeader.Step current={2} total={4} format={(c, t) => \`step \${c}/\${t}\`} />}
/>
<NavHeader onBack={router.back} trailing={<NavHeader.Action disabled>skip</NavHeader.Action>} />`}
          >
            <Frame gap="5">
              <NavHeader
                onBack={() => {}}
                trailing={
                  <NavHeader.Step current={2} total={4} format={(c, t) => `step ${c}/${t}`} />
                }
              />
              <NavHeader
                onBack={() => {}}
                trailing={<NavHeader.Action disabled>skip</NavHeader.Action>}
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Safe area"
            description="safeArea adds the device's top inset, for a header placed at the very top of a screen without a navigation bar. It is 0 in a browser."
            code={`<NavHeader safeArea paddingHorizontal={24} onBack={router.back} />`}
          >
            <Frame>
              <NavHeader safeArea onBack={() => {}} />
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function StepDemo() {
  const [step, setStep] = useState(5);
  return (
    <Frame gap="5">
      <NavHeader
        onBack={step > 1 ? () => setStep(step - 1) : undefined}
        trailing={<NavHeader.Step current={step} total={6} />}
      />
      <Text
        fontFamily="PT Serif Bold"
        fontSize={24}
        color="color12"
        textAlign="center"
        role="button"
        tabIndex={0}
        onPress={() => setStep(step < 6 ? step + 1 : 1)}
        onKeyDown={(e: any) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          setStep(step < 6 ? step + 1 : 1);
        }}
      >
        question {step}
      </Text>
      <Text fontSize={12} color="color10" textAlign="center">
        tap the question to go forward
      </Text>
    </Frame>
  );
}

function SkipDemo() {
  const [skipped, setSkipped] = useState(0);
  return (
    <Frame gap="3">
      <NavHeader
        trailing={
          <NavHeader.Action onPress={() => setSkipped((s) => s + 1)}>skip</NavHeader.Action>
        }
      />
      <Text fontSize={12} color="color10" textAlign="center">
        skipped {skipped} {skipped === 1 ? 'time' : 'times'}
      </Text>
    </Frame>
  );
}

function Frame({ children, gap }: { children: React.ReactNode; gap?: '3' | '5' }) {
  return (
    <YStack width="100%" maxWidth={345} alignSelf="center" gap={gap}>
      {children}
    </YStack>
  );
}
