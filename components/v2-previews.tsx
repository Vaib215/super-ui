import { Clock, Goal, LineChart, ListChecks, ShieldCheck, Sparkles, UserCheck } from '@tamagui/lucide-icons-2';
import { useEffect, useState, type ReactElement } from 'react';
import { Text, View, XStack, YStack } from 'tamagui';

import { COMPONENT_ROUTES_V2 } from '@/components/component-routes';
import type { PreviewItem } from '@/components/preview-grid';

import { Button } from '@/components/v2/button';
import { CardSelector } from '@/components/v2/card-selector';
import { Carousel } from '@/components/v2/carousel';
import { Chip } from '@/components/v2/chip';
import { DotMatrixLoader } from '@/components/v2/dot-matrix-loader';
import { FinePrint } from '@/components/v2/fine-print';
import { HexCluster } from '@/components/v2/hex-cluster';
import { NavHeader } from '@/components/v2/nav-header';
import { Numpad, type NumpadKey } from '@/components/v2/numpad';
import { OptionList } from '@/components/v2/option-list';
import { OtpInput } from '@/components/v2/otp-input';
import { PeriodTracker } from '@/components/v2/period-tracker';
import { PhoneInput } from '@/components/v2/phone-input';
import { ProgressBar } from '@/components/v2/progress-bar';
import { ProgressChecklist } from '@/components/v2/progress-checklist';
import { ProjectionChart } from '@/components/v2/projection-chart';
import { ScenarioChart } from '@/components/v2/scenario-chart';
import { Spinner } from '@/components/v2/spinner';
import { StatStrip } from '@/components/v2/stat-strip';
import { SuccessCheck } from '@/components/v2/success-check';
import { TextLink } from '@/components/v2/text-link';

const noop = () => {};

/** Grid items for every v2 component that has a preview, linking under `basePath`. */
export function v2PreviewItems(basePath: '/' | '/v2/'): PreviewItem[] {
  return COMPONENT_ROUTES_V2.flatMap((route) => {
    const slug = route.name.slice('v2/'.length);
    const preview = V2_PREVIEWS[slug];
    return preview
      ? [{ slug, title: route.title, href: `${basePath}${slug}`, preview, designWidth: DESIGN_WIDTH[slug] }]
      : [];
  });
}
const dollars = (v: number) => `$${(v / 1000).toFixed(v % 1000 ? 1 : 0)}K`;

/** Compact, live previews of every v2 component for the home grid. Keyed by registry slug. */
/** Previews laid out at a fixed width and scaled to fit the card. */
const DESIGN_WIDTH: Partial<Record<string, number>> = {
  'option-list': 300,
  'stat-strip': 300,
  'period-tracker': 300,
  'scenario-chart': 300,
  'projection-chart': 300,
  'card-selector': 320,
};

