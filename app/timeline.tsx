import { Check, Copy, X } from '@tamagui/lucide-icons-2';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Timeline } from '@/components/ui/timeline';

export default function TimelineShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s timeline`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Timeline
          </Text>
          <Text fontSize={15} color="$color10">
            A vertical timeline of events with circular markers and connector lines.
            Every part (marker, connector, content spacing, title, description)
            accepts the full set of Tamagui props for color, border, and layout
            overrides.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/timeline.tsx</Text> into
            your project. Requires <Text fontFamily="$mono">tamagui</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Order status"
            description="Matches a real-world order-status timeline: green check markers, dashed connectors, trailing copy actions on rows that need them."
            code={`<Timeline>
  <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
    <XStack jc="space-between" ai="flex-start" gap="$3">
      <YStack gap={2}>
        <Timeline.Title>Request Received</Timeline.Title>
        <Timeline.Description>04 Jun 2026, 10:16AM</Timeline.Description>
      </YStack>
      <Button variant="link" size="small" iconAfter={Copy} onPress={() => {}}>
        Copy Order ID
      </Button>
    </XStack>
  </Timeline.Item>

  <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
    <XStack jc="space-between" ai="flex-start" gap="$3">
      <YStack gap={2}>
        <Timeline.Title>Request Received</Timeline.Title>
        <Timeline.Description>04 Jun 2026, 10:16AM</Timeline.Description>
      </YStack>
      <Button variant="link" size="small" iconAfter={Copy} onPress={() => {}}>
        Copy NSE Order ID
      </Button>
    </XStack>
  </Timeline.Item>

  <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
    <YStack gap={2}>
      <Timeline.Title>Order Executed</Timeline.Title>
      <Timeline.Description>04 Jun 2026, 10:16AM</Timeline.Description>
    </YStack>
  </Timeline.Item>
</Timeline>`}
          >
            <View
              width="100%"
              maxWidth={460}
              borderWidth={1}
              borderColor="$color5"
              borderRadius="$5"
              padding="$4"
              backgroundColor="$color1"
            >
              <Timeline>
                <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
                  <XStack jc="space-between" ai="flex-start" gap="$3">
                    <YStack gap={2}>
                      <Timeline.Title>Request Received</Timeline.Title>
                      <Timeline.Description>04 Jun 2026, 10:16AM</Timeline.Description>
                    </YStack>
                    <Button variant="link" size="small" iconAfter={Copy} onPress={() => {}}>
                      Copy Order ID
                    </Button>
                  </XStack>
                </Timeline.Item>

                <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
                  <XStack jc="space-between" ai="flex-start" gap="$3">
                    <YStack gap={2}>
                      <Timeline.Title>Request Received</Timeline.Title>
                      <Timeline.Description>04 Jun 2026, 10:16AM</Timeline.Description>
                    </YStack>
                    <Button variant="link" size="small" iconAfter={Copy} onPress={() => {}}>
                      Copy NSE Order ID
                    </Button>
                  </XStack>
                </Timeline.Item>

                <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
                  <YStack gap={2}>
                    <Timeline.Title>Order Executed</Timeline.Title>
                    <Timeline.Description>04 Jun 2026, 10:16AM</Timeline.Description>
                  </YStack>
                </Timeline.Item>
              </Timeline>
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Basic"
            description="Three steps with default styling — green markers and dashed connectors."
            code={`<Timeline>
  <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
    <Timeline.Title>Placed</Timeline.Title>
    <Timeline.Description>Today, 10:16 AM</Timeline.Description>
  </Timeline.Item>
  <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
    <Timeline.Title>Confirmed</Timeline.Title>
    <Timeline.Description>Today, 10:17 AM</Timeline.Description>
  </Timeline.Item>
  <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
    <Timeline.Title>Shipped</Timeline.Title>
    <Timeline.Description>Today, 10:20 AM</Timeline.Description>
  </Timeline.Item>
