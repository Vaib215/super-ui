import { ArrowUp } from '@tamagui/lucide-icons-2';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { LineChart } from '@/components/v2/line-chart';
import { Metric } from '@/components/v2/metric';

const SERIF = Platform.select({
  web: 'ui-serif, Georgia, "Times New Roman", serif',
  ios: 'Georgia',
  default: 'serif',
});

/** Deterministic noisy series through some anchor values, so server and client render alike. */
function noisy(anchors: number[], count: number, seed: number, noise: number) {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647 - 0.5;
  };
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const t = (i / (count - 1)) * (anchors.length - 1);
    const k = Math.min(Math.floor(t), anchors.length - 2);
    const base = anchors[k] + (anchors[k + 1] - anchors[k]) * (t - k);
    out.push(i === 0 || i === count - 1 ? base : base + rand() * noise);
  }
  return out;
}

const PERFORMANCE = noisy([24, 31, 28, 44, 33, 20, 24, 40, 58, 70, 86, 96, 98], 90, 7, 7);
const BALANCE = noisy(
  [100000, 100150, 100500, 100700, 100300, 99350, 99900, 101400, 102700, 103300, 103000, 102700, 102900, 103600, 104300, 104820],
  110,
  3,
  320
);
const MONTH = noisy([100, 104, 101, 108, 112, 109, 118], 40, 11, 3);
const DIP = noisy([100, 97, 99, 92, 94, 88, 86], 40, 5, 2.4);

const inr = (v: number) => `₹${Math.round(v).toLocaleString('en-IN')}`;

// ₹1,00,000 over 3 years: the basket, Nifty 50 and a fixed deposit, monthly.
const BASKET = noisy([100000, 126000, 119000, 158000, 184000, 226000, 280000], 37, 5, 5200);
const NIFTY = noisy([100000, 109000, 103000, 116000, 124000, 136000], 37, 9, 2200);
const FD = Array.from({ length: 37 }, (_, i) => 100000 * Math.pow(1.21, i / 36));

const LEGEND = [
  { name: 'Nifty 50', value: '₹1,36,000', color: '#6B6B6B', width: 1.4, dash: 'dashed' as const },
  { name: 'Fixed Deposit', value: '₹1,21,000', color: '#A8A8A8', width: 1.5, dash: 'dotted' as const },
];

