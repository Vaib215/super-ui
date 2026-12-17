import { ArrowUpRight, Check, Copy } from '@tamagui/lucide-icons-2';
import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack, useMedia } from 'tamagui';

import { AlgoCard } from '@/components/algo-card';
import { Accordion } from '@/components/ui/accordion';
import { BarGraph, type BarGraphValue } from '@/components/ui/bar-graph';
import {
  CalendarGraph,
  type CalendarGraphValue,
} from '@/components/ui/calendar-graph';
import {
  CumulativeGraph,
  type CumulativeGraphValue,
} from '@/components/ui/cumulative-graph';
import { Graph, type GraphValue } from '@/components/ui/graph';
import { PillGraph, type PillGraphValue } from '@/components/ui/pill-graph';
import { AutoProgressButton } from '@/components/ui/auto-progress-button';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CircularText } from '@/components/ui/circular-text';
import { Input } from '@/components/ui/input';
import { InstallCommand } from '@/components/ui/install-command';
import { MenuList } from '@/components/ui/menu-list';
import { OtpInput } from '@/components/ui/otp-input';
import { PulseBlink } from '@/components/ui/pulse-blink';
import { Radio } from '@/components/ui/radio';
import { Numpad } from '@/components/ui/numpad';
import { Sheet } from '@/components/ui/sheet';
import { Signature, type SignatureHandle } from '@/components/ui/signature';
import { SlidingNumber } from '@/components/ui/sliding-number';
import { Stepper } from '@/components/ui/stepper';
import { Switch } from '@/components/ui/switch';
import { Table } from '@/components/ui/table';
import { Tabs } from '@/components/ui/tabs';
import { Timeline } from '@/components/ui/timeline';
import { H1, P, Small } from '@/components/ui/typography';
import { V2List } from '@/components/v2-list';
import { REGISTRY_V2 } from '@/registry/registry.v2';

type InstallTab = 'devs' | 'agents';

function InstallTabs({ origin, addUrl }: { origin: string; addUrl: string }) {
  const [tab, setTab] = useState<InstallTab>('devs');

  return (
    <YStack gap="3" marginBottom="5">
      <XStack
        alignSelf="flex-start"
        borderWidth={1}
        borderColor="color6"
        borderRadius="3"
        overflow="hidden"
        backgroundColor="color2"
      >
        <TabPill active={tab === 'devs'} onPress={() => setTab('devs')} label="For Devs" />
        <TabPill
          active={tab === 'agents'}
          onPress={() => setTab('agents')}
          label="For Agents"
        />
      </XStack>

      {tab === 'devs' ? (
        <YStack gap="2">
          <Text fontSize={13} color="color11">
            Pick components interactively:
          </Text>
          <InstallCommand command={`curl -fsSL ${addUrl} | sh`} />
          <Text fontSize={12} color="color10">
            Or pass names directly:{' '}
            <Text fontFamily="mono" color="color11">
              {`curl -fsSL ${addUrl} | sh -s button input`}
            </Text>
          </Text>
        </YStack>
      ) : (
        <YStack gap="2">
          <Text fontSize={13} color="color11">
            Install the skill into your project — works with any agent that reads the
            Anthropic Skills format:
          </Text>
          <InstallCommand command={`npx skills add ${origin}`} />
          <Text fontSize={12} color="color10">
            Uses{' '}
            <Text fontFamily="mono" color="color11">
              vercel-labs/skills
            </Text>
            . Discovers the SKILL.md via{' '}
            <Text fontFamily="mono" color="color11">
              /.well-known/agent-skills/index.json
            </Text>{' '}
            and writes it to your skills directory.
          </Text>
        </YStack>
      )}
    </YStack>
  );
}

function TabPill({
  active,
  onPress,
  label,
}: {
  active: boolean;
  onPress: () => void;
  label: string;
}) {
  return (
    <View
      onPress={onPress}
      paddingHorizontal="3"
      paddingVertical="2"
      backgroundColor={`${active ? "color4" : "transparent"} hover:${active ? "color4" : "color3"}`}
      cursor="pointer"
    >
      <Text
        fontSize={13}
        fontWeight={active ? '600' : '500'}
        color={`${active ? "color12" : "color10"}`}
      >
        {label}
      </Text>
    </View>
  );
}

