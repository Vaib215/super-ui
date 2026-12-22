import {
  isValidElement,
  memo,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { Platform, StyleSheet } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { Text, View, XStack, YStack, useTheme, useThemeName, type ColorTokens, type XStackProps } from 'tamagui';
import { haptic } from '@/components/v2/haptics';

const isWeb = Platform.OS === 'web';
// Native: each tab is one accessible element named by its label (and badge).
const nativeGroup = isWeb ? null : { accessible: true };

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type TabBarIcon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

/** Draw the icon yourself, e.g. to swap outline and filled icons. `color` is a resolved color string. */
export type TabBarIconRenderer = (props: { focused: boolean; color: string; size: number }) => ReactNode;

export type TabBarItem = {
  value: string;
  label: string;
  icon?: TabBarIcon;
  /** Icon for the active tab, e.g. a filled variant. Defaults to `icon`. */
  activeIcon?: TabBarIcon;
  /** Overrides `icon` and `activeIcon`. */
  renderIcon?: TabBarIconRenderer;
  /** `true` shows a dot; a number shows a count (99+ past 99); a string shows as is. */
  badge?: boolean | number | string;
  /** What screen readers hear for the badge. Defaults to "new" or "3 new". */
  badgeLabel?: string;
  disabled?: boolean;
  /** Screen-reader name. Defaults to the label. */
  accessibilityLabel?: string;
  testID?: string;
};

export type TabBarProps = Omit<XStackProps, 'children'> & {
  items: readonly TabBarItem[];
  /** Controlled active tab. Pair with `onValueChange`. */
  value?: string;
  defaultValue?: string;
  /** Called when a different tab is pressed. */
  onValueChange?: (value: string) => void;
  /** Called when the active tab is pressed again, e.g. to scroll to the top. */
  onReselect?: (value: string) => void;
  onLongPress?: (value: string) => void;
  /** Pad the bottom safe-area inset (home indicator). Default `true`. */
  safeArea?: boolean;
  /** Bottom inset to use instead of the one from `SafeAreaProvider`. */
  bottomInset?: number;
  activeColor?: ColorTokens;
  inactiveColor?: ColorTokens;
  /** Hairline along the top edge. Default `true`. */
  border?: boolean;
  borderColor?: ColorTokens;
  badgeColor?: ColorTokens;
  /** Show labels under the icons. Default `true`. */
  showLabels?: boolean;
  /** Uppercase, letter-spaced labels as in the design. Default `true`. */
  uppercase?: boolean;
  iconSize?: number;
  /** Selection tick on iOS and Android. Default `true`. */
  haptics?: boolean;
  /** Names the tab list for screen readers. Default `Tabs`. */
  'aria-label'?: string;
};

function TabBarRoot({
  items,
  value,
  defaultValue,
  onValueChange,
  onReselect,
  onLongPress,
  safeArea = true,
  bottomInset,
  activeColor = 'color12',
  inactiveColor = 'color9',
  border = true,
  borderColor = 'color5',
  badgeColor = 'red10',
  showLabels = true,
  uppercase = true,
  iconSize = 24,
  haptics = true,
  backgroundColor,
  'aria-label': ariaLabel = 'Tabs',
  ...rest
}: TabBarProps) {
  const dark = useThemeName().startsWith('dark');
  const reducedMotion = useReducedMotion();
  const safeBottom = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const inset = bottomInset ?? (safeArea ? safeBottom : 0);
  const surface = backgroundColor ?? (dark ? 'color1' : 'white1');

  const [inner, setInner] = useState(defaultValue ?? items.find((i) => !i.disabled)?.value);
  const controlled = value !== undefined;
  const active = controlled ? value : inner;

  const live = useRef({ items, active, controlled, onValueChange, onReselect, onLongPress, haptics });
  useEffect(() => {
    live.current = { items, active, controlled, onValueChange, onReselect, onLongPress, haptics };
  });

  const nodes = useRef(new Map<string, any>());
  const setNode = useCallback((v: string, node: any) => {
    if (node) nodes.current.set(v, node);
    else nodes.current.delete(v);
  }, []);

  const press = useCallback((v: string) => {
    const l = live.current;
    if (l.items.find((i) => i.value === v)?.disabled) return;
    if (v === l.active) {
      l.onReselect?.(v);
      return;
    }
    if (!l.controlled) setInner(v);
    l.onValueChange?.(v);
    if (l.haptics) haptic.selection();
  }, []);

  const longPress = useCallback((v: string) => live.current.onLongPress?.(v), []);

  // Arrow keys move focus; Enter / Space switch tabs (manual activation, so a screen
  // doesn't load for every tab you pass on the way).
  const move = useCallback((from: string, key: string) => {
    const enabled = live.current.items.filter((i) => !i.disabled);
    if (enabled.length === 0) return false;
    const i = enabled.findIndex((e) => e.value === from);
    const last = enabled.length - 1;
    let to: number;
    if (key === 'ArrowRight') to = i >= last ? 0 : i + 1;
    else if (key === 'ArrowLeft') to = i <= 0 ? last : i - 1;
    else if (key === 'Home') to = 0;
    else if (key === 'End') to = last;
    else return false;
    nodes.current.get(enabled[to].value)?.focus?.();
    return true;
  }, []);

  const tabStop = items.some((i) => i.value === active && !i.disabled)
    ? active
    : items.find((i) => !i.disabled)?.value;

  return (
    <XStack
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      width="100%"
      backgroundColor={surface}
      borderTopWidth={border ? (isWeb ? 1 : StyleSheet.hairlineWidth) : 0}
      borderTopColor={borderColor}
      paddingTop={8}
      paddingBottom={Math.max(inset, 8)}
      {...rest}
    >
      {items.map((item) => (
        <Tab
          key={item.value}
          item={item}
          focused={item.value === active}
          tabbable={item.value === tabStop}
          activeColor={activeColor}
          inactiveColor={inactiveColor}
          badgeColor={badgeColor}
          surface={surface}
          showLabels={showLabels}
          uppercase={uppercase}
          iconSize={iconSize}
          reducedMotion={reducedMotion}
          press={press}
          longPress={longPress}
          move={move}
          setNode={setNode}
        />
      ))}
    </XStack>
  );
}

type TabProps = {
  item: TabBarItem;
  focused: boolean;
  tabbable: boolean;
  activeColor: ColorTokens;
  inactiveColor: ColorTokens;
  badgeColor: ColorTokens;
  surface: ColorTokens | string;
  showLabels: boolean;
  uppercase: boolean;
  iconSize: number;
  reducedMotion: boolean;
  press: (v: string) => void;
  longPress: (v: string) => void;
  move: (from: string, key: string) => boolean;
  setNode: (v: string, node: any) => void;
};

const Tab = memo(function Tab({
  item,
  focused,
  tabbable,
  activeColor,
  inactiveColor,
  badgeColor,
  surface,
  showLabels,
  uppercase,
  iconSize,
  reducedMotion,
  press,
  longPress,
  move,
  setNode,
}: TabProps) {
  const theme = useTheme();
  const color = focused ? activeColor : inactiveColor;
  const resolved = resolveColor(theme, color);
  const disabled = !!item.disabled;

  let icon: ReactNode = null;
  if (item.renderIcon) icon = item.renderIcon({ focused, color: resolved, size: iconSize });
  else {
    const source = focused ? (item.activeIcon ?? item.icon) : item.icon;
    if (source) icon = renderIcon(source, iconSize, resolved);
  }

  const badge = item.badge;
  const hasBadge = badge != null && badge !== false && badge !== 0 && badge !== '';
  const badgeText =
    typeof badge === 'number' ? (badge > 99 ? '99+' : String(badge)) : typeof badge === 'string' ? badge : null;
  const badgeSpoken =
    item.badgeLabel ?? (typeof badge === 'number' ? `${badge} new` : typeof badge === 'string' ? badge : 'new');
  const name = item.accessibilityLabel ?? item.label;
  const label = hasBadge ? `${name}, ${badgeSpoken}` : name;

  return (
    <YStack
      ref={(node: any) => setNode(item.value, node)}
      role="tab"
      aria-selected={focused}
      aria-disabled={disabled || undefined}
      aria-label={label}
      tabIndex={tabbable && !disabled ? 0 : -1}
      {...nativeGroup}
      testID={item.testID}
      onPress={disabled ? undefined : () => press(item.value)}
      onLongPress={disabled ? undefined : () => longPress(item.value)}
      onKeyDown={(e: any) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          if (!disabled) press(item.value);
        } else if (move(item.value, e.key)) {
          e.preventDefault();
        }
      }}
      flexGrow={1}
      flexShrink={1}
      flexBasis={0}
      minWidth={0}
      minHeight={44}
      ai="center"
      jc="center"
      gap={4}
      paddingVertical={2}
      borderRadius={8}
      opacity={disabled ? 0.4 : ('press:0.6' as any)}
      scale={disabled || reducedMotion ? undefined : ('press:0.94' as any)}
      transition={reducedMotion ? undefined : 'quick'}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      userSelect="none"
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={-2}
    >
      <View aria-hidden position="relative" width={iconSize} height={iconSize} ai="center" jc="center">
        {icon}
        {hasBadge ? (
          badgeText == null ? (
            <View
              position="absolute"
              top={-1}
              right={-3}
              width={9}
              height={9}
              borderRadius={5}
              borderWidth={1.5}
              borderColor={surface as ColorTokens}
              backgroundColor={badgeColor}
            />
          ) : (
            <View
              position="absolute"
              top={-5}
              left={iconSize - 8}
              minWidth={17}
              height={17}
              paddingHorizontal={4}
              borderRadius={9}
              borderWidth={1.5}
              borderColor={surface as ColorTokens}
              backgroundColor={badgeColor}
              ai="center"
              jc="center"
            >
              <Text fontSize={10} lineHeight="12px" fontWeight="600" color="white1" numberOfLines={1}>
                {badgeText}
              </Text>
            </View>
          )
        ) : null}
      </View>
      {showLabels ? (
        <Text
          aria-hidden
          fontSize={uppercase ? 10 : 11}
          lineHeight="13px"
          letterSpacing={uppercase ? 0.6 : 0}
          textTransform={uppercase ? 'uppercase' : 'none'}
          fontWeight={focused ? '500' : '400'}
          color={color}
          numberOfLines={1}
          maxWidth="100%"
          paddingHorizontal={2}
        >
          {item.label}
        </Text>
      ) : null}
    </YStack>
  );
});

