import type { RegistryEntry } from '@/registry/registry';

/** v2 components. `bun run new <name>` adds an entry here. */
export const REGISTRY_V2: Record<string, RegistryEntry> = {
  'carousel': {
    files: [{ path: 'components/v2/carousel.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-reanimated',
      'react-native-worklets',
      '@tamagui/lucide-icons-2',
    ],
    description: 'Swipeable, animated carousel with a pagination pill that tracks the drag. Controlled, uncontrolled, or driven by the useCarousel hook; supports loop, autoplay, peek, and slide / fade / scale effects.',
    example: `import { Carousel, useCarousel } from '@/components/v2/carousel';

const carousel = useCarousel({ loop: true });

<Carousel carousel={carousel}>
  <Carousel.Content>
    <SlideOne />
    <SlideTwo />
  </Carousel.Content>
  <Carousel.Dots />
</Carousel>
<Button onPress={carousel.next}>Next</Button>`,
  },
  'button': {
    files: [{ path: 'components/v2/button.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
    ],
    description:
      'Full-width action button with a near-black fill and small radius. Primary, secondary (outline) and ghost variants, three sizes, leading and trailing icons, and disabled and loading states.',
    example: `import { ArrowRight } from '@tamagui/lucide-icons-2';
import { Button } from '@/components/v2/button';

<Button onPress={next}>next</Button>
<Button disabled={!picked}>continue</Button>
<Button variant="secondary" loading={sending} iconAfter={ArrowRight}>send code</Button>`,
  },
  'text-link': {
    files: [{ path: 'components/v2/text-link.tsx' }],
    dependencies: [
      'tamagui',
      '@tamagui/lucide-icons-2',
    ],
    description:
      'Underlined inline link with a trailing chevron. Sizes, colors, and an icon you can swap, move to the start, or hide.',
    example: `import { TextLink } from '@/components/v2/text-link';

<TextLink onPress={openExplainer}>How it's counted</TextLink>`,
  },
  'chip': {
    files: [{ path: 'components/v2/chip.tsx' }],
    dependencies: [
      'tamagui',
      '@tamagui/lucide-icons-2',
    ],
    description:
      'Rounded pill for status and metadata. Leading icon, colored dot or check circle, mixed-weight labels, subtle / outline / solid variants and three sizes. Becomes a button when given onPress.',
    example: `import { Clock } from '@tamagui/lucide-icons-2';
import { Chip } from '@/components/v2/chip';

<Chip check color="color12">you're in</Chip>
<Chip size="lg" icon={Clock}>
  <Chip.Strong>1 min</Chip.Strong> to finish
</Chip>
<Chip size="sm" variant="outline" dot>your style · moderate</Chip>`,
  },
  'nav-header': {
    files: [{ path: 'components/v2/nav-header.tsx' }],
    dependencies: [
      'tamagui',
      '@tamagui/lucide-icons-2',
      'react-native-safe-area-context',
    ],
    description:
      'In-content header row with a round back button, an optional centered title, and a trailing text action or step counter. Optional top safe-area inset.',
    example: `import { NavHeader } from '@/components/v2/nav-header';

<NavHeader onBack={router.back} trailing={<NavHeader.Step current={5} total={6} />} />
<NavHeader trailing={<NavHeader.Action onPress={skip}>skip</NavHeader.Action>} />`,
  },
  'fine-print': {
    files: [{ path: 'components/v2/fine-print.tsx' }],
    dependencies: [
      'tamagui',
    ],
    description:
      'Small muted caption for consent lines and disclaimers, with inline bold links and " · " separated items.',
    example: `import { FinePrint } from '@/components/v2/fine-print';

<FinePrint>
  by continuing, you agree to our <FinePrint.Link onPress={openTerms}>terms</FinePrint.Link> &{' '}
  <FinePrint.Link onPress={openPrivacy}>privacy policy</FinePrint.Link>
</FinePrint>
<FinePrint items={['all prices include tax', 'ID 12345']} />`,
  },
  'spinner': {
    files: [{ path: 'components/v2/spinner.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
    ],
    description:
      'Rotating arc spinner with an optional label beside or below it. Size, color, track, arc length and speed are props; pulses instead of rotating under reduced motion.',
    example: `import { Spinner } from '@/components/v2/spinner';

<Spinner label="verifying…" />`,
  },
  'progress-bar': {
    files: [{ path: 'components/v2/progress-bar.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-worklets',
    ],
    description:
      'Thin rounded progress bar. Determinate (animated value), indeterminate, or a timed fill over duration that calls onComplete, like a splash loader.',
    example: `import { ProgressBar } from '@/components/v2/progress-bar';

<ProgressBar width={96} alignSelf="center" duration={2500} onComplete={goToWelcome} />
<ProgressBar value={answered / total} />
<ProgressBar indeterminate />`,
  },
  'option-list': {
    files: [{ path: 'components/v2/option-list.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      '@tamagui/lucide-icons-2',
    ],
    description:
      'Single- or multi-select list of bordered rows with a radio or checkbox, optional description and trailing slot. Controlled or uncontrolled, radiogroup semantics, arrow-key navigation on web, animated selection.',
    example: `import { OptionList } from '@/components/v2/option-list';

<OptionList defaultValue="medium" onValueChange={setSize} aria-label="Size">
  <OptionList.Item value="small" title="small" description="less risk, less return" trailing={<Text>-2% to +8%</Text>} />
  <OptionList.Item value="medium" title="medium" description="medium risk, medium return" />
  <OptionList.Item value="big" title="big" description="high risk, high return" disabled />
</OptionList>`,
  },
  'phone-input': {
    files: [{ path: 'components/v2/phone-input.tsx' }],
    dependencies: [
      'tamagui',
    ],
    description:
      'Phone number field with a small label above the value, a fixed prefix and divider, and digit grouping from a mask as you type. Focused, filled, error and disabled states.',
    example: `import { PhoneInput } from '@/components/v2/phone-input';

<PhoneInput label="mobile number" prefix="+1" mask="### ### ####" value={phone} onValueChange={setPhone} />`,
  },
  'otp-input': {
    files: [{ path: 'components/v2/otp-input.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
    ],
    description:
      'Row of code boxes with a blinking caret, paste and SMS autofill, and idle / verifying / error / success states (error shakes and turns red). Includes a resend countdown and a status line with a spinner.',
    example: `import { OtpInput } from '@/components/v2/otp-input';

<OtpInput status={status} onComplete={verify}>
  <OtpInput.Resend seconds={24} onResend={sendAgain} />
</OtpInput>`,
  },
  'numpad': {
    files: [{ path: 'components/v2/numpad.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-keyboard-controller',
      'react-native-reanimated',
      'react-native-safe-area-context',
      'expo-haptics',
      '@tamagui/lucide-icons-2',
    ],
    description:
      'iOS-style numeric keypad that works on its own or as the keyboard for an input. Slides in and out like the system keyboard, keeps the system keyboard hidden via react-native-keyboard-controller, and Numpad.Dock pins a button above whichever keyboard is showing.',
    example: `import { Numpad, useNumpad } from '@/components/v2/numpad';

const numpad = useNumpad({ maxLength: 10, defaultVisible: true });

<TextInput {...numpad.inputProps} />
<Numpad.Dock>
  <Button disabled={numpad.value.length < 10}>send code</Button>
  <Numpad numpad={numpad} />
</Numpad.Dock>`,
  },
  'success-check': {
    files: [{ path: 'components/v2/success-check.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
    ],
    description:
      'Filled circle that pops in and draws its check, fades a label in below, then can collapse into a compact inline pill that moves up. Controlled or uncontrolled states with onDone callbacks and reduced-motion support.',
    example: `import { SuccessCheck } from '@/components/v2/success-check';

<SuccessCheck
  label="you're in"
  collapseAfter={700}
  compactPosition="top"
  height={320}
  onDone={(state) => state === 'compact' && setReady(true)}
/>`,
  },
  'stat-strip': {
    files: [{ path: 'components/v2/stat-strip.tsx' }],
    dependencies: [
      'tamagui',
    ],
    description:
      'Rounded strip of labelled values split by thin dividers. Three sizes; values shrink to fit or wrap on narrow screens.',
    example: `import { StatStrip } from '@/components/v2/stat-strip';

<StatStrip size="medium">
  <StatStrip.Item label="Registration no." value="INH000030454" />
  <StatStrip.Item label="Member ID" value="7539" />
  <StatStrip.Item label="ISO certified" value="27001:2022" />
</StatStrip>`,
  },
  'period-tracker': {
    files: [{ path: 'components/v2/period-tracker.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      '@tamagui/lucide-icons-2',
    ],
    description:
      'Animated grid of periods that reveal one by one as positive, negative or empty, with tally rows that count up as cells land. Autoplay, replay, onComplete, static and reduced-motion support.',
    example: `import { PeriodTracker, type PeriodTrackerHandle } from '@/components/v2/period-tracker';

const ref = useRef<PeriodTrackerHandle>(null);

<PeriodTracker
  ref={ref}
  periods={['positive', 'positive', 'negative', 'positive']}
  positiveLabel={(n) => \`good month\${n === 1 ? '' : 's'}\`}
  negativeLabel={(n) => \`bad month\${n === 1 ? '' : 's'}\`}
  onComplete={() => setDone(true)}
/>
<Button onPress={() => ref.current?.replay()}>replay</Button>`,
  },
  'scenario-chart': {
    files: [{ path: 'components/v2/scenario-chart.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
    ],
    description:
      'Card showing a "what if" move from a start value to an end value: dashed baseline at the start, a line that draws in, and an end label coloured by direction.',
    example: `import { ScenarioChart } from '@/components/v2/scenario-chart';

<ScenarioChart
  from={100000}
  to={90000}
  format={(v) => \`$\${v.toLocaleString()}\`}
  caption="imagine $100,000 invested"
  startLabel="a month ago"
  endLabel="today"
/>`,
  },
  'projection-chart': {
    files: [{ path: 'components/v2/projection-chart.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
    ],
    description:
      'Several possible paths of a value over time against a dashed baseline, with max / base / min labels. Lines draw in on mount, and selectedId highlights one while the rest fade, so a list of options can drive it.',
    example: `import { ProjectionChart } from '@/components/v2/projection-chart';

const [selected, setSelected] = useState<string | null>(null);

<ProjectionChart
  series={[
    { id: 'small', values: [100, 98, 101, 104, 108] },
    { id: 'big', values: [100, 88, 96, 112, 128] },
  ]}
  selectedId={selected}
  hint="pick an option below to see it here"
  startLabel="today"
  endLabel="1 year"
  footnote="these are example ranges, not promises."
/>`,
  },
  'dot-matrix-loader': {
    files: [{ path: 'components/v2/dot-matrix-loader.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
    ],
    description:
      'Grid of dots that pulse from light to strong in a loop on the UI thread. Patterns: twinkle, wave, scan and ripple. Size, gap, grid, colors and speed are props; reduced motion holds a still pattern.',
    example: `import { DotMatrixLoader } from '@/components/v2/dot-matrix-loader';

<DotMatrixLoader pattern="wave" rows={5} cols={5} dotSize={8} gap={10} speed={1.5} />`,
  },
  'progress-checklist': {
    files: [{ path: 'components/v2/progress-checklist.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
    ],
    description:
      'Vertical list of steps that tick off one by one: done steps pop a check, the active step spins, pending steps wait in grey. Drive it with current or per-step status, or let interval auto-advance it; regular and compact densities.',
    example: `import { ProgressChecklist } from '@/components/v2/progress-checklist';

<ProgressChecklist interval={1200} onComplete={() => setDone(true)}>
  <ProgressChecklist.Item>reading your answers</ProgressChecklist.Item>
  <ProgressChecklist.Item>matching options to your style</ProgressChecklist.Item>
  <ProgressChecklist.Item>checking 3 years of history</ProgressChecklist.Item>
</ProgressChecklist>`,
  },
  'card-selector': {
    files: [{ path: 'components/v2/card-selector.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
    ],
    description:
      'Row of joined cards to pick one from, each with a title, subtitle and mini bar histogram on a shared scale. The selection slides between cards with an accent bar, tinted background and soft glow.',
    example: `import { CardSelector } from '@/components/v2/card-selector';

<CardSelector value={style} onValueChange={setStyle} aria-label="Style">
  <CardSelector.Item value="careful" title="careful" subtitle="small swings" bars={[16, 24, 20, -16, 28, 20, 14]} />
  <CardSelector.Item value="moderate" title="moderate" subtitle="some swings" highlight="your match" bars={[20, 40, 28, -26, 48, 32, 24]} />
  <CardSelector.Item value="growth" title="growth" subtitle="big swings" bars={[24, 60, 16, -44, 72, 40, 32]} />
</CardSelector>`,
  },
  'hex-cluster': {
    files: [{ path: 'components/v2/hex-cluster.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
    ],
    description:
      'Honeycomb progress visual: the active step glows in a gradient hex tile, finished steps slide left with a check, and complete blooms into a seven-tile cluster. Accepts any icon element.',
    example: `import { HexCluster } from '@/components/v2/hex-cluster';
import { Goal, ShieldCheck, Sparkles } from '@tamagui/lucide-icons-2';

<HexCluster
  items={[
    { id: 'goal', icon: <Goal /> },
    { id: 'limits', icon: <ShieldCheck /> },
    { id: 'blend', icon: <Sparkles /> },
  ]}
  activeIndex={step}
  activeDone={checked}
  complete={complete}
/>`,
  },
};
