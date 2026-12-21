import { Share2 } from '@tamagui/lucide-icons-2';
import { Platform, ScrollView } from 'react-native';
import Svg, {
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { HeroHeader } from '@/components/v2/hero-header';
import { NavHeader } from '@/components/v2/nav-header';

const noop = () => {};

export default function HeroHeaderShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Hero Header
          </Text>
          <Text fontSize={15} color="color10">
            The top of a detail or promo screen: a small uppercase eyebrow, a large serif title
            and a muted subtitle, either over full-width artwork that fades into the page or under
            a centered illustration. A round back button and a trailing action can sit on top.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s hero-header`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/hero-header.tsx</Text> and{' '}
            <Text fontFamily="mono">components/v2/nav-header.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">expo-image</Text>,{' '}
            <Text fontFamily="mono">react-native-svg</Text>,{' '}
            <Text fontFamily="mono">react-native-safe-area-context</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Artwork behind the top whose bottom fades into the page, a back button over it, and centered text overlapping its lower half."
            code={`<HeroHeader
  backdrop={require('./arch.png')}
  onBack={router.back}
  eyebrow="Growth plan"
  title="₹25K Plan"
  subtitle={'A mix of 3 strategies\\nbacktested over the last 3 years'}
/>`}
          >
            <Phone>
              <HeroHeader
                backdrop={<ArchArt />}
                onBack={noop}
                eyebrow="Growth plan"
                title="₹25K Plan"
                subtitle={'A mix of 3 strategies\nbacktested over the last 3 years'}
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Figma match"
            description="The basket details hero: a 393 × 312 arch whose bottom 90px fades linearly to white, a 38px back button 4px under the status bar, and the text block centred with its eyebrow 174px from the top of the art (whatever the device's inset): 12/16 SemiBold 0.1em eyebrow, 38/44 Fraunces SemiBold title at −0.02em, 14/20 subtitle, 10px apart. All of that is the default; pass your Fraunces face and body font (left out here: this site loads neither)."
            code={`<HeroHeader
  safeArea
  backdrop={require('./arch.png')}
  onBack={router.back}
  eyebrow="Algo basket"
  title="₹1L Basket"
  subtitle="basket of 5 algos · backtested"
  titleFontFamily="Fraunces_600SemiBold"
  fontFamily="figtree"
/>`}
          >
            <Phone>
              <HeroHeader
                safeArea
                backdrop={<ArchArt />}
                onBack={noop}
                eyebrow="Algo basket"
                title="₹1L Basket"
                subtitle="basket of 5 algos · backtested"
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Illustration"
            description="A centered illustration instead of a backdrop, with a colored eyebrow and a two-line title."
            code={`<HeroHeader
  illustration={require('./ticket.png')}
  illustrationSize={{ width: 240, height: 150 }}
  eyebrow="1 friend = 1 free month"
  eyebrowColor="blue10"
  title={'refer a friend, get\\n1 month free every time.'}
  titleSize={30}
  subtitle="When a friend you invite takes the yearly plan, we add one free month to yours. every friend counts."
/>`}
          >
            <Phone>
              <HeroHeader
                illustration={<TicketArt />}
                eyebrow="1 friend = 1 free month"
                eyebrowColor="blue10"
                title={'refer a friend, get\n1 month free every time.'}
                titleSize={30}
                subtitle="When a friend you invite takes the yearly plan, we add one free month to yours. every friend counts."
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Left-aligned, with a trailing action"
            description='align="start" for denser screens. trailing takes any node for the top-right, such as a NavHeader.Action or an icon button. fade={false} keeps the artwork crisp.'
            code={`<HeroHeader
  align="start"
  backdrop={<ArchArt />}
  backdropHeight={220}
  fade={0.7}
  contentOffset={72}
  onBack={router.back}
  trailing={<NavHeader.Action onPress={share}>share</NavHeader.Action>}
  eyebrow="Income plan"
  title="₹10K Plan"
  titleSize={30}
  subtitle="Steadier returns from 2 low-swing strategies"
/>`}
          >
            <Phone>
              <HeroHeader
                align="start"
                backdrop={<ArchArt />}
                backdropHeight={220}
                fade={0.7}
                contentOffset={72}
                onBack={noop}
                trailing={<NavHeader.Action onPress={noop}>share</NavHeader.Action>}
                eyebrow="Income plan"
                title="₹10K Plan"
                titleSize={30}
                subtitle="Steadier returns from 2 low-swing strategies"
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Extra content"
            description="children render under the subtitle, e.g. a call to action. safeArea adds the status-bar inset above the top row on devices."
            code={`<HeroHeader
  safeArea
  illustration={<GiftArt />}
  eyebrow="Limited offer"
  eyebrowColor="green10"
  title="your first month is on us"
  titleSize={28}
  subtitle="Try every plan free for 30 days."
  trailing={<ShareButton />}
>
  <Button fullWidth={false} onPress={start}>start free month</Button>
</HeroHeader>`}
          >
            <Phone>
              <HeroHeader
                safeArea
                illustration={<GiftArt />}
                eyebrow="Limited offer"
                eyebrowColor="green10"
                title="your first month is on us"
                titleSize={28}
                subtitle="Try every plan free for 30 days."
                trailing={
                  <NavHeader.Back aria-label="Share" onPress={noop}>
                    <Share2 size={18} color="color12" strokeWidth={1.5} />
                  </NavHeader.Back>
                }
              >
                <Button fullWidth={false} onPress={noop}>
                  start free month
                </Button>
              </HeroHeader>
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description='The title is a level-1 heading. Artwork is hidden from screen readers unless you pass alt, which makes it an image with that label. The back button is labelled "Back" (change it with backLabel) and is reachable with Tab.'
            code={`<HeroHeader backdrop={arch} alt="Stone archway" title="₹25K Plan" onBack={router.back} backLabel="Back to plans" />`}
          >
            <Text fontSize={14} color="color10">
              Use Tab to reach the back button in the examples above.
            </Text>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function Phone({ children }: { children: React.ReactNode }) {
  return (
    <View
      width="100%"
      maxWidth={393}
      alignSelf="center"
      borderRadius={12}
      overflow="hidden"
      borderWidth={1}
      borderColor="color4"
    >
      {children}
    </View>
  );
}

// ── Artwork (drawn line art, no product imagery) ─────────────────

/** A classical arch with a coffered band, a keystone and fluted pilasters. */
function ArchArt() {
  const cx = 196;
  const cy = 250;
  const coffers = Array.from({ length: 17 }, (_, i) => {
    const a = Math.PI + (Math.PI * (i + 0.5)) / 17;
    return {
      x1: cx + Math.cos(a) * 150,
      y1: cy + Math.sin(a) * 150,
      x2: cx + Math.cos(a) * 172,
      y2: cy + Math.sin(a) * 172,
    };
  });
  const arc = (r: number) => `M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 393 300" preserveAspectRatio="xMidYMin slice">
      <Defs>
        <LinearGradient id="hero-arch-wall" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#e6e6e6" />
          <Stop offset="1" stopColor="#f5f5f5" />
        </LinearGradient>
        <RadialGradient id="hero-arch-glow" cx="50%" cy="85%" r="60%">
          <Stop offset="0" stopColor="#ffffff" />
          <Stop offset="1" stopColor="#f3f3f3" />
        </RadialGradient>
      </Defs>
      <Rect width="393" height="300" fill="url(#hero-arch-wall)" />
      {/* Opening */}
      <Path d={`${arc(140)} L${cx + 140} 300 L${cx - 140} 300 Z`} fill="url(#hero-arch-glow)" />
      {/* Archivolt bands */}
      <G fill="none" stroke="#d2d2d2">
        <Path d={arc(186)} strokeWidth={2} />
        <Path d={arc(180)} strokeWidth={1} />
        <Path d={arc(172)} strokeWidth={1.4} />
        <Path d={arc(150)} strokeWidth={1.4} />
        <Path d={arc(140)} strokeWidth={2} />
      </G>
      <G stroke="#dadada" strokeWidth={1.2}>
        {coffers.map((c, i) => (
          <Line key={i} x1={c.x1} y1={c.y1} x2={c.x2} y2={c.y2} />
        ))}
      </G>
      {/* Keystone */}
      <Path d="M182 60 L210 60 L206 96 L186 96 Z" fill="#f2f2f2" stroke="#cfcfcf" strokeWidth={1.4} />
      <Path d="M190 70 Q196 64 202 70 Q196 84 190 70 Z" fill="none" stroke="#d6d6d6" strokeWidth={1} />
      {/* Pilasters */}
      <G fill="#f1f1f1" stroke="#d0d0d0" strokeWidth={1.4}>
        <Rect x="4" y="232" width="40" height="80" />
        <Rect x="349" y="232" width="40" height="80" />
        <Rect x="0" y="222" width="48" height="12" />
        <Rect x="345" y="222" width="48" height="12" />
      </G>
      <G stroke="#dcdcdc" strokeWidth={1}>
        {[12, 20, 28, 36, 357, 365, 373, 381].map((x) => (
          <Line key={x} x1={x} y1={240} x2={x} y2={300} />
        ))}
      </G>
    </Svg>
  );
}

