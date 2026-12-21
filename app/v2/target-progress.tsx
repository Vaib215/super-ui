import { ExternalLink, Lock } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { FinePrint } from '@/components/v2/fine-print';
import { TargetProgress } from '@/components/v2/target-progress';
import { TextLink } from '@/components/v2/text-link';

const SERIF = Platform.select({
  web: 'ui-serif, Georgia, "Times New Roman", serif',
  ios: 'Georgia',
  default: 'serif',
});

const noop = () => {};

export default function TargetProgressShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Target Progress
          </Text>
          <Text fontSize={15} color="color10">
            How far an amount is from a target: the target and current rows, a thin bar with
            captions under both ends, and a bold total of what's still needed. Money is formatted
            in rupees with Indian grouping unless you pass your own formatter.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s target-progress`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/target-progress.tsx</Text> and{' '}
            <Text fontFamily="mono">progress-bar.tsx</Text> into your project. Requires{' '}
            <Text fontFamily="mono">tamagui</Text>, <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-worklets</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Figma match"
            description={`The "Breakdown" card from the "ACs · add money" sheet: ₹15L picked, ₹1.2L in the account. Only the brand green of the fill is passed in; sizes, spacing and greys are the defaults.`}
            code={`<TargetProgress
  target={1500000}
  current={120000}
  targetLabel="You picked"
  currentLabel="In your Nubra account"
  remainingLabel="Add to continue"
  barColor="#12B76A"
/>`}
          >
            <Frame>
              {/* The design's sheet has 24pt side margins: a 345pt card. */}
              <View width="100%" maxWidth={345} alignSelf="center">
                <TargetProgress
                  target={1500000}
                  current={120000}
                  targetLabel="You picked"
                  currentLabel="In your Nubra account"
                  remainingLabel="Add to continue"
                  barColor="#12B76A"
                />
              </View>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Default"
            description="The bar fills from empty on mount, on the UI thread."
            code={`<TargetProgress
  target={200000}
  current={120000}
  targetLabel="You picked"
  currentLabel="In your account"
  remainingLabel="Add to continue"
/>`}
          >
            <Frame>
              <TargetProgress
                target={200000}
                current={120000}
                targetLabel="You picked"
                currentLabel="In your account"
                remainingLabel="Add to continue"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="In a sheet"
            description="Composed with a serif title, a subtitle, a fine-print line, a primary button and a text link."
            code={`<YStack gap={20} padding={20}>
  <YStack gap={12} ai="center">
    <Text fontFamily={SERIF} fontSize={26} fontWeight="700" ta="center">
      add ₹80,000{'\\n'}to start with ₹2L
    </Text>
    <Text fontSize={14} color="color11" ta="center">
      Your account has less than the amount you picked.
    </Text>
  </YStack>
  <TargetProgress target={200000} current={120000} targetLabel="You picked"
    currentLabel="In your account" remainingLabel="Add to continue" />
  <XStack gap={6} jc="center" ai="center">
    <Lock size={13} color="$color10" />
    <FinePrint>You'll add money in your bank app, then come back here</FinePrint>
  </XStack>
  <Button iconAfter={ExternalLink}>Add ₹80,000</Button>
  <TextLink icon={null} alignSelf="center">Start with ₹1L instead</TextLink>
