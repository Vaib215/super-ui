import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { DotMatrixLoader, type DotMatrixPattern } from '@/components/v2/dot-matrix-loader';

const PATTERNS: DotMatrixPattern[] = ['twinkle', 'wave', 'scan', 'ripple'];
const SPEEDS = [0.5, 1, 2];

export default function DotMatrixLoaderShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Dot Matrix Loader
          </Text>
          <Text fontSize={15} color="color10">
            A small grid of dots that pulse from light to strong in a loop. Each dot is driven by a
            CSS animation (opacity and scale only), so it runs on the UI thread natively and in the
            browser's compositor on web, with no per-frame JavaScript. It holds a still pattern when
            the OS asks for reduced motion.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s dot-matrix-loader`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/dot-matrix-loader.tsx</Text> into your
            project. Requires <Text fontFamily="mono">tamagui</Text> and{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="5×5 dots (10px, 8px apart) twinkling at random, with a soft glow on the brightest. Screen readers hear it as a busy progress bar named by label."
            code={`<DotMatrixLoader label="Analyzing your answers" />`}
          >
            <YStack ai="center" gap={20} paddingVertical={12}>
              <DotMatrixLoader label="Analyzing your answers" />
              <YStack ai="center" gap={8}>
                <Text fontFamily="PT Serif Bold" fontSize={26} color="color12" ta="center">
                  analyzing your answers...
                </Text>
                <Text fontSize={15} color="color11" ta="center">
                  finding the style that fits you
                </Text>
              </YStack>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Patterns"
            description="twinkle lights dots at random, wave runs diagonally, scan sweeps the columns and ripple spreads from the middle."
            code={`<DotMatrixLoader pattern="twinkle" />
<DotMatrixLoader pattern="wave" />
<DotMatrixLoader pattern="scan" />
<DotMatrixLoader pattern="ripple" />`}
          >
            <XStack flexWrap="wrap" jc="center" gap={32} rowGap={24}>
              {PATTERNS.map((p) => (
                <YStack key={p} ai="center" gap={12}>
                  <DotMatrixLoader pattern={p} />
                  <Text fontSize={12} color="color10">
                    {p}
                  </Text>
                </YStack>
              ))}
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Speed and pause"
            description="speed scales playback. paused freezes the dots where they are."
            code={`<DotMatrixLoader pattern="wave" speed={speed} paused={paused} />`}
          >
            <SpeedDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Size, grid and colors"
            description="rows, cols, dotSize, gap, color, activeColor, activeScale and glow are all props."
            code={`<DotMatrixLoader rows={3} cols={3} dotSize={14} gap={8} color="green4" activeColor="green9" />
<DotMatrixLoader rows={7} cols={7} dotSize={5} gap={5} pattern="ripple" activeScale={1.6} />
<DotMatrixLoader rows={2} cols={8} dotSize={6} gap={6} pattern="scan" color="color4" activeColor="color12" glow={false} />`}
          >
            <XStack flexWrap="wrap" jc="center" ai="center" gap={36} rowGap={24}>
              <DotMatrixLoader
                rows={3}
                cols={3}
                dotSize={14}
                gap={8}
                color="green4"
                activeColor="green9"
              />
              <DotMatrixLoader
                rows={7}
                cols={7}
                dotSize={5}
                gap={5}
                pattern="ripple"
                activeScale={1.6}
              />
              <DotMatrixLoader
                rows={2}
                cols={8}
                dotSize={6}
                gap={6}
                pattern="scan"
                color="color4"
                activeColor="color12"
                glow={false}
              />
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Inline"
            description="Small enough to sit next to a status line."
            code={`<XStack ai="center" gap={10}>
  <DotMatrixLoader rows={3} cols={3} dotSize={4} gap={3} pattern="wave" />
  <Text>checking your details</Text>
</XStack>`}
          >
            <XStack ai="center" jc="center" gap={10}>
              <DotMatrixLoader rows={3} cols={3} dotSize={4} gap={3} pattern="wave" />
              <Text fontSize={14} color="color11">
                checking your details
              </Text>
            </XStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function SpeedDemo() {
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  return (
    <YStack ai="center" gap={20}>
      <DotMatrixLoader pattern="wave" speed={speed} paused={paused} />
      <XStack gap="2" flexWrap="wrap" jc="center">
        {SPEEDS.map((s) => (
          <Button
            key={s}
            size="small"
            variant={s === speed ? undefined : 'secondary'}
            aria-pressed={s === speed}
            aria-label={`Speed ${s} times`}
            onPress={() => setSpeed(s)}
          >
            {`${s}×`}
          </Button>
        ))}
        <Button
          size="small"
          variant="secondary"
          aria-pressed={paused}
          onPress={() => setPaused((p) => !p)}
        >
          {paused ? 'Play' : 'Pause'}
        </Button>
      </XStack>
    </YStack>
  );
}
