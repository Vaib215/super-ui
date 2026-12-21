import { BadgeCheck, Mail, Pencil, ShieldCheck } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { ProfileHeader } from '@/components/v2/profile-header';

const noop = () => {};

export default function ProfileHeaderShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Profile Header
          </Text>
          <Text fontSize={15} color="color10">
            Avatar, name and a short status line for account and settings screens. Photos fall back
            to coloured initials, a badge marks verified people, and the row ends in an icon button.
            The centred layout adds an "Edit photo" link.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s profile-header`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/profile-header.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text> and{' '}
            <Text fontFamily="mono">expo-image</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Row layout: 56px avatar with a verified badge, 20px name, a muted subtitle with an icon, and a round bordered settings button."
            code={`<ProfileHeader
  name="Asha Mehta"
  avatar={photo}
  verified
  subtitle="ID verified"
  subtitleIcon={ShieldCheck}
  onActionPress={openSettings}
  actionLabel="Settings"
/>`}
          >
            <Frame>
              <ProfileHeader
                name="Asha Mehta"
                avatar={<GradientAvatar />}
                verified
                subtitle="ID verified"
                subtitleIcon={ShieldCheck}
                onActionPress={noop}
                actionLabel="Settings"
              />
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Centred"
            description='layout="centered" for a profile page: 72px avatar, name, and a blue link that calls onAvatarPress. Tapping the avatar does the same.'
            code={`<ProfileHeader
  layout="centered"
  name="Asha Mehta"
  avatar={photo}
  onAvatarPress={pickPhoto}
  avatarActionLabel="Edit photo"
/>`}
          >
            <CenteredDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Initials fallback"
            description="Without a photo, or when it fails to load, the avatar shows initials on a colour picked from the name, so the same person always gets the same colour."
            code={`<ProfileHeader name="Rohan Iyer" subtitle="Member since 2021" />
<ProfileHeader name="Meera Pillai" subtitle="Member since 2023" />
<ProfileHeader name="Kabir" subtitle="Guest" initials="K" />`}
          >
            <Frame>
              <YStack gap="4">
                <ProfileHeader name="Rohan Iyer" subtitle="Member since 2021" />
                <ProfileHeader name="Meera Pillai" subtitle="Member since 2023" />
                <ProfileHeader name="Kabir" subtitle="Guest" initials="K" />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="sm, md (default, as in the design) and lg."
            code={`<ProfileHeader size="sm" name="Asha Mehta" verified subtitle="ID verified" />
<ProfileHeader size="md" name="Asha Mehta" verified subtitle="ID verified" />
<ProfileHeader size="lg" name="Asha Mehta" verified subtitle="ID verified" />`}
          >
            <Frame>
              <YStack gap="5">
                {(['sm', 'md', 'lg'] as const).map((size) => (
                  <ProfileHeader
                    key={size}
                    size={size}
                    name="Asha Mehta"
                    verified
                    subtitle="ID verified"
                    subtitleIcon={ShieldCheck}
                    onActionPress={noop}
                  />
                ))}
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Custom subtitle and trailing"
            description="subtitle takes any node; trailing replaces the icon button with anything. actionIcon swaps the button's icon. verified takes a colour."
            code={`<ProfileHeader
  name="Dev Malhotra"
  verified="green10"
  subtitle={<Text fontSize={14} color="green10">Pro plan · renews 12 Mar</Text>}
  onActionPress={edit}
  actionIcon={Pencil}
  actionLabel="Edit profile"
/>
<ProfileHeader
  name="Nisha Rao"
  subtitle="nisha@example.com"
  subtitleIcon={Mail}
  trailing={<BadgeCheck size={22} color="#0588f0" />}
/>`}
          >
            <Frame>
              <YStack gap="5">
                <ProfileHeader
                  name="Dev Malhotra"
                  verified="green10"
                  subtitle={
                    <Text fontSize={14} lineHeight="20px" color="green10">
                      Pro plan · renews 12 Mar
                    </Text>
                  }
                  onActionPress={noop}
                  actionIcon={Pencil}
                  actionLabel="Edit profile"
                />
                <ProfileHeader
                  name="Nisha Rao"
                  subtitle="nisha@example.com"
                  subtitleIcon={Mail}
                  trailing={<BadgeCheck size={22} color="#0588f0" aria-hidden />}
                />
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Avatar on its own"
            description="ProfileHeader.Avatar and ProfileHeader.Action are exported for custom layouts."
            code={`<ProfileHeader.Avatar name="Asha Mehta" size={40} verified />
<ProfileHeader.Avatar name="Rohan Iyer" size={56} />
<ProfileHeader.Avatar name="Meera Pillai" size={72} source={photo} />
<ProfileHeader.Action aria-label="Settings" onPress={openSettings} />`}
          >
            <Frame>
              <View flexDirection="row" ai="center" gap={16} flexWrap="wrap">
                <ProfileHeader.Avatar name="Asha Mehta" size={40} verified />
                <ProfileHeader.Avatar name="Rohan Iyer" size={56} />
                <ProfileHeader.Avatar
                  name="Meera Pillai"
                  size={72}
                  source={<GradientAvatar variant={1} />}
                />
                <ProfileHeader.Action aria-label="Settings" onPress={noop} />
              </View>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description='The name is a heading. The avatar reads as "name, verified". The icon button needs actionLabel. In the centred layout the link is the control and the avatar is a pointer shortcut hidden from screen readers; in a row, onAvatarPress makes the avatar itself a button named by avatarActionLabel. Everything is reachable with Tab and activates with Enter or Space.'
            code={`<ProfileHeader
  name="Asha Mehta"
  verified
  verifiedLabel="verified account"
  onAvatarPress={pickPhoto}
  avatarActionLabel="Change photo"
  onActionPress={openSettings}
  actionLabel="Account settings"
/>`}
          >
            <Frame>
              <ProfileHeader
                name="Asha Mehta"
                verified
                verifiedLabel="verified account"
                onAvatarPress={noop}
                avatarActionLabel="Change photo"
                onActionPress={noop}
                actionLabel="Account settings"
              />
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function CenteredDemo() {
  const [variant, setVariant] = useState(0);
  return (
    <Frame>
      <ProfileHeader
        layout="centered"
        name="Asha Mehta"
        avatar={<GradientAvatar variant={variant} />}
        onAvatarPress={() => setVariant((v) => (v + 1) % GRADIENTS.length)}
        avatarActionLabel="Edit photo"
      />
    </Frame>
  );
}

const GRADIENTS = [
  ['#3b2a20', '#8a5a3c', '#d9a77a'],
  ['#1d3557', '#457b9d', '#a8dadc'],
  ['#2d1e3e', '#7b4b94', '#e0aaff'],
] as const;

/** Abstract head-and-shoulders silhouette on a gradient. Stands in for a photo. */
function GradientAvatar({ variant = 0 }: { variant?: number }) {
  const [a, b, c] = GRADIENTS[variant % GRADIENTS.length];
  const id = `avatar-${variant}`;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={c} />
          <Stop offset="1" stopColor={b} />
        </LinearGradient>
      </Defs>
      <Rect width="100" height="100" fill={`url(#${id})`} />
      <Circle cx="50" cy="40" r="18" fill={a} opacity={0.85} />
      <Circle cx="50" cy="104" r="40" fill={a} opacity={0.85} />
    </Svg>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={393} alignSelf="center" paddingHorizontal={8}>
      {children}
    </View>
  );
}