</YStack>`}
          >
            <Frame>
              <YStack
                gap={20}
                paddingHorizontal={20}
                paddingTop={28}
                paddingBottom={24}
                backgroundColor="color1"
                borderTopLeftRadius={24}
                borderTopRightRadius={24}
                borderBottomLeftRadius={8}
                borderBottomRightRadius={8}
              >
                <YStack gap={12} ai="center">
                  <Text
                    role="heading"
                    fontFamily={SERIF as any}
                    fontSize={26}
                    lineHeight="32px"
                    fontWeight="700"
                    color="color12"
                    ta="center"
                  >
                    {'add ₹80,000\nto start with ₹2L'}
                  </Text>
                  <Text fontSize={14} lineHeight="20px" color="color11" ta="center" maxWidth={260}>
                    Your account has less than the amount you picked.
                  </Text>
                </YStack>
                <TargetProgress
                  target={200000}
                  current={120000}
                  targetLabel="You picked"
                  currentLabel="In your account"
                  remainingLabel="Add to continue"
                />
                <XStack gap={6} jc="center" ai="center">
                  <Lock size={13} color="$color10" aria-hidden />
                  <FinePrint>You'll add money in your bank app, then come back here</FinePrint>
                </XStack>
                <YStack gap={16}>
                  <Button iconAfter={ExternalLink} onPress={noop}>
                    Add ₹80,000
                  </Button>
                  <TextLink icon={null} alignSelf="center" size="sm" onPress={noop}>
                    Start with ₹1L instead
                  </TextLink>
                </YStack>
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Live"
            description="Change current: the bar animates between values. At or past the target the total row turns into a check."
            code={`<TargetProgress target={200000} current={balance} targetLabel="You picked"
  currentLabel="In your account" remainingLabel="Add to continue" completeLabel="You're all set" />`}
          >
            <LiveDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Custom format and colors"
            description="format sets the row values; currentCaption and remainingCaption the captions. Colors, thickness and the card surface are props."
            code={`const usd = (n: number) => '$' + n.toLocaleString('en-US');

<TargetProgress
  target={5000}
  current={3250}
  format={usd}
  targetLabel="Goal"
  currentLabel="Saved"
  remainingLabel="Left to save"
  currentCaption={(c) => \`\${Math.round((c / 5000) * 100)}% saved\`}
  remainingCaption={(r) => \`\${usd(r)} to go\`}
  barColor="blue10"
  barThickness={8}
  backgroundColor="color1"
  borderWidth={1}
  borderColor="color4"
/>`}
          >
            <Frame>
              <TargetProgress
                target={5000}
                current={3250}
                format={usd}
                targetLabel="Goal"
                currentLabel="Saved"
                remainingLabel="Left to save"
                currentCaption={(c) => `${Math.round((c / 5000) * 100)}% saved`}
                remainingCaption={(r) => `${usd(r)} to go`}
                barColor="blue10"
                barThickness={8}
                backgroundColor="color1"
                borderWidth={1}
                borderColor="color4"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Complete"
            description="current ≥ target: full bar, “fully covered” caption and a check in the total row (announced as a status)."
            code={`<TargetProgress target={200000} current={240000} targetLabel="You picked" currentLabel="In your account" />`}
          >
            <Frame>
              <TargetProgress
                target={200000}
                current={240000}
                targetLabel="You picked"
                currentLabel="In your account"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="Each row reads as one line (“You picked: ₹2,00,000”). The bar is a progressbar with a value text like “₹1,20,000 of ₹2,00,000”; the captions repeat it, so they are hidden from screen readers. Under reduced motion the bar jumps to its value."
            code={`<TargetProgress target={200000} current={120000} />`}
          >
            <Frame>
              <TargetProgress target={200000} current={120000} animateOnMount={false} />
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

const usd = (n: number) => '$' + n.toLocaleString('en-US');

function LiveDemo() {
  const [current, setCurrent] = useState(120000);
  return (
    <Frame>
      <YStack gap="4">
        <TargetProgress
          target={200000}
          current={current}
          targetLabel="You picked"
          currentLabel="In your account"
          remainingLabel="Add to continue"
          completeLabel="You're all set"
        />
        <XStack gap="2" jc="center" flexWrap="wrap">
          {[40000, 120000, 180000, 200000].map((v) => (
            <Button
              key={v}
              size="sm"
              fullWidth={false}
              variant={v === current ? 'primary' : 'secondary'}
              onPress={() => setCurrent(v)}
            >
              {`₹${v / 1000}K`}
            </Button>
          ))}
        </XStack>
      </YStack>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={393} alignSelf="center">
      {children}
    </View>
  );
}
