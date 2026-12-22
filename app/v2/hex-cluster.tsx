import {
  ChartCandlestick,
  Goal,
  List,
  ShieldCheck,
  Sparkles,
  SquareActivity,
  UserCheck,
} from '@tamagui/lucide-icons-2';
import { useEffect, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { HexCluster } from '@/components/v2/hex-cluster';
import { ProgressChecklist } from '@/components/v2/progress-checklist';

const STEPS = [
  { id: 'answers', icon: <UserCheck />, label: 'reading your answers' },
  { id: 'match', icon: <Goal />, label: 'matching options to your style' },
  { id: 'limits', icon: <ShieldCheck />, label: 'setting limits that fit you' },
  { id: 'history', icon: <ChartCandlestick />, label: 'checking 3 years of history' },
  { id: 'review', icon: <List />, label: 'reviewing the shortlist' },
  { id: 'blend', icon: <Sparkles />, label: 'blending it all into one plan' },
];

const RING = [
  { id: 'goal', icon: <Goal /> },
  { id: 'shield', icon: <ShieldCheck /> },
  { id: 'list', icon: <List /> },
  { id: 'activity', icon: <SquareActivity /> },
  { id: 'candles', icon: <ChartCandlestick /> },
  { id: 'sparkles', icon: <Sparkles /> },
];

/** Two frames per step (working, then checked), then the finished ring. */
const FRAMES = STEPS.length * 2 + 1;

export default function HexClusterShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Hex Cluster
          </Text>
          <Text fontSize={15} color="color10">
            A honeycomb progress visual. The active step glows in a gradient tile, finished steps
            slide left with a check, and at the end the item tiles orbit the centre and drop into a ring, one by one. Screen
            readers hear one summary built from aria-label, such as "Building your plan: step 3 of
            6, setting limits that fit you, in progress".
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s hex-cluster`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/hex-cluster.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>. Icons in the demos come from{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>; any icon element works.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Sequence"
            description="Each step shows its icon, then a check, then slides left as the next one takes the centre. On complete the ring tiles orbit clockwise from the left slot and peel off into place; here items swap to a ring set in the same render. Paired here with ProgressChecklist."
            code={`const items = [
  { id: 'answers', icon: <UserCheck />, label: 'reading your answers' },
  { id: 'match', icon: <Goal />, label: 'matching options to your style' },
  { id: 'limits', icon: <ShieldCheck />, label: 'setting limits that fit you' },
  // ...
];
// Up to six tiles dealt round the centre when complete.
const ring = [{ id: 'goal', icon: <Goal /> }, { id: 'shield', icon: <ShieldCheck /> } /* ... */];

<HexCluster
  aria-label="Building your plan"
  items={complete ? ring : items}
  activeIndex={step}
  activeDone={checked}
  complete={complete}
/>`}
          >
            <SequenceDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Working"
            description="activeIndex picks the centre tile. The previous step sits on the left with a check, the next one waits on the right."
            code={`<HexCluster items={items} activeIndex={2} />`}
          >
            <HexCluster items={RING} activeIndex={2} maxWidth={360} alignSelf="center" />
          </ComponentPreview>

          <ComponentPreview
            title="Step done"
            description="activeDone swaps the centre icon for a check before you move on."
            code={`<HexCluster items={items} activeIndex={0} activeDone />`}
          >
            <HexCluster items={RING} activeIndex={0} activeDone maxWidth={360} alignSelf="center" />
          </ComponentPreview>

          <ComponentPreview
            title="Complete"
            description="A checked centre ringed by the first six items, clockwise from the top left."
            code={`<HexCluster items={items} activeIndex={5} complete />`}
          >
            <HexCluster items={RING} activeIndex={5} complete maxWidth={360} alignSelf="center" />
          </ComponentPreview>

          <ComponentPreview
            title="On a tinted page"
            description={'The background honeycomb is soft glassy cells: translucent white fill, a near-white border and a faint drop shadow, fading out from the centre (0.73, 0.46, 0.19 along the middle row). It is made for a light tinted page like this one (#F3F5FC fading to white). Cells the box edge would cut are left out, and the glow overflows the box and fades on its own, so nothing ends in a hard line, even at full bloom over white. backgroundTileFill, backgroundTileColor and backgroundTileShadowColor restyle the cells; backgroundTileColor="transparent" hides them.'}
            code={`<HexCluster
  items={items}
  activeIndex={3}
  complete={complete}
  height={228}
  backgroundTileFill="rgba(255, 255, 255, 0.6)"
  backgroundTileColor="rgba(255, 255, 255, 0.95)"
  backgroundTileShadowColor="rgba(51, 64, 128, 0.05)"
/>`}
          >
            <TintedDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Size and colors"
            description="size sets the tile width; activeColors, accentColor and the tile colors take theme tokens or raw colors."
            code={`<HexCluster
  items={items}
  activeIndex={1}
  size={52}
  activeColors={['green9', 'green11']}
  accentColor="green10"
/>`}
          >
            <XStack gap="4" jc="center" flexWrap="wrap">
              <HexCluster
                items={RING}
                activeIndex={1}
                size={52}
                width={240}
                activeColors={['green9', 'green11']}
                accentColor="green10"
              />
              <HexCluster
                items={RING}
                activeIndex={3}
                complete
                size={40}
                width={200}
                activeColors={['purple9', 'purple11']}
                accentColor="purple10"
              />
            </XStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function TintedDemo() {
  const [complete, setComplete] = useState(true);
  return (
    <YStack width="100%" maxWidth={393} alignSelf="center" gap="3">
      <View width="100%" height={340} overflow="hidden" borderRadius={12} backgroundColor="white">
        {/* The page tint: #F3F5FC fading to white by 70%, then white below the cluster. */}
        <Svg width="100%" height={340} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Defs>
            <LinearGradient id="hex-page" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#F3F5FC" />
              <Stop offset="0.7" stopColor="#FFFFFF" />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width="100%" height={340} fill="url(#hex-page)" />
        </Svg>
        <View height={40} />
        <HexCluster items={RING} activeIndex={3} complete={complete} height={228} />
      </View>
      <Button size="small" variant="secondary" alignSelf="center" onPress={() => setComplete((c) => !c)}>
        {complete ? 'Show working' : 'Show complete'}
      </Button>
    </YStack>
  );
}

function SequenceDemo() {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || frame >= FRAMES - 1) return;
    const timer = setTimeout(() => setFrame((f) => f + 1), frame % 2 === 0 ? 1100 : 600);
    return () => clearTimeout(timer);
  }, [playing, frame]);

  const complete = frame >= FRAMES - 1;
  const step = complete ? STEPS.length - 1 : Math.floor(frame / 2);
  const checked = !complete && frame % 2 === 1;
  const current = complete ? STEPS.length : step + (checked ? 1 : 0);

  return (
    <YStack width="100%" maxWidth={360} alignSelf="center" gap="4">
      <HexCluster
        aria-label="Building your plan"
        items={complete ? RING : STEPS}
        activeIndex={step}
        activeDone={checked}
        complete={complete}
      />
      <ProgressChecklist density="compact" current={current} paddingHorizontal="4">
        {STEPS.map((s) => (
          <ProgressChecklist.Item key={s.id}>{s.label}</ProgressChecklist.Item>
        ))}
      </ProgressChecklist>
      <XStack ai="center" jc="space-between">
        <Button
          size="small"
          variant="secondary"
          disabled={frame === 0}
          onPress={() => {
            setPlaying(false);
            setFrame((f) => Math.max(f - 1, 0));
          }}
        >
          Back
        </Button>
        <Button
          size="small"
          variant="secondary"
          onPress={() => {
            if (complete) setFrame(0);
            setPlaying((p) => complete || !p);
          }}
        >
          {complete ? 'Replay' : playing ? 'Pause' : 'Play'}
        </Button>
        <Button
          size="small"
          disabled={complete}
          onPress={() => {
            setPlaying(false);
            setFrame((f) => Math.min(f + 1, FRAMES - 1));
          }}
        >
          Next
        </Button>
      </XStack>
    </YStack>
  );
}
