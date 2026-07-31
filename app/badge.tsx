import { Check, Sparkles, TriangleAlert, X, Zap } from '@tamagui/lucide-icons-2';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Badge } from '@/components/ui/badge';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';

export default function BadgeShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s badge`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Badge
          </Text>
          <Text fontSize={15} color="$color10">
            Small rounded label used to tag, categorize, or call out status. Sits inline
            beside titles, descriptions, or list rows.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/badge.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="In context"
            description="Typical placement under a section title and description."
            code={`<YStack gap="$2">
  <Text fontSize={28} fontWeight="700">Biometric authentication</Text>
  <Text fontSize={15} color="$color10">Enable this to skip PIN every time you login</Text>
  <Badge>Recommended</Badge>
</YStack>`}
          >
            <YStack gap="$2" ai="flex-start" maxWidth={420}>
              <Text fontSize={28} fontWeight="700" color="$color12">
                Biometric authentication
              </Text>
              <Text fontSize={15} color="$color10">
                Enable this to skip PIN every time you login
              </Text>
              <Badge>Recommended</Badge>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Variants"
            description="Five built-in semantic variants. Default is neutral."
            code={`<Badge>Neutral</Badge>
<Badge variant="info">Info</Badge>
<Badge variant="success">Success</Badge>
<Badge variant="warning">Warning</Badge>
<Badge variant="danger">Danger</Badge>`}
          >
            <XStack gap="$2" flexWrap="wrap">
              <Badge>Neutral</Badge>
              <Badge variant="info">Info</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="danger">Danger</Badge>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="small, medium (default), large."
            code={`<Badge size="small">Small</Badge>
<Badge size="medium">Medium</Badge>
<Badge size="large">Large</Badge>`}
          >
            <XStack gap="$2" ai="center" flexWrap="wrap">
              <Badge size="small">Small</Badge>
              <Badge size="medium">Medium</Badge>
              <Badge size="large">Large</Badge>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="With icons"
            description="`icon` renders before the label, `iconAfter` renders after. Icon color follows the variant."
            code={`<Badge icon={Sparkles}>New</Badge>
<Badge variant="success" icon={Check}>Verified</Badge>
<Badge variant="warning" icon={TriangleAlert}>Action needed</Badge>
<Badge variant="danger" icon={X}>Failed</Badge>
<Badge variant="info" iconAfter={Zap}>Live</Badge>`}
          >
            <XStack gap="$2" flexWrap="wrap">
              <Badge icon={Sparkles}>New</Badge>
              <Badge variant="success" icon={Check}>
                Verified
              </Badge>
              <Badge variant="warning" icon={TriangleAlert}>
                Action needed
              </Badge>
              <Badge variant="danger" icon={X}>
                Failed
              </Badge>
              <Badge variant="info" iconAfter={Zap}>
                Live
              </Badge>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Inline with title"
            description="Render beside a heading using XStack."
            code={`<XStack gap="$2" ai="center">
  <Text fontSize={20} fontWeight="600">Pro features</Text>
  <Badge variant="info" size="small">Beta</Badge>
</XStack>`}
          >
            <XStack gap="$2" ai="center">
              <Text fontSize={20} fontWeight="600" color="$color12">
                Pro features
              </Text>
              <Badge variant="info" size="small">
                Beta
              </Badge>
            </XStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
