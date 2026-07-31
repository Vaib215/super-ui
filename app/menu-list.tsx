import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text, View, YStack } from 'tamagui';

import { Badge } from '@/components/ui/badge';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { MenuList } from '@/components/ui/menu-list';

function Icon({ d }: { d: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d={d}
        stroke="#9a9a9a"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const ICONS = {
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 0 0 3.4 0',
  lock: 'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4',
  card: 'M2 6h20v12H2z M2 10h20',
  globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20',
  help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3 M12 17h.01',
};

function InteractiveDemo() {
  const [pushEnabled, setPushEnabled] = useState(true);
  return (
    <MenuList
      items={[
        {
          id: 'account',
          label: 'Account',
          description: 'Profile, password, email',
          icon: <Icon d={ICONS.user} />,
          onPress: () => {},
        },
        {
          id: 'notifications',
          label: 'Notifications',
          description: pushEnabled ? 'Push enabled' : 'Push disabled',
          icon: <Icon d={ICONS.bell} />,
          trailing: (
            <Badge size="small" variant={pushEnabled ? 'success' : 'neutral'}>
              {pushEnabled ? 'On' : 'Off'}
            </Badge>
          ),
          onPress: () => setPushEnabled((v) => !v),
        },
        {
          id: 'privacy',
          label: 'Privacy & Security',
          icon: <Icon d={ICONS.lock} />,
          onPress: () => {},
        },
      ]}
    />
  );
}

export default function MenuListShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s menu-list`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Menu List
          </Text>
          <Text fontSize={15} color="$color10">
            A grouped list of rows with optional icons, descriptions, and trailing
            content. Great for settings, account screens, and navigation menus.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/menu-list.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">react-native-svg</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Basic"
            description="Pass an array of items. Each item needs an id and a label."
            code={`<MenuList
  items={[
    { id: 'profile', label: 'Profile', onPress: () => {} },
    { id: 'billing', label: 'Billing', onPress: () => {} },
    { id: 'team', label: 'Team', onPress: () => {} },
  ]}
/>`}
          >
            <View width="100%" maxWidth={420}>
              <MenuList
                items={[
                  { id: 'profile', label: 'Profile', onPress: () => {} },
                  { id: 'billing', label: 'Billing', onPress: () => {} },
                  { id: 'team', label: 'Team', onPress: () => {} },
                ]}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="With icons and descriptions"
            description="Optional icon and description on each row."
            code={`<MenuList
  items={[
    {
      id: 'account',
      label: 'Account',
      description: 'Profile, password, email',
      icon: <UserIcon />,
      onPress: () => {},
    },
    {
      id: 'payments',
      label: 'Payments',
      description: '2 cards saved',
      icon: <CardIcon />,
      onPress: () => {},
    },
  ]}
/>`}
          >
            <View width="100%" maxWidth={420}>
              <MenuList
                items={[
                  {
                    id: 'account',
                    label: 'Account',
                    description: 'Profile, password, email',
                    icon: <Icon d={ICONS.user} />,
                    onPress: () => {},
                  },
                  {
                    id: 'payments',
                    label: 'Payments',
                    description: '2 cards saved',
                    icon: <Icon d={ICONS.card} />,
                    onPress: () => {},
                  },
                  {
                    id: 'language',
                    label: 'Language',
                    description: 'English (US)',
                    icon: <Icon d={ICONS.globe} />,
                    onPress: () => {},
                  },
                ]}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Custom trailing content"
            description="Replace the chevron with any node — badges, switches, values, etc."
            code={`<MenuList
  items={[
    {
      id: 'plan',
      label: 'Plan',
      icon: <CardIcon />,
      trailing: <Badge size="small">Pro</Badge>,
      onPress: () => {},
    },
  ]}
/>`}
          >
            <InteractiveDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Disabled and no chevron"
            description="Items can be disabled. Hide the chevron globally with `showChevron={false}`."
            code={`<MenuList
  showChevron={false}
  items={[
    { id: 'help', label: 'Help Center', icon: <HelpIcon /> },
    { id: 'beta', label: 'Beta features', description: 'Coming soon', disabled: true },
  ]}
/>`}
          >
            <View width="100%" maxWidth={420}>
              <MenuList
                showChevron={false}
                items={[
                  {
                    id: 'help',
                    label: 'Help Center',
                    icon: <Icon d={ICONS.help} />,
                    onPress: () => {},
                  },
                  {
                    id: 'beta',
                    label: 'Beta features',
                    description: 'Coming soon',
                    icon: <Icon d={ICONS.bell} />,
                    disabled: true,
                  },
                ]}
              />
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
