import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Bell, ChartLine, House, LayoutGrid, List, Search, UserRound, Wallet } from '@tamagui/lucide-icons-2';
import { useMemo, useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { TabBar, type TabBarItem, type TabBarNavigationProps } from '@/components/v2/tab-bar';

/** Outline house with a smile, as in the design. Any icon component with size / color works. */
function HomeIcon({ size = 24, color = '#000', strokeWidth = 1.5 }: { size?: number; color?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.5 10.4c0-.6.3-1.1.8-1.5l5.6-4.3c.6-.5 1.5-.5 2.2 0l5.6 4.3c.5.4.8.9.8 1.5v8.1c0 1-.8 1.8-1.8 1.8H6.3c-1 0-1.8-.8-1.8-1.8v-8.1Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path d="M9.4 14.6c1.5 1.4 3.7 1.4 5.2 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

const DESIGN: TabBarItem[] = [
  { value: 'home', label: 'Home', icon: HomeIcon },
  { value: 'orders', label: 'Orders', icon: List },
  { value: 'account', label: 'Account', icon: UserRound },
];

/** Typed check that the adapter accepts react-navigation's props as they are. */
const renderTabBar = (props: BottomTabBarProps) => <TabBar.Navigation {...props} />;
void renderTabBar;

export default function TabBarShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Tab Bar
          </Text>
          <Text fontSize={15} color="color10">
            A bottom tab bar: thin outline icons over small uppercase labels, black when active and
            grey otherwise, on a white bar with a hairline top edge. Pads the home-indicator inset,
            shows dot or count badges, and works on its own or as the tab bar of an expo-router /
            react-navigation Tabs navigator.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s tab-bar`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/tab-bar.tsx</Text> into your project. Requires{' '}
            <Text fontFamily="mono">tamagui</Text>, <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-safe-area-context</Text> and{' '}
            <Text fontFamily="mono">expo-haptics</Text>. No react-navigation import: the adapter is typed by shape.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="Three tabs as in the design. Equal-width tabs, 24px outline icons, 10px uppercase labels."
            code={`const [tab, setTab] = useState('home');

<TabBar
  value={tab}
  onValueChange={setTab}
  items={[
    { value: 'home', label: 'Home', icon: HomeIcon },
    { value: 'orders', label: 'Orders', icon: List },
    { value: 'account', label: 'Account', icon: UserRound },
  ]}
/>`}
          >
            <Phone>
              <Standalone items={DESIGN} />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Badges"
            description="badge: true for a dot, a number for a count (99+ past 99) or a short string. Screen readers hear “Orders, 3 new”; set badgeLabel to say something else."
            code={`items={[
  { value: 'home', label: 'Home', icon: HomeIcon },
  { value: 'orders', label: 'Orders', icon: List, badge: 3 },
  { value: 'alerts', label: 'Alerts', icon: Bell, badge: true, badgeLabel: 'unread' },
  { value: 'account', label: 'Account', icon: UserRound, badge: 120 },
]}`}
          >
            <Phone>
              <Standalone
                items={[
                  { value: 'home', label: 'Home', icon: HomeIcon },
                  { value: 'orders', label: 'Orders', icon: List, badge: 3 },
                  { value: 'alerts', label: 'Alerts', icon: Bell, badge: true, badgeLabel: 'unread' },
                  { value: 'account', label: 'Account', icon: UserRound, badge: 120 },
                ]}
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Five tabs"
            description="Tabs share the width equally; labels truncate rather than wrap. Disabled tabs are dimmed and skipped by arrow keys."
            code={`items={[
  { value: 'home', label: 'Home', icon: House },
  { value: 'explore', label: 'Explore', icon: Search },
  { value: 'markets', label: 'Markets', icon: ChartLine },
  { value: 'wallet', label: 'Wallet', icon: Wallet },
  { value: 'more', label: 'More', icon: LayoutGrid, disabled: true },
]}`}
          >
            <Phone>
              <Standalone
                items={[
                  { value: 'home', label: 'Home', icon: House },
                  { value: 'explore', label: 'Explore', icon: Search },
                  { value: 'markets', label: 'Markets', icon: ChartLine },
                  { value: 'wallet', label: 'Wallet', icon: Wallet },
                  { value: 'more', label: 'More', icon: LayoutGrid, disabled: true },
                ]}
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Label styles"
            description="uppercase={false} for sentence-case labels, showLabels={false} for icons only (each tab is still named by its label)."
            code={`<TabBar items={items} uppercase={false} />
<TabBar items={items} showLabels={false} />`}
          >
            <Phone>
              <YStack gap="4">
                <Standalone items={DESIGN} uppercase={false} />
                <Standalone items={DESIGN} showLabels={false} />
              </YStack>
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Dark bar"
            description="Recolor with backgroundColor, activeColor, inactiveColor and borderColor."
            code={`<TabBar
  items={items}
  backgroundColor="color12"
  activeColor="white1"
  inactiveColor="color9"
  borderColor="color11"
/>`}
          >
            <Phone>
              <Standalone
                items={DESIGN}
                backgroundColor="color12"
                activeColor="white1"
                inactiveColor="color9"
                borderColor="color11"
              />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="With expo-router Tabs"
            description="Pass TabBar.Navigation as the navigator's tabBar. It reads title / tabBarLabel, tabBarIcon, tabBarBadge and tabBarAccessibilityLabel from each screen, hides href: null routes, uses the navigator's insets, and emits tabPress / tabLongPress so listeners and scroll-to-top keep working. Below, a simulated navigator drives it."
            code={`// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { TabBar } from '@/components/v2/tab-bar';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabBar.Navigation {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: ({ color, size }) => <HomeIcon color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="orders"
        options={{ title: 'Orders', tabBarBadge: 2, tabBarIcon: ({ color, size }) => <List color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: 'Account', tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }}
      />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}`}
          >
            <Phone>
              <SimulatedNavigator />
            </Phone>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="tablist / tab with aria-selected. Only the active tab is in the Tab order; Left / Right / Home / End move focus, Enter or Space switches (manual activation, so screens don't load as you pass them). Icons and badges are hidden; each tab is announced as its label plus the badge. Press feedback dims and slightly shrinks the tab, without the shrink under reduced motion. A light selection haptic plays on phones (haptics={false} to turn off)."
            code={`<TabBar aria-label="Main" items={items} />`}
          >
            <Phone>
              <Standalone items={DESIGN} aria-label="Main" />
            </Phone>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function Phone({ children }: { children: ReactNode }) {
  return (
    <YStack width="100%" maxWidth={393} alignSelf="center" borderRadius={12} overflow="hidden" backgroundColor="color2">
      <View height={64} />
      {children}
    </YStack>
  );
}

function Standalone({
  items,
  ...rest
}: { items: TabBarItem[] } & Omit<React.ComponentProps<typeof TabBar>, 'items' | 'value' | 'onValueChange'>) {
  const [tab, setTab] = useState(items[0].value);
  return <TabBar items={items} value={tab} onValueChange={setTab} safeArea={false} bottomInset={20} {...rest} />;
}

/** A stand-in for react-navigation: same props shape, with a log of emitted events. */
function SimulatedNavigator() {
  const [index, setIndex] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const routes = useMemo(
    () => [
      { key: 'index-1', name: 'index' },
      { key: 'orders-2', name: 'orders' },
      { key: 'account-3', name: 'account' },
      { key: 'settings-4', name: 'settings' },
    ],
    []
  );
  const descriptors: TabBarNavigationProps['descriptors'] = {
    'index-1': { options: { title: 'Home', tabBarIcon: ({ color, size }) => <HomeIcon color={color} size={size} /> } },
    'orders-2': { options: { title: 'Orders', tabBarBadge: 2, tabBarIcon: ({ color, size }) => <List color={color} size={size} /> } },
    'account-3': { options: { title: 'Account', tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> } },
    'settings-4': { options: { title: 'Settings', tabBarItemStyle: { display: 'none' } } },
  };
  const navigation: TabBarNavigationProps['navigation'] = {
    emit: (e) => {
      setLog((l) => [`${e.type} → ${routes.find((r) => r.key === e.target)?.name}`, ...l].slice(0, 3));
      return { defaultPrevented: false };
    },
    navigate: (name: string) => {
      setLog((l) => [`navigate(${name})`, ...l].slice(0, 3));
      setIndex(routes.findIndex((r) => r.name === name));
    },
  };
  return (
    <YStack>
      <YStack paddingHorizontal={16} paddingBottom={12} gap={2} minHeight={60}>
        {log.length === 0 ? (
          <Text fontSize={12} color="color10">
            Press a tab to see the events it emits.
          </Text>
        ) : (
          log.map((line, i) => (
            <Text key={`${line}-${i}`} fontSize={12} fontFamily="mono" color={i === 0 ? 'color12' : 'color10'}>
              {line}
            </Text>
          ))
        )}
      </YStack>
      <TabBar.Navigation
        state={{ index, routes }}
        descriptors={descriptors}
        navigation={navigation}
        insets={{ bottom: 20 }}
      />
    </YStack>
  );
}