type Section = {
  slug: string;
  title: string;
  preview: () => React.ReactElement;
};

const sections: Section[] = [
  {
    slug: 'input',
    title: 'Input',
    preview: () => <Input inputSize="small" placeholder="you@email.com" type="email" />,
  },
  {
    slug: 'otp-input',
    title: 'OTP Input',
    preview: () => <OtpInput length={4} size={18} gap={18} defaultValue="42" />,
  },
  {
    slug: 'button',
    title: 'Button',
    preview: () => (
      <YStack gap="2" ai="center">
        <Button size="small">Get Started</Button>
        <Button size="small" variant="secondary" icon={Copy}>
          Copy Email
        </Button>
      </YStack>
    ),
  },
  {
    slug: 'checkbox',
    title: 'Checkbox',
    preview: () => <CheckboxPreview />,
  },
  {
    slug: 'radio',
    title: 'Radio',
    preview: () => <RadioPreview />,
  },
  {
    slug: 'switch',
    title: 'Switch',
    preview: () => <SwitchPreview />,
  },
  {
    slug: 'sheet',
    title: 'Sheet',
    preview: () => <SheetPreview />,
  },
  {
    slug: 'tabs',
    title: 'Tabs',
    preview: () => (
      <Tabs
        size="small"
        options={[
          { value: 'back', label: 'Backtesting' },
          { value: 'forward', label: 'Forward Testing' },
        ]}
      />
    ),
  },
  {
    slug: 'auto-progress-button',
    title: 'Auto Progress Button',
    preview: () => <AutoProgressButtonPreview />,
  },
  {
    slug: 'signature',
    title: 'Signature',
    preview: () => <SignaturePreview />,
  },
  {
    slug: 'numpad',
    title: 'Numpad',
    preview: () => <NumpadPreview />,
  },
  {
    slug: 'stepper',
    title: 'Stepper',
    preview: () => (
      <YStack width="100%" maxWidth={240} gap="3">
        <Stepper
          steps={['account', { profile: ['name', 'avatar'] }, 'done']}
          pathname="/profile/name"
        />
        <Stepper
          steps={['intro', { setup: ['email', 'password', 'verify'] }, 'finish']}
          pathname="/setup/password"
        />
      </YStack>
    ),
  },
  {
    slug: 'menu-list',
    title: 'Menu List',
    preview: () => (
      <View width="100%" maxWidth={240}>
        <MenuList
          items={[
            { id: 'profile', label: 'Profile' },
            { id: 'billing', label: 'Billing' },
            { id: 'team', label: 'Team' },
          ]}
        />
      </View>
    ),
  },
  {
    slug: 'accordion',
    title: 'Accordion',
    preview: () => (
      <View width="100%" maxWidth={240}>
        <Accordion
          defaultValue={['what']}
          items={[
            { id: 'what', label: 'What is Algos?', content: 'Pre-built strategies.' },
            { id: 'who', label: 'Who is Algos for?', content: 'Anyone trading.' },
          ]}
        />
      </View>
    ),
  },
  {
    slug: 'typography',
    title: 'Typography',
    preview: () => (
      <YStack gap="2" maxWidth={220} ai="flex-start">
        <H1>Heading</H1>
        <P>Body paragraph in Inter.</P>
        <Small>Small caption text.</Small>
      </YStack>
    ),
  },
  {
    slug: 'avatar',
    title: 'Avatar',
    preview: () => (
      <XStack gap="2" ai="center">
        <Avatar size={40}>
          <Avatar.Image source={{ uri: 'https://i.pravatar.cc/120?img=12' }} />
          <Avatar.Fallback>AB</Avatar.Fallback>
        </Avatar>
        <Avatar size={40}>
          <Avatar.Image source={{ uri: 'https://i.pravatar.cc/120?img=47' }} />
          <Avatar.Fallback>CD</Avatar.Fallback>
        </Avatar>
        <Avatar size={40}>
          <Avatar.Fallback>EF</Avatar.Fallback>
        </Avatar>
      </XStack>
    ),
  },
  {
    slug: 'pulse-blink',
    title: 'Pulse Blink',
    preview: () => (
      <XStack gap="2" ai="center">
        <PulseBlink>
          <View w={8} h={8} backgroundColor="red11" br={4} />
        </PulseBlink>
        <Text fontSize={13} color="color11">
          Live
        </Text>
      </XStack>
    ),
  },
  {
    slug: 'sliding-number',
    title: 'Sliding Number',
    preview: () => <SlidingNumberPreview />,
  },
  {
    slug: 'circular-text',
    title: 'Circular Text',
    preview: () => (
      <CircularText
        text="  •  CIRCULAR TEXT  •  CIRCULAR TEXT"
        size={120}
        fontSize={11}
        color="#111"
        spinDuration={8000}
      />
    ),
  },
  {
    slug: 'table',
    title: 'Table',
    preview: () => (
      <View width="100%" maxWidth={260}>
        <Table>
          <Table.Header>
            <Table.Row paddingVertical="2">
              <Table.HeaderCell textProps={{ fontSize: 11 }}>Price</Table.HeaderCell>
              <Table.HeaderCell align="right" textProps={{ fontSize: 11 }}>
                Share
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row paddingVertical="2">
              <Table.Cell textProps={{ fontSize: 12 }}>₹1302.60</Table.Cell>
              <Table.Cell align="right" textProps={{ fontSize: 12 }}>
                1200
              </Table.Cell>
            </Table.Row>
          </Table.Body>
          <Table.Footer>
            <Table.Row paddingVertical="2">
              <Table.Cell bold textProps={{ fontSize: 12 }}>
                Total
              </Table.Cell>
              <Table.Cell align="right" bold textProps={{ fontSize: 12 }}>
                1200
              </Table.Cell>
            </Table.Row>
          </Table.Footer>
        </Table>
      </View>
    ),
  },
  {
    slug: 'timeline',
    title: 'Timeline',
    preview: () => (
      <View width="100%" maxWidth={220}>
        <Timeline>
          <Timeline.Item
            markerSize={18}
            marker={<Check size={10} color="white" strokeWidth={3} />}
            contentPadding="3"
          >
            <Timeline.Title>Placed</Timeline.Title>
            <Timeline.Description>10:16 AM</Timeline.Description>
          </Timeline.Item>
          <Timeline.Item
            markerSize={18}
            marker={<Check size={10} color="white" strokeWidth={3} />}
            contentPadding="3"
          >
            <Timeline.Title>Confirmed</Timeline.Title>
            <Timeline.Description>10:17 AM</Timeline.Description>
          </Timeline.Item>
          <Timeline.Item
            markerSize={18}
            marker={<Check size={10} color="white" strokeWidth={3} />}
          >
            <Timeline.Title>Executed</Timeline.Title>
            <Timeline.Description>10:20 AM</Timeline.Description>
          </Timeline.Item>
        </Timeline>
      </View>
    ),
  },
  {
    slug: 'badge',
    title: 'Badge',
    preview: () => (
      <YStack gap="2" maxWidth={220} ai="flex-start">
        <Text fontSize={14} fontWeight="600" color="color12">
          Biometric auth
        </Text>
        <Text fontSize={11} color="color10" numberOfLines={2}>
          Skip PIN on every login
        </Text>
        <Badge size="small">Recommended</Badge>
      </YStack>
    ),
  },
  {
    slug: 'algo-card',
    title: 'Algo Card',
    preview: () => (
      <View width="100%" maxWidth={260}>
        <AlgoCard
          title="Curvature Curve Spread"
          category="Option Buying"
          stats={[
            { label: 'ROI(3m)', value: '18.75%' },
            { label: 'Capital', value: '₹40,000' },
            { label: 'Calmar', value: '0.375' },
          ]}
          onArrowPress={() => {}}
          padding="3"
          gap="3"
        />
      </View>
    ),
  },
  {
    slug: 'graph',
    title: 'Graph',
    preview: () => (
      <View width="100%" maxWidth={260}>
        <Graph
          values={GRAPH_PREVIEW_VALUES}
          worstRange={{ from: '2026-02-04', to: '2026-02-21' }}
          height={120}
        />
      </View>
    ),
  },
  {
    slug: 'bar-graph',
    title: 'Bar Graph',
    preview: () => (
      <View width="100%" maxWidth={260}>
        <BarGraph
          values={BAR_GRAPH_PREVIEW_VALUES}
          superMonth={{ date: '2026-06-01', value: 38000, label: 'Super' }}
          recoveryRange={{ from: '2022-03-01', to: '2022-05-01', label: '2 M' }}
          averagePayout={7000}
          payoutMonths={{ current: 42, total: 66 }}
          defaultSelectedDate="2025-05-01"
          height={110}
          instruction={undefined}
          footnote={undefined}
        />
      </View>
    ),
  },
  {
    slug: 'cumulative-graph',
    title: 'Cumulative Graph',
    preview: () => (
      <View width="100%" maxWidth={260}>
        <CumulativeGraph
          values={CUMULATIVE_GRAPH_PREVIEW_VALUES}
          height={110}
          padding="3"
          gap="2"
        />
      </View>
    ),
  },
  {
    slug: 'calendar-graph',
    title: 'Calendar Graph',
    preview: () => (
      <View width="100%" maxWidth={260}>
        <CalendarGraph
          values={CALENDAR_GRAPH_PREVIEW_VALUES}
          month="2026-03"
          defaultSelectedDate="2026-03-19"
          px="3"
          py="3"
          gap="2"
        />
      </View>
    ),
  },
  {
    slug: 'pill-graph',
    title: 'Pill Graph',
    preview: () => (
      <View width="100%" maxWidth={260}>
        <PillGraph
          values={PILL_GRAPH_PREVIEW_VALUES}
          defaultSelectedId="p18"
          height={90}
        />
      </View>
    ),
  },
];

