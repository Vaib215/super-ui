import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Accordion } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';

const FAQ = [
  {
    id: 'what',
    label: 'What is Algos?',
    content:
      'Algos are pre-built trading strategies that you can deploy on your broker account. Each one is fully backtested and ready to run with a single tap.',
  },
  {
    id: 'who',
    label: 'Who is Algos for?',
    content:
      'Anyone who wants to automate their trading — from first-time investors to active traders looking to scale their existing strategies.',
  },
  {
    id: 'types',
    label: 'What types of trades do Algos contain?',
    content:
      'Algos cover option buying, option selling, futures, and intraday equity strategies across NIFTY, BANKNIFTY, and large-cap stocks.',
  },
];

export default function AccordionShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s accordion`;

  const [openIds, setOpenIds] = useState<(string | number)[]>(['what']);

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Accordion
          </Text>
          <Text fontSize={15} color="$color10">
            A grouped list of expandable rows. Each row has a label and content that
            slides open with a spring animation when tapped. Great for FAQs, sectioned
            settings, and disclosures.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/accordion.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text>,{' '}
            <Text fontFamily="$mono">react-native-reanimated</Text>, and{' '}
            <Text fontFamily="$mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Basic"
            description="Single-mode by default — opening a row closes any other open row."
            code={`<Accordion
  items={[
    { id: 'what', label: 'What is Algos?', content: '...' },
    { id: 'who', label: 'Who is Algos for?', content: '...' },
    { id: 'types', label: 'What types of trades?', content: '...' },
  ]}
/>`}
          >
            <View width="100%" maxWidth={460}>
              <Accordion items={FAQ} />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Default open"
            description="Pass `defaultValue` to start with one or more rows expanded."
            code={`<Accordion
  defaultValue={['what']}
  items={FAQ}
/>`}
          >
            <View width="100%" maxWidth={460}>
              <Accordion defaultValue={['what']} items={FAQ} />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Multiple"
            description="Set `multiple` to allow many rows open at the same time."
            code={`<Accordion
  multiple
  defaultValue={['what', 'who']}
  items={FAQ}
/>`}
          >
            <View width="100%" maxWidth={460}>
              <Accordion multiple defaultValue={['what', 'who']} items={FAQ} />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Controlled"
            description="Pass `value` and `onValueChange` to drive the open set from state."
            code={`const [openIds, setOpenIds] = useState<(string | number)[]>(['what']);

<Accordion
  value={openIds}
  onValueChange={setOpenIds}
  items={FAQ}
/>`}
          >
            <View width="100%" maxWidth={460}>
              <Accordion value={openIds} onValueChange={setOpenIds} items={FAQ} />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Rich label and content"
            description="`label` and `content` accept any node — add badges, lists, or custom layouts."
            code={`<Accordion
  items={[
    {
      id: 'plan',
      label: (
        <XStack ai="center" gap="$2">
          <Text fontSize={15} fontWeight="600" color="$color12">Pro plan</Text>
          <Badge size="small">Recommended</Badge>
        </XStack>
      ),
      content: (
        <YStack gap="$2">
          <Text color="$color11">Unlimited backtests</Text>
          <Text color="$color11">Live forward testing</Text>
        </YStack>
      ),
    },
  ]}
/>`}
          >
            <View width="100%" maxWidth={460}>
              <Accordion
                items={[
                  {
                    id: 'plan',
                    label: (
                      <XStack ai="center" gap="$2">
                        <Text fontSize={15} fontWeight="600" color="$color12">
                          Pro plan
                        </Text>
                        <Badge size="small">Recommended</Badge>
                      </XStack>
                    ),
                    content: (
                      <YStack gap="$2">
                        <Text fontSize={14} color="$color11">
                          • Unlimited backtests
                        </Text>
                        <Text fontSize={14} color="$color11">
                          • Live forward testing
                        </Text>
                        <Text fontSize={14} color="$color11">
                          • Priority support
                        </Text>
                      </YStack>
                    ),
                  },
                  {
                    id: 'starter',
                    label: 'Starter plan',
                    content:
                      'Up to 3 algos, weekly backtests, and community support — free forever.',
                  },
                ]}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled and no chevron"
            description="Items can be disabled individually. Hide the chevron with `showChevron={false}`."
            code={`<Accordion
  showChevron={false}
  items={[
    { id: 'a', label: 'Always visible', content: '...' },
    { id: 'b', label: 'Coming soon', content: '...', disabled: true },
  ]}
/>`}
          >
            <View width="100%" maxWidth={460}>
              <Accordion
                showChevron={false}
                items={[
                  {
                    id: 'a',
                    label: 'Always visible',
                    content:
                      'This row works normally even without a chevron — tap the label to expand.',
                  },
                  {
                    id: 'b',
                    label: 'Coming soon',
                    content: 'You will not see this.',
                    disabled: true,
                  },
                ]}
              />
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
