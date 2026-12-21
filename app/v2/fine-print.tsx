import { Lock, ShieldCheck } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { FinePrint, joinItems } from '@/components/v2/fine-print';

export default function FinePrintShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Fine Print
          </Text>
          <Text fontSize={15} color="color10">
            Small muted captions for consent lines, disclaimers and footers, with inline bold links,
            an optional leading icon and a helper for " · " separated items.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s fine-print`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/fine-print.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text> (and an icon set such as{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text> if you use icon).
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Inline links"
            description="Links are bold and inherit the caption color. They are links to screen readers and keyboard focusable on web (Tab, then Enter). Tap one."
            code={`<FinePrint>
  by continuing, you agree to our{' '}
  <FinePrint.Link onPress={openTerms}>terms</FinePrint.Link> &{' '}
  <FinePrint.Link onPress={openPrivacy}>privacy policy</FinePrint.Link>
</FinePrint>`}
          >
            <LinksDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Separated items"
            description="items joins its entries with separator (default ' · ') and skips empty ones."
            code={`<FinePrint items={['every trade has a stop-loss', 'ID 12345']} />

<FinePrint
  items={['v2.4.1', 'build 318', isBeta && 'beta']}
  separator="  |  "
/>`}
          >
            <YStack gap="4">
              <FinePrint items={['every trade has a stop-loss', 'ID 12345']} />
              <FinePrint items={['v2.4.1', 'build 318', false, 'beta']} separator="  |  " />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Items with a link"
            description="Items can be any node, and children follow the items after another separator. joinItems is exported for use in your own text."
            code={`<FinePrint
  items={['past results do not guarantee future returns', 'ID 12345']}
>
  <FinePrint.Link underline onPress={openDisclosures}>disclosures</FinePrint.Link>
</FinePrint>

<Text fontSize={13} color="color11">
  {joinItems(['secure', 'encrypted', 'private'])}
</Text>`}
          >
            <YStack gap="4">
              <FinePrint items={['past results do not guarantee future returns', 'ID 12345']}>
                <FinePrint.Link underline onPress={() => {}}>
                  disclosures
                </FinePrint.Link>
              </FinePrint>
              <Text fontSize={13} color="color11" textAlign="center">
                {joinItems(['secure', 'encrypted', 'private'])}
              </Text>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes, alignment and color"
            code={`<FinePrint size="sm">small · 11</FinePrint>
<FinePrint size="md">medium · 12</FinePrint>
<FinePrint size="lg">large · 13</FinePrint>
<FinePrint textAlign="left" color="color11">
  left aligned, darker. <FinePrint.Link color="blue10" onPress={learnMore}>learn more</FinePrint.Link>
</FinePrint>`}
          >
            <YStack gap="3">
              <FinePrint size="sm">small · 11</FinePrint>
              <FinePrint size="md">medium · 12</FinePrint>
              <FinePrint size="lg">large · 13</FinePrint>
              <FinePrint textAlign="left" color="color11">
                left aligned, darker.{' '}
                <FinePrint.Link color="blue10" onPress={() => {}}>
                  learn more
                </FinePrint.Link>
              </FinePrint>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Leading icon"
            description="icon puts a small icon before the caption: a component (sized to the text and tinted with its color) or any element. It sits on the first line when the text wraps, follows textAlign, and is hidden from screen readers."
            code={`import { Lock, ShieldCheck } from '@tamagui/lucide-icons-2';

<FinePrint size="lg" icon={Lock}>
  Pausing doesn't move or withdraw your money
</FinePrint>

<FinePrint icon={ShieldCheck} iconColor="green10" textAlign="left">
  Your money stays in your own account. We never hold it, and you can withdraw
  any time.
</FinePrint>`}
          >
            <YStack gap="4" maxWidth={361} width="100%" alignSelf="center">
              <FinePrint size="lg" icon={Lock}>
                Pausing doesn't move or withdraw your money
              </FinePrint>
              <FinePrint icon={ShieldCheck} iconColor="green10" textAlign="left">
                Your money stays in your own account. We never hold it, and you can withdraw any
                time.
              </FinePrint>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled link"
            code={`<FinePrint>
  resend code in 0:24 · <FinePrint.Link disabled>resend</FinePrint.Link>
</FinePrint>`}
          >
            <FinePrint>
              resend code in 0:24 · <FinePrint.Link disabled>resend</FinePrint.Link>
            </FinePrint>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function LinksDemo() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <YStack gap="3" maxWidth={345} alignSelf="center">
      <FinePrint>
        by continuing, you agree to our{' '}
        <FinePrint.Link onPress={() => setOpened('terms')}>terms</FinePrint.Link> &{' '}
        <FinePrint.Link onPress={() => setOpened('privacy policy')}>privacy policy</FinePrint.Link>
      </FinePrint>
      <Text fontSize={12} color="color9" textAlign="center">
        {opened ? `opened ${opened}` : 'nothing opened yet'}
      </Text>
    </YStack>
  );
}
