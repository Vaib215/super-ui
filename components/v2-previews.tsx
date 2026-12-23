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
import { Metric } from '@/components/v2/metric';
import { PlanCard } from '@/components/v2/plan-card';
import { TargetProgress } from '@/components/v2/target-progress';
import { HeroHeader } from '@/components/v2/hero-header';
import { Sheet } from '@/components/v2/sheet';
import { StoryViewer } from '@/components/v2/story-viewer';
import { VideoSheet } from '@/components/v2/video-sheet';
import { Play as VideoSheetPlay, Ticket as HeroTicket } from '@tamagui/lucide-icons-2';
import { DetailList } from '@/components/v2/detail-list';
import { IconList } from '@/components/v2/icon-list';
import { ListGroup } from '@/components/v2/list-group';
import { Callout } from '@/components/v2/callout';
import { MediaCard } from '@/components/v2/media-card';
import { ProfileHeader } from '@/components/v2/profile-header';
import { Shake } from '@/components/v2/shake';
import { LineChart as V2LineChart } from '@/components/v2/line-chart';
import { ProgressRing } from '@/components/v2/progress-ring';
import { RollingNumber } from '@/components/v2/rolling-number';
import { RangeTrack } from '@/components/v2/range-track';
import { AmountInput } from '@/components/v2/amount-input';
import { SegmentedControl } from '@/components/v2/segmented-control';
import { TabBar, type TabBarItem } from '@/components/v2/tab-bar';
import { House as TabBarHouse, List as TabBarList, UserRound as TabBarUser } from '@tamagui/lucide-icons-2';
import { Gift as ShakeGift, Pause as CalloutPause, Play as CalloutPlay } from '@tamagui/lucide-icons-2';
import Svg, { Defs as MediaDefs, LinearGradient as MediaGradient, Path as MediaPath, Rect as MediaRect, Stop as MediaStop } from 'react-native-svg';
import {
  ArrowUpRight as IconListArrow,
  Landmark as ListGroupLandmark,
  ShieldCheck as IconListShield,
  User as ListGroupUser,
  Wallet as ListGroupWallet,
  Zap as IconListZap,
} from '@tamagui/lucide-icons-2';

const noop = () => {};

const TAB_BAR_ITEMS: TabBarItem[] = [
  { value: 'home', label: 'Home', icon: TabBarHouse },
  { value: 'orders', label: 'Orders', icon: TabBarList, badge: 2 },
  { value: 'account', label: 'Account', icon: TabBarUser },
];

function TabBarPreview() {
  const [tab, setTab] = useState('home');
  return (
    <YStack width="100%" borderRadius={10} overflow="hidden" backgroundColor="color2" paddingTop={48}>
      <TabBar items={TAB_BAR_ITEMS} value={tab} onValueChange={setTab} safeArea={false} bottomInset={12} />
    </YStack>
  );
}

/** A still story: the phone frame at a third of its size. */
function StoryPreview() {
  return (
    <View width={130} height={210} borderRadius={10} overflow="hidden" pointerEvents="none">
      <View width={325} height={525} transformOrigin="top left" transform={[{ scale: 0.4 }]}>
        <StoryViewer
          paused
          glass={false}
          label="Learn · what's a profitable month?"
          slides={STORY_PREVIEW}
          initialIndex={1}
          onClose={noop}
        />
      </View>
    </View>
  );
}
const STORY_PREVIEW = [
  { id: 'a', image: null, title: '' },
  {
    id: 'b',
    image: require('../assets/stories/profitable-month-2.jpg'),
    title: 'no fee in loss months.',
    body: "If a month ends in a loss, it isn't counted.",
  },
  { id: 'c', image: null, title: '' },
];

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
const LINE_PREVIEW = [
  24, 27, 25, 30, 29, 33, 31, 36, 34, 30, 27, 29, 26, 31, 35, 39, 37, 42, 46, 44, 49, 53, 51, 56, 60, 58, 63,
  62, 66,
];

/** Compact, live previews of every v2 component for the home grid. Keyed by registry slug. */
/** Previews laid out at a fixed width and scaled to fit the card. */
const DESIGN_WIDTH: Partial<Record<string, number>> = {
  'option-list': 300,
  'stat-strip': 300,
  'period-tracker': 300,
  'scenario-chart': 300,
  'projection-chart': 300,
  'card-selector': 320,
  'line-chart': 300,
  'range-track': 320,
  'detail-list': 300,
  'icon-list': 300,
  'list-group': 300,
  'profile-header': 320,
  callout: 320,
  'media-card': 320,
  'segmented-control': 340,
  'amount-input': 360,
  'tab-bar': 340,
  'plan-card': 340,
  'target-progress': 320,
  metric: 320,
};