</Timeline>`}
          >
            <View width="100%" maxWidth={360}>
              <Timeline>
                <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
                  <Timeline.Title>Placed</Timeline.Title>
                  <Timeline.Description>Today, 10:16 AM</Timeline.Description>
                </Timeline.Item>
                <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
                  <Timeline.Title>Confirmed</Timeline.Title>
                  <Timeline.Description>Today, 10:17 AM</Timeline.Description>
                </Timeline.Item>
                <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
                  <Timeline.Title>Shipped</Timeline.Title>
                  <Timeline.Description>Today, 10:20 AM</Timeline.Description>
                </Timeline.Item>
              </Timeline>
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Per-item state"
            description="Mix marker colors and connector styles per item — done, current, pending, and failure states."
            code={`<Timeline>
  <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
    <Timeline.Title>Verified</Timeline.Title>
    <Timeline.Description>Step complete</Timeline.Description>
  </Timeline.Item>

  <Timeline.Item
    marker={<Text fontSize={12} fontWeight="700" color="white">2</Text>}
    markerProps={{ backgroundColor: '$blue10' }}
    connectorVariant="dashed"
  >
    <Timeline.Title>In review</Timeline.Title>
    <Timeline.Description>Usually takes 1–2 minutes</Timeline.Description>
  </Timeline.Item>

  <Timeline.Item
    marker={<Text fontSize={12} fontWeight="700" color="$color10">3</Text>}
    markerProps={{ backgroundColor: '$color3', borderWidth: 1, borderColor: '$color7' }}
    connectorProps={{ color: '$color6' }}
  >
    <Timeline.Title color="$color10">Payout</Timeline.Title>
    <Timeline.Description>Pending</Timeline.Description>
  </Timeline.Item>

  <Timeline.Item
    marker={<X size={14} color="white" strokeWidth={3} />}
    markerProps={{ backgroundColor: '$red10' }}
  >
    <Timeline.Title color="$red10">Failed</Timeline.Title>
    <Timeline.Description>Retry from the dashboard</Timeline.Description>
  </Timeline.Item>
</Timeline>`}
          >
            <View width="100%" maxWidth={360}>
              <Timeline>
                <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
                  <Timeline.Title>Verified</Timeline.Title>
                  <Timeline.Description>Step complete</Timeline.Description>
                </Timeline.Item>

                <Timeline.Item
                  marker={
                    <Text fontSize={12} fontWeight="700" color="white">
                      2
                    </Text>
                  }
                  markerProps={{ backgroundColor: '$blue10' }}
                  connectorVariant="dashed"
                >
                  <Timeline.Title>In review</Timeline.Title>
                  <Timeline.Description>Usually takes 1–2 minutes</Timeline.Description>
                </Timeline.Item>

                <Timeline.Item
                  marker={
                    <Text fontSize={12} fontWeight="700" color="$color10">
                      3
                    </Text>
                  }
                  markerProps={{
                    backgroundColor: '$color3',
                    borderWidth: 1,
                    borderColor: '$color7',
                  }}
                  connectorProps={{ color: '$color6' }}
                >
                  <Timeline.Title color="$color10">Payout</Timeline.Title>
                  <Timeline.Description>Pending</Timeline.Description>
                </Timeline.Item>

                <Timeline.Item
                  marker={<X size={14} color="white" strokeWidth={3} />}
                  markerProps={{ backgroundColor: '$red10' }}
                >
                  <Timeline.Title color="$red10">Failed</Timeline.Title>
                  <Timeline.Description>Retry from the dashboard</Timeline.Description>
                </Timeline.Item>
              </Timeline>
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Solid connectors, larger markers"
            description="Set markerSize, swap connectorVariant to solid, and tweak connector width via connectorProps."
            code={`<Timeline>
  <Timeline.Item
    markerSize={32}
    marker={<Check size={18} color="white" strokeWidth={3} />}
    connectorVariant="solid"
    connectorProps={{ thickness: 2, color: '$green8' }}
  >
    <Timeline.Title>Account created</Timeline.Title>
    <Timeline.Description>Welcome aboard</Timeline.Description>
  </Timeline.Item>
  <Timeline.Item
    markerSize={32}
    marker={<Check size={18} color="white" strokeWidth={3} />}
    connectorVariant="solid"
    connectorProps={{ thickness: 2, color: '$green8' }}
  >
    <Timeline.Title>Email verified</Timeline.Title>
    <Timeline.Description>2 minutes ago</Timeline.Description>
  </Timeline.Item>
  <Timeline.Item
    markerSize={32}
    marker={<Check size={18} color="white" strokeWidth={3} />}
  >
    <Timeline.Title>Profile complete</Timeline.Title>
    <Timeline.Description>Just now</Timeline.Description>
  </Timeline.Item>