const GRAPH_PREVIEW_VALUES: GraphValue[] = (() => {
  const start = new Date('2026-01-11').getTime();
  const end = new Date('2026-05-24').getTime();
  const days = Math.round((end - start) / 86_400_000);
  const series: GraphValue[] = [];
  for (let i = 0; i <= days; i += 2) {
    const t = i / days;
    const trend = 1820 + t * 220;
    const noise = Math.sin(i * 0.45) * 28 + Math.sin(i * 0.21) * 18;
    const dip = i > 22 && i < 38 ? -(38 - i) * 4.2 : 0;
    const value = Math.max(1680, trend + noise + dip);
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    series.push({ date, value: Number(value.toFixed(2)) });
  }
  return series;
})();

const BAR_GRAPH_PREVIEW_VALUES: BarGraphValue[] = (() => {
  const series: BarGraphValue[] = [];
  for (let i = 0; i < 72; i++) {
    const date = new Date(2020, i, 1);
    const yearIdx = date.getFullYear() - 2020;
    const monthIdx = date.getMonth();
    const sine = Math.sin(i * 0.65) * 4500;
    const cosine = Math.cos(i * 0.32) * 2200;
    const yearWave = Math.sin(yearIdx * 0.9) * 3000;
    const monthWave = (monthIdx % 5) * 800;
    let value = 7000 + sine + cosine + yearWave + monthWave;
    if (yearIdx === 2 && monthIdx >= 2 && monthIdx <= 4) value *= 0.05;
    if (yearIdx === 3) value *= 0.55;
    if (yearIdx === 4) value *= 0.45;
    if (yearIdx === 5) value *= 1.4;
    value = Math.max(value, 0);
    if (value < 500) continue;
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
    series.push({ date: iso, value: Math.round(value) });
  }
  return series;
})();