/** A tilted golden ticket with a soft shadow. */
function TicketArt() {
  return (
    <Svg width={240} height={150} viewBox="0 0 240 150">
      <Defs>
        <LinearGradient id="hero-ticket-gold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#f6dc8c" />
          <Stop offset="0.45" stopColor="#d9a93d" />
          <Stop offset="0.7" stopColor="#f1cf73" />
          <Stop offset="1" stopColor="#b98424" />
        </LinearGradient>
        <RadialGradient id="hero-ticket-shadow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#000" stopOpacity={0.18} />
          <Stop offset="1" stopColor="#000" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx="120" cy="134" rx="96" ry="12" fill="url(#hero-ticket-shadow)" />
      <G transform="rotate(-10 120 70)">
        <Path
          d="M30 24 H210 V54 a14 14 0 0 0 0 28 V112 H30 V82 a14 14 0 0 0 0 -28 Z"
          fill="url(#hero-ticket-gold)"
          stroke="#a8741c"
          strokeWidth={1.5}
        />
        <Rect x="42" y="34" width="156" height="68" rx="4" fill="none" stroke="#8a5d14" strokeOpacity={0.55} strokeDasharray="3 3" />
        <SvgText x="120" y="64" fontSize="22" fontWeight="800" fill="#3d2a08" textAnchor="middle">
          1 MONTH
        </SvgText>
        <SvgText x="120" y="90" fontSize="22" fontWeight="800" fill="#3d2a08" textAnchor="middle">
          FREE
        </SvgText>
      </G>
    </Svg>
  );
}

/** A simple gift box with a ribbon. */
function GiftArt() {
  return (
    <Svg width={120} height={110} viewBox="0 0 120 110">
      <Defs>
        <LinearGradient id="hero-gift-box" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#e9f5ec" />
          <Stop offset="1" stopColor="#cfe8d6" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="60" cy="102" rx="44" ry="6" fill="#000" opacity={0.08} />
      <Rect x="20" y="46" width="80" height="54" rx="4" fill="url(#hero-gift-box)" stroke="#2f8f4e" strokeWidth={1.5} />
      <Rect x="14" y="34" width="92" height="16" rx="3" fill="#e4f2e8" stroke="#2f8f4e" strokeWidth={1.5} />
      <Rect x="54" y="34" width="12" height="66" fill="#2f8f4e" />
      <Path d="M60 34 C44 10 26 22 40 34 Z" fill="none" stroke="#2f8f4e" strokeWidth={2} />
      <Path d="M60 34 C76 10 94 22 80 34 Z" fill="none" stroke="#2f8f4e" strokeWidth={2} />
    </Svg>
  );
}
