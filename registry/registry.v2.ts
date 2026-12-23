import type { RegistryEntry } from '@/registry/registry';

/** v2 components. `bun run new <name>` adds an entry here. */
export const REGISTRY_V2: Record<string, RegistryEntry> = {
  'carousel': {
    files: [{ path: 'components/v2/carousel.tsx' }, { path: 'components/v2/haptics.ts' }, { path: 'components/v2/glass.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-reanimated',
      'react-native-worklets',
      '@tamagui/lucide-icons-2',
      'expo-haptics',
      'expo-glass-effect',
    ],
    description: 'Swipeable, animated carousel with a pagination pill that tracks the drag. Controlled, uncontrolled, or driven by the useCarousel hook; supports loop, autoplay, peek, and slide / fade / scale effects. Selection haptic when a swipe, arrow, dot or key lands on a new slide (autoplay stays silent); haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide. Liquid Glass on iOS 26+ (expo-glass-effect): Carousel.Prev and Carousel.Next keep their grey fill under tinted glass and take the liquid press: it swells under the finger, leans after it while held and springs back on release (off while disabled); the dots stay flat. glass={false} opts out; GlassProvider enabled={false} from glass.tsx sets the app-wide default. Android, web, iOS before 26 and Reduce Transparency render exactly as before.',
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
    files: [{ path: 'components/v2/button.tsx' }, { path: 'components/v2/haptics.ts' }, { path: 'components/v2/glass.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-worklets',
      'react-native-reanimated',
      'react-native-svg',
      'expo-haptics',
      'expo-glass-effect',
    ],
    description:
      'Full-width action button with a near-black fill and small radius. Primary, secondary (outline) and ghost variants, three sizes, leading and trailing icons, and disabled and loading states. Light impact haptic on press (never while disabled or loading); haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide. Liquid Glass on iOS 26+ (expo-glass-effect): primary and secondary keep their fill and outline under glass tinted by the fill, and ghost shows a clear glass capsule only while pressed. All three take the liquid press: it swells under the finger, leans after it while held and springs back on release (none while disabled or loading). A disabled button has no glass, only its flat fill. glass={false} opts out; GlassProvider enabled={false} from glass.tsx sets the app-wide default. Android, web, iOS before 26 and Reduce Transparency render exactly as before.',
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
    files: [{ path: 'components/v2/chip.tsx' }, { path: 'components/v2/glass.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-worklets',
      'react-native-reanimated',
      '@tamagui/lucide-icons-2',
      'expo-glass-effect',
    ],
    description:
      'Rounded pill for status and metadata. Leading icon, image, colored dot (optionally pulsing) or check circle, mixed-weight labels, tinted tones, subtle / outline / solid variants, three sizes plus a compact uppercase tag, and a round icon-only form. Becomes a button when given onPress. Liquid Glass on iOS 26+ (expo-glass-effect): a pressable chip keeps its fill and border under tinted glass and takes the liquid press: it swells under the finger, leans after it while held and springs back on release; static chips stay flat. glass={false} opts out; GlassProvider enabled={false} from glass.tsx sets the app-wide default. Android, web, iOS before 26 and Reduce Transparency render exactly as before.',
    example: `import { Bell, Clock } from '@tamagui/lucide-icons-2';
import { Chip } from '@/components/v2/chip';

<Chip check color="color12">you're in</Chip>
<Chip size="lg" icon={Clock}>
  <Chip.Strong>1 min</Chip.Strong> to finish
</Chip>
<Chip size="sm" variant="outline" dot>your style · moderate</Chip>
<Chip size="sm" tone="positive" dot pulse>Live · 2 open</Chip>
<Chip size="tag" tone="positive">Buy</Chip>
<Chip variant="outline" icon={Bell} aria-label="Notifications" onPress={openInbox} />`,
  },
  'nav-header': {
    files: [{ path: 'components/v2/nav-header.tsx' }, { path: 'components/v2/glass.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-reanimated',
      'react-native-worklets',
      '@tamagui/lucide-icons-2',
      'react-native-safe-area-context',
      'expo-glass-effect',
    ],
    description:
      'In-content header row with a round back button, an optional centered title, and a trailing text action or step counter. Optional top safe-area inset. Liquid Glass on iOS 26+ (expo-glass-effect): the back button keeps its white fill and border under tinted glass and takes the liquid press: it swells under the finger, leans after it while held and springs back on release. glass={false} opts out; GlassProvider enabled={false} from glass.tsx sets the app-wide default. Android, web, iOS before 26 and Reduce Transparency render exactly as before.',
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
      'Small muted caption for consent lines and disclaimers, with inline bold links, an optional leading icon and " · " separated items.',
    example: `import { Lock } from '@tamagui/lucide-icons-2';
import { FinePrint } from '@/components/v2/fine-print';

<FinePrint>
  by continuing, you agree to our <FinePrint.Link onPress={openTerms}>terms</FinePrint.Link> &{' '}
  <FinePrint.Link onPress={openPrivacy}>privacy policy</FinePrint.Link>
</FinePrint>
<FinePrint items={['all prices include tax', 'ID 12345']} />
<FinePrint icon={Lock}>Pausing doesn't move or withdraw your money</FinePrint>`,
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
    files: [{ path: 'components/v2/option-list.tsx' }, { path: 'components/v2/haptics.ts' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      '@tamagui/lucide-icons-2',
      'expo-haptics',
    ],
    description:
      'Single- or multi-select list of bordered rows with a radio or checkbox, optional description and trailing slot, and accent / destructive tones that tint the selected row. OptionList.Checkbox is a standalone consent checkbox card. Controlled or uncontrolled, radiogroup semantics, arrow-key navigation on web, animated selection. radioStyle="filled" gives a solid disc with a white dot, indicatorColor colors it apart from the border, and selectedBorderWidth thickens the picked row. Selection haptic when the selection or checked state changes; haptics={false} opts out (also on OptionList.Checkbox). setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { OptionList } from '@/components/v2/option-list';

<OptionList defaultValue="medium" onValueChange={setSize} aria-label="Size">
  <OptionList.Item value="small" title="small" description="less risk, less return" trailing={<Text>-2% to +8%</Text>} />
  <OptionList.Item value="medium" title="medium" description="medium risk, medium return" />
  <OptionList.Item value="big" title="big" description="high risk, high return" disabled />
</OptionList>

<OptionList
  value={swing}
  onValueChange={setSwing}
  radioStyle="filled"
  indicatorColor="#0164FD"
  selectedColor="#1F1F1F"
  selectedBorderWidth={1.5}
  gap={12}
>
  <OptionList.Item value="small" title="small" description="less risk, less return" minHeight={58} paddingVertical={0} />
</OptionList>

<OptionList tone="destructive" defaultValue="keep" aria-label="Open positions">
  <OptionList.Item value="keep" title="Keep positions running" />
  <OptionList.Item value="exit" title="Close positions now" />
</OptionList>

<OptionList.Checkbox checked={agreed} onCheckedChange={setAgreed}>
  I agree to the terms, charges and the points above
</OptionList.Checkbox>`,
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
    files: [{ path: 'components/v2/otp-input.tsx' }, { path: 'components/v2/haptics.ts' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'expo-haptics',
    ],
    description:
      'Row of code boxes with a blinking caret, paste and SMS autofill, a masked PIN mode (dots, hidden from screen readers), and idle / verifying / error / success states (error shakes and turns red). Includes a resend countdown, a status line with a spinner and an underlined link line. Success notification haptic when status becomes success, error notification (with the shake) when it becomes error; no per-digit haptic. haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { OtpInput } from '@/components/v2/otp-input';

<OtpInput status={status} onComplete={verify}>
  <OtpInput.Resend seconds={24} onResend={sendAgain} />
</OtpInput>

<OtpInput length={4} mask status={status} onComplete={checkPin}>
  {status === 'verifying' ? (
    <OtpInput.Message spinner={false}>Confirming…</OtpInput.Message>
  ) : (
    <OtpInput.Link onPress={resetPin}>Forgot PIN? reset it in the app</OtpInput.Link>
  )}
</OtpInput>`,
  },
  'numpad': {
    files: [{ path: 'components/v2/numpad.tsx' }, { path: 'components/v2/haptics.ts' }],
    dependencies: [
      'tamagui',
      'react-native-keyboard-controller',
      'react-native-reanimated',
      'react-native-safe-area-context',
      'expo-haptics',
      '@tamagui/lucide-icons-2',
    ],
    description:
      'iOS-style numeric keypad that works on its own or as the keyboard for an input. Slides in and out like the system keyboard, keeps the system keyboard hidden via react-native-keyboard-controller, and Numpad.Dock pins a button above whichever keyboard is showing. Light impact haptic per key; haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { Numpad, useNumpad } from '@/components/v2/numpad';

const numpad = useNumpad({ maxLength: 10, defaultVisible: true });

<TextInput {...numpad.inputProps} />
<Numpad.Dock>
  <Button disabled={numpad.value.length < 10}>send code</Button>
  <Numpad numpad={numpad} />
</Numpad.Dock>`,
  },
  'success-check': {
    files: [{ path: 'components/v2/success-check.tsx' }, { path: 'components/v2/haptics.ts' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
      'expo-haptics',
    ],
    description:
      'Filled circle that pops in and draws its check, fades a label in below, then can collapse into a compact inline pill that moves up. Controlled or uncontrolled states with onDone callbacks and reduced-motion support. Success notification haptic as the check draws in from hidden; haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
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
    files: [{ path: 'components/v2/stat-strip.tsx' }, { path: 'components/v2/rolling-number.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
    ],
    description:
      'Rounded strip of labelled values split by thin dividers. Three sizes (large = a "Key figures" card); per-item value and label colours; label/value size and line height, gap, column padding and divider height can be overridden. Values shrink to fit or wrap on narrow screens. align="start" left-aligns labels and values and lines the first column up with content above the strip. rolling (on the strip or an item) rolls plain values like an odometer when they change, via rolling-number; rolling values keep their full size instead of shrinking to fit.',
    example: `import { StatStrip } from '@/components/v2/stat-strip';

<StatStrip size="medium">
  <StatStrip.Item label="Registration no." value="INH000030454" />
  <StatStrip.Item label="Member ID" value="7539" />
  <StatStrip.Item label="ISO certified" value="27001:2022" />
</StatStrip>

<StatStrip size="large">
  <StatStrip.Item label="Annual XIRR" value="60%" valueColor="green10" />
  <StatStrip.Item label="Max Drawdown" value="-20%" valueColor="red10" />
</StatStrip>

// Values roll to the new period's figures
<StatStrip align="start" rolling>
  <StatStrip.Item label="Trades" value={stats.trades} />
  <StatStrip.Item label="Won" value={stats.won} />
  <StatStrip.Item label="Biggest loss" value={stats.biggestLoss} valueColor="red10" />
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
      'Animated grid of periods (e.g. months) that reveal one by one. Card cells show the label plus a coin and running count on positive periods or a caption ("Free") on negative ones; a legend sits above or below the grid; tally rows count up and take right-hand notes. A solid variant draws filled cells with a check or cross. Autoplay, replay, onComplete, static, reduced motion, fontFamily.',
    example: `import { PeriodTracker, type PeriodTrackerHandle } from '@/components/v2/period-tracker';

const ref = useRef<PeriodTrackerHandle>(null);
// 16 months, losses in months 2, 6, 10 and 13
const periods = Array.from({ length: 16 }, (_, i) =>
  [1, 5, 9, 12].includes(i) ? 'negative' : 'positive',
);

<PeriodTracker
  ref={ref}
  periods={periods}
  unitLabel="months"
  fontFamily="Figtree"
  negativeCaption="Free"
  legend={{ positive: 'Profitable · counts', negative: 'Loss · no platform fee' }}
  positiveLabel={(n) => \`profitable month\${n === 1 ? '' : 's'}\`}
  negativeLabel={(n) => \`loss month\${n === 1 ? '' : 's'}\`}
  positiveNote="Done in 16 months"
  negativeNote="On us · free"
  positiveColor="#0164FD"
  positiveTint="#E6F0FF"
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
      'Card showing a "what if" move from a start value to an end value: dashed baseline at the start and a smooth line that draws in. Colour by direction, or split around the start (green above, red below) with a gradient area fill; an end pill callout, a ringed end dot and an end accessory slot.',
    example: `import { ScenarioChart } from '@/components/v2/scenario-chart';

<ScenarioChart
  from={100000}
  points={[101032, 100431, 99227, 96518, 97422, 93210, 94113]}
  to={90000}
  format={inr}
  caption="Imagine ₹1L invested"
  startLabel="A month ago"
  endLabel="Today"
  colorMode="split"
  area
  endDotRing
  endBadge="−10% · ₹90,000"
  endAccessory={<HelpMarker />}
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
      'Several possible paths of a value over time against a dashed baseline, with max / base / min labels. Lines draw in on mount, and selectedId highlights one while the rest fade, so a list of options can drive it. mode="focus" shows every path as a thin grey line (idleColor, idleStrokeWidth) until one is picked, then colours the picked path where it is: gain / loss bands, a line and area split green / red at the base, a low marker and an end marker with % · value pills that move aside near the edges, while the other grey paths fade out. Picking another series morphs the line, area, markers and pills on the UI thread (morphDuration, default 450ms; reduced motion snaps); clearing the pick reverses it. idle="none" keeps the old empty idle state, where the first pick draws in from the left.',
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
/>

// Focus mode: grey paths until a series is picked, then bands, split line, low and end pills.
// Picking another series morphs to it.
<ProjectionChart
  mode="focus"
  series={series}
  selectedId={selected}
  base={100000}
  min={88000}
  max={128000}
  format={inr}
  hint="pick a swing below to see it here"
  startLabel="Today"
  endLabel="1 year"
  upColor="#12B76A"
  downColor="#F04438"
  upTint="#E7F8EF"
  upTextColor="#067647"
  downTint="#FEECEB"
  downTextColor="#B42318"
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
      'Vertical list of steps that tick off one by one: done steps pop a check, the active step spins, pending steps wait in grey. Drive it with current or per-step status, or let interval auto-advance it; regular and compact densities, plus a stepper variant with numbered markers, a connector line and descriptions.',
    example: `import { ProgressChecklist } from '@/components/v2/progress-checklist';

<ProgressChecklist interval={1200} onComplete={() => setDone(true)}>
  <ProgressChecklist.Item>reading your answers</ProgressChecklist.Item>
  <ProgressChecklist.Item>matching options to your style</ProgressChecklist.Item>
  <ProgressChecklist.Item>checking 3 years of history</ProgressChecklist.Item>
</ProgressChecklist>

<ProgressChecklist variant="stepper" current={1}>
  <ProgressChecklist.Item description="Send your link or code to a friend.">Share your invite</ProgressChecklist.Item>
  <ProgressChecklist.Item description="They sign up and start their plan.">They join</ProgressChecklist.Item>
</ProgressChecklist>`,
  },
  'card-selector': {
    files: [{ path: 'components/v2/card-selector.tsx' }, { path: 'components/v2/haptics.ts' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'expo-haptics',
    ],
    description:
      'Row of joined cards to pick one from, each with a title, subtitle and mini bar histogram on a shared scale. The selection slides between cards with an accent bar, tinted background and soft glow. Selection haptic when the selected card changes; haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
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
      'Honeycomb progress visual: the active step glows in a gradient hex tile, finished steps slide left with a check, and complete deals the item tiles into a ring: they orbit clockwise from the left slot as one train, each easing into its own place round the checked centre while the lead makes the full lap (reduced motion jumps straight to the ring). Items swapped in the same render as complete orbit too. Accepts any icon element. Behind it, a honeycomb of soft glassy cells (backgroundTileFill, backgroundTileColor border, backgroundTileShadowColor drop shadow) fades out from the centre for a light tinted page; cells the box edge would cut are left out and the glow overflows the box, so nothing ends in a hard line. backgroundTileColor="transparent" hides the honeycomb.',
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
  'plan-card': {
    files: [
      { path: 'components/v2/plan-card.tsx' },
      { path: 'components/v2/button.tsx' },
      { path: 'components/v2/stat-strip.tsx' },
      { path: 'components/v2/rolling-number.tsx' },
      { path: 'components/v2/text-link.tsx' },
      { path: 'components/v2/haptics.ts' },
      { path: 'components/v2/glass.tsx' },
    ],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-worklets',
      'react-native-reanimated',
      'react-native-svg',
      '@tamagui/lucide-icons-2',
      'expo-haptics',
      'expo-glass-effect',
    ],
    description:
      'Plan or amount option card: big title with a caption, a Select button, a stats row tinted by sign and a footer with meta text and a details link. A recommended state adds an accent border and a badge on the top edge; PlanCard.Group makes a radio group with arrow keys. pressable={false} with onPress makes the card its own button (e.g. open details) with hover and pressed feedback, and role="button" named after the title on web, while Select and Details keep their presses. Brand colours are props: accentColor / accentTint / accentDividerColor, statsTint / statDividerColor, positiveColor / negativeColor, linkColor, buttonColor. Haptics: PlanCard.Group fires a selection haptic when the plan changes; a standalone card\'s Select button fires a light impact. haptics={false} on either opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { PlanCard } from '@/components/v2/plan-card';

<PlanCard.Group value={amount} onValueChange={setAmount} aria-label="Starting amount">
  <PlanCard
    value="10l"
    recommended
    title="₹10L"
    caption="3 strategies"
    stats={[
      { label: 'Avg. Yearly Returns', value: '₹12,00,000', tone: 'positive' },
      { label: 'Annual XIRR', value: '120%', tone: 'positive' },
      { label: 'Max Drawdown', value: '-12%', tone: 'negative' },
    ]}
    meta="5,332 active investors"
    onDetails={openDetails}
  />
</PlanCard.Group>`,
  },
  'target-progress': {
    files: [
      { path: 'components/v2/target-progress.tsx' },
      { path: 'components/v2/progress-bar.tsx' },
    ],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-worklets',
      '@tamagui/lucide-icons-2',
    ],
    description:
      'Grey card showing how far an amount is from a target: target and current rows, an animated bar with captions under both ends, and a bold total still needed. Rupee formatting with Indian grouping by default, a check once the target is met.',
    example: `import { TargetProgress } from '@/components/v2/target-progress';

<TargetProgress
  target={200000}
  current={120000}
  targetLabel="You picked"
  currentLabel="In your account"
  remainingLabel="Add to continue"
/>`,
  },
  'hero-header': {
    files: [{ path: 'components/v2/hero-header.tsx' }, { path: 'components/v2/nav-header.tsx' }, { path: 'components/v2/glass.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-reanimated',
      'react-native-worklets',
      'expo-image',
      'react-native-svg',
      'react-native-safe-area-context',
      '@tamagui/lucide-icons-2',
      'expo-glass-effect',
    ],
    description:
      'Screen hero with a small uppercase eyebrow, large serif title and muted subtitle, over full-width artwork that fades into the page or under a centered illustration. Optional back button, trailing action and top safe-area inset. Liquid Glass on iOS 26+ (expo-glass-effect): the back button keeps its white fill and border under tinted glass and takes the liquid press: it swells under the finger, leans after it while held and springs back on release. glass={false} opts out; GlassProvider enabled={false} from glass.tsx sets the app-wide default. Android, web, iOS before 26 and Reduce Transparency render exactly as before.',
    example: `import { HeroHeader } from '@/components/v2/hero-header';

<HeroHeader
  backdrop={require('./arch.png')}
  onBack={router.back}
  eyebrow="Growth plan"
  title="₹25K Plan"
  subtitle="A mix of 3 strategies backtested over the last 3 years"
/>`,
  },
  'metric': {
    files: [{ path: 'components/v2/metric.tsx' }, { path: 'components/v2/rolling-number.tsx' }, { path: 'components/v2/glass.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-reanimated',
      'react-native-worklets',
      '@tamagui/lucide-icons-2',
      'expo-glass-effect',
    ],
    description:
      'Key number display: small label, big value colored by sign and a change pill or inline delta. Optional header with a tag, value-over-label stats underneath, serif face, dark tone for hero backgrounds and a UI-thread count-up. changeVisible fades the change in or out without remounting (space kept), and changeDelay fades it in after a wait, e.g. once a chart has drawn. rolling rolls the value like an odometer when it changes (via rolling-number), cross-fading the color when the sign flips; with countUp it counts up on mount, then rolls. Liquid Glass on iOS 26+ (expo-glass-effect): the glass change pill keeps its translucent fill and border over clear glass. glass={false} opts out; GlassProvider enabled={false} from glass.tsx sets the app-wide default. Android, web, iOS before 26 and Reduce Transparency render exactly as before.',
    example: `import { Metric } from '@/components/v2/metric';

<Metric
  title="NIFTY 24,500 CE"
  subtitle="Options · NSE · 75 qty"
  trailing={<Metric.Tag>BUY</Metric.Tag>}
  label="Profit so far"
  value={1240}
  signed
  change="+11.6%"
/>

// Rolls to each new value, e.g. on a period switch
<Metric label="Today" value={periodTotal} signed rolling />`,
  },
  'line-chart': {
    files: [{ path: 'components/v2/line-chart.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
      'react-native-worklets',
    ],
    description:
      'Line chart that draws in on the UI thread, then settles on a glowing end dot with a soft pulse. Dotted or gradient area, ringed start marker on a dashed baseline, dashed, dotted or solid comparison lines on the same scale that draw in with the line (LineChart.Swatch draws a matching legend sample), start / end / axis labels, light and dark variants. revealEndLabel fades the end label and value in once the draw-in lands, and solidifyBaseline turns a dashed baseline solid at the same moment.',
    example: `import { LineChart } from '@/components/v2/line-chart';

<LineChart data={values} height={120} />

<LineChart
  data={basket}
  height={172}
  baseline
  startDot
  comparisons={[
    { data: nifty, color: 'color11', strokeWidth: 1.4, dash: 'dashed', label: 'Nifty 50' },
    { data: fd, color: 'color8', dash: 'dotted', label: 'Fixed deposit' },
  ]}
  startLabel="Started with"
  startValue="₹1,00,000"
  endAxisLabel="3 years"
/>

<LineChart
  variant="dark"
  data={balances}
  baseline
  startLabel="Started · 2 sep"
  startValue="₹1,00,000"
  endLabel="Now"
  endValue="+₹4,820 · 4.82%"
/>`,
  },
  'media-card': {
    files: [{ path: 'components/v2/media-card.tsx' }, { path: 'components/v2/glass.tsx' }],
    dependencies: ['tamagui', 'react-native-gesture-handler', 'react-native-worklets', 'expo-image', 'react-native-reanimated', 'react-native-svg', 'expo-glass-effect'],
    description:
      'Pressable grey card with a serif title and subtitle beside a thumbnail with a translucent play button. Image source or any element as the thumbnail, swappable overlay icon and colour, duration badge, and left or right placement. Liquid Glass on iOS 26+ (expo-glass-effect): the default play circle keeps its tinted fill over clear glass, and pressing the card gives it the liquid press: it swells under the finger, leans after it while held and springs back on release. glass={false} opts out; GlassProvider enabled={false} from glass.tsx sets the app-wide default. Android, web, iOS before 26 and Reduce Transparency render exactly as before.',
    example: `import { MediaCard } from '@/components/v2/media-card';

<MediaCard
  title="watch the intro video"
  subtitle="How your portfolio invests"
  thumbnail={require('./video-still.jpg')}
  duration="2:14"
  onPress={openVideo}
/>`,
  },
  'video-sheet': {
    files: [
      { path: 'components/v2/video-sheet.tsx' },
      { path: 'components/v2/sheet.tsx' },
      { path: 'components/v2/button.tsx' },
      { path: 'components/v2/haptics.ts' },
      { path: 'components/v2/glass.tsx' },
    ],
    dependencies: [
      'tamagui',
      'expo-video',
      'expo-image',
      '@tamagui/lucide-icons-2',
      'react-native-reanimated',
      'react-native-worklets',
      'react-native-gesture-handler',
      'react-native-keyboard-controller',
      'react-native-safe-area-context',
      'react-native-svg',
      'expo-haptics',
      'expo-glass-effect',
    ],
    description:
      'Bottom sheet that plays a short video: rounded 16:9 player with a thin, seekable scrub bar, serif title, verified-style caption and a play / pause button. The player loads when the sheet opens, pauses as it closes and is released after. With hideButton, tapping the video plays and pauses and a round play glyph shows while paused. The play button has no haptic (playback control). setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide. Liquid Glass on iOS 26+ (expo-glass-effect): the play glyph and mute button keep their dark translucent fill over clear glass and take the liquid press: it swells under the finger, leans after it while held and springs back on release, and the play button gets the Button glass. glass={false} opts out; GlassProvider enabled={false} from glass.tsx sets the app-wide default. Android, web, iOS before 26 and Reduce Transparency render exactly as before.',
    example: `import { VideoSheet } from '@/components/v2/video-sheet';

<VideoSheet
  open={open}
  onOpenChange={setOpen}
  source="https://example.com/explainer.mp4"
  title="see how your plan works for you"
  caption="Registered research provider"
  captionIconColor="blue10"
  captionColor="blue11"
/>`,
  },
  'sheet': {
    files: [{ path: 'components/v2/sheet.tsx' }, { path: 'components/v2/haptics.ts' }],
    dependencies: [
      'tamagui',
      'expo-image',
      'react-native-reanimated',
      'react-native-worklets',
      'react-native-gesture-handler',
      'react-native-keyboard-controller',
      'react-native-safe-area-context',
      'react-native-svg',
      'expo-haptics',
    ],
    description:
      'Bottom sheet with a grab handle, serif title, scrollable body and pinned footer, plus an optional full-bleed hero that fades into the surface. Animates on the UI thread, drags down to dismiss, rises with the keyboard, traps focus on web, and renders inline for previews. Light impact haptic when a drag passes the dismiss threshold, nothing on open or close; haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { Sheet } from '@/components/v2/sheet';

<Sheet open={open} onOpenChange={setOpen}>
  <Sheet.Header>
    <Sheet.Title>pause everything?</Sheet.Title>
    <Sheet.Description>Plans stop placing new orders.</Sheet.Description>
  </Sheet.Header>
  <Sheet.Footer>
    <Button onPress={pause}>Pause</Button>
    <Button variant="ghost" onPress={() => setOpen(false)}>Keep going</Button>
  </Sheet.Footer>
</Sheet>`,
  },
  'detail-list': {
    files: [{ path: 'components/v2/detail-list.tsx' }],
    dependencies: ['tamagui'],
    description:
      'Label and value rows for summaries, receipts and profiles. Grey card, outlined or plain; inline or stacked layout; captions, tinted highlight rows, trailing Edit actions and a compact receipt density.',
    example: `import { DetailList } from '@/components/v2/detail-list';

<DetailList>
  <DetailList.Item label="Amount" value="₹1,00,000" />
  <DetailList.Item label="Client ID" value="2468753197" />
</DetailList>

<DetailList variant="outline">
  <DetailList.Item highlight="success" label="Brokerage" caption="Zero on every order" value="₹0" />
  <DetailList.Item label="Exchange charge" caption="0.00297% of order value" value="₹8.10" />
</DetailList>`,
  },
  'icon-list': {
    files: [{ path: 'components/v2/icon-list.tsx' }],
    dependencies: ['tamagui', '@tamagui/lucide-icons-2'],
    description:
      'List of points led by an icon, number, check or dot, with wrapping text or a title and description. Plain or circled icons, an uppercase heading, inset dividers and two densities.',
    example: `import { ArrowUpRight, Zap } from '@tamagui/lucide-icons-2';
import { IconList } from '@/components/v2/icon-list';

<IconList heading="You agree that">
  <IconList.Item icon={ArrowUpRight}>Returns aren't guaranteed. you can lose money.</IconList.Item>
  <IconList.Item icon={Zap}>Orders are placed in your account automatically.</IconList.Item>
</IconList>

<IconList marker="number">
  <IconList.Item>You choose whether to act on our research.</IconList.Item>
  <IconList.Item>You can stop the service anytime.</IconList.Item>
</IconList>`,
  },
  'segmented-control': {
    files: [{ path: 'components/v2/segmented-control.tsx' }, { path: 'components/v2/haptics.ts' }, { path: 'components/v2/glass.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-worklets',
      'react-native-gesture-handler',
      'expo-haptics',
      'expo-glass-effect',
    ],
    description:
      'Mutually exclusive options as a grey track with a sliding white thumb, or as separate pills that scroll sideways when they overflow. The track thumb can be dragged like iOS: the segment under it lights up with a tick on each crossing and it selects the nearest on release (vertical moves still scroll a parent). Sizes, icons, disabled options, tab or radio semantics and arrow-key navigation. Selection haptic on change; haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide. Liquid Glass on iOS 26+ (expo-glass-effect): the track thumb keeps its fill and shadow under tinted glass, and while dragged it rises above the labels as a glass-rimmed lens that magnifies the labels sliding through it, then settles back. glass={false} opts out; GlassProvider enabled={false} from glass.tsx sets the app-wide default. Android, web, iOS before 26 and Reduce Transparency render exactly as before.',
    example: `import { SegmentedControl } from '@/components/v2/segmented-control';

<SegmentedControl
  aria-label="Period"
  value={period}
  onValueChange={setPeriod}
  options={[
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ]}
/>`,
  },
  'amount-input': {
    files: [
      { path: 'components/v2/amount-input.tsx' },
      { path: 'components/v2/chip.tsx' },
      { path: 'components/v2/haptics.ts' },
      { path: 'components/v2/glass.tsx' },
    ],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-worklets',
      'react-native-reanimated',
      'expo-haptics',
      '@tamagui/lucide-icons-2',
      'expo-glass-effect',
    ],
    description:
      'Large centred amount with an underline that formats as you type (Indian grouping by default), shrinks to fit, checks a min and max, and offers quick-pick chips that set or add. Types with the system number pad or a bound Numpad. Light impact on keypad input and a warning notification haptic when the amount crosses max; haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { AmountInput } from '@/components/v2/amount-input';

<AmountInput
  value={amount}
  onChangeValue={setAmount}
  min={100}
  presets={[10000, 25000, 50000, 100000]}
/>`,
  },
  'list-group': {
    files: [{ path: 'components/v2/list-group.tsx' }, { path: 'components/v2/button.tsx' }, { path: 'components/v2/haptics.ts' }, { path: 'components/v2/glass.tsx' }],
    dependencies: ['tamagui', 'react-native-gesture-handler', 'react-native-worklets', '@tamagui/lucide-icons-2', 'react-native-reanimated', 'react-native-svg', 'expo-haptics', 'expo-glass-effect'],
    description:
      'Grouped rows with a header, total or link. Leading icons or step markers, subtitles, colored values, small trailing buttons and chevrons; inset, outlined or plain with solid or dashed dividers. Titles can be elements, e.g. text with a chip. Pressable, memoised rows; on plain rows the pressed fill extends 12px past the content with rounded corners. Rows have no haptic; the action button gives a light impact. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { Landmark, User } from '@tamagui/lucide-icons-2';
import { ListGroup } from '@/components/v2/list-group';

<ListGroup title="Account">
  <ListGroup.Item leading={User} title="Personal details" onPress={openDetails} />
  <ListGroup.Item leading={Landmark} title="Bank account" value="Connected" valueTone="muted" onPress={openBank} />
</ListGroup>

<ListGroup variant="outline" emphasis="strong" title="December" titleStyle="caps" headerTrailing="+₹3,300" headerTrailingTone="positive">
  <ListGroup.Item title="Week 2" subtitle="7–11 Dec · 5 orders" value="−₹300" valueTone="negative" />
</ListGroup>`,
  },
  'profile-header': {
    files: [{ path: 'components/v2/profile-header.tsx' }],
    dependencies: ['tamagui', '@tamagui/lucide-icons-2', 'expo-image'],
    description:
      'Avatar, name and a muted status line, with a verified badge, an initials fallback in a colour picked from the name, and a round icon button at the end. A centred layout adds an "Edit photo" link.',
    example: `import { ShieldCheck } from '@tamagui/lucide-icons-2';
import { ProfileHeader } from '@/components/v2/profile-header';

<ProfileHeader
  name="Asha Mehta"
  avatar={{ uri: user.photoUrl }}
  verified
  subtitle="ID verified"
  subtitleIcon={ShieldCheck}
  onActionPress={openSettings}
  actionLabel="Settings"
/>
<ProfileHeader layout="centered" name="Asha Mehta" onAvatarPress={pickPhoto} />`,
  },
  'progress-ring': {
    files: [{ path: 'components/v2/progress-ring.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
    ],
    description:
      'Ring of rounded segments (or one continuous arc) with the finished ones filled, the current one highlighted and a fraction in the middle. Fills on the UI thread when the value changes; light and dark styles.',
    example: `import { ProgressRing } from '@/components/v2/progress-ring';

<ProgressRing variant="dark" total={13} value={3} caption="Counted" />
<ProgressRing segmented={false} total={100} value={68} caption="complete" />`,
  },
  'callout': {
    files: [{ path: 'components/v2/callout.tsx' }, { path: 'components/v2/button.tsx' }, { path: 'components/v2/haptics.ts' }, { path: 'components/v2/glass.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-worklets',
      '@tamagui/lucide-icons-2',
      'react-native-reanimated',
      'react-native-svg',
      'expo-haptics',
      'expo-glass-effect',
    ],
    description:
      'Tinted box for a tip, a notice or a key fact: a card with a full-width action, a banner with a pill action at the end, or a label-and-value row. Five tones, optional dismiss, and opt-in live announcements. Action buttons give a light impact haptic. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { ExternalLink, Gift, Pause, Play } from '@tamagui/lucide-icons-2';
import { Callout } from '@/components/v2/callout';

<Callout
  tone="info"
  icon={Gift}
  title="Earn more free months"
  description="1 month free for every friend who joins."
  action={{ label: 'Invite friends', iconAfter: ExternalLink, onPress: invite }}
/>
<Callout layout="banner" tone="warning" icon={Pause} live description="Investing is paused." action={{ label: 'Resume', icon: Play, onPress: resume }} />
<Callout layout="row" value="₹1,305">Most you can lose</Callout>`,
  },
  'range-track': {
    files: [{ path: 'components/v2/range-track.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
    ],
    description:
      'Start → end track with a label, value and caption under each end. Live draws a dashed line to a pulsing green dot; closed turns it solid. Optional progress marker and footer.',
    example: `import { RangeTrack } from '@/components/v2/range-track';

<RangeTrack
  state="live"
  start={{ label: 'Entry', value: '₹142.40', caption: 'Bought 75 · 11:42 am' }}
  end={{ label: 'Exit', value: 'Live', caption: 'Waiting for target ₹165' }}
  footer={<Button variant="secondary" onPress={exit}>Exit manually</Button>}
/>`,
  },
  'tab-bar': {
    files: [{ path: 'components/v2/tab-bar.tsx' }, { path: 'components/v2/haptics.ts' }],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-safe-area-context',
      'expo-haptics',
    ],
    description:
      'Bottom tab bar with outline icons over small uppercase labels, dot or count badges and safe-area padding. Works on its own or as the tabBar of an expo-router / react-navigation Tabs navigator via TabBar.Navigation (accepts both the expo-router 58 shape, emitter and navigateToTab, and the react-navigation navigation prop). Selection haptic on tab change; haptics={false} opts out. setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { TabBar } from '@/components/v2/tab-bar';

<TabBar
  value={tab}
  onValueChange={setTab}
  items={[
    { value: 'home', label: 'Home', icon: House },
    { value: 'orders', label: 'Orders', icon: List, badge: 2 },
    { value: 'account', label: 'Account', icon: UserRound },
  ]}
/>

// expo-router
<Tabs tabBar={(props) => <TabBar.Navigation {...props} />} />`,
  },
  'shake': {
    files: [{ path: 'components/v2/shake.tsx' }, { path: 'components/v2/haptics.ts' }],
    dependencies: ['react-native-reanimated', 'react-native-worklets', 'expo-haptics'],
    description:
      'Wrapper that wiggles its children to draw the eye or flag an error: rotate or side-to-side bursts on an interval or from a ref, on the UI thread, still under reduced motion. haptics adds a warning notification haptic at each burst (default false, since shakes are often decorative). setHapticsEnabled(false) from haptics.ts silences every v2 haptic app-wide.',
    example: `import { Shake, type ShakeHandle } from '@/components/v2/shake';

<Shake interval={2000}>
  <Gift size={32} />
</Shake>

const shake = useRef<ShakeHandle>(null);
<Shake ref={shake} axis="x" playing={false}>
  <Input value={email} onChangeText={setEmail} />
</Shake>
<Button onPress={() => (valid ? submit() : shake.current?.shake())}>continue</Button>`,
  },
  'rolling-number': {
    files: [{ path: 'components/v2/rolling-number.tsx' }],
    dependencies: ['tamagui', 'react-native-reanimated'],
    description:
      'Odometer-style number. When the value changes only the changed digits roll, staggered from the right: up when it grows, down when it shrinks. Added or removed digits fade while the rest glide (e.g. ₹940 to ₹2,840), and the color cross-fades when the sign flips. Built-in rupee formatting with Indian or western grouping, signed +/− with a real minus, or any string. Takes font size, line height, weight, family (a config font key or raw), letter spacing and color. Runs on the UI thread; instant under reduced motion. Screen readers get the whole value. Used by metric and stat-strip (rolling).',
    example: `import { RollingNumber } from '@/components/v2/rolling-number';

<RollingNumber value={total} signed currency="₹" fontSize={30} fontWeight="600" fontFamily="figtree" />
<RollingNumber value="₹1,04,820" fontSize={17} color="color12" />`,
  },
  'story-viewer': {
    files: [
      { path: 'components/v2/story-viewer.tsx' },
      { path: 'components/v2/button.tsx' },
      { path: 'components/v2/glass.tsx' },
      { path: 'components/v2/haptics.ts' },
    ],
    dependencies: [
      'tamagui',
      'expo-image',
      '@tamagui/lucide-icons-2',
      'react-native-reanimated',
      'react-native-worklets',
      'react-native-gesture-handler',
      'react-native-safe-area-context',
      'react-native-svg',
      'expo-haptics',
      'expo-glass-effect',
    ],
    description:
      'Full-screen, tap-through story of 1..n slides: a full-bleed picture, serif title and body with an optional button and link, under progress bars, a label and a close button. Slides move on after 5s (duration, or durationMs per slide) on a UI-thread timer; the last one waits. Tap the right two thirds for next (closes on the last slide), the left third for previous (restarts the first), press and hold to pause and hide the bars, label and close button. The timer also stops with paused and in the background. Pictures crossfade over 300ms without showing black, and the next one is preloaded. It fills its parent and never claims vertical pans, so put it on a full-screen route with a native swipe to dismiss. Screen readers get Next, Previous and Close actions, the position (2 of 3) and no auto-advance; Reduce Motion cuts instead of fading. Selection haptic on taps; haptics={false} opts out. Liquid Glass on iOS 26+ (expo-glass-effect): clear glass with the liquid press on the close button; glass={false} opts out.',
    example: `import { StoryViewer } from '@/components/v2/story-viewer';

<StoryViewer
  label="Learn · what's a profitable month?"
  slides={[
    { id: '1', image: require('./one.jpg'), title: "what's a profitable month?", body: 'A month that ends in profit.' },
    { id: '2', image: require('./two.jpg'), title: 'no fee in loss months.', actionLabel: 'Got it', linkLabel: "See how it's counted", onLink: openDetails },
  ]}
  onComplete={markAsSeen}
  onClose={router.back}
/>`,
  },
};
