import {
  CalendarDays,
  ChartLine,
  FileClock,
  FileText,
  Gift,
  Landmark,
  Plus,
  ShieldCheck,
  User,
  Wallet,
} from '@tamagui/lucide-icons-2';
import { useCallback, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Chip } from '@/components/v2/chip';
import { ListGroup } from '@/components/v2/list-group';

const noop = () => {};

const STRATEGIES = [
  ['Iron Condor', 'Earns while the index stays within a range'],
  ['Range Breakout', 'Trades strong moves beyond the usual range'],
  ['Trend Follower', 'Follows trends using moving averages'],
];

export default function ListGroupShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            List Group
          </Text>
          <Text fontSize={15} color="color10">
            Grouped rows for settings, notifications, ledgers and progress lists. A header with an
            optional total or link, then rows with a leading icon or marker, title, subtitle, a
            colored value, a small button or a chevron. Rows can be pressable and are memoised for
            long lists.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s list-group`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/list-group.tsx</Text> and{' '}
            <Text fontFamily="mono">components/v2/button.tsx</Text> into your project. Requires{' '}
            <Text fontFamily="mono">tamagui</Text>, <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Fonts and subtitle styling"
            description="fontFamily sets one font for every text in the group (titles, subtitles, values, action labels, header, footer and notes; a display header keeps titleFontFamily). subtitleProps styles a text subtitle. This is the strategies list from a review screen: an outline card with 13/18 grey subtitles. In the app also pass fontFamily (e.g. figtree); this site doesn't load it."
            code={`<ListGroup variant="outline" title="Strategies in annexure A" titleStyle="caps" fontFamily="figtree">
  <ListGroup.Item
    title="Iron Condor"
    subtitle="Earns while the index stays within a range"
    titleProps={{ lineHeight: '20px', color: '#1F1F1F' }}
    subtitleProps={{ color: '#8A8A8A' }}
  />
  {/* … */}
</ListGroup>`}
          >
            <Frame>
              <ListGroup variant="outline" title="Strategies in annexure A" titleStyle="caps" aria-label="Strategies">
                {STRATEGIES.map(([t, d]) => (
                  <ListGroup.Item
                    key={t}
                    title={t}
                    subtitle={d}
                    titleProps={{ lineHeight: '20px', color: '#1F1F1F' }}
                    subtitleProps={{ color: '#8A8A8A' }}
                  />
                ))}
              </ListGroup>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Default"
            description='An account screen: an inset grey group, then plain sections with small grey headers. Pressable rows get a chevron, hover and press fills and a focus ring. On plain rows the fill reaches 12px past the content with rounded corners, unless the row sets its own side padding or margin. A muted value sits before the chevron. A title can be an element, e.g. text with a chip.'
            code={`<ListGroup variant="inset">
  <ListGroup.Item leading={CalendarDays} title="Your plan" value="Month 4 of 13" valueTone="muted" onPress={open} />
  <ListGroup.Item leading={ChartLine} title="Current value" value="₹1,04,820" onPress={open} />
</ListGroup>

<ListGroup title="Plan & rewards">
  <ListGroup.Item leading={User} title="Refer a friend, get 1 month free" onPress={open} />
  <ListGroup.Item leading={Plus} title="Add money" onPress={open} />
  <ListGroup.Item
    leading={Wallet}
    title={
      <XStack ai="center" gap={8}>
        <Text fontSize={15} lineHeight="21px" color="color12">Autopay</Text>
        <Chip size="tag" tone="positive">New</Chip>
      </XStack>
    }
    onPress={open}
  />
</ListGroup>

<ListGroup title="Account">
  <ListGroup.Item leading={User} title="Personal details" onPress={open} />
  <ListGroup.Item leading={Landmark} title="Bank account" value="Connected" valueTone="muted" onPress={open} />
  <ListGroup.Item leading={CalendarDays} title="Statements & reports" onPress={open} />
  <ListGroup.Item leading={FileClock} title="Documents & agreement" onPress={open} />
  <ListGroup.Item leading={ShieldCheck} title="Risk profile" value="Moderate" valueTone="muted" onPress={open} />
