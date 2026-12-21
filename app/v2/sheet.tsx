import { CalendarCheck, FileCheck2, Landmark, Lock, ShieldCheck } from '@tamagui/lucide-icons-2';
import { useState, type ReactNode } from 'react';
import { Platform, ScrollView, TextInput } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { Sheet, type SheetProps } from '@/components/v2/sheet';

type DemoProps = Pick<SheetProps, 'presentation' | 'open' | 'onOpenChange'>;

export default function SheetShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Sheet
          </Text>
          <Text fontSize={15} color="color10">
            A bottom sheet for confirmations, quick settings and short forms: grab handle, serif
            title, scrollable body and a pinned footer. It slides up on the UI thread, drags down to
            dismiss, lifts above the keyboard and traps focus on web. Add a full-bleed hero that
            fades into the white surface, or render it inline for docs and previews.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s sheet`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/sheet.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-worklets</Text>,{' '}
            <Text fontFamily="mono">react-native-gesture-handler</Text>,{' '}
            <Text fontFamily="mono">react-native-keyboard-controller</Text>,{' '}
            <Text fontFamily="mono">react-native-safe-area-context</Text>,{' '}
            <Text fontFamily="mono">react-native-svg</Text> and{' '}
            <Text fontFamily="mono">expo-image</Text>. Wrap your app in{' '}
            <Text fontFamily="mono">GestureHandlerRootView</Text> and{' '}
            <Text fontFamily="mono">KeyboardProvider</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="A hero that fades into the sheet, a centred serif title, rows, a summary and a pinned footer with a primary button and a destructive text action. Open it to try the backdrop, drag, Escape and focus trap."
            code={`const [open, setOpen] = useState(false);

<Sheet open={open} onOpenChange={setOpen}>
  <Sheet.Hero source={require('./doorway.png')} height={170} />
  <Sheet.Header>
    <Sheet.Title>exit this position yourself?</Sheet.Title>
    <Sheet.Description>
      Automation is still managing this position. we don't recommend exiting it by hand.
    </Sheet.Description>
  </Sheet.Header>
  <Sheet.Body>
    <ReasonRows />
    <Summary label="Exit now at about ₹158.95" value="+₹1,240" />
  </Sheet.Body>
  <Sheet.Footer>
    <Button onPress={() => setOpen(false)}>Keep it automated</Button>
    <Button variant="ghost" color="red10" onPress={exitManually}>
      Exit manually anyway
    </Button>
  </Sheet.Footer>
</Sheet>`}
          >
            <Demo render={(p) => <ExitSheet {...p} />} />
          </ComponentPreview>

          <ComponentPreview
            title="Left-aligned title, no hero"
            description='Sheet.Header align="start" for list-style sheets. Rows are plain markup in Sheet.Body.'
            code={`<Sheet open={open} onOpenChange={setOpen}>
  <Sheet.Header align="start" paddingBottom={4}>
    <Sheet.Title>linked account</Sheet.Title>
  </Sheet.Header>
  <Sheet.Body gap={0}>
    <StatusRow icon={Landmark} label="Bank account" status="Connected" />
    <StatusRow icon={ShieldCheck} label="Auto-debit" status="Enabled" />
    <StatusRow icon={FileCheck2} label="Statements" status="Activated" last />
  </Sheet.Body>
  <Sheet.Footer>
    <Button onPress={() => setOpen(false)}>Done</Button>
  </Sheet.Footer>
</Sheet>`}
          >
            <Demo render={(p) => <AccountSheet {...p} />} />
          </ComponentPreview>

          <ComponentPreview
            title="With an input"
            description="The sheet rises with the keyboard (react-native-keyboard-controller) and its max height shrinks so the footer stays on screen. Taps on the body keep the keyboard open."
            code={`<Sheet open={open} onOpenChange={setOpen}>
  <Sheet.Hero height={150}>
    <ArchArt />
  </Sheet.Hero>
  <Sheet.Header marginTop={-72}>
    <Sheet.Title>Add money</Sheet.Title>
    <Sheet.Description>More money lets your plans run more at the same time</Sheet.Description>
  </Sheet.Header>
  <Sheet.Body>
    <TextInput value={amount} onChangeText={setAmount} keyboardType="number-pad" />
    <QuickAmounts />
    <Summary />
  </Sheet.Body>
  <Sheet.Footer>
    <Button onPress={add}>Add ₹25,000</Button>
    <Button variant="ghost" onPress={() => setOpen(false)}>Not now</Button>
  </Sheet.Footer>