const CALENDAR_GRAPH_PREVIEW_VALUES: CalendarGraphValue[] = [
  { date: '2026-03-02', pnl: 1200 },
  { date: '2026-03-04', pnl: 880 },
  { date: '2026-03-05', pnl: 420 },
  { date: '2026-03-08', pnl: 1450 },
  { date: '2026-03-10', pnl: 320 },
  { date: '2026-03-11', pnl: -510 },
  { date: '2026-03-12', pnl: 980 },
  { date: '2026-03-16', pnl: 760 },
  { date: '2026-03-17', pnl: -340 },
  { date: '2026-03-19', pnl: 1100 },
];

const PILL_GRAPH_PREVIEW_VALUES: PillGraphValue[] = (() => {
  const series: PillGraphValue[] = [];
  let x = 11;
  for (let i = 0; i < 32; i++) {
    x = (x * 9301 + 49297) % 233280;
    const rand = x / 233280;
    const sign = rand > 0.5 ? 1 : -1;
    const magnitude = 0.2 + Math.abs(Math.sin(i * 0.7 + 3)) * 0.9;
    series.push({ id: `p${i}`, value: sign * magnitude });
  }
  return series;
})();

const CUMULATIVE_GRAPH_PREVIEW_VALUES: CumulativeGraphValue[] = (() => {
  const start = new Date('2026-01-01').getTime();
  const end = new Date('2026-05-30').getTime();
  const days = Math.round((end - start) / 86_400_000);
  const series: CumulativeGraphValue[] = [];
  for (let i = 0; i <= days; i += 2) {
    const t = i / days;
    const trend = 480 + t * 280;
    const noise = Math.sin(i * 0.32) * 18 + Math.cos(i * 0.18) * 12;
    const value = Math.max(470, trend + noise);
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    series.push({ date, value: Number(value.toFixed(2)) });
  }
  return series;
})();