// ── Navigation adapter ───────────────────────────────────────────

/** The parts of a react-navigation route the adapter reads. */
type NavigationRoute = { key: string; name: string; params?: object };

/** The parts of a bottom-tab screen's `options` the adapter reads. */
type NavigationOptions = {
  title?: string;
  tabBarLabel?: string | ((props: any) => ReactNode);
  tabBarIcon?: (props: { focused: boolean; color: string; size: number }) => ReactNode;
  tabBarBadge?: number | string;
  tabBarAccessibilityLabel?: string;
  tabBarButtonTestID?: string;
  tabBarItemStyle?: unknown;
};

/** Emits `tabPress` / `tabLongPress`; returns the event, whose `defaultPrevented` is read. */
type TabEventEmitter = {
  emit(event: { type: 'tabPress' | 'tabLongPress'; target?: string; canPreventDefault?: boolean }): unknown;
};

/**
 * Typed by shape so this file doesn't depend on `@react-navigation/bottom-tabs`. Both
 * shapes of the `props` that `<Tabs tabBar={(props) => …}>` receives satisfy it:
 * expo-router 58+ (`emitter` + `navigateToTab`) and react-navigation 7 / older expo-router
 * (`navigation`).
 */
export type TabBarNavigationProps = Omit<
  TabBarProps,
  'items' | 'value' | 'defaultValue' | 'onValueChange' | 'onReselect' | 'onLongPress'
