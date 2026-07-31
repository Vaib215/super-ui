import { Sparkles } from '@tamagui/lucide-icons-2';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { CircularText } from '@/components/ui/circular-text';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';

export default function CircularTextShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s circular-text`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Circular Text
          </Text>
          <Text fontSize={15} color="$color10">
            Text laid out along a circular path using SVG{' '}
            <Text fontFamily="$mono">TextPath</Text>. Pass a{' '}
            <Text fontFamily="$mono">spinDuration</Text> for a continuous rotation.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/circular-text.tsx</Text>{' '}
            into your project. Requires <Text fontFamily="$mono">tamagui</Text>,{' '}
            <Text fontFamily="$mono">react-native-svg</Text>, and{' '}
            <Text fontFamily="$mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Basic"
            description="Repeat the string a few times if you want it to fill the whole circle."
            code={`<CircularText
  text="  •  CIRCULAR TEXT  •  CIRCULAR TEXT"
  size={180}
  fontSize={16}
  color="#111"
/>`}
          >
            <CircularText
              text="  •  CIRCULAR TEXT  •  CIRCULAR TEXT"
              size={180}
              fontSize={16}
              color="#111"
            />
          </ComponentPreview>

          <ComponentPreview
            title="Spinning"
            description="Continuous rotation. Pass `direction` to flip the spin."
            code={`<CircularText
  text="  ★  ROTATING  ★  ROTATING"
  size={180}
  fontSize={15}
  color="#7c3aed"
  spinDuration={6000}
/>`}
          >
            <CircularText
              text="  ★  ROTATING  ★  ROTATING"
              size={180}
              fontSize={15}
              color="#7c3aed"
              spinDuration={6000}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Counter-clockwise"
            description="Direction only flips the spin — the letters still read left-to-right."
            code={`<CircularText
  text="  ←  REVERSE  ←  REVERSE"
  size={180}
  fontSize={15}
  color="#0ea5e9"
  spinDuration={8000}
  direction="ccw"
/>`}
          >
            <CircularText
              text="  ←  REVERSE  ←  REVERSE"
              size={180}
              fontSize={15}
              color="#0ea5e9"
              spinDuration={8000}
              direction="ccw"
            />
          </ComponentPreview>

          <ComponentPreview
            title="With centered content"
            description="Stack the circular text behind any centered node — icon, image, label."
            code={`<View width={180} height={180} ai="center" jc="center">
  <View position="absolute">
    <CircularText
      text="  •  SPIN ME  •  SPIN ME"
      size={180}
      fontSize={14}
      color="#111"
      spinDuration={10000}
    />
  </View>
  <Sparkles size={36} color="#111" />
</View>`}
          >
            <View width={180} height={180} ai="center" jc="center">
              <View position="absolute">
                <CircularText
                  text="  •  SPIN ME  •  SPIN ME"
                  size={180}
                  fontSize={14}
                  color="#111"
                  spinDuration={10000}
                />
              </View>
              <Sparkles size={36} color="#111" />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Inside the path"
            description="`inside` flips text to the inner side of the circle so it reads upside-down across the bottom."
            code={`<CircularText
  text="  ·  INSIDE THE CIRCLE  ·  INSIDE THE CIRCLE"
  size={180}
  fontSize={13}
  color="#dc2626"
  inside
/>`}
          >
            <CircularText
              text="  ·  INSIDE THE CIRCLE  ·  INSIDE THE CIRCLE"
              size={180}
              fontSize={13}
              color="#dc2626"
              inside
            />
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="`size` sets the bounding box; `fontSize` scales the letters; `radius` is derived from both."
            code={`<CircularText text=" • SMALL • SMALL • SMALL" size={96} fontSize={11} />
<CircularText text=" • MEDIUM • MEDIUM • MEDIUM" size={140} fontSize={13} />
<CircularText text=" • LARGE • LARGE • LARGE" size={200} fontSize={18} />`}
          >
            <XStack gap="$4" ai="center" flexWrap="wrap">
              <CircularText
                text=" • SMALL • SMALL • SMALL"
                size={96}
                fontSize={11}
                color="#111"
              />
              <CircularText
                text=" • MEDIUM • MEDIUM • MEDIUM"
                size={140}
                fontSize={13}
                color="#111"
              />
              <CircularText
                text=" • LARGE • LARGE • LARGE"
                size={200}
                fontSize={18}
                color="#111"
              />
            </XStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
