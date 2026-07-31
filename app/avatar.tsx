import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Avatar } from '@/components/ui/avatar';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';

const BROKEN_URL = 'https://example.com/does-not-exist.png';
const URL_1 = 'https://i.pravatar.cc/160?img=12';
const URL_2 = 'https://i.pravatar.cc/160?img=47';
const URL_3 = 'https://i.pravatar.cc/160?img=68';
const URL_4 = 'https://i.pravatar.cc/160?img=5';

export default function AvatarShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s avatar`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Avatar
          </Text>
          <Text fontSize={15} color="$color10">
            Circular image with a fallback that shows while loading or if the image
            fails. Compose with <Text fontFamily="$mono">Avatar.Image</Text> and{' '}
            <Text fontFamily="$mono">Avatar.Fallback</Text>.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/avatar.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">expo-image</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Basic"
            description="Image with an initials fallback that hides once the image is loaded."
            code={`<Avatar size={56}>
  <Avatar.Image src={'https://i.pravatar.cc/160?img=12'} />
  <Avatar.Fallback>AB</Avatar.Fallback>
</Avatar>`}
          >
            <Avatar size={56}>
              <Avatar.Image src={URL_1} />
              <Avatar.Fallback>AB</Avatar.Fallback>
            </Avatar>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="Set any pixel size via the `size` prop. Fallback text scales with it."
            code={`<Avatar size={24}><Avatar.Fallback>XS</Avatar.Fallback></Avatar>
<Avatar size={32}><Avatar.Fallback>SM</Avatar.Fallback></Avatar>
<Avatar size={48}><Avatar.Fallback>MD</Avatar.Fallback></Avatar>
<Avatar size={64}><Avatar.Fallback>LG</Avatar.Fallback></Avatar>
<Avatar size={96}><Avatar.Fallback>XL</Avatar.Fallback></Avatar>`}
          >
            <XStack gap="$3" ai="center" flexWrap="wrap">
              <Avatar size={24}>
                <Avatar.Fallback>XS</Avatar.Fallback>
              </Avatar>
              <Avatar size={32}>
                <Avatar.Fallback>SM</Avatar.Fallback>
              </Avatar>
              <Avatar size={48}>
                <Avatar.Fallback>MD</Avatar.Fallback>
              </Avatar>
              <Avatar size={64}>
                <Avatar.Fallback>LG</Avatar.Fallback>
              </Avatar>
              <Avatar size={96}>
                <Avatar.Fallback>XL</Avatar.Fallback>
              </Avatar>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Fallback only"
            description="Skip Avatar.Image entirely when you only have initials."
            code={`<Avatar size={56}>
  <Avatar.Fallback>JS</Avatar.Fallback>
</Avatar>`}
          >
            <Avatar size={56}>
              <Avatar.Fallback>JS</Avatar.Fallback>
            </Avatar>
          </ComponentPreview>

          <ComponentPreview
            title="Broken image"
            description="When the image fails to load, the fallback stays visible."
            code={`<Avatar size={56}>
  <Avatar.Image source={{ uri: 'https://example.com/does-not-exist.png' }} />
  <Avatar.Fallback>ER</Avatar.Fallback>
</Avatar>`}
          >
            <Avatar size={56}>
              <Avatar.Image source={{ uri: BROKEN_URL }} />
              <Avatar.Fallback>ER</Avatar.Fallback>
            </Avatar>
          </ComponentPreview>

          <ComponentPreview
            title="Custom fallback"
            description="Pass any node — emoji, icon, or styled text."
            code={`<Avatar size={56}>
  <Avatar.Fallback backgroundColor="$blue5">
    <Text fontSize={24}>👋</Text>
  </Avatar.Fallback>
</Avatar>`}
          >
            <Avatar size={56}>
              <Avatar.Fallback backgroundColor="$blue5">
                <Text fontSize={24}>👋</Text>
              </Avatar.Fallback>
            </Avatar>
          </ComponentPreview>

          <ComponentPreview
            title="Stacked group"
            description="Overlap multiple avatars with negative margin and a ring border."
            code={`<XStack>
  {urls.map((uri, i) => (
    <Avatar
      key={uri}
      size={40}
      marginLeft={i === 0 ? 0 : -12}
      borderWidth={2}
      borderColor="$background"
    >
      <Avatar.Image src={uri} />
      <Avatar.Fallback>·</Avatar.Fallback>
    </Avatar>
  ))}
</XStack>`}
          >
            <XStack>
              {[URL_1, URL_2, URL_3, URL_4].map((uri, i) => (
                <Avatar
                  key={uri}
                  size={40}
                  marginLeft={i === 0 ? 0 : -12}
                  borderWidth={2}
                  borderColor="$background"
                >
                  <Avatar.Image src={uri} />
                  <Avatar.Fallback>·</Avatar.Fallback>
                </Avatar>
              ))}
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="With name"
            description="Common list-row pairing — avatar beside name and subtitle."
            code={`<XStack gap="$3" ai="center">
  <Avatar size={44}>
    <Avatar.Image src={'https://i.pravatar.cc/160?img=47'} />
    <Avatar.Fallback>JD</Avatar.Fallback>
  </Avatar>
  <YStack>
    <Text fontSize={15} fontWeight="600">Jane Doe</Text>
    <Text fontSize={13} color="$color10">jane@acme.dev</Text>
  </YStack>
</XStack>`}
          >
            <XStack gap="$3" ai="center">
              <Avatar size={44}>
                <Avatar.Image src={URL_2} />
                <Avatar.Fallback>JD</Avatar.Fallback>
              </Avatar>
              <YStack>
                <Text fontSize={15} fontWeight="600" color="$color12">
                  Jane Doe
                </Text>
                <Text fontSize={13} color="$color10">
                  jane@acme.dev
                </Text>
              </YStack>
            </XStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
