import { Bell, Clock, ShieldCheck, Sparkles, X, Zap } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Chip } from '@/components/v2/chip';

export default function ChipShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Chip
          </Text>
          <Text fontSize={15} color="color10">
            Rounded pill for status, metadata and badges. Leading icon, image, dot (optionally
            pulsing) or check, mixed-weight labels, tinted tones, three variants, three sizes plus a
            compact tag, and a round icon-only form.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s chip`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/chip.tsx</Text> into your project. Requires{' '}
            <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="From the designs"
            description="A confirmation pill, a time estimate with a bold run, a profile tag with a dot, and a compliance footer with a shield."
            code={`<Chip check color="color12">you're in</Chip>

<Chip size="lg" icon={Clock}>
  <Chip.Strong>1 min</Chip.Strong>  to finish
</Chip>

<Chip size="sm" variant="outline" dot>your style · moderate</Chip>

<Chip size="sm" icon={ShieldCheck}>Reg. no. 000030454 · listing 7539</Chip>`}
          >
            <YStack gap="4" ai="center">
              <Chip check color="color12" alignSelf="center">
                you're in
              </Chip>
              <Chip size="lg" icon={Clock} alignSelf="center">
                <Chip.Strong>1 min</Chip.Strong>
                {'  to finish'}
              </Chip>
              <View
                backgroundColor="blue2"
                paddingHorizontal="6"
                paddingVertical="3"
                borderRadius="3"
              >
                <Chip size="sm" variant="outline" dot alignSelf="center">
                  your style · moderate
                </Chip>
              </View>
              <Chip size="sm" icon={ShieldCheck} alignSelf="center">
                Reg. no. 000030454 · listing 7539
              </Chip>
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Variants"
            description="subtle (grey fill), outline (white with a hairline border, for tinted backgrounds) and solid (inverted). Chips are plain text to screen readers unless they have onPress; leading icons and dots are hidden from them."
            code={`<Chip variant="subtle" dot>subtle</Chip>
<Chip variant="outline" dot>outline</Chip>
<Chip variant="solid" dot="green10">solid</Chip>`}
          >
            <XStack gap="2" flexWrap="wrap" jc="center">
              <Chip variant="subtle" dot>
                subtle
              </Chip>
              <Chip variant="outline" dot>
                outline
              </Chip>
              <Chip variant="solid" dot="green10">
                solid
              </Chip>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="sm (28), md (34, default) and lg (42). Leading parts scale with the chip."
            code={`<Chip size="sm" check>sm</Chip>
<Chip size="md" check>md</Chip>
<Chip size="lg" check>lg</Chip>`}
          >
            <YStack gap="4">
              {(['sm', 'md', 'lg'] as const).map((size) => (
                <XStack key={size} gap="2" flexWrap="wrap" jc="center" ai="center">
                  <Chip size={size} check color="color12">
                    {size}
                  </Chip>
                  <Chip size={size} icon={Clock}>
                    <Chip.Strong>2 min</Chip.Strong> left
                  </Chip>
                  <Chip size={size} variant="outline" dot="green10">
                    live
                  </Chip>
                </XStack>
              ))}
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Leading slots"
            description="icon, dot, check, or anything via leading. Dot and check take a color."
            code={`<Chip icon={Sparkles}>new</Chip>
<Chip dot="red10">paused</Chip>
<Chip check="green10">verified</Chip>
<Chip leading={<Text fontSize={14}>🇮🇳</Text>}>+91</Chip>`}
          >
            <XStack gap="2" flexWrap="wrap" jc="center">
              <Chip icon={Sparkles}>new</Chip>
              <Chip dot="red10">paused</Chip>
              <Chip check="green10">verified</Chip>
              <Chip leading={<Text fontSize={14}>🇮🇳</Text>}>+91</Chip>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Pressable and removable"
            description="Give it onPress to make it a button with hover and press feedback. trailing takes any node."
            code={`<Chip
  variant={on ? 'solid' : 'outline'}
  icon={Zap}
  onPress={() => setOn(!on)}
>
  fast mode
</Chip>

<Chip trailing={<X size={14} />} onPress={remove}>low risk</Chip>`}
          >
            <PressableDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Live status"
            description="tone tints the pill, label and dot. pulse grows a soft halo out of the dot on the UI thread (a CSS animation, removed on unmount); under reduced motion the dot stays still. Screen readers hear only the label."
            code={`<Chip size="sm" tone="positive" dot pulse>Live</Chip>