function NumpadPreview() {
  const [value, setValue] = useState('');
  return (
    <YStack width="100%" maxWidth={220} gap="2">
      <View
        height={28}
        borderRadius="3"
        backgroundColor="color2"
        borderWidth={1}
        borderColor="color5"
        ai="center"
        jc="center"
      >
        <Text fontSize={14} fontWeight="500" color="color12" letterSpacing={1.5}>
          {value || '—'}
        </Text>
      </View>
      <Numpad
        digitSize={18}
        keyHeight={32}
        onKeyPress={(d) => setValue((v) => (v + d).slice(0, 6))}
        onBackspace={() => setValue((v) => v.slice(0, -1))}
      />
    </YStack>
  );
}

function SignaturePreview() {
  const sigRef = useRef<SignatureHandle>(null);
  return (
    <YStack width="100%" maxWidth={280} gap="2">
      <Signature ref={sigRef} height={140} />
      <XStack gap="2" jc="center">
        <Button size="small" variant="secondary" onPress={() => sigRef.current?.clear()}>
          Clear
        </Button>
        <Button size="small" onPress={() => sigRef.current?.getSVG().then(() => {})}>
          Submit
        </Button>
      </XStack>
    </YStack>
  );
}

function AutoProgressButtonPreview() {
  const [key, setKey] = useState(0);
  return (
    <View width="100%" maxWidth={260}>
      <AutoProgressButton
        key={key}
        size="small"
        duration={4000}
        onPress={() => {}}
        onCancelPress={() => {}}
      >
        Continue
      </AutoProgressButton>
      <View ai="center" mt="2">
        <Button variant="link" size="small" onPress={() => setKey((k) => k + 1)}>
          Replay
        </Button>
      </View>
    </View>
  );
}

function SlidingNumberPreview() {
  const [value, setValue] = useState(476.78);
  useEffect(() => {
    const id = setInterval(() => {
      setValue((v) => {
        const delta = (Math.random() * 200 - 100);
        return Number((v + delta).toFixed(2));
      });
    }, 1800);
    return () => clearInterval(id);
  }, []);
  const sign = value >= 0 ? '+' : '-';
  return (
    <SlidingNumber
      value={Math.abs(value)}
      prefix={`${sign}$`}
      format={(v) =>
        v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      }
      fontSize={22}
      color={value >= 0 ? 'green11' : 'red11'}
    />
  );
}