</Timeline>`}
          >
            <View width="100%" maxWidth={360}>
              <Timeline>
                <Timeline.Item
                  markerSize={32}
                  marker={<Check size={18} color="white" strokeWidth={3} />}
                  connectorVariant="solid"
                  connectorProps={{ thickness: 2, color: '$green8' }}
                >
                  <Timeline.Title>Account created</Timeline.Title>
                  <Timeline.Description>Welcome aboard</Timeline.Description>
                </Timeline.Item>
                <Timeline.Item
                  markerSize={32}
                  marker={<Check size={18} color="white" strokeWidth={3} />}
                  connectorVariant="solid"
                  connectorProps={{ thickness: 2, color: '$green8' }}
                >
                  <Timeline.Title>Email verified</Timeline.Title>
                  <Timeline.Description>2 minutes ago</Timeline.Description>
                </Timeline.Item>
                <Timeline.Item
                  markerSize={32}
                  marker={<Check size={18} color="white" strokeWidth={3} />}
                >
                  <Timeline.Title>Profile complete</Timeline.Title>
                  <Timeline.Description>Just now</Timeline.Description>
                </Timeline.Item>
              </Timeline>
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Compact / dotted"
            description="Smaller markers, dotted connector, tighter content padding for activity-log style lists."
            code={`<Timeline>
  <Timeline.Item
    markerSize={10}
    marker={null}
    markerProps={{ backgroundColor: '$blue10' }}
    connectorVariant="dotted"
    contentPadding="$3"
  >
    <Timeline.Title>Logged in</Timeline.Title>
    <Timeline.Description>from Chrome on macOS</Timeline.Description>
  </Timeline.Item>
  <Timeline.Item
    markerSize={10}
    marker={null}
    markerProps={{ backgroundColor: '$color8' }}
    connectorVariant="dotted"
    contentPadding="$3"
  >
    <Timeline.Title>Settings updated</Timeline.Title>
    <Timeline.Description>changed notification preferences</Timeline.Description>
  </Timeline.Item>
  <Timeline.Item
    markerSize={10}
    marker={null}
    markerProps={{ backgroundColor: '$color8' }}
  >
    <Timeline.Title>Signed out</Timeline.Title>
    <Timeline.Description>session ended</Timeline.Description>
  </Timeline.Item>
</Timeline>`}
          >
            <View width="100%" maxWidth={360}>
              <Timeline>
                <Timeline.Item
                  markerSize={10}
                  marker={null}
                  markerProps={{ backgroundColor: '$blue10' }}
                  connectorVariant="dotted"
                  contentPadding="$3"
                >
                  <Timeline.Title>Logged in</Timeline.Title>
                  <Timeline.Description>from Chrome on macOS</Timeline.Description>
                </Timeline.Item>
                <Timeline.Item
                  markerSize={10}
                  marker={null}
                  markerProps={{ backgroundColor: '$color8' }}
                  connectorVariant="dotted"
                  contentPadding="$3"
                >
                  <Timeline.Title>Settings updated</Timeline.Title>
                  <Timeline.Description>changed notification preferences</Timeline.Description>
                </Timeline.Item>
                <Timeline.Item
                  markerSize={10}
                  marker={null}
                  markerProps={{ backgroundColor: '$color8' }}
                >
                  <Timeline.Title>Signed out</Timeline.Title>
                  <Timeline.Description>session ended</Timeline.Description>
                </Timeline.Item>
              </Timeline>
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