> & {
  state: { index: number; routes: NavigationRoute[] };
  descriptors: Record<string, { options: NavigationOptions }>;
  insets?: { bottom: number };
} & (
    | {
        /** expo-router 58+. */
        emitter: TabEventEmitter;
        navigateToTab: (routeKey: string) => void;
        navigation?: undefined;
      }
    | {
        /** react-navigation 7 and older expo-router. */
        navigation: TabEventEmitter & { navigate(...args: any[]): void };
        emitter?: undefined;
        navigateToTab?: undefined;
      }
  );

/**
 * `<Tabs tabBar={(props) => <TabBar.Navigation {...props} />}>` with expo-router or
 * react-navigation. Reads each screen's `title` / `tabBarLabel`, `tabBarIcon`, `tabBarBadge`
 * and `tabBarAccessibilityLabel`, hides `href: null` routes, and emits `tabPress` /
 * `tabLongPress` so listeners (and scroll-to-top) keep working.
 */
function TabBarNavigation({
  state,
  descriptors,
  navigation,
  emitter: emitterProp,
  navigateToTab,
  insets,
  bottomInset,
  ...rest
}: TabBarNavigationProps) {
  const emitter = (emitterProp ?? navigation) as TabEventEmitter;

  const routes = state.routes.filter((route) => {
    const style = StyleSheet.flatten(descriptors[route.key]?.options.tabBarItemStyle as any) as
      | { display?: string }
      | undefined;
    return style?.display !== 'none';
  });

  const items: TabBarItem[] = routes.map((route) => {
    const options = descriptors[route.key]?.options ?? {};
    const label =
      typeof options.tabBarLabel === 'string' ? options.tabBarLabel : (options.title ?? route.name);
    return {
      value: route.key,
      label,
      renderIcon: options.tabBarIcon,
      badge: options.tabBarBadge,
      accessibilityLabel: options.tabBarAccessibilityLabel,
      testID: options.tabBarButtonTestID,
    };
  });

  const find = (key: string) => state.routes.find((r) => r.key === key);
  const pressRoute = (key: string, focused: boolean) => {
    const route = find(key);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: key, canPreventDefault: true });
    const prevented = !!(event as { defaultPrevented?: boolean } | undefined)?.defaultPrevented;
    if (focused || prevented) return;
    if (navigateToTab) navigateToTab(route.key);
    else navigation?.navigate(route.name, route.params);
  };

  return (
    <TabBarRoot
      {...rest}
      items={items}
      value={state.routes[state.index]?.key}
      onValueChange={(key) => pressRoute(key, false)}
      onReselect={(key) => pressRoute(key, true)}
      onLongPress={(key) => emitter.emit({ type: 'tabLongPress', target: key })}
      bottomInset={bottomInset ?? insets?.bottom}
    />
  );
}

function renderIcon(icon: TabBarIcon, size: number, color: string) {
  if (icon == null || icon === false) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && '$$typeof' in (icon as object))) {
    const Icon = icon as ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
    return <Icon size={size} color={color} strokeWidth={1.5} />;
  }
  return icon as ReactNode;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

/** Bottom tab bar: outline icons over small uppercase labels, badges, safe-area padding. */
export const TabBar = Object.assign(TabBarRoot, {
  /** Adapter for expo-router / react-navigation `<Tabs tabBar={...}>`. */
  Navigation: TabBarNavigation,
});