<Chip size="sm" tone="positive" dot pulse>Live · 2 open</Chip>
<Chip size="sm" tone="neutral" dot>Closed</Chip>`}
          >
            <XStack gap="3" flexWrap="wrap" jc="center" ai="center">
              <Chip size="sm" tone="positive" dot pulse>
                Live
              </Chip>
              <Chip size="sm" tone="positive" dot pulse>
                Live · 2 open
              </Chip>
              <Chip size="sm" tone="neutral" dot>
                Closed
              </Chip>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Tag"
            description="size='tag' is a 20px uppercase label with 4px corners for order sides, badges and table cells. Combine it with a tone."
            code={`<Chip size="tag" tone="positive">Buy</Chip>
<Chip size="tag" tone="negative">Sell</Chip>
<Chip size="tag" tone="accent">New</Chip>
<Chip size="tag" tone="neutral">Draft</Chip>`}
          >
            <XStack gap="3" flexWrap="wrap" jc="center" ai="center">
              <Chip size="tag" tone="positive">
                Buy
              </Chip>
              <Chip size="tag" tone="negative">
                Sell
              </Chip>
              <Chip size="tag" tone="accent">
                New
              </Chip>
              <Chip size="tag" tone="neutral">
                Draft
              </Chip>
              <Chip size="tag" tone="warning">
                Pending
              </Chip>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Top bar actions"
            description="leading takes any node, such as an emoji or an expo-image Image. A chip with only an icon becomes a round button the chip's height; give it an aria-label (a dev warning reminds you)."
            code={`<XStack gap="2" ai="center">
  <Chip
    variant="outline"
    color="color12"
    leading={<Text fontSize={15} aria-hidden>🎁</Text>}
    onPress={openReferrals}
  >
    Refer & Earn
  </Chip>
  <Chip variant="outline" icon={Bell} aria-label="Notifications" onPress={openInbox} />
</XStack>`}
          >
            <XStack gap="2" ai="center" jc="center">
              <Chip
                variant="outline"
                color="color12"
                textProps={{ fontWeight: '500' }}
                leading={
                  <Text fontSize={15} aria-hidden>
                    🎁
                  </Text>
                }
                onPress={() => {}}
              >
                Refer & Earn
              </Chip>
              <Chip variant="outline" icon={Bell} iconColor="color12" aria-label="Notifications" onPress={() => {}} />
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Tones"
            description="neutral, accent, positive, negative and warning. Tones color the subtle variant; on outline and solid they only set the dot color."
            code={`<Chip tone="neutral" dot>neutral</Chip>
<Chip tone="accent" dot>accent</Chip>
<Chip tone="positive" icon={ShieldCheck}>positive</Chip>
<Chip tone="negative" dot>negative</Chip>
<Chip tone="warning" dot>warning</Chip>
<Chip variant="outline" tone="positive" dot pulse>outline</Chip>`}
          >
            <XStack gap="2" flexWrap="wrap" jc="center">
              <Chip tone="neutral" dot>
                neutral
              </Chip>
              <Chip tone="accent" dot>
                accent
              </Chip>
              <Chip tone="positive" icon={ShieldCheck}>
                positive
              </Chip>
              <Chip tone="negative" dot>
                negative
              </Chip>
              <Chip tone="warning" dot>
                warning
              </Chip>
              <Chip variant="outline" tone="positive" dot pulse>
                outline
              </Chip>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            code={`<Chip disabled onPress={() => {}} icon={Zap}>unavailable</Chip>`}
          >
            <Chip disabled onPress={() => {}} icon={Zap} alignSelf="center">
              unavailable
            </Chip>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function PressableDemo() {
  const [on, setOn] = useState(false);
  const [tags, setTags] = useState(['low risk', 'weekly', 'large caps']);
  return (
    <YStack gap="4" ai="center">
      <Chip
        variant={on ? 'solid' : 'outline'}
        icon={Zap}
        aria-pressed={on}
        onPress={() => setOn(!on)}
        alignSelf="center"
      >
        fast mode
      </Chip>
      <XStack gap="2" flexWrap="wrap" jc="center">
        {tags.map((tag) => (
          <Chip
            key={tag}
            size="sm"
            aria-label={`Remove ${tag}`}
            trailing={<X size={12} color="color10" />}
            onPress={() => setTags((t) => t.filter((x) => x !== tag))}
          >
            {tag}
          </Chip>
        ))}
        {tags.length === 0 ? (
          <Chip
            size="sm"
            variant="outline"
            onPress={() => setTags(['low risk', 'weekly', 'large caps'])}
          >
            reset
          </Chip>
        ) : null}
      </XStack>
    </YStack>
  );
}
