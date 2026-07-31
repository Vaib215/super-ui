import {
  CreditCard,
  FileText,
  Landmark,
  ShieldCheck,
} from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Stepper } from '@/components/ui/stepper';

const DEMO_STEPS = ['intro', { setup: ['email', 'password', 'verify'] }, 'finish'] as const;
const DEMO_PATHS = ['/intro', '/setup/email', '/setup/password', '/setup/verify', '/finish'];

function BackButtonDemo() {
  const [index, setIndex] = useState(2);
  const path = DEMO_PATHS[index];
  return (
    <YStack width="100%" maxWidth={420} gap="$3">
      <Stepper
        showBackButton
        steps={DEMO_STEPS as unknown as string[]}
        pathname={path}
        onBack={(prev) => {
          const i = DEMO_PATHS.indexOf(prev);
          if (i >= 0) setIndex(i);
        }}
      />
      <Text fontSize={12} color="$color10" fontFamily="$mono">
        pathname: {path}
      </Text>
      <Button
        size="small"
        variant="secondary"
        onPress={() => setIndex((i) => Math.min(i + 1, DEMO_PATHS.length - 1))}
      >
        Next step
      </Button>
    </YStack>
  );
}

export default function StepperShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s stepper`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Stepper
          </Text>
          <Text fontSize={15} color="$color10">
            Thin progress bar that fills as the user moves through a route-driven flow.
            Supports nested sub-steps within a parent route, with smaller gaps between
            sub-blocks and larger gaps between groups.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/stepper.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">expo-router</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Flat steps"
            description="Pass an array of route names. The component matches against the current pathname."
            code={`<Stepper
  steps={['account', 'profile', 'done']}
  pathname="/profile"
/>`}
          >
            <View width="100%" maxWidth={420}>
              <Stepper steps={['account', 'profile', 'done']} pathname="/profile" />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Nested sub-steps"
            description="A step can be an object mapping a parent route to its sub-routes. Sub-blocks render with a tighter gap."
            code={`<Stepper
  steps={['account', { profile: ['name', 'avatar'] }, 'done']}
  pathname="/profile/name"
/>`}
          >
            <View width="100%" maxWidth={420}>
              <Stepper
                steps={['account', { profile: ['name', 'avatar'] }, 'done']}
                pathname="/profile/name"
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Mid-flow progress"
            description="Filled blocks track the active route, including completed sub-steps before it."
            code={`<Stepper
  steps={['intro', { setup: ['email', 'password', 'verify'] }, 'finish']}
  pathname="/setup/password"
/>`}
          >
            <View width="100%" maxWidth={420}>
              <Stepper
                steps={['intro', { setup: ['email', 'password', 'verify'] }, 'finish']}
                pathname="/setup/password"
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="With back button"
            description="When `showBackButton` is enabled, the arrow appears only while the active step is inside a sub-section group (and not its first sub-step). Pressing it moves to the previous sub-step."
            code={`<Stepper
  showBackButton
  steps={['intro', { setup: ['email', 'password', 'verify'] }, 'finish']}
  pathname={path}
  onBack={(prev) => setPath(prev)}
/>`}
          >
            <BackButtonDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Custom colors and size"
            description="Override fill/empty colors and bar height to match your brand."
            code={`<Stepper
  steps={['one', 'two', 'three', 'four']}
  pathname="/three"
  height={6}
  filledColor="$blue10"
  emptyColor="$blue4"
/>`}
          >
            <View width="100%" maxWidth={420}>
              <Stepper
                steps={['one', 'two', 'three', 'four']}
                pathname="/three"
                height={6}
                filledColor="$blue10"
                emptyColor="$blue4"
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Vertical with titles"
            description="Pass `orientation='vertical'` and a `titles` array to render each step as a row. The active row gets a pill highlight, a filled icon circle, and a trailing arrow."
            code={`<Stepper
  orientation="vertical"
  steps={['pan', 'aadhaar', 'bank', 'review']}
  titles={[
    'Confirm PAN details',
    'Confirm PAN details',
    'Confirm PAN details',
    'Confirm PAN details',
  ]}
  pathname="/aadhaar"
/>`}
          >
            <View
              width="100%"
              maxWidth={360}
              backgroundColor="$color2"
              padding="$3"
              borderRadius="$4"
            >
              <Stepper
                orientation="vertical"
                steps={['pan', 'aadhaar', 'bank', 'review']}
                titles={[
                  'Confirm PAN details',
                  'Confirm PAN details',
                  'Confirm PAN details',
                  'Confirm PAN details',
                ]}
                pathname="/aadhaar"
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Vertical with per-step icons"
            description="Pass an `icons` array (one per step) to use a different icon on each row. A function form is also supported so you can swap the stroke color based on `isActive`."
            code={`import { CreditCard, FileText, Landmark, ShieldCheck } from '@tamagui/lucide-icons-2';

const ICONS = [FileText, ShieldCheck, Landmark, CreditCard];

<Stepper
  orientation="vertical"
  steps={['pan', 'aadhaar', 'bank', 'review']}
  titles={['Confirm PAN', 'Verify Aadhaar', 'Link bank account', 'Review & submit']}
  pathname="/aadhaar"
  icons={({ index, isActive }) => {
    const Icon = ICONS[index];
    return <Icon size={16} color={isActive ? 'white' : undefined} />;
  }}
/>`}
          >
            <View
              width="100%"
              maxWidth={360}
              backgroundColor="$color2"
              padding="$3"
              borderRadius="$4"
            >
              <Stepper
                orientation="vertical"
                steps={['pan', 'aadhaar', 'bank', 'review']}
                titles={[
                  'Confirm PAN',
                  'Verify Aadhaar',
                  'Link bank account',
                  'Review & submit',
                ]}
                pathname="/aadhaar"
                icons={({ index, isActive }) => {
                  const color = isActive ? 'white' : undefined;
                  const items = [
                    <FileText key="0" size={16} color={color} />,
                    <ShieldCheck key="1" size={16} color={color} />,
                    <Landmark key="2" size={16} color={color} />,
                    <CreditCard key="3" size={16} color={color} />,
                  ];
                  return items[index];
                }}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Vertical with custom colors"
            description="Tune the active pill, marker circle, and icon colors to match your brand."
            code={`<Stepper
  orientation="vertical"
  steps={['pan', 'aadhaar', 'bank', 'review']}
  titles={['Confirm PAN', 'Verify Aadhaar', 'Link bank account', 'Review & submit']}
  pathname="/aadhaar"
  activePillColor="$orange3"
  activeMarkerColor="$orange9"
  activeIconColor="white"
/>`}
          >
            <View
              width="100%"
              maxWidth={360}
              backgroundColor="$color2"
              padding="$3"
              borderRadius="$4"
            >
              <Stepper
                orientation="vertical"
                steps={['pan', 'aadhaar', 'bank', 'review']}
                titles={[
                  'Confirm PAN',
                  'Verify Aadhaar',
                  'Link bank account',
                  'Review & submit',
                ]}
                pathname="/aadhaar"
                activePillColor="$orange3"
                activeMarkerColor="$orange9"
                activeIconColor="white"
              />
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