</ListGroup>`}
          >
            <Frame>
              <YStack gap="5">
                <ListGroup variant="inset">
                  <ListGroup.Item
                    leading={CalendarDays}
                    title="Your plan"
                    value="Month 4 of 13"
                    valueTone="muted"
                    onPress={noop}
                  />
                  <ListGroup.Item leading={ChartLine} title="Current value" value="₹1,04,820" onPress={noop} />
                </ListGroup>
                <ListGroup title="Plan & rewards">
                  <ListGroup.Item leading={User} title="Refer a friend, get 1 month free" onPress={noop} />
                  <ListGroup.Item leading={Plus} title="Add money" onPress={noop} />
                  <ListGroup.Item
                    leading={Wallet}
                    title={
                      <XStack ai="center" gap={8}>
                        <Text fontSize={15} lineHeight="21px" color="color12">
                          Autopay
                        </Text>
                        <Chip size="tag" tone="positive">
                          New
                        </Chip>
                      </XStack>
                    }
                    onPress={noop}
                  />
                </ListGroup>
                <ListGroup title="Account">
                  <ListGroup.Item leading={User} title="Personal details" onPress={noop} />
                  <ListGroup.Item
                    leading={Landmark}
                    title="Bank account"
                    value="Connected"
                    valueTone="muted"
                    onPress={noop}
                  />
                  <ListGroup.Item leading={CalendarDays} title="Statements & reports" onPress={noop} />
                  <ListGroup.Item leading={FileClock} title="Documents & agreement" onPress={noop} />
                  <ListGroup.Item
                    leading={ShieldCheck}
                    title="Risk profile"
                    value="Moderate"
                    valueTone="muted"
                    onPress={noop}
                  />
                </ListGroup>
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Notifications"
            description='leadingStyle="outline" sets the icon in a white bordered circle. actionLabel + onAction add a small trailing button, labelled with the row title for screen readers. divider="dashed" between rows.'
            code={`<ListGroup divider="dashed">
  <ListGroup.Item
    leading={Wallet}
    leadingStyle="outline"
    title="Add ₹25,000 to start your portfolio"
    actionLabel="Add money"
    onAction={addMoney}
  />
  <ListGroup.Item
    leading={ShieldCheck}
    leadingStyle="outline"
    title="Finish your consent to switch on auto-invest"
    actionLabel="Continue"
    onAction={consent}
  />
  <ListGroup.Item
    leading={CalendarDays}
    leadingStyle="outline"
    title="Priya joined. your free month has been added"
    actionLabel="View plan"
    onAction={viewPlan}
  />
</ListGroup>`}
          >
            <Frame>
              <ListGroup divider="dashed">
                <ListGroup.Item
                  leading={Wallet}
                  leadingStyle="outline"
                  title="Add ₹25,000 to start your portfolio"
                  actionLabel="Add money"
                  onAction={noop}
                />
                <ListGroup.Item
                  leading={ShieldCheck}
                  leadingStyle="outline"
                  title="Finish your consent to switch on auto-invest"
                  actionLabel="Continue"
                  onAction={noop}
                />
                <ListGroup.Item
                  leading={CalendarDays}
                  leadingStyle="outline"
                  title="Priya joined. your free month has been added"
                  actionLabel="View plan"
                  onAction={noop}
                />
              </ListGroup>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Ledger"
            description='variant="outline" is a white bordered card with solid dividers. titleStyle="caps" plus a headerTrailing total; emphasis="strong" gives 16pt semibold titles; valueTone colors amounts positive or negative.'
            code={`<ListGroup
  variant="outline"
  emphasis="strong"
  title="December"
  titleStyle="caps"
  headerTrailing="+₹3,300"
  headerTrailingTone="positive"
>
  <ListGroup.Item title="Week 3" subtitle="14–18 Dec · This week · 7 orders" value="+₹1,620" valueTone="positive" />
  <ListGroup.Item title="Week 2" subtitle="7–11 Dec · 5 orders" value="−₹300" valueTone="negative" />
  <ListGroup.Item title="Week 1" subtitle="1–4 Dec · 6 orders" value="+₹1,980" valueTone="positive" />
</ListGroup>`}
          >
            <Frame>
              <ListGroup
                variant="outline"
                emphasis="strong"
                title="December"
                titleStyle="caps"
                headerTrailing="+₹3,300"
                headerTrailingTone="positive"
              >
                <ListGroup.Item
                  title="Week 3"
                  subtitle="14–18 Dec · This week · 7 orders"
                  value="+₹1,620"
                  valueTone="positive"
                />
                <ListGroup.Item
                  title="Week 2"
                  subtitle="7–11 Dec · 5 orders"
                  value="−₹300"
                  valueTone="negative"
                />
                <ListGroup.Item
                  title="Week 1"
                  subtitle="1–4 Dec · 6 orders"
                  value="+₹1,980"
                  valueTone="positive"
                />
              </ListGroup>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Progress by month"
            description='ListGroup.Marker in the leading slot: solid with a number for the current step, soft with a check for done ones. ListGroup.Note puts an accent run in a subtitle. footer adds a caption inside the card.'
            code={`<ListGroup variant="inset" footer="8 more months to go. month 13 is free.">
  <ListGroup.Item leading={<ListGroup.Marker>4</ListGroup.Marker>} title="Dec 2026" subtitle="In progress" />
  <ListGroup.Item
    leading={<ListGroup.Marker variant="soft" check />}
    title="Nov 2026"
    subtitle={['Loss · ', <ListGroup.Note key="n">No fee taken this month</ListGroup.Note>]}
    value="−₹420"
  />
  <ListGroup.Item leading={<ListGroup.Marker variant="soft" check />} title="Oct 2026" subtitle="Profitable · counted" value="₹2,324" />
  <ListGroup.Item leading={<ListGroup.Marker variant="soft" check />} title="Sep 2026" subtitle="Profitable · counted" value="₹4,820" />