function CheckboxPreview() {
  const [checked, setChecked] = useState(true);
  return <Checkbox size="small" checked={checked} onCheckedChange={setChecked} label="I agree" />;
}

function SwitchPreview() {
  const [on, setOn] = useState(true);
  return (
    <YStack gap="2" ai="flex-start">
      <Switch size="small" checked={on} onCheckedChange={setOn} label="Notifications" />
      <Switch size="small" defaultChecked={false} label="Airplane mode" />
    </YStack>
  );
}

function SheetPreview() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" onPress={() => setOpen(true)}>
        Open sheet
      </Button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Select app"
        description="Up to ₹1 will be temporarily charged."
        snapPoints={[50]}
      >
        <YStack px="4" gap="2">
          <Text col="color12">Paytm</Text>
          <Text col="color12">Cred</Text>
          <Text col="color12">BHIM App</Text>
        </YStack>
      </Sheet>
    </>
  );
}

function RadioPreview() {
  const [value, setValue] = useState<'a' | 'b'>('a');
  return (
    <Radio
      variant="chip"
      size="small"
      layout="inline"
      value={value}
      onValueChange={setValue}
      options={[
        { value: 'a', label: 'Savings' },
        { value: 'b', label: 'Current' },
      ]}
    />
  );
}

export function Home({ version }: { version: 'latest' | 'v1' }) {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  const media = useMedia();
  const columns = media.gtLg ? 4 : media.gtMd ? 3 : media.gtSm ? 2 : 1;

  // On Latest, components with a v2 are listed as v2 cards instead.
  const visible =
    version === 'latest' ? sections.filter((s) => !(s.slug in REGISTRY_V2)) : sections;
  const rows: Section[][] = [];
  for (let i = 0; i < visible.length; i += columns) {
    rows.push(visible.slice(i, i + columns));
  }

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 64 }}>
        <YStack gap="3" maxWidth={1100} width="100%" alignSelf="center">
          <Text fontSize={32} fontWeight="700" color="color12">
            Super UI
          </Text>
          <Text fontSize={15} color="color10" marginBottom="3">
            Component library
          </Text>

          <InstallTabs
            origin={origin}
            addUrl={version === 'v1' ? `${origin}/v1/add` : `${origin}/add`}
          />

          {version === 'latest' ? <V2List basePath="/" /> : null}

          <YStack gap="3">
            {rows.map((row, ri) => (
              <XStack key={ri} gap="3">
                {row.map((s) => (
                  <Card
                    key={s.slug}
                    section={s}
                    href={version === 'v1' ? `/v1/${s.slug}` : `/${s.slug}`}
                  />
                ))}
                {row.length < columns &&
                  Array.from({ length: columns - row.length }).map((_, i) => (
                    <View key={`spacer-${i}`} flex={1} />
                  ))}
              </XStack>
            ))}
          </YStack>
        </YStack>
      </ScrollView>
    </View>
  );
}

function Card({ section, href }: { section: Section; href: string }) {
  return (
    <YStack
      flex={1}
      borderWidth={1}
      borderColor="color6 hover:color8"
      borderRadius="4"
      backgroundColor="color1"
      overflow="hidden"
      transition="bouncy"
    >
      <Link href={href as never} asChild>
        <XStack
          ai="center"
          jc="space-between"
          paddingHorizontal="3"
          paddingVertical="3"
          borderBottomWidth={1}
          borderBottomColor="color5"
          cursor="pointer"
          backgroundColor="hover:color2 press:color3"
        >
          <Text fontSize={15} fontWeight="600" color="color12">
            {section.title}
          </Text>
          <ArrowUpRight size={16} color="color10" />
        </XStack>
      </Link>
      <View
        flex={1}
        minHeight={120}
        padding="3"
        backgroundColor="color1"
        ai="center"
        jc="center"
      >
        {section.preview()}
      </View>
    </YStack>
  );
}