export default function LineChartShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Line Chart
          </Text>
          <Text fontSize={15} color="color10">
            A single series that draws itself in, then settles on a glowing end dot with a soft
            pulse. Add a dotted or gradient area, a start marker with a baseline, and start / end
            labels. Light for cards, dark for hero headers. It fills its parent's width.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s line-chart`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/line-chart.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-svg</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-worklets</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Blue on white with a dotted area that is strongest under the line and fades toward the bottom. The end dot follows the tip while the line draws, then pulses. The header is written inline."
            code={`<YStack gap={4}>
  <Text fontFamily={SERIF} fontSize={26}>performance</Text>
  <Text fontSize={11} letterSpacing={1.1} color="color10">VALUE AFTER 3 YEARS</Text>
  <XStack ai="baseline" gap={10}>
    <Text fontFamily={SERIF} fontSize={34}>₹65,500</Text>
    <Text fontSize={14} color="#2459E0">+₹40,500</Text>
  </XStack>
</YStack>
<LineChart data={values} height={120} />`}
          >
            <Phone>
              <PerformanceCard />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Figma match"
            description="The performance card from the basket details screen: a Metric summary, then a 172px journey chart 16px below it. The basket line is drawn to scale against two dashed reference lines (comparisons) on a dashed baseline, with a ringed start dot. The comparison lines (dashed Nifty, dotted fixed deposit) draw in with the basket line, a static halo, a dotted area and STARTED WITH / ₹1,00,000 / 3 YEARS under the plot. Pass your Fraunces face and body font (left out here: this site loads neither)."
            code={`<Metric
  surface="plain"
  eyebrow
  label="Value after 3 years"
  value={280000}
  valueFontFamily="Fraunces_600SemiBold"
  fontFamily="figtree"
  change="+₹1,80,000"
  changeVariant="text"
  changePlacement="inline"
  changeColor="#0150CA"
>
  <LineChart
    marginTop={16}
    data={basket}
    height={172}
    color="#0164FD"
    areaColor="#0164FD"
    baseline
    startDot
    insets={{ top: 26 }}
    comparisons={[
      { data: nifty, color: '#6B6B6B', strokeWidth: 1.4, dash: 'dashed', label: 'Nifty 50' },
      { data: fixedDeposit, color: '#A8A8A8', strokeWidth: 1.5, dash: 'dotted', label: 'Fixed deposit' },
    ]}
    startLabel="Started with"
    startValue="₹1,00,000"
    endAxisLabel="3 years"
    fontFamily="figtree"
    format={inr}
  />
</Metric>

// Legend: LineChart.Swatch draws the same line style at 18×8.
<Text marginTop={20} marginBottom={4} {...caption}>The same ₹1,00,000 in</Text>
{[['Nifty 50', '₹1,36,000', '#6B6B6B', 1.4, 'dashed'], ['Fixed Deposit', '₹1,21,000', '#A8A8A8', 1.5, 'dotted']].map(([name, value, color, w, dash], i) => (
  <XStack key={name} ai="center" gap={12} paddingVertical={12} borderTopWidth={i ? 1 : 0} borderColor="color3">
    <LineChart.Swatch color={color} strokeWidth={w} dash={dash} />
    <Text flex={1} fontSize={15} lineHeight="22px">{name}</Text>
    <Text fontSize={15} lineHeight="22px" fontWeight="600">{value}</Text>
  </XStack>
))}`}
          >
            <Phone>
              <View backgroundColor="white1" paddingHorizontal={24} paddingVertical={24}>
                <Text fontFamily={SERIF} fontSize={22} lineHeight="28px" fontWeight="600" letterSpacing={-0.22} color="color12" marginBottom={12}>
                  performance
                </Text>
                <Metric
                  surface="plain"
                  eyebrow
                  label="Value after 3 years"
                  value={280000}
                  serif
                  change="+₹1,80,000"
                  changeVariant="text"
                  changePlacement="inline"
                  changeColor="#0150CA"
                >
                  <LineChart
                    marginTop={16}
                    data={BASKET}
                    height={172}
                    color="#0164FD"
                    areaColor="#0164FD"
                    baseline
                    startDot
                    insets={{ top: 26 }}
                    comparisons={[
                      { data: NIFTY, color: '#6B6B6B', strokeWidth: 1.4, dash: 'dashed', label: 'Nifty 50' },
                      { data: FD, color: '#A8A8A8', strokeWidth: 1.5, dash: 'dotted', label: 'Fixed deposit' },
                    ]}
                    startLabel="Started with"
                    startValue="₹1,00,000"
                    endAxisLabel="3 years"
                    format={inr}
                  />
                </Metric>
                <Text
                  marginTop={20}
                  marginBottom={4}
                  fontSize={10}
                  lineHeight="14px"
                  fontWeight="600"
                  letterSpacing={0.8}
                  textTransform="uppercase"
                  color="color10"
                >
                  The same ₹1,00,000 in
                </Text>
                {LEGEND.map((l, i) => (
                  <XStack key={l.name} ai="center" gap={12} paddingVertical={12} borderTopWidth={i ? 1 : 0} borderColor="color3">
                    <LineChart.Swatch color={l.color} strokeWidth={l.width} dash={l.dash} />
                    <Text flex={1} fontSize={15} lineHeight="22px" color="color12">
                      {l.name}
                    </Text>
                    <Text fontSize={15} lineHeight="22px" fontWeight="600" color="color12">
                      {l.value}
                    </Text>
                  </XStack>
                ))}
              </View>
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Dark hero"
            description="variant='dark': a green line with a glow, a white start dot on a faint baseline, and labels at both ends. Put it on your own navy background; here the chart bleeds to the edges."
            code={`<LineChart
  variant="dark"
  data={balances}
  height={230}
  baseline
  startLabel="Started · 2 sep"
  startValue="₹1,00,000"
  endLabel="Now"
  endValue="+₹4,820 · 4.82%"
  format={inr}
/>`}
          >
            <Phone>
              <BalanceHero />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Loading and replay"
            description="The line draws in again whenever data changes. onAnimationEnd fires once it lands. animate={false} shows it at once; reduced motion always does, without the pulse."
            code={`const [data, setData] = useState<number[] | null>(null);

{data ? (
  <LineChart data={data} onAnimationEnd={() => setStatus('drawn')} />
) : (
  <View height={1} backgroundColor="color5" />
)}`}
          >
            <Phone>
              <LoadingDemo />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Reveal after the draw"
            description="The load choreography: the line draws first, then revealEndLabel fades the NOW label and value in and solidifyBaseline turns the dashed start baseline solid. Pair it with Metric's changeVisible (flipped in onAnimationEnd) or changeDelay so the change pill fades in instead of popping. Reduced motion shows everything at once."
            code={`const [drawn, setDrawn] = useState(false);

<Metric label="Total value" value="₹1,04,820" change="+₹4,820 · 4.82% since 2 sep" changeVisible={drawn} />
<LineChart
  data={data}
  baseline
  startLabel="STARTED · 2 SEP"
  endLabel="NOW"
  endValue="+₹4,820 · 4.82%"
  revealEndLabel
  solidifyBaseline
  onAnimationEnd={() => setDrawn(true)}
/>`}
          >
            <Phone>
              <RevealDemo />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Area"
            description="area='dots' (default), 'gradient' or 'none'. smoothing rounds the corners of the line."
            code={`<LineChart data={values} area="dots" />
<LineChart data={values} area="gradient" smoothing={0.25} />
<LineChart data={values} area="none" endDot={false} />`}
          >
            <Phone>
              <YStack gap="5">
                <Labelled label="dots">
                  <LineChart data={MONTH} height={90} />
                </Labelled>
                <Labelled label="gradient, smoothing 0.25">
                  <LineChart data={MONTH} height={90} area="gradient" smoothing={0.25} />
                </Labelled>
                <Labelled label="none, no end dot">
                  <LineChart data={MONTH} height={90} area="none" endDot={false} />
                </Labelled>
              </YStack>
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes and colors"
            description="Any height, stroke width and color (theme tokens or CSS colors). Small ones make sparklines."
            code={`<LineChart data={down} height={56} color="red10" area="none" pulse={false} />
<LineChart data={up} height={56} color="green10" area="gradient" />
<LineChart data={up} height={140} color="#7C3AED" strokeWidth={2.5} endDotRadius={6} />`}
          >
            <Phone>
              <YStack gap="5">
                <XStack gap="4">
                  <YStack flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} gap="2">
                    <Text fontSize={12} color="color10">
                      Fund A · -14%
                    </Text>
                    <LineChart data={DIP} height={56} color="red10" area="none" pulse={false} />
                  </YStack>
                  <YStack flexGrow={1} flexShrink={1} flexBasis={0} minWidth={0} gap="2">
                    <Text fontSize={12} color="color10">
                      Fund B · +18%
                    </Text>
                    <LineChart data={MONTH} height={56} color="green10" area="gradient" />
                  </YStack>
                </XStack>
                <LineChart
                  data={MONTH}
                  height={140}
                  color="#7C3AED"
                  strokeWidth={2.5}
                  endDotRadius={6}
                  smoothing={0.2}
                />
              </YStack>
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="The chart is one image to screen readers, labelled with a start → end summary (e.g. 'Line chart from ₹1,00,000 (Started · 2 sep) to ₹1,04,820 (Now), up 4.8%. Low…, high…'). Pass format to word the numbers, or aria-label to replace it. The drawing itself is hidden."
            code={`<LineChart data={balances} format={inr} />
<LineChart data={values} aria-label="Value grew from ₹25,000 to ₹65,500 in 3 years" />`}
          >
            <Phone>
              <LineChart data={BALANCE} height={100} format={inr} smoothing={0.1} />
            </Phone>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function PerformanceCard() {
  return (
    <YStack
      backgroundColor="color1"
      borderWidth={1}
      borderColor="color5"
      borderRadius={12}
      paddingTop={20}
      paddingHorizontal={20}
      paddingBottom={0}
      overflow="hidden"
    >
      <Text fontFamily={SERIF} fontSize={26} lineHeight="30px" color="color12">
        performance
      </Text>
      <Text marginTop={14} fontSize={11} lineHeight="14px" letterSpacing={1.1} color="color10">
        VALUE AFTER 3 YEARS
      </Text>
      <XStack ai="baseline" gap={10} marginTop={6}>
        <Text fontFamily={SERIF} fontSize={34} lineHeight="40px" fontWeight="700" color="color12">
          ₹65,500
        </Text>
        <Text fontSize={14} lineHeight="18px" color="#2459E0">
          +₹40,500
        </Text>
      </XStack>
      <View marginTop={18} marginLeft={56} marginRight={-4}>
        <LineChart data={PERFORMANCE} height={112} format={(v) => `₹${Math.round(v * 650)}`} />
      </View>
    </YStack>
  );
}