export const V2_PREVIEWS: Partial<Record<string, () => ReactElement>> = {
  carousel: () => <CarouselPreview />,
  button: () => (
    <YStack gap="2" width="100%" maxWidth={240}>
      <Button onPress={noop}>next</Button>
      <Button disabled>continue</Button>
    </YStack>
  ),
  'text-link': () => <TextLink onPress={noop}>How it's counted</TextLink>,
  chip: () => (
    <YStack gap="2" ai="center">
      <Chip check>you're in</Chip>
      <Chip icon={Clock}>
        <Chip.Strong>1 min</Chip.Strong> to finish
      </Chip>
      <Chip size="sm" variant="outline" dot>
        your style · moderate
      </Chip>
    </YStack>
  ),
  'nav-header': () => (
    <YStack gap="3" width="100%">
      <NavHeader onBack={noop} trailing={<NavHeader.Step current={5} total={6} />} />
      <NavHeader onBack={noop} trailing={<NavHeader.Action onPress={noop}>skip</NavHeader.Action>} />
    </YStack>
  ),
  'fine-print': () => (
    <YStack gap="3" maxWidth={260}>
      <FinePrint>
        by continuing, you agree to our <FinePrint.Link onPress={noop}>terms</FinePrint.Link> &{' '}
        <FinePrint.Link onPress={noop}>privacy policy</FinePrint.Link>
      </FinePrint>
      <FinePrint items={['all prices include tax', 'ID 12345']} />
    </YStack>
  ),
  spinner: () => <Spinner label="verifying…" />,
  'progress-bar': () => (
    <YStack gap="4" width="100%" maxWidth={200}>
      <ProgressBar value={0.35} />
      <ProgressBar value={0.8} />
      <ProgressBar indeterminate />
    </YStack>
  ),
  'option-list': () => (
    <View width="100%" maxWidth={300}>
      <OptionList defaultValue="wait" aria-label="Example options">
        <OptionList.Item value="safer" title="move to something safer" />
        <OptionList.Item value="wait" title="wait it out" />
        <OptionList.Item value="add" title="add more money" />
      </OptionList>
    </View>
  ),
  'phone-input': () => <PhoneInputPreview />,
  'otp-input': () => (
    <OtpInput defaultValue="482" cellWidth={34} cellHeight={44} cellGap={8} fontSize={18}>
      <OtpInput.Resend seconds={24} onResend={noop} />
    </OtpInput>
  ),
  numpad: () => <NumpadPreview />,
  'success-check': () => <SuccessCheck label="you're in" size={64} labelSize={20} />,
  'stat-strip': () => (
    <StatStrip width="100%" maxWidth={300}>
      <StatStrip.Item label="Members" value="12,400" />
      <StatStrip.Item label="Rating" value="4.8" />
      <StatStrip.Item label="Since" value="2019" />
    </StatStrip>
  ),
  'period-tracker': () => (
    <PeriodTracker
      width="100%"
      maxWidth={300}
      columns={4}
      cellAspectRatio={1.1}
      showTally={false}
      unitLabel="months"
      periods={[
        'positive', 'positive', 'negative', 'positive',
        'positive', 'negative', 'positive', 'empty',
      ]}
    />
  ),
  'scenario-chart': () => (
    <ScenarioChart
      width="100%"
      maxWidth={300}
      from={10000}
      to={9000}
      points={[9800, 9300, 9500, 9100]}
      format={dollars}
      caption="imagine $10K invested"
      startLabel="a month ago"
      endLabel="today"
      height={70}
    />
  ),
  'projection-chart': () => (
    <ProjectionChart
      width="100%"
      maxWidth={300}
      height={110}
      selectedId="medium"
      startLabel="today"
      endLabel="1 year"
      series={[
        { id: 'small', values: [100, 99, 101, 103, 106, 108] },
        { id: 'medium', values: [100, 96, 99, 104, 110, 116] },
        { id: 'big', values: [100, 90, 95, 108, 118, 128] },
      ]}
    />
  ),
  'dot-matrix-loader': () => <DotMatrixLoader pattern="wave" />,
  'progress-checklist': () => <ChecklistPreview />,
  'card-selector': () => (
    <CardSelector defaultValue="moderate" aria-label="Example style" width="100%" maxWidth={300}>
      <CardSelector.Item value="careful" title="careful" subtitle="small swings" bars={[16, 24, 20, -16, 28, 20, 14]} />
      <CardSelector.Item
        value="moderate"
        title="moderate"
        subtitle="some swings"
        highlight="your match"
        bars={[20, 40, 28, -26, 48, 32, 24]}
      />
      <CardSelector.Item value="growth" title="growth" subtitle="big swings" bars={[24, 60, 16, -44, 72, 40, 32]} />
    </CardSelector>
  ),
  'hex-cluster': () => (
    <HexCluster
      size={46}
      activeIndex={2}
      complete
      items={[
        { id: 'goal', icon: <Goal />, label: 'Goal' },
        { id: 'limits', icon: <ShieldCheck />, label: 'Limits' },
        { id: 'blend', icon: <Sparkles />, label: 'Blend' },
        { id: 'review', icon: <ListChecks />, label: 'Review' },
        { id: 'history', icon: <LineChart />, label: 'History' },
        { id: 'you', icon: <UserCheck />, label: 'You' },
      ]}
    />
  ),
};

function PhoneInputPreview() {
  const [phone, setPhone] = useState('98765');
  return (
    <View width="100%" maxWidth={300}>
      <PhoneInput label="mobile number" prefix="+1" mask="### ### ####" value={phone} onValueChange={setPhone} />
    </View>
  );
}

function NumpadPreview() {
  const [value, setValue] = useState('');
  const press = (key: NumpadKey) => setValue((v) => (v + key).slice(0, 6));
  return (
    <YStack width="100%" maxWidth={280} gap="2">
      <View height={28} ai="center" jc="center" aria-live="polite">
        <Text fontSize={18} fontWeight="500" color="color12" letterSpacing={2}>
          {value || '······'}
        </Text>
      </View>
      <Numpad
        keyHeight={34}
        letters={false}
        safeArea={false}
        haptics={false}
        borderRadius="3"
        onKeyPress={press}
        onBackspace={() => setValue((v) => v.slice(0, -1))}
      />
    </YStack>
  );
}

const STEPS = ['reading your answers', 'matching your style', 'checking the history', 'putting it together'];

/** Loops: when every step is done, waits a moment and starts again. */
function ChecklistPreview() {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => {
      setDone(false);
      setRun((r) => r + 1);
    }, 1800);
    return () => clearTimeout(id);
  }, [done]);
  return (
    <ProgressChecklist key={run} interval={1100} density="compact" onComplete={() => setDone(true)}>
      {STEPS.map((s) => (
        <ProgressChecklist.Item key={s}>{s}</ProgressChecklist.Item>
      ))}
    </ProgressChecklist>
  );
}

const SLIDES = [
  { title: 'Safe and seamless', tint: 'blue3', ink: 'blue11' },
  { title: 'Set it and forget it', tint: 'green3', ink: 'green11' },
  { title: 'Always in control', tint: 'orange3', ink: 'orange11' },
] as const;

function CarouselPreview() {
  return (
    <Carousel loop autoPlay={2600} width="100%" maxWidth={280} gap="3">
      <Carousel.Content>
        {SLIDES.map((s) => (
          <View key={s.title} height={140} borderRadius="4" backgroundColor={s.tint} ai="center" jc="center">
            <Text fontSize={18} fontFamily="PT Serif Bold" color={s.ink}>
              {s.title}
            </Text>
          </View>
        ))}
      </Carousel.Content>
      <XStack jc="center">
        <Carousel.Dots />
      </XStack>
    </Carousel>
  );
}