</Sheet>`}
          >
            <Demo render={(p) => <AddMoneySheet {...p} />} />
          </ComponentPreview>

          <ComponentPreview
            title="Long content"
            description="Content grows the sheet up to maxHeight (90% of the window by default), then Sheet.Body scrolls while the footer stays pinned. Dragging down from the top of the scroll dismisses."
            code={`<Sheet open={open} onOpenChange={setOpen} maxHeight={0.7}>
  <Sheet.Header>
    <Sheet.Title>the fine print, simply</Sheet.Title>
  </Sheet.Header>
  <Sheet.Body>
    {terms.map((t, i) => <Term key={i} index={i + 1}>{t}</Term>)}
  </Sheet.Body>
  <Sheet.Footer>
    <Button onPress={() => setOpen(false)}>Got it</Button>
  </Sheet.Footer>
</Sheet>`}
          >
            <Demo render={(p) => <TermsSheet {...p} />} />
          </ComponentPreview>

          <ComponentPreview
            title="Not dismissible"
            description="dismissible={false} ignores the backdrop, drag, Escape and Android back, for flows that need an explicit choice. handle={false} hides the grab handle to match."
            code={`<Sheet open={open} onOpenChange={setOpen} dismissible={false} handle={false}>
  <Sheet.Header paddingTop={28}>
    <Sheet.Title>pause everything?</Sheet.Title>
    <Sheet.Description>Plans stop placing new orders. resume anytime with one tap.</Sheet.Description>
  </Sheet.Header>
  <Sheet.Footer>
    <Button onPress={pause}>Pause</Button>
    <Button variant="ghost" onPress={() => setOpen(false)}>Keep going</Button>
  </Sheet.Footer>
</Sheet>`}
          >
            <Demo render={(p) => <PauseSheet {...p} />} />
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="On web the sheet is a dialog with aria-modal, named by Sheet.Title and described by Sheet.Description; focus moves into it, Tab stays inside, and focus returns to the opener on close. Escape and Android back dismiss, as does the iOS VoiceOver escape gesture. The page behind stops scrolling while it's open. With reduced motion it appears and disappears without sliding."
            code={`<Sheet open={open} onOpenChange={setOpen} aria-label="Account status">
  …
