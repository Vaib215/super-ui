import { ExternalLink, Gift, Pause, Play, Shield, ShieldCheck } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { Callout, type CalloutTone } from '@/components/v2/callout';

const noop = () => {};
const TONES: CalloutTone[] = ['neutral', 'info', 'success', 'warning', 'danger'];

export default function CalloutShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Callout
          </Text>
          <Text fontSize={15} color="color10">
            A tinted box for a tip, a notice or a single key fact. Cards stack a full-width action
            under the text, banners keep a small pill action at the end of the line, and rows pair a
            label with a value. Five tones, optional dismiss, and live announcements when asked.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s callout`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/callout.tsx</Text> and{' '}
            <Text fontFamily="mono">components/v2/button.tsx</Text> into your project. Requires{' '}
            <Text fontFamily="mono">tamagui</Text>, <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="An info card: the icon sits on a white circle when there's a title, and the action is the full-width v2 Button."
            code={`<Callout
  tone="info"
  icon={Gift}
  title="Earn more free months"
  description="1 month free for every friend who takes the 12-month plan."
  action={{ label: 'Invite friends', iconAfter: ExternalLink, onPress: invite }}
/>`}
          >
            <Frame>
              <Callout
                tone="info"
                icon={Gift}
                title="Earn more free months"
                description="1 month free for every friend who takes the 12-month plan."
                action={{ label: 'Invite friends', iconAfter: ExternalLink, onPress: noop }}
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Banner"
            description='layout="banner": tinted text with a black pill action at the end. live announces it to screen readers when it appears (warning and danger use role="alert").'
            code={`<Callout
  layout="banner"
  tone="warning"
  icon={Pause}
  live
  description="Investing is paused. No new orders will be placed."
  action={{ label: 'Resume', icon: Play, onPress: resume }}
/>`}
          >
            <PausedDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Note"
            description="No title and no action: a quiet grey note."
            code={`<Callout icon={ShieldCheck}>
  No subscription fee is taken for a month that ends in loss.
</Callout>`}
          >
            <Frame>
              <Callout icon={ShieldCheck}>
                No subscription fee is taken for a month that ends in loss.
              </Callout>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Row"
            description='layout="row": a label with a value at the end. Screen readers on native hear "label: value".'
            code={`<Callout layout="row" icon={Shield} value="₹1,305">
  Most you can lose on this order
</Callout>`}
          >
            <Frame>
              <YStack gap="3">
                <Callout layout="row" icon={Shield} value="₹1,305">
                  Most you can lose on this order
                </Callout>
                <Callout layout="row" tone="success" value="₹2,410" valueColor="green10">
                  Most you can gain
                </Callout>
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Tones"
            description="neutral, info, success, warning and danger, each with a default icon. Pass icon to swap it or icon={null} to hide it."
            code={`<Callout tone="neutral" title="Heads up" description="..." />
<Callout tone="info" title="New" description="..." />
<Callout tone="success" title="Done" description="..." />
<Callout tone="warning" title="Check this" description="..." />
<Callout tone="danger" title="Failed" description="..." />`}
          >
            <Frame>
              <YStack gap="3">
                {TONES.map((tone) => (
                  <Callout
                    key={tone}
                    tone={tone}
                    title={TONE_COPY[tone][0]}
                    description={TONE_COPY[tone][1]}
                  />
                ))}
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Banner tones"
            description="Banners without a title tint their text with the tone."
            code={`<Callout layout="banner" tone="success" description="Payment received." />
<Callout layout="banner" tone="danger" description="Card declined." action={{ label: 'Retry' }} />`}
          >
            <Frame>
              <YStack gap="3">
                {TONES.map((tone) => (
                  <Callout
                    key={tone}
                    layout="banner"
                    tone={tone}
                    description={BANNER_COPY[tone]}
                    action={tone === 'danger' ? { label: 'Retry', onPress: noop } : undefined}
                  />
                ))}
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Dismissible"
            description="dismissible adds a close button. It hides itself, or pass open and onDismiss to control it."
            code={`<Callout
  tone="info"
  dismissible
  onDismiss={() => track('tip_dismissed')}
  title="Tip"
  description="Long-press a row to reorder it."
/>`}
          >
            <DismissDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description='Static callouts are plain content, so they never interrupt. live={true} gives warning and danger role="alert" (assertive) and the rest role="status" (polite); iOS gets an announcement since it has no live regions. Icons are decorative. The close button is named by dismissLabel.'
            code={`<Callout live tone="danger" layout="banner" description="Card declined." />
<Callout live="polite" tone="success" layout="banner" description="Saved." />`}
          >
            <Frame>
              <Text fontSize={13} color="color10">
                See the banner demo above: pause and resume to hear it announced.
              </Text>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

const TONE_COPY: Record<CalloutTone, [string, string]> = {
  neutral: ['Good to know', 'Prices refresh every few seconds during market hours.'],
  info: ['New: weekly reports', 'A short summary lands in your inbox every Monday.'],
  success: ['Bank account linked', 'Withdrawals now go straight to your account.'],
  warning: ['Low balance', 'Add money before Friday to keep your plan running.'],
  danger: ['Payment failed', 'Your card was declined. Try another method.'],
};

const BANNER_COPY: Record<CalloutTone, string> = {
  neutral: 'Markets are closed today.',
  info: 'A new version is available.',
  success: 'Payment received.',
  warning: 'Your plan renews in 3 days.',
  danger: 'Card declined.',
};

function PausedDemo() {
  const [paused, setPaused] = useState(true);
  return (
    <Frame>
      <YStack gap="3">
        {paused ? (
          <Callout
            layout="banner"
            tone="warning"
            icon={Pause}
            live
            description="Investing is paused. No new orders will be placed."
            action={{ label: 'Resume', icon: Play, onPress: () => setPaused(false) }}
          />
        ) : (
          <Callout
            layout="banner"
            tone="success"
            live
            description="Investing resumed."
            action={{
              label: 'Pause',
              icon: Pause,
              variant: 'secondary',
              onPress: () => setPaused(true),
            }}
          />
        )}
      </YStack>
    </Frame>
  );
}

function DismissDemo() {
  const [key, setKey] = useState(0);
  const [gone, setGone] = useState(false);
  return (
    <Frame>
      <YStack gap="3">
        <Callout
          key={key}
          tone="info"
          dismissible
          onDismiss={() => setGone(true)}
          title="Tip"
          description="Long-press a row to reorder it."
        />
        {gone ? (
          <Button
            variant="secondary"
            size="sm"
            fullWidth={false}
            onPress={() => {
              setGone(false);
              setKey((k) => k + 1);
            }}
          >
            show again
          </Button>
        ) : null}
      </YStack>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={345} alignSelf="center">
      {children}
    </View>
  );
}
