import { ArrowUpRight, CalendarDays, FileClock, Plus, ShieldCheck, Zap } from '@tamagui/lucide-icons-2';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { IconList } from '@/components/v2/icon-list';

export default function IconListShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Icon List
          </Text>
          <Text fontSize={15} color="color10">
            A list of points, each led by an icon, a number, a check or a dot. For terms,
            what-you-get lists and short explainers. Text wraps under itself, never under the
            marker.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s icon-list`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/icon-list.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Thin outline icons on the first line of wrapping body text, under an uppercase heading."
            code={`<IconList heading="You agree that">
  <IconList.Item icon={ArrowUpRight}>
    Returns aren't guaranteed. you can lose money, including from slippage or system errors.
  </IconList.Item>
  <IconList.Item icon={Zap}>
    Strategies place orders in your account automatically. they can never withdraw your money.
  </IconList.Item>
  <IconList.Item icon={FileClock}>
    How each strategy works is described in the annexure. exact rules stay private, and we keep a research report for each.
  </IconList.Item>
  <IconList.Item icon={Plus}>
    New strategies may be added later. we'll share their details in the app or by email.
  </IconList.Item>
</IconList>`}
          >
            <Frame>
              <IconList heading="You agree that">
                <IconList.Item icon={ArrowUpRight}>
                  Returns aren't guaranteed. you can lose money, including from slippage or system
                  errors.
                </IconList.Item>
                <IconList.Item icon={Zap}>
                  Strategies place orders in your account automatically. they can never withdraw
                  your money.
                </IconList.Item>
                <IconList.Item icon={FileClock}>
                  How each strategy works is described in the annexure. exact rules stay private,
                  and we keep a research report for each.
                </IconList.Item>
                <IconList.Item icon={Plus}>
                  New strategies may be added later. we'll share their details in the app or by
                  email.
                </IconList.Item>
              </IconList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Numbered"
            description='marker="number" counts from start (1 by default) in small accent numbers. The number is read with the item, so order survives on screen readers.'
            code={`<IconList marker="number" itemGap={16}>
  <IconList.Item>We're a registered research analyst. our research can't guarantee returns, profits or risk-free outcomes.</IconList.Item>
  <IconList.Item>Fees are capped at ₹1,51,000 a year per family for individual clients.</IconList.Item>
  <IconList.Item>You choose whether to act on our research. orders run through your own account.</IconList.Item>
  <IconList.Item>Registration and certification don't guarantee performance or returns.</IconList.Item>
  <IconList.Item>You can stop the service anytime. raise any complaint with us first, then with the regulator.</IconList.Item>
</IconList>`}
          >
            <Frame>
              <IconList marker="number" itemGap={16}>
                <IconList.Item>
                  We're a registered research analyst. our research can't guarantee returns,
                  profits or risk-free outcomes.
                </IconList.Item>
                <IconList.Item>
                  Fees are capped at ₹1,51,000 a year per family for individual clients.
                </IconList.Item>
                <IconList.Item>
                  You choose whether to act on our research. orders run through your own account.
                </IconList.Item>
                <IconList.Item>
                  Registration and certification don't guarantee performance or returns.
                </IconList.Item>
                <IconList.Item>
                  You can stop the service anytime. raise any complaint with us first, then with
                  the regulator.
                </IconList.Item>
              </IconList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Circled icons with titles"
            description='iconStyle="circled" sets each icon in a grey circle, centred on a title and a muted description. dividers adds hairlines inset to the text.'
            code={`<IconList iconStyle="circled" dividers>
  <IconList.Item
    icon={CalendarDays}
    title="This month will count as profitable"
    description="Even if the month ends in a loss."
  />
  <IconList.Item
    icon={ShieldCheck}
    title="Your stop-loss already caps the loss"
    description="At most ₹1,305 on this position."
  />
</IconList>`}
          >
            <Frame>
              <IconList iconStyle="circled" dividers>
                <IconList.Item
                  icon={CalendarDays}
                  title="This month will count as profitable"
                  description="Even if the month ends in a loss."
                />
                <IconList.Item
                  icon={ShieldCheck}
                  title="Your stop-loss already caps the loss"
                  description="At most ₹1,305 on this position."
                />
              </IconList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Checks and bullets"
            description="check and bullet markers for feature lists. markerColor recolors any marker, on the list or per item."
            code={`<IconList marker="check" itemGap={12}>
  <IconList.Item>No lock-in. stop anytime</IconList.Item>
  <IconList.Item>Zero commission on every order</IconList.Item>
  <IconList.Item>Monthly statements by email</IconList.Item>
</IconList>

<IconList marker="bullet" density="compact">
  <IconList.Item>Prices shown include taxes.</IconList.Item>
  <IconList.Item markerColor="red10">Past returns don't predict future returns.</IconList.Item>
</IconList>`}
          >
            <Frame>
              <YStack gap="5">
                <IconList marker="check" itemGap={12}>
                  <IconList.Item>No lock-in. stop anytime</IconList.Item>
                  <IconList.Item>Zero commission on every order</IconList.Item>
                  <IconList.Item>Monthly statements by email</IconList.Item>
                </IconList>
                <IconList marker="bullet" density="compact">
                  <IconList.Item>Prices shown include taxes.</IconList.Item>
                  <IconList.Item markerColor="red10">
                    Past returns don't predict future returns.
                  </IconList.Item>
                </IconList>
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Plain icons with titles"
            description="title and description work with any marker; plain icons sit on the title line."
            code={`<IconList markerColor="blue10">
  <IconList.Item icon={Zap} title="Instant setup" description="Link your account in under a minute." />
  <IconList.Item icon={ShieldCheck} title="Your money stays yours" description="Funds never leave your own account." />
</IconList>`}
          >
            <Frame>
              <IconList markerColor="blue10">
                <IconList.Item
                  icon={Zap}
                  title="Instant setup"
                  description="Link your account in under a minute."
                />
                <IconList.Item
                  icon={ShieldCheck}
                  title="Your money stays yours"
                  description="Funds never leave your own account."
                />
              </IconList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="The items form a list; the heading is a heading. Icons, checks and dots are decorative and hidden; numbers are read. On native each item is one element, read as its title and description together."
            code={`<IconList heading="What you get" marker="check">…</IconList>`}
          >
            <Frame>
              <IconList heading="What you get" marker="check" itemGap={10}>
                <IconList.Item>Daily research notes</IconList.Item>
                <IconList.Item>Alerts when a position needs you</IconList.Item>
              </IconList>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={345} alignSelf="center">
      {children}
    </View>
  );
}