</Sheet>`}
          >
            <Text fontSize={14} color="color10">
              Open any example above and press Tab, Shift+Tab and Escape.
            </Text>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

// ── Demo shell ───────────────────────────────────────────────────

/** Shows the sheet inline over a dimmed phone-width frame, plus a button that opens it as a modal. */
function Demo({ render }: { render: (props: DemoProps) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <YStack gap="4" ai="center">
      <Button size="sm" fullWidth={false} variant="secondary" onPress={() => setOpen(true)}>
        Open sheet
      </Button>
      <View
        width="100%"
        maxWidth={393}
        paddingTop={40}
        borderRadius={12}
        overflow="hidden"
        backgroundColor="rgba(0,0,0,0.38)"
      >
        {render({ presentation: 'inline' })}
      </View>
      {render({ open, onOpenChange: setOpen })}
    </YStack>
  );
}

// ── Exit ─────────────────────────────────────────────────────────

function ExitSheet(props: DemoProps) {
  const close = () => props.onOpenChange?.(false);
  return (
    <Sheet {...props}>
      <Sheet.Hero height={170}>
        <DoorwayArt />
      </Sheet.Hero>
      <Sheet.Header paddingTop={4}>
        <Sheet.Title>exit this position yourself?</Sheet.Title>
        <Sheet.Description>
          Automation is still managing this position.{'\n'}we don't recommend exiting it by hand.
        </Sheet.Description>
      </Sheet.Header>
      <Sheet.Body gap={16}>
        <YStack>
          <ReasonRow
            icon={CalendarCheck}
            title="This month will count as profitable"
            subtitle="Even if the month ends in a loss."
          />
          <View height={1} backgroundColor="color4" marginLeft={56} />
          <ReasonRow
            icon={ShieldCheck}
            title="Your stop-loss already caps the loss"
            subtitle="At most ₹1,305 on this position."
          />
        </YStack>
        <XStack
          ai="center"
          jc="space-between"
          backgroundColor="color2"
          borderRadius={12}
          paddingHorizontal={16}
          paddingVertical={14}
        >
          <Text fontSize={15} color="color11">
            Exit now at about ₹158.95
          </Text>
          <Text fontSize={15} fontWeight="600" color="green10">
            +₹1,240
          </Text>
        </XStack>
      </Sheet.Body>
      <Sheet.Footer>
        <Button borderRadius={8} onPress={close}>
          Keep it automated
        </Button>
        <Button variant="ghost" size="sm" color="red10" onPress={close}>
          Exit manually anyway
        </Button>
      </Sheet.Footer>
    </Sheet>
  );
}

function ReasonRow({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof ShieldCheck;
  title: string;
  subtitle: string;
}) {
  return (
    <XStack ai="center" gap={16} paddingVertical={12}>
      <View aria-hidden width={40} height={40} borderRadius={20} backgroundColor="color3" ai="center" jc="center">
        <Icon size={18} color="color12" strokeWidth={1.5} />
      </View>
      <YStack flex={1} gap={2}>
        <Text fontSize={16} lineHeight="22px" fontWeight="500" color="color12">
          {title}
        </Text>
        <Text fontSize={13} lineHeight="18px" color="color10">
          {subtitle}
        </Text>
      </YStack>
    </XStack>
  );
}

// ── Account ──────────────────────────────────────────────────────

function AccountSheet(props: DemoProps) {
  return (
    <Sheet {...props}>
      <Sheet.Header align="start" paddingTop={16} paddingBottom={4}>
        <Sheet.Title>linked account</Sheet.Title>
      </Sheet.Header>
      <Sheet.Body gap={0}>
        <StatusRow icon={Landmark} label="Bank account" status="Connected" />
        <StatusRow icon={ShieldCheck} label="Auto-debit" status="Enabled" />
        <StatusRow icon={FileCheck2} label="Statements" status="Activated" last />
      </Sheet.Body>
      <Sheet.Footer>
        <Button borderRadius={8} onPress={() => props.onOpenChange?.(false)}>
          Done
        </Button>
      </Sheet.Footer>
    </Sheet>
  );
}

function StatusRow({
  icon: Icon,
  label,
  status,
  last,
}: {
  icon: typeof ShieldCheck;
  label: string;
  status: string;
  last?: boolean;
}) {
  return (
    <XStack
      ai="center"
      gap={14}
      height={52}
      borderBottomWidth={last ? 0 : 1}
      borderColor="color4"
    >
      <View aria-hidden>
        <Icon size={20} color="color12" strokeWidth={1.5} />
      </View>
      <Text flex={1} fontSize={16} color="color12">
        {label}
      </Text>
      <XStack ai="center" gap={6}>
        <View aria-hidden width={6} height={6} borderRadius={3} backgroundColor="blue10" />
        <Text fontSize={14} color="blue10">
          {status}
        </Text>
      </XStack>
    </XStack>
  );
}

// ── Add money ────────────────────────────────────────────────────

const QUICK = [10000, 25000, 50000, 100000];
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

function AddMoneySheet(props: DemoProps) {
  const [amount, setAmount] = useState(25000);
  const close = () => props.onOpenChange?.(false);
  return (
    <Sheet {...props}>
      <Sheet.Hero height={150} fade={0.6}>
        <ArchArt />
      </Sheet.Hero>
      <Sheet.Header marginTop={-76} paddingBottom={8}>
        <Sheet.Title>Add money</Sheet.Title>
        <Sheet.Description maxWidth={250}>
          More money lets your plans run more at the same time
        </Sheet.Description>
      </Sheet.Header>
      <Sheet.Body gap={16}>
        <View alignSelf="center" borderBottomWidth={1.5} borderColor="color12" paddingHorizontal={12}>
          <TextInput
            aria-label="Amount in rupees"
            value={inr(amount)}
            onChangeText={(t) => setAmount(Number(t.replace(/[^0-9]/g, '')) || 0)}
            keyboardType="number-pad"
            style={{
              fontSize: 40,
              lineHeight: 52,
              paddingVertical: 4,
              textAlign: 'center',
              color: '#111',
              minWidth: 180,
              ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
            }}
          />
        </View>
        <XStack gap={6} jc="center" role="radiogroup" aria-label="Quick amounts">
          {QUICK.map((q) => {
            const on = q === amount;
            return (
              <Text
                key={q}
                role="radio"
                aria-checked={on}
                tabIndex={0}
                onPress={() => setAmount(q)}
                onKeyDown={(e: any) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setAmount(q);
                  }
                }}
                fontSize={13}
                paddingHorizontal={10}
                paddingVertical={7}
                borderRadius={999}
                color={on ? 'white1' : 'color12'}
                backgroundColor={on ? 'black1' : 'color3 hover:color4'}
                cursor="pointer"
                userSelect="none"
                outlineStyle="focus-visible:solid"
                outlineWidth="focus-visible:2px"
                outlineColor="focus-visible:blue8"
              >
                +{inr(q)}
              </Text>
            );
          })}
        </XStack>
        <YStack backgroundColor="color2" borderRadius={12} padding={14} gap={6}>
          <XStack jc="space-between">
            <Text fontSize={13} color="color11">
              Total value now
            </Text>
            <Text fontSize={13} color="color12">
              ₹1,04,820
            </Text>
          </XStack>
          <XStack jc="space-between">
            <Text fontSize={13} color="color11">
              After adding
            </Text>
            <Text fontSize={13} fontWeight="600" color="green10">
              {inr(104820 + amount)}
            </Text>
          </XStack>
        </YStack>
        <XStack gap={6} ai="center" jc="center">
          <Lock size={13} color="color9" aria-hidden />
          <Text fontSize={13} color="color9">
            You'll complete this securely with your bank
          </Text>
        </XStack>
      </Sheet.Body>
      <Sheet.Footer>
        <Button borderRadius={8} onPress={close}>{`Add ${inr(amount)}`}</Button>
        <Button variant="ghost" onPress={close}>
          Not now
        </Button>
      </Sheet.Footer>
    </Sheet>
  );
}

// ── Terms ────────────────────────────────────────────────────────

const TERMS = [
  "We're a registered research provider. our research can't guarantee returns, profits or risk-free outcomes.",
  'Fees are capped at ₹1,51,000 a year per family for individual clients.',
  'You choose whether to act on our research. orders run through your own account.',
  "Registration and certification don't guarantee performance or returns.",
  'You can stop the service anytime. raise any complaint with us first, then with the regulator.',
  'Past performance shown in the app is simulated and may differ from your actual results.',
];

function TermsSheet(props: DemoProps) {
  return (
    <Sheet {...props} maxHeight={0.7}>
      <Sheet.Header>
        <Sheet.Title fontSize={22} lineHeight="28px">
          the fine print, simply
        </Sheet.Title>
      </Sheet.Header>
      <Sheet.Body gap={16} maxHeight={props.presentation === 'inline' ? 300 : undefined} overflow="hidden">
        {TERMS.map((t, i) => (
          <XStack key={i} gap={14}>
            <Text width={12} fontSize={14} lineHeight="22px" color="blue10">
              {i + 1}
            </Text>
            <Text flex={1} fontSize={15} lineHeight="22px" color="color12">
              {t}
            </Text>
          </XStack>
        ))}
      </Sheet.Body>
      <Sheet.Footer>
        <Button borderRadius={8} onPress={() => props.onOpenChange?.(false)}>
          Got it
        </Button>
      </Sheet.Footer>
    </Sheet>
  );
}

// ── Pause ────────────────────────────────────────────────────────

function PauseSheet(props: DemoProps) {
  const close = () => props.onOpenChange?.(false);
  return (
    <Sheet {...props} dismissible={false} handle={false}>
      <Sheet.Header paddingTop={28}>
        <Sheet.Title>pause everything?</Sheet.Title>
        <Sheet.Description>Plans stop placing new orders.{'\n'}resume anytime with one tap.</Sheet.Description>
      </Sheet.Header>
      <Sheet.Footer>
        <Button borderRadius={8} onPress={close}>
          Pause
        </Button>
        <Button variant="ghost" onPress={close}>
          Keep going
        </Button>
      </Sheet.Footer>
    </Sheet>
  );
}

// ── Artwork (line drawings, no product imagery) ──────────────────

const STROKE = '#c9c9c9';

/** A classical doorway with columns, ajar, on a soft grey wall. */
function DoorwayArt() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 393 170" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="sheet-wall" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#e9e9e9" />
          <Stop offset="1" stopColor="#f7f7f7" />
        </LinearGradient>
        <LinearGradient id="sheet-door" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#ffffff" />
          <Stop offset="1" stopColor="#eeeeee" />
        </LinearGradient>
      </Defs>
      <Rect width="393" height="170" fill="url(#sheet-wall)" />
      {/* Wall mouldings */}
      <Path d="M-10 70 Q196 -20 403 70" stroke="#dedede" strokeWidth={2} fill="none" />
      <Path d="M-10 84 Q196 -6 403 84" stroke="#e4e4e4" strokeWidth={1} fill="none" />
      <G stroke={STROKE} strokeWidth={1.2} fill="#f4f4f4">
        {/* Pediment and entablature */}
        <Path d="M150 34 L196 16 L242 34 Z" />
        <Rect x="146" y="34" width="100" height="9" />
        <Rect x="150" y="43" width="92" height="6" />
        {/* Columns */}
        <Rect x="154" y="49" width="14" height="92" />
        <Rect x="224" y="49" width="14" height="92" />
        <Rect x="151" y="49" width="20" height="5" />
        <Rect x="221" y="49" width="20" height="5" />
        <Rect x="151" y="136" width="20" height="5" />
        <Rect x="221" y="136" width="20" height="5" />
      </G>
      <G stroke="#d9d9d9" strokeWidth={0.8}>
        <Line x1="158" y1="56" x2="158" y2="134" />
        <Line x1="161" y1="56" x2="161" y2="134" />
        <Line x1="164" y1="56" x2="164" y2="134" />
        <Line x1="228" y1="56" x2="228" y2="134" />
        <Line x1="231" y1="56" x2="231" y2="134" />
        <Line x1="234" y1="56" x2="234" y2="134" />
      </G>
      {/* Doorway with the door swung open */}
      <Rect x="172" y="54" width="48" height="87" fill="url(#sheet-door)" stroke={STROKE} strokeWidth={1.2} />
      <Path d="M206 56 L222 52 L222 141 L206 139 Z" fill="#e2e2e2" stroke={STROKE} strokeWidth={1} />
      <Path d="M209 64 L219 62 L219 96 L209 97 Z" fill="none" stroke="#cfcfcf" strokeWidth={0.8} />
      <Path d="M209 104 L219 103 L219 134 L209 133 Z" fill="none" stroke="#cfcfcf" strokeWidth={0.8} />
      <Circle cx="211" cy="100" r="1.4" fill="#bdbdbd" />
      {/* Steps */}
      <G stroke={STROKE} strokeWidth={1.2} fill="#f6f6f6">
        <Rect x="140" y="141" width="112" height="7" />
        <Rect x="130" y="148" width="132" height="7" />
        <Rect x="120" y="155" width="152" height="7" />
      </G>
    </Svg>
  );
}

/** An ornamental pointed arch frame. */
function ArchArt() {
  const arch = (inset: number) =>
    `M${16 + inset} 150 L${16 + inset} 70 Q${16 + inset} 40 ${70 + inset} 32 Q${150 + inset / 2} 24 196 ${
      -4 + inset
    } Q${242 - inset / 2} 24 ${323 - inset} 32 Q${377 - inset} 40 ${377 - inset} 70 L${377 - inset} 150`;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 393 150" preserveAspectRatio="xMidYMin slice">
      <Defs>
        <LinearGradient id="sheet-arch-bg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ececec" />
          <Stop offset="1" stopColor="#f8f8f8" />
        </LinearGradient>
      </Defs>
      <Rect width="393" height="150" fill="url(#sheet-arch-bg)" />
      <Path d={arch(0)} stroke="#d4d4d4" strokeWidth={2} fill="#f6f6f6" />
      <Path d={arch(12)} stroke="#dddddd" strokeWidth={1.2} fill="#fbfbfb" />
      <Path d={arch(20)} stroke="#e4e4e4" strokeWidth={0.8} fill="none" />
      {/* Finial and leaf ornament at the crown */}
      <G stroke="#cfcfcf" strokeWidth={1.1} fill="none">
        <Path d="M196 2 Q186 12 196 22 Q206 12 196 2 Z" />
        <Path d="M184 14 Q170 10 164 20 Q176 22 184 14" />
        <Path d="M208 14 Q222 10 228 20 Q216 22 208 14" />
      </G>
    </Svg>
  );
}