function BalanceHero() {
  return (
    <YStack borderRadius={16} overflow="hidden" paddingTop={28}>
      <Navy />
      <YStack ai="center" gap={6} paddingHorizontal={20}>
        <Text fontSize={15} lineHeight="20px" color="rgba(255,255,255,0.6)">
          Current value
        </Text>
        <Text fontSize={46} lineHeight="54px" fontWeight="500" color="#fff" letterSpacing={-0.5}>
          ₹1,04,820
        </Text>
        <XStack
          marginTop={10}
          ai="center"
          gap={8}
          paddingHorizontal={16}
          height={34}
          borderRadius={999}
          borderWidth={1}
          borderColor="rgba(255,255,255,0.22)"
          backgroundColor="rgba(255,255,255,0.08)"
        >
          <ArrowUp size={14} color="#fff" />
          <Text fontSize={13} color="#fff">
            +₹4,820 · 4.82% since 2 sep
          </Text>
        </XStack>
      </YStack>
      <View marginTop={20}>
        <LineChart
          variant="dark"
          data={BALANCE}
          height={240}
          baseline
          startLabel="Started · 2 sep"
          startValue="₹1,00,000"
          endLabel="Now"
          endValue="+₹4,820 · 4.82%"
          labelInset={20}
          insets={{ right: 16 }}
          format={inr}
        />
      </View>
    </YStack>
  );
}

