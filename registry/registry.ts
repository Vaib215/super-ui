export type RegistryEntry = {
  files: { path: string; target?: string }[];
  dependencies?: string[];
  /** One-line description of the component. */
  description?: string;
  /** Minimal usage snippet — imports + a single representative example. */
  example?: string;
};

export const REGISTRY: Record<string, RegistryEntry> = {
  input: {
    files: [
      { path: 'components/ui/input.tsx', target: 'components/ui/input.tsx' },
      {
        path: 'components/ui/date-picker-sheet.tsx',
        target: 'components/ui/date-picker-sheet.tsx',
      },
      { path: 'components/ui/sheet.tsx', target: 'components/ui/sheet.tsx' },
    ],
    dependencies: ['tamagui', '@tamagui/input', '@tamagui/lucide-icons-2'],
    description:
      'Text input with size variants, label, error state, and built-in types (email, password, date-picker sheet).',
    example: `import { Input } from '@/components/ui/input';

<Input
  inputSize="small"
  placeholder="you@email.com"
  type="email"
/>`,
  },
  'otp-input': {
    files: [{ path: 'components/ui/otp-input.tsx', target: 'components/ui/otp-input.tsx' }],
    dependencies: ['tamagui', 'react-native-reanimated', '@tamagui/lucide-icons-2'],
    description: 'Per-digit OTP code input with animated focus ring and paste support.',
    example: `import { OtpInput } from '@/components/ui/otp-input';

<OtpInput length={6} onComplete={(code) => console.log(code)} />`,
  },
  button: {
    files: [{ path: 'components/ui/button.tsx', target: 'components/ui/button.tsx' }],
    dependencies: ['tamagui', 'react-native-svg'],
    description:
      'Primary / secondary / link button with size variants and optional leading icon.',
    example: `import { Button } from '@/components/ui/button';
import { Copy } from '@tamagui/lucide-icons-2';

<Button size="small" onPress={() => {}}>Get Started</Button>
<Button size="small" variant="secondary" icon={Copy}>Copy</Button>`,
  },
  checkbox: {
    files: [{ path: 'components/ui/checkbox.tsx', target: 'components/ui/checkbox.tsx' }],
    dependencies: ['tamagui', '@tamagui/lucide-icons-2'],
    description: 'Controlled checkbox with label, size variants, and animated check icon.',
    example: `import { Checkbox } from '@/components/ui/checkbox';

const [checked, setChecked] = useState(true);
<Checkbox size="small" checked={checked} onCheckedChange={setChecked} label="I agree" />`,
  },
  radio: {
    files: [{ path: 'components/ui/radio.tsx', target: 'components/ui/radio.tsx' }],
    dependencies: ['tamagui', '@tamagui/radio-group', '@tamagui/toggle-group'],
    description:
      'Radio group with chip / dot variants and inline or stacked layout.',
    example: `import { Radio } from '@/components/ui/radio';

<Radio
  variant="chip"
  layout="inline"
  value={value}
  onValueChange={setValue}
  options={[{ value: 'a', label: 'Savings' }, { value: 'b', label: 'Current' }]}
/>`,
  },
  switch: {
    files: [{ path: 'components/ui/switch.tsx', target: 'components/ui/switch.tsx' }],
    dependencies: ['tamagui'],
    description:
      'Pill toggle switch with inset-shadow track, sliding white thumb, sizes, and customizable on/off colors.',
    example: `import { Switch } from '@/components/ui/switch';

const [on, setOn] = useState(true);
<Switch checked={on} onCheckedChange={setOn} label="Notifications" />`,
  },
  tabs: {
    files: [{ path: 'components/ui/tabs.tsx', target: 'components/ui/tabs.tsx' }],
    dependencies: ['tamagui', 'react-native-reanimated'],
    description:
      'Pill-style segmented control with an animated indicator that slides between tabs. Sizes, full-width, and disabled states supported.',
    example: `import { Tabs } from '@/components/ui/tabs';

const [mode, setMode] = useState<'back' | 'forward'>('forward');
<Tabs
  value={mode}
  onValueChange={setMode}
  options={[
    { value: 'back', label: 'Backtesting' },
    { value: 'forward', label: 'Forward Testing (1st July)' },
  ]}
/>`,
  },
  sheet: {
    files: [{ path: 'components/ui/sheet.tsx', target: 'components/ui/sheet.tsx' }],
    dependencies: ['tamagui', '@tamagui/lucide-icons-2'],
    description:
      'Bottom sheet modal with snap points, title/description header, and dismiss handle.',
    example: `import { Sheet } from '@/components/ui/sheet';

<Sheet
  open={open}
  onOpenChange={setOpen}
  title="Select app"
  snapPoints={[50]}
>
  <YStack px="4" gap="2">{/* content */}</YStack>
</Sheet>`,
  },
  'auto-progress-button': {
    files: [
      {
        path: 'components/ui/auto-progress-button.tsx',
        target: 'components/ui/auto-progress-button.tsx',
      },
    ],
    dependencies: ['tamagui', 'react-native-reanimated', '@tamagui/lucide-icons-2'],
    description:
      'Button that auto-fires after a timed progress fill — use for soft confirmations the user can cancel.',
    example: `import { AutoProgressButton } from '@/components/ui/auto-progress-button';

<AutoProgressButton
  duration={4000}
  onPress={() => continueFlow()}
  onCancelPress={() => abortFlow()}
>
  Continue
</AutoProgressButton>`,
  },
  signature: {
    files: [{ path: 'components/ui/signature.tsx', target: 'components/ui/signature.tsx' }],
    dependencies: ['tamagui', 'expo-drawpad', 'react-native-reanimated'],
    description:
      'Signature pad that exports SVG. Imperative ref for clear / getSVG.',
    example: `import { Signature, type SignatureHandle } from '@/components/ui/signature';

const sigRef = useRef<SignatureHandle>(null);
<Signature ref={sigRef} height={140} />
// Later: const svg = await sigRef.current?.getSVG();`,
  },
  numpad: {
    files: [{ path: 'components/ui/numpad.tsx', target: 'components/ui/numpad.tsx' }],
    dependencies: ['tamagui', 'react-native-keyboard-controller', '@tamagui/lucide-icons-2'],
    description:
      'On-screen numeric keypad for PIN / amount entry. Emits per-digit and backspace events.',
    example: `import { Numpad } from '@/components/ui/numpad';

<Numpad
  onKeyPress={(d) => setValue((v) => (v + d).slice(0, 6))}
  onBackspace={() => setValue((v) => v.slice(0, -1))}
/>`,
  },
  badge: {
    files: [{ path: 'components/ui/badge.tsx', target: 'components/ui/badge.tsx' }],
    dependencies: ['tamagui'],
    description: 'Small pill label for status / category. Size and tone variants.',
    example: `import { Badge } from '@/components/ui/badge';

<Badge size="small">Recommended</Badge>`,
  },
  'circular-text': {
    files: [
      {
        path: 'components/ui/circular-text.tsx',
        target: 'components/ui/circular-text.tsx',
      },
    ],
    dependencies: ['tamagui', 'react-native-svg', 'react-native-reanimated'],
    description:
      'Text laid out along a circular SVG path, with optional continuous spin.',
    example: `import { CircularText } from '@/components/ui/circular-text';

<CircularText
  text="  •  CIRCULAR TEXT  •  CIRCULAR TEXT"
  size={180}
  fontSize={15}
  spinDuration={6000}
/>`,
  },
  avatar: {
    files: [
      { path: 'components/ui/avatar.tsx', target: 'components/ui/avatar.tsx' },
      { path: 'components/ui/image.tsx', target: 'components/ui/image.tsx' },
    ],
    dependencies: ['tamagui', 'expo-image'],
    description:
      'Circular avatar with image + fallback subcomponents. Fallback shows while loading or on error.',
    example: `import { Avatar } from '@/components/ui/avatar';

<Avatar size={48}>
  <Avatar.Image source={{ uri: 'https://i.pravatar.cc/160?img=12' }} />
  <Avatar.Fallback>AB</Avatar.Fallback>
</Avatar>`,
  },
  'menu-list': {
    files: [{ path: 'components/ui/menu-list.tsx', target: 'components/ui/menu-list.tsx' }],
    dependencies: ['tamagui', 'react-native-svg'],
    description:
      'iOS-style settings list of pressable rows with chevrons. Supports per-row icons and trailing content.',
    example: `import { MenuList } from '@/components/ui/menu-list';

<MenuList
  items={[
    { id: 'profile', label: 'Profile' },
    { id: 'billing', label: 'Billing' },
  ]}
/>`,
  },
  accordion: {
    files: [{ path: 'components/ui/accordion.tsx', target: 'components/ui/accordion.tsx' }],
    dependencies: ['tamagui', 'react-native-reanimated', 'react-native-svg'],
    description:
      'Grouped list of expandable rows. Single or multiple open at a time, with a spring-animated chevron and height transition.',
    example: `import { Accordion } from '@/components/ui/accordion';

<Accordion
  items={[
    { id: 'what', label: 'What is Algos?', content: 'Pre-built trading strategies.' },
    { id: 'who', label: 'Who is Algos for?', content: 'Anyone who wants to automate trading.' },
  ]}
/>`,
  },
  stepper: {
    files: [{ path: 'components/ui/stepper.tsx', target: 'components/ui/stepper.tsx' }],
    dependencies: ['tamagui', 'expo-router', 'react-native-svg'],
    description:
      'Route-driven stepper. Horizontal mode is a thin animated progress bar (supports nested sub-steps); vertical mode renders each step as a row with a title, icon, and active-row pill highlight.',
    example: `import { Stepper } from '@/components/ui/stepper';

<Stepper
  steps={['intro', { setup: ['email', 'password', 'verify'] }, 'finish']}
  pathname="/setup/password"
/>

<Stepper
  orientation="vertical"
  steps={['pan', 'aadhaar', 'bank', 'review']}
  titles={['Confirm PAN', 'Verify Aadhaar', 'Link bank', 'Review & submit']}
  pathname="/aadhaar"
/>`,
  },
  typography: {
    files: [
      { path: 'components/ui/typography.tsx', target: 'components/ui/typography.tsx' },
    ],
    dependencies: ['tamagui', '@expo-google-fonts/pt-serif', 'expo-font'],
    description:
      'Heading + body text components (H1, P, Small, …) using Inter + PT Serif font stack.',
    example: `import { H1, P, Small } from '@/components/ui/typography';

<H1>Heading</H1>
<P>Body paragraph in Inter.</P>
<Small>Small caption text.</Small>`,
  },
  timeline: {
    files: [{ path: 'components/ui/timeline.tsx', target: 'components/ui/timeline.tsx' }],
    dependencies: ['tamagui', '@tamagui/lucide-icons-2'],
    description:
      'Vertical timeline with circular markers and connector lines. Every part (marker, connector, content, title, description) accepts full Tamagui props for customization.',
    example: `import { Timeline } from '@/components/ui/timeline';
import { Check } from '@tamagui/lucide-icons-2';

<Timeline>
  <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
    <Timeline.Title>Request Received</Timeline.Title>
    <Timeline.Description>04 Jun 2026, 10:16AM</Timeline.Description>
  </Timeline.Item>
  <Timeline.Item marker={<Check size={14} color="white" strokeWidth={3} />}>
    <Timeline.Title>Order Executed</Timeline.Title>
    <Timeline.Description>04 Jun 2026, 10:16AM</Timeline.Description>
  </Timeline.Item>
</Timeline>`,
  },
  'algo-card': {
    files: [
      { path: 'components/algo-card.tsx', target: 'components/algo-card.tsx' },
      { path: 'components/ui/badge.tsx', target: 'components/ui/badge.tsx' },
      { path: 'components/ui/icon.tsx', target: 'components/ui/icon.tsx' },
      { path: 'components/ui/image.tsx', target: 'components/ui/image.tsx' },
      { path: 'components/ui/pulse-blink.tsx', target: 'components/ui/pulse-blink.tsx' },
      { path: 'components/ui/typography.tsx', target: 'components/ui/typography.tsx' },
    ],
    dependencies: [
      'tamagui',
      'expo-image',
      'expo-router',
      'react-native-reanimated',
      'react-native-svg',
      '@hugeicons/react-native',
      '@hugeicons/core-free-icons',
      '@tamagui/lucide-icons-2',
    ],
    description:
      'Trading strategy summary card with title, category badge, left-side image, stat rows, and a corner arrow action.',
    example: `import { AlgoCard } from '@/components/algo-card';

<AlgoCard
  title="Curvature Curve Spread Strategy"
  category="Option Buying"
  stats={[
    { label: 'ROI(3m)', value: '18.75%' },
    { label: 'Capital Required', value: '₹40,000' },
    { label: 'Calmar Ratio', value: '0.375' },
  ]}
  onArrowPress={() => {}}
/>`,
  },
  table: {
    files: [{ path: 'components/ui/table.tsx', target: 'components/ui/table.tsx' }],
    dependencies: ['tamagui'],
    description:
      'Compound table primitive — container, header, body, footer, rows, and cells. Every part takes full Tamagui props for customization.',
    example: `import { Table } from '@/components/ui/table';

<Table>
  <Table.Header>
    <Table.Row>
      <Table.HeaderCell>Price per share</Table.HeaderCell>
      <Table.HeaderCell align="right">Total</Table.HeaderCell>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    <Table.Row>
      <Table.Cell>₹1302.60</Table.Cell>
      <Table.Cell align="right">₹15,63,120.00</Table.Cell>
    </Table.Row>
  </Table.Body>
  <Table.Footer>
    <Table.Row>
      <Table.Cell bold>Total</Table.Cell>
      <Table.Cell align="right" bold>₹15,63,120.00</Table.Cell>
    </Table.Row>
  </Table.Footer>
</Table>`,
  },
  graph: {
    files: [
      { path: 'components/ui/graph.tsx', target: 'components/ui/graph.tsx' },
      { path: 'components/ui/radio.tsx', target: 'components/ui/radio.tsx' },
      { path: 'hooks/use-ui.tsx', target: 'hooks/use-ui.tsx' },
    ],
    dependencies: [
      'tamagui',
      '@tamagui/constants',
      'react-native-reanimated',
      'react-native-svg',
      'dayjs',
    ],
    description:
      'Line graph with scrubbable tooltip (drag on mobile, hover on desktop), worst-duration band, animated path redraw on duration change, and chip radio for duration toggling.',
    example: `import { Graph } from '@/components/ui/graph';

<Graph
  values={[
    { date: '2026-01-11', value: 1820 },
    { date: '2026-02-21', value: 1740 },
    { date: '2026-03-23', value: 1880 },
    { date: '2026-04-01', value: 1978.70 },
    { date: '2026-05-24', value: 2040 },
  ]}
  worstRange={{ from: '2026-02-04', to: '2026-02-21' }}
/>`,
  },
  'bar-graph': {
    files: [
      { path: 'components/ui/bar-graph.tsx', target: 'components/ui/bar-graph.tsx' },
      { path: 'components/ui/radio.tsx', target: 'components/ui/radio.tsx' },
      { path: 'components/ui/typography.tsx', target: 'components/ui/typography.tsx' },
      { path: 'hooks/use-ui.tsx', target: 'hooks/use-ui.tsx' },
    ],
    dependencies: [
      'tamagui',
      '@tamagui/lucide-icons-2',
      'react-native-svg',
      'dayjs',
    ],
    description:
      'Monthly payout timeline with tappable bars, Super Month highlight, Max Recovery band, footer stats row, and 1Y / 3Y / Max duration filter.',
    example: `import { BarGraph } from '@/components/ui/bar-graph';

<BarGraph
  values={[
    { date: '2025-01-01', value: 7200 },
    { date: '2025-02-01', value: 8100 },
    { date: '2025-03-01', value: 6300 },
    { date: '2025-04-01', value: 9400 },
    { date: '2025-05-01', value: 23000 },
  ]}
  superMonth={{ date: '2026-06-01', value: 40000 }}
  recoveryRange={{ from: '2022-03-01', to: '2022-05-01', label: '2 M' }}
  averagePayout={7000}
  payoutMonths={{ current: 42, total: 66 }}
  defaultSelectedDate="2025-05-01"
/>`,
  },
  'cumulative-graph': {
    files: [
      {
        path: 'components/ui/cumulative-graph.tsx',
        target: 'components/ui/cumulative-graph.tsx',
      },
      { path: 'components/ui/radio.tsx', target: 'components/ui/radio.tsx' },
    ],
    dependencies: [
      'tamagui',
      'react-native-reanimated',
      'react-native-svg',
      'dayjs',
    ],
    description:
      'Bordered cumulative-performance line chart with dashed gridlines, right-side y-tick labels, monthly x-axis labels, animated path redraw, and a chip duration selector.',
    example: `import { CumulativeGraph } from '@/components/ui/cumulative-graph';

<CumulativeGraph
  values={[
    { date: '2026-01-01', value: 480 },
    { date: '2026-02-01', value: 520 },
    { date: '2026-03-01', value: 610 },
    { date: '2026-04-01', value: 700 },
    { date: '2026-05-01', value: 780 },
  ]}
/>`,
  },
  'pulse-blink': {
    files: [
      { path: 'components/ui/pulse-blink.tsx', target: 'components/ui/pulse-blink.tsx' },
    ],
    dependencies: ['tamagui', 'react-native-reanimated'],
    description:
      'Wrapper that fades its children in and out on a loop. Handy for live indicators, recording dots, or status highlights.',
    example: `import { PulseBlink } from '@/components/ui/pulse-blink';
import { View } from 'tamagui';

<PulseBlink>
  <View w={8} h={8} br={4} backgroundColor="red11" />
</PulseBlink>`,
  },
  'sliding-number': {
    files: [
      {
        path: 'components/ui/sliding-number.tsx',
        target: 'components/ui/sliding-number.tsx',
      },
    ],
    dependencies: ['tamagui', 'react-native-reanimated'],
    description:
      'Digit-by-digit ticker: only characters that change slide, staggered across positions. Supports prefix/suffix, custom formatter, auto slide direction based on numeric delta, and per-character duration + stagger tuning.',
    example: `import { SlidingNumber } from '@/components/ui/sliding-number';

const money = (v: number) =>
  v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

<SlidingNumber
  value={476.78}
  prefix="+$"
  format={money}
  fontSize={34}
  color="green11"
/>`,
  },
  'calendar-graph': {
    files: [
      {
        path: 'components/ui/calendar-graph.tsx',
        target: 'components/ui/calendar-graph.tsx',
      },
    ],
    dependencies: ['tamagui', 'dayjs'],
    description:
      'Monthly trade calendar that colors each day by P&L outcome (profit / loss / no trades), with selectable days and rows of 7 or 14 days.',
    example: `import { CalendarGraph } from '@/components/ui/calendar-graph';

<CalendarGraph
  month="2026-03"
  columnsPerRow={7}
  defaultSelectedDate="2026-03-19"
  values={[
    { date: '2026-03-02', pnl: 1200 },
    { date: '2026-03-11', pnl: -510 },
    { date: '2026-03-19', pnl: 1100 },
  ]}
/>`,
  },
  'pill-graph': {
    files: [
      { path: 'components/ui/pill-graph.tsx', target: 'components/ui/pill-graph.tsx' },
    ],
    dependencies: ['tamagui'],
    description:
      'Horizontally scrollable pill chart — green pills for positive values above the baseline, pink for negative below. Tap to activate. Starts scrolled to the right edge by default.',
    example: `import { PillGraph } from '@/components/ui/pill-graph';

<PillGraph
  values={[
    { id: 'p1', value: 0.6 },
    { id: 'p2', value: -0.4 },
    { id: 'p3', value: 0.9 },
    { id: 'p4', value: -0.7 },
    { id: 'p5', value: 0.3 },
  ]}
  defaultSelectedId="p3"
  onSelect={(v) => console.log(v.id)}
/>`,
  },
};