export const V2_PREVIEWS: Partial<Record<string, () => ReactElement>> = {
  'story-viewer': () => <StoryPreview />,
  'rolling-number': () => <RollingNumberPreview />,
  'segmented-control': () => (
    <YStack gap="4" width="100%">
      <SegmentedControl
        aria-label="Period"
        defaultValue="week"
        options={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
      />
      <SegmentedControl
        variant="pills"
        aria-label="Documents"
        defaultValue="terms"
        options={[
          { value: 'terms', label: 'Terms & MITC' },
          { value: 'charges', label: 'Charges' },
          { value: 'risk', label: 'Risk' },
        ]}
      />
    </YStack>
  ),
  'amount-input': () => (
    <AmountInput
      defaultValue={25000}
      presets={[10000, 25000, 50000, 100000]}
      presetLabel={(_, formatted) => `+${formatted}`}
      accessibilityLabel="Amount to add"
    />
  ),
  'tab-bar': () => <TabBarPreview />,
  carousel: () => <CarouselPreview />,
  sheet: () => (
    <View width="100%" maxWidth={280} paddingTop={14} borderRadius={10} overflow="hidden" backgroundColor="rgba(0,0,0,0.35)">
      <Sheet presentation="inline">
        <Sheet.Header paddingTop={4} paddingBottom={10} gap={4}>
          <Sheet.Title fontSize={19} lineHeight="24px">
            pause everything?
          </Sheet.Title>
          <Sheet.Description fontSize={12} lineHeight="16px">
            resume anytime with one tap.
          </Sheet.Description>
        </Sheet.Header>
        <Sheet.Footer paddingTop={2} paddingBottom={4} gap={0}>
          <Button size="sm" borderRadius={6} onPress={noop}>
            Pause
          </Button>
          <Button size="sm" variant="ghost" onPress={noop}>
            Keep going
          </Button>
        </Sheet.Footer>
      </Sheet>
    </View>
  ),
  'video-sheet': () => (
    <View width="100%" maxWidth={260} paddingTop={10} borderRadius={10} overflow="hidden" backgroundColor="rgba(0,0,0,0.35)">
      <VideoSheet
        presentation="inline"
        source={null}
        preload={false}
        aspectRatio={2.4}
        hideButton
        poster={
          <View flex={1} backgroundColor="#1d1f24" ai="center" jc="center">
            <VideoSheetPlay size={20} color="white" fill="white" />
          </View>
        }
        title="see how your plan works"
        titleProps={{ fontSize: 17, lineHeight: '22px' }}
        caption="Registered research provider"
      />
    </View>
  ),
  'hero-header': () => (
    <HeroHeader
      width="100%"
      maxWidth={300}
      backgroundColor="transparent"
      contentOffset={0}
      illustration={
        <View width={56} height={56} borderRadius={28} backgroundColor="yellow3" ai="center" jc="center">
          <HeroTicket size={28} color="yellow10" strokeWidth={1.5} />
        </View>
      }
      eyebrow="1 friend = 1 free month"
      eyebrowColor="blue10"
      title={'refer a friend, get\n1 month free'}
      titleSize={22}
    />
  ),
  'line-chart': () => (
    <View width="100%" maxWidth={300}>
      <V2LineChart data={LINE_PREVIEW} height={120} />
    </View>
  ),
  'progress-ring': () => (
    <XStack gap="4" ai="center">
      <View borderRadius={14} padding={12} backgroundColor="#141D52">
        <ProgressRing variant="dark" total={13} value={3} caption="Counted" segmentColors={{ 12: '#D9A531' }} size={92} />
      </View>
      <ProgressRing segmented={false} total={10} value={7} caption="complete" size={92} />
    </XStack>
  ),
  'range-track': () => (
    <RangeTrack
      width="100%"
      maxWidth={320}
      start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75 · 11:42 am' }}
      end={{ label: 'Exit', value: 'Live', caption: 'Waiting for ₹165' }}
    />
  ),
  'profile-header': () => (
    <YStack gap="5" width="100%">
      <ProfileHeader name="Asha Mehta" verified subtitle="ID verified" subtitleIcon={ShieldCheck} onActionPress={noop} />
      <ProfileHeader name="Rohan Iyer" size="sm" subtitle="Member since 2021" />
    </YStack>
  ),
  callout: () => (
    <YStack gap="3" width="100%">
      <Callout layout="banner" tone="warning" icon={CalloutPause} description="Investing is paused." action={{ label: 'Resume', icon: CalloutPlay, onPress: noop }} />
      <Callout layout="row" icon={ShieldCheck} value="₹1,305">
        Most you can lose
      </Callout>
    </YStack>
  ),
  'media-card': () => (
    <MediaCard
      title="watch strategy video"
      subtitle="How the ₹25K portfolio invests"
      thumbnail={<MediaThumb />}
      onPress={noop}
    />
  ),
  shake: () => (
    <Shake interval={1600} style={{ alignSelf: 'center' }}>
      <View width={72} height={72} borderRadius={20} backgroundColor="#1b2240" ai="center" jc="center">
        <ShakeGift size={36} color="#f6a53a" />
      </View>
    </Shake>
  ),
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
      <XStack gap="2" ai="center">
        <Chip size="sm" variant="outline" dot>
          your style · moderate
        </Chip>
        <Chip size="sm" tone="positive" dot pulse>
          Live
        </Chip>
      </XStack>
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
      showTally={false}
      unitLabel="months"
      negativeCaption="Free"
      legend={{ positive: 'Profitable', negative: 'Loss' }}
      periods={[
        'positive', 'negative', 'positive', 'positive',
        'positive', 'negative', 'positive', 'positive',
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
  'detail-list': () => (
    <DetailList width={300}>
      <DetailList.Item label="Amount" value="₹1,00,000" />
      <DetailList.Item label="Client ID" value="2468753197" />
      <DetailList.Item
        label="Auto-invest"
        value={
          <Chip size="sm" dot height={24} paddingHorizontal={10} backgroundColor="blue3" color="blue10">
            Enabled
          </Chip>
        }
      />
    </DetailList>
  ),
  'icon-list': () => (
    <IconList width={300} heading="You agree that" itemGap={14}>
      <IconList.Item icon={IconListArrow}>Returns aren't guaranteed. you can lose money.</IconList.Item>
      <IconList.Item icon={IconListZap}>Orders are placed in your account automatically.</IconList.Item>
      <IconList.Item icon={IconListShield}>Your money never leaves your own account.</IconList.Item>
    </IconList>
  ),
  'list-group': () => (
    <ListGroup width={300} title="Account">
      <ListGroup.Item leading={ListGroupUser} title="Personal details" onPress={noop} />
      <ListGroup.Item
        leading={ListGroupLandmark}
        title="Bank account"
        value="Connected"
        valueTone="muted"
        onPress={noop}
      />
      <ListGroup.Item leading={ListGroupWallet} title="Add money" onPress={noop} />
    </ListGroup>
  ),
  'plan-card': () => (
    <PlanCard
      width={340}
      recommended
      title="₹10L"
      caption="3 strategies"
      stats={[
        { label: 'Avg. Yearly Returns', value: '₹12,00,000', tone: 'positive' },
        { label: 'Annual XIRR', value: '120%', tone: 'positive' },
        { label: 'Max Drawdown', value: '-12%', tone: 'negative' },
      ]}
      meta="5,332 active investors"
      onSelect={noop}
      onDetails={noop}
    />
  ),
  'target-progress': () => (
    <TargetProgress
      width={320}
      target={200000}
      current={120000}
      targetLabel="You picked"
      currentLabel="In your account"
      remainingLabel="Add to continue"
    />
  ),
  metric: () => (
    <Metric
      width={320}
      title="NIFTY 24,500 CE"
      subtitle="Options · NSE · 75 qty"
      trailing={<Metric.Tag>BUY</Metric.Tag>}
      label="Profit so far"
      value={1240}
      signed
      change="+11.6%"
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

const ROLLING_VALUES = [2840, 11960, -1120, 940];

/** Rolls to the next value every two seconds. */
function RollingNumberPreview() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % ROLLING_VALUES.length), 2000);
    return () => clearInterval(id);
  }, []);
  return <RollingNumber value={ROLLING_VALUES[i]} signed currency="₹" fontSize={34} fontWeight="600" />;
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

/** Generated video still for the media-card preview. */
function MediaThumb() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 84 52" preserveAspectRatio="xMidYMid slice">
      <MediaDefs>
        <MediaGradient id="media-preview-bg" x1="0" y1="0" x2="1" y2="1">
          <MediaStop offset="0" stopColor="#3a3127" />
          <MediaStop offset="1" stopColor="#1b1d22" />
        </MediaGradient>
      </MediaDefs>
      <MediaRect width="84" height="52" fill="url(#media-preview-bg)" />
      <MediaPath d="M0 44 L14 38 L26 41 L40 30 L52 34 L66 22 L84 26" stroke="#c79a5b" strokeWidth={1.2} fill="none" />
    </Svg>
  );
}