</ListGroup>`}
          >
            <Frame>
              <ListGroup variant="inset" footer="8 more months to go. month 13 is free.">
                <ListGroup.Item
                  leading={<ListGroup.Marker>4</ListGroup.Marker>}
                  title="Dec 2026"
                  subtitle="In progress"
                />
                <ListGroup.Item
                  leading={<ListGroup.Marker variant="soft" check />}
                  title="Nov 2026"
                  subtitle={['Loss · ', <ListGroup.Note key="n">No fee taken this month</ListGroup.Note>]}
                  value="−₹420"
                />
                <ListGroup.Item
                  leading={<ListGroup.Marker variant="soft" check />}
                  title="Oct 2026"
                  subtitle="Profitable · counted"
                  value="₹2,324"
                />
                <ListGroup.Item
                  leading={<ListGroup.Marker variant="soft" check />}
                  title="Sep 2026"
                  subtitle="Profitable · counted"
                  value="₹4,820"
                />
              </ListGroup>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Status"
            description='titleStyle="display" is a serif heading; onHeaderTrailingPress turns headerTrailing into an accent link. leadingStyle="circle" sets icons in a grey circle; valueTone="accent" and "muted" mark state.'
            code={`<ListGroup
  title="free months"
  titleStyle="display"
  headerTrailing="1 earned"
  onHeaderTrailingPress={showEarned}
>
  <ListGroup.Item
    leading={Gift}
    leadingStyle="circle"
    title="+1 month · referral"
    subtitle="Priya S. took the 12-month plan · 2 Nov"
    value="Added"
    valueTone="accent"
  />
  <ListGroup.Item
    leading={Gift}
    leadingStyle="circle"
    title="+1 month · referral"
    subtitle="Arjun M. signed up · added when their first month completes"
    value="Pending"
    valueTone="muted"
  />
</ListGroup>`}
          >
            <Frame>
              <ListGroup
                title="free months"
                titleStyle="display"
                headerTrailing="1 earned"
                onHeaderTrailingPress={noop}
              >
                <ListGroup.Item
                  leading={Gift}
                  leadingStyle="circle"
                  title="+1 month · referral"
                  subtitle="Priya S. took the 12-month plan · 2 Nov"
                  value="Added"
                  valueTone="accent"
                />
                <ListGroup.Item
                  leading={Gift}
                  leadingStyle="circle"
                  title="+1 month · referral"
                  subtitle="Arjun M. signed up · added when their first month completes"
                  value="Pending"
                  valueTone="muted"
                />
              </ListGroup>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Pressable, links and disabled"
            description='Rows with onPress are buttons (or role="link" for navigation) that work with Tab, Enter and Space. disabled dims the row and ignores presses. Keep onPress stable (useCallback) so memoised rows skip re-rendering.'
            code={`const openTax = useCallback(() => router.push('/tax'), []);

<ListGroup variant="inset" divider="solid">
  <ListGroup.Item leading={FileText} title="Tax statement" role="link" onPress={openTax} />
  <ListGroup.Item leading={Landmark} title="Change bank account" subtitle="Available after your first payout" disabled onPress={openBank} />
</ListGroup>`}
          >
            <PressDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="The rows form a list, and the header is a heading. Pressable rows are buttons or links with a visible focus ring; on native each row is one element read as its title, subtitle and value. Icons, markers and chevrons are hidden. Trailing buttons are named with their row title (“Add money: Add ₹25,000…”), and rows with a button are not grouped on native so the button stays reachable."
            code={`<ListGroup aria-label="Notifications" divider="dashed">…</ListGroup>`}
          >
            <Frame>
              <ListGroup aria-label="Notifications" divider="dashed">
                <ListGroup.Item
                  leading={Wallet}
                  leadingStyle="outline"
                  title="Your payout of ₹4,820 is on its way"
                  actionLabel="Track"
                  onAction={noop}
                />
              </ListGroup>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function PressDemo() {
  const [last, setLast] = useState<string | null>(null);
  const openTax = useCallback(() => setLast('Tax statement'), []);
  const openBank = useCallback(() => setLast('Change bank account'), []);
  return (
    <Frame>
      <YStack gap="3">
        <ListGroup variant="inset" divider="solid">
          <ListGroup.Item leading={FileText} title="Tax statement" role="link" onPress={openTax} />
          <ListGroup.Item
            leading={Landmark}
            title="Change bank account"
            subtitle="Available after your first payout"
            disabled
            onPress={openBank}
          />
        </ListGroup>
        <Text fontSize={12} color="color10" aria-live="polite">
          {last ? `Opened: ${last}` : 'Press a row.'}
        </Text>
      </YStack>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={361} alignSelf="center">
      {children}
    </View>
  );
}
