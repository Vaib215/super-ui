import { router, usePathname } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import Svg, { Path } from 'react-native-svg';
import type { ColorTokens } from 'tamagui';
import { Text, View, XStack, YStack, useTheme } from 'tamagui';

function BackIcon({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 17V13C20 11.9391 19.5786 10.9217 18.8284 10.1716C18.0783 9.42143 17.0609 9 16 9H4"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 14L4 9L9 4"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function DefaultStepIcon({ size = 16, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14 3H21V10"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M21 3L11 13"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M21 14V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H4C3.46957 22 2.96086 21.7893 2.58579 21.4142C2.21071 21.0391 2 20.5304 2 20V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H10"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ArrowUpRight({ size = 16, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 17L17 7"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8 7H17V16"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export type StepperStep = string | Record<string, string[]>;

export type StepperOrientation = 'horizontal' | 'vertical';

export type StepperProps = {
  steps: StepperStep[];
  /** Override the route used to compute progress. Defaults to `usePathname()`. */
  pathname?: string;
  /** Layout direction. Defaults to "horizontal". */
  orientation?: StepperOrientation;
  /**
   * Titles displayed next to each step in vertical mode. One entry per top-level
   * step (so the array length matches `steps.length`).
   */
  titles?: string[];
  /**
   * Icon reused for every row in vertical mode. Use `icons` to vary per step.
   * Falls back to a built-in default when neither is provided.
   */
  icon?: ReactNode;
  /**
   * Per-step icons in vertical mode. One entry per top-level step. When both
   * `icon` and `icons` are provided, `icons[i]` wins. Pass a function to
   * receive `{ index, isActive }` and return a node — useful for swapping
   * stroke color based on the active state.
   */
  icons?:
    | ReactNode[]
    | ((args: { index: number; isActive: boolean }) => ReactNode);
  /** Trailing icon shown on the active row in vertical mode. */
  activeIcon?: ReactNode;
  /** Background color of the active row pill in vertical mode. */
  activePillColor?: ColorTokens | string;
  /** Background color of the active row's icon circle in vertical mode. */
  activeMarkerColor?: ColorTokens | string;
  /** Color of the default icon on the active row. */
  activeIconColor?: ColorTokens | string;
  /** Color of the default icon on inactive rows. */
  inactiveIconColor?: ColorTokens | string;
  /** Called when a vertical-mode row is pressed. */
  onStepPress?: (step: StepperStep, index: number) => void;
  height?: number;
  /** Gap between main step blocks. */
  gap?: number;
  /** Corner radius for each step block (and its fill). Defaults to `height`. */
  radius?: number;
  filledColor?: ColorTokens | string;
  emptyColor?: ColorTokens | string;
  /**
   * Show a back arrow above the bar that navigates to the previous sub-step
   * within the same group. Only renders when the active step belongs to a
   * group with sub-sections and is not the first sub-step of that group.
   */
  showBackButton?: boolean;
  /** Override the back navigation. Defaults to `router.push(previousSubPath)`. */
  onBack?: (previousPath: string) => void;
  /** Props forwarded to the inner stepper bar (XStack) in horizontal mode. */
  props?: ComponentProps<typeof XStack>;
  /** Props forwarded to the outer wrapper (YStack). */
  containerProps?: ComponentProps<typeof YStack>;
};

type FlatSegment = { path: string; groupIndex: number };

const flatten = (steps: StepperStep[]): FlatSegment[] => {
  const out: FlatSegment[] = [];
  steps.forEach((step, i) => {
    if (typeof step === 'string') {
      out.push({ path: `/${step}`, groupIndex: i });
      return;
    }
    const entry = Object.entries(step)[0];
    if (!entry) return;
    const [parent, subs] = entry;
    subs.forEach((sub) => {
      out.push({ path: `/${parent}/${sub}`, groupIndex: i });
    });
  });
  return out;
};

const matchIndex = (flat: FlatSegment[], pathname: string) => {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const exact = flat.findIndex((f) => f.path === normalized);
  if (exact !== -1) return exact;
  let best = -1;
  flat.forEach((f, i) => {
    if (normalized === f.path || normalized.startsWith(`${f.path}/`)) best = i;
  });
  return best;
};

export function Stepper({
  steps,
  pathname: pathnameProp,
  orientation = 'horizontal',
  titles,
  icon,
  icons,
  activeIcon,
  activePillColor = '$background',
  activeMarkerColor = '$color12',
  activeIconColor = '$background',
  inactiveIconColor = '$color12',
  onStepPress,
  height = 3,
  gap = 10,
  radius,
  filledColor = '$color12',
  emptyColor = '$color5',
  showBackButton = false,
  onBack,
  props,
  containerProps,
}: StepperProps) {
  const theme = useTheme();
  const routerPath = usePathname();
  const pathname = pathnameProp ?? routerPath;
  const flat = flatten(steps);
  const activeIndex = matchIndex(flat, pathname);
  const r = radius ?? height;

  const active = activeIndex >= 0 ? flat[activeIndex] : undefined;
  const prev = activeIndex > 0 ? flat[activeIndex - 1] : undefined;
  const canGoBack = !!(active && prev && prev.groupIndex === active.groupIndex);

  const handleBack = () => {
    if (!prev) return;
    if (onBack) onBack(prev.path);
    else router.push(prev.path as never);
  };

  if (orientation === 'vertical') {
    const resolveColor = (token: ColorTokens | string): string => {
      if (typeof token === 'string' && token.startsWith('$')) {
        return theme[token.slice(1) as keyof typeof theme]?.get?.() ?? token;
      }
      return token as string;
    };
    const activeIconResolved = resolveColor(activeIconColor);
    const inactiveIconResolved = resolveColor(inactiveIconColor);

    return (
      <YStack width="100%" gap="$2" {...containerProps}>
        {steps.map((step, groupIndex) => {
          const stepTitle = titles?.[groupIndex] ?? '';
          const isActive = !!active && active.groupIndex === groupIndex;
          const iconColor = isActive ? activeIconResolved : inactiveIconResolved;
          const perStepIcon =
            typeof icons === 'function'
              ? icons({ index: groupIndex, isActive })
              : Array.isArray(icons)
                ? icons[groupIndex]
                : undefined;
          const stepIcon = perStepIcon ?? icon;
          return (
            <XStack
              key={groupIndex}
              ai="center"
              gap="$3"
              paddingVertical="$2"
              paddingLeft="$2"
              paddingRight="$3"
              borderRadius={999}
              backgroundColor={
                isActive ? (activePillColor as ColorTokens) : 'transparent'
              }
              cursor={onStepPress ? 'pointer' : undefined}
              onPress={onStepPress ? () => onStepPress(step, groupIndex) : undefined}
              pressStyle={onStepPress ? { opacity: 0.85 } : undefined}
              hoverStyle={
                onStepPress && !isActive ? { backgroundColor: '$color3' } : undefined
              }
            >
              <View
                width={32}
                height={32}
                borderRadius={16}
                ai="center"
                jc="center"
                backgroundColor={
                  isActive ? (activeMarkerColor as ColorTokens) : 'transparent'
                }
              >
                {stepIcon ?? <DefaultStepIcon size={16} color={iconColor} />}
              </View>
              <Text flex={1} fontSize={14} fontWeight="500" color="$color12">
                {stepTitle}
              </Text>
              {isActive
                ? (activeIcon ?? (
                    <ArrowUpRight
                      size={16}
                      color={theme.color12?.get?.() ?? '#000'}
                    />
                  ))
                : null}
            </XStack>
          );
        })}
      </YStack>
    );
  }

  return (
    <YStack width="100%" gap="$2" {...containerProps}>
      {showBackButton ? (
        <XStack height={32} ai="center">
          {canGoBack ? (
            <View
              onPress={handleBack}
              cursor="pointer"
              padding="$1"
              borderRadius="$2"
              hoverStyle={{ backgroundColor: '$color3' }}
              pressStyle={{ backgroundColor: '$color4' }}
            >
              <BackIcon size={24} color={theme.color12?.get() ?? '#000'} />
            </View>
          ) : null}
        </XStack>
      ) : null}
      <XStack ai="center" width="100%" {...props}>
        {steps.map((step, groupIndex) => {
          const subs = flat.filter((f) => f.groupIndex === groupIndex);
          const isLastGroup = groupIndex === steps.length - 1;
          return (
            <XStack
              key={groupIndex}
              flex={1}
              height={height}
              borderRadius={r}
              overflow="hidden"
              backgroundColor={emptyColor as ColorTokens}
              marginRight={isLastGroup ? 0 : gap}
            >
              {subs.map((segment) => {
                const i = flat.indexOf(segment);
                const filled = activeIndex >= 0 && i <= activeIndex;
                return (
                  <View
                    key={segment.path}
                    flex={1}
                    height={height}
                    backgroundColor={emptyColor as ColorTokens}
                    overflow="hidden"
                  >
                    <View
                      height={height}
                      width={filled ? '100%' : '0%'}
                      backgroundColor={filledColor as ColorTokens}
                      transition="smooth"
                    />
                  </View>
                );
              })}
            </XStack>
          );
        })}
      </XStack>
    </YStack>
  );
}