/** Navy gradient behind the dark examples. */
function Navy() {
  return (
    <View position="absolute" inset={0} aria-hidden>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="lc-navy" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#0A1240" />
            <Stop offset="0.55" stopColor="#1B3192" />
            <Stop offset="1" stopColor="#13246E" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#lc-navy)" />
      </Svg>
    </View>
  );
}

function RevealDemo() {
  const [run, setRun] = useState(0);
  const [drawn, setDrawn] = useState(false);
  return (
    <YStack gap="4">
      <Metric
        label="Total value"
        value="₹1,04,820"
        change="+₹4,820 · 4.82% since 2 sep"
        changeVisible={drawn}
        changePlacement="below"
        surface="plain"
      />
      <LineChart
        key={run}
        data={MONTH}
        height={150}
        baseline
        startLabel="STARTED · 2 SEP"
        startValue="₹1,00,000"
        endLabel="NOW"
        endValue="+₹4,820 · 4.82%"
        revealEndLabel
        solidifyBaseline
        onAnimationEnd={() => setDrawn(true)}
      />
      <Button
        size="sm"
        variant="secondary"
        onPress={() => {
          setDrawn(false);
          setRun((r) => r + 1);
        }}
      >
        Replay
      </Button>
    </YStack>
  );
}

function LoadingDemo() {
  const [data, setData] = useState<number[] | null>(MONTH);
  const [run, setRun] = useState(0);
  const [status, setStatus] = useState('drawing…');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const load = () => {
    setData(null);
    setStatus('loading…');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const seed = 2 + Math.floor(Math.random() * 1000);
      setData(noisy([100, 96 + (seed % 9), 104, 99, 112, 108, 116 + (seed % 7)], 48, seed, 3));
      setStatus('drawing…');
    }, 900);
  };

  return (
    <YStack gap="4">
      <View height={130} jc="center">
        {data ? (
          <LineChart
            key={run}
            data={data}
            height={130}
            onAnimationEnd={() => setStatus('drawn')}
          />
        ) : (
          <View height={1} backgroundColor="color5" />
        )}
      </View>
      <Text fontSize={12} color="color10" aria-live="polite">
        {status}
      </Text>
      <XStack gap="3">
        <Button
          size="sm"
          variant="secondary"
          flexGrow={1}
          flexShrink={1}
          flexBasis={0}
          disabled={!data}
          onPress={() => {
            setStatus('drawing…');
            setRun((r) => r + 1);
          }}
        >
          Replay
        </Button>
        <Button size="sm" flexGrow={1} flexShrink={1} flexBasis={0} onPress={load}>
          Load new data
        </Button>
      </XStack>
    </YStack>
  );
}

function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <YStack gap="2">
      <Text fontSize={12} color="color10">
        {label}
      </Text>
      {children}
    </YStack>
  );
}

function Phone({ children }: { children: ReactNode }) {
  return (
    <View width="100%" maxWidth={393} alignSelf="center">
      {children}
    </View>
  );
}
