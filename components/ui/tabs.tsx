import { type ReactNode, useEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {
  Text,
  View,
  XStack,
  YStack,
  useTheme,
  type XStackProps,
} from 'tamagui';

export type TabsOption<T extends string = string> = {
  value: T;
  label: ReactNode;
  /** Optional secondary line rendered below `label` inside the pill. */
  sublabel?: ReactNode;
  /** Optional content shown when this option is selected. */
  content?: ReactNode;
  disabled?: boolean;
};

export type TabsSize = 'small' | 'medium' | 'large';

export type TabsVariant = 'filled' | 'outlined';

export type TabsProps<T extends string = string> = Omit<
  XStackProps,
  'children' | 'onChange'
> & {
  options: TabsOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  size?: TabsSize;
  /**
   * `filled` (default) renders a pill-style segmented control with a dark
   * background sliding behind the selected option. `outlined` renders a flat
   * row with an underline sliding beneath the selected option.
   */
  variant?: TabsVariant;
  disabled?: boolean;
  /** Stretch tabs to fill the parent width. */
  fullWidth?: boolean;
  /** Space between the tabs row and the content area when `content` is provided. */
  contentGap?: number;
  /** Optional content rendered to the left of the tabs in the same row. */
  leading?: ReactNode;
};

const SIZE_TOKENS: Record<
  TabsSize,
  {
    fontSize: number;
    sublabelFontSize: number;
    height: number;
    paddingX: number;
    containerPadding: number;
  }
> = {
  small: { fontSize: 12, sublabelFontSize: 10, height: 28, paddingX: 12, containerPadding: 3 },
  medium: { fontSize: 14, sublabelFontSize: 11, height: 36, paddingX: 18, containerPadding: 4 },
  large: { fontSize: 16, sublabelFontSize: 13, height: 44, paddingX: 22, containerPadding: 5 },
};

const SPRING = { damping: 22, stiffness: 240, mass: 0.9 };

export function Tabs<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  size = 'medium',
  variant = 'filled',
  disabled: groupDisabled = false,
  fullWidth = false,
  contentGap = 12,
  leading,
  ...rest
}: TabsProps<T>) {
  const isOutlined = variant === 'outlined';
  const [internal, setInternal] = useState<T | undefined>(
    defaultValue ?? options[0]?.value
  );
  const isControlled = value !== undefined;
  const selected = isControlled ? value : internal;
  const sizing = SIZE_TOKENS[size];
  const hasAnySublabel = options.some((o) => o.sublabel != null);
  const itemHeight =
    sizing.height + (hasAnySublabel ? sizing.sublabelFontSize + 4 : 0);
  const containerRadius = itemHeight / 2 + sizing.containerPadding;
  const itemRadius = itemHeight / 2;

  const theme = useTheme();
  const indicatorBg = theme.color12?.val ?? '#111';

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === selected)
  );
  const hasAnyContent = options.some((o) => o.content != null);

  const [layouts, setLayouts] = useState<Record<string, { x: number; width: number }>>(
    {}
  );
  const indicatorX = useSharedValue(0);
  const indicatorW = useSharedValue(0);
  const ready = useSharedValue(0);

  useEffect(() => {
    if (!selected) return;
    const target = layouts[selected];
    if (!target) return;
    if (ready.value === 0) {
      indicatorX.value = target.x;
      indicatorW.value = target.width;
      ready.value = 1;
    } else {
      indicatorX.value = withSpring(target.x, SPRING);
      indicatorW.value = withSpring(target.width, SPRING);
    }
  }, [selected, layouts, indicatorX, indicatorW, ready]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorW.value,
    opacity: ready.value,
  }));

  const [contentWidth, setContentWidth] = useState(0);
  const contentTranslate = useSharedValue(0);
  const contentReady = useSharedValue(0);

  useEffect(() => {
    if (!hasAnyContent || contentWidth === 0) return;
    const target = -selectedIndex * contentWidth;
    if (contentReady.value === 0) {
      contentTranslate.value = target;
      contentReady.value = 1;
    } else {
      contentTranslate.value = withSpring(target, SPRING);
    }
  }, [selectedIndex, contentWidth, hasAnyContent, contentTranslate, contentReady]);

  const contentSlideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: contentTranslate.value }],
  }));

  const select = (v: T) => {
    if (!isControlled) setInternal(v);
    onValueChange?.(v);
  };

  const underlineThickness = size === 'large' ? 2.5 : 2;

  const tabsRow = (
    <XStack
      backgroundColor={isOutlined ? 'transparent' : '$color3'}
      borderRadius={isOutlined ? 0 : containerRadius}
      padding={isOutlined ? 0 : sizing.containerPadding}
      alignSelf={fullWidth ? 'stretch' : 'flex-start'}
      width={fullWidth ? '100%' : undefined}
      o={groupDisabled ? 0.5 : 1}
      position="relative"
      borderBottomWidth={isOutlined ? 1 : 0}
      borderBottomColor="$color5"
    >
      <Animated.View
        pointerEvents="none"
        style={[
          isOutlined
            ? {
                position: 'absolute',
                bottom: -underlineThickness / 2 - 0.5,
                left: 0,
                height: underlineThickness,
                borderRadius: underlineThickness / 2,
                backgroundColor: indicatorBg,
                zIndex: 2,
              }
            : {
                position: 'absolute',
                top: sizing.containerPadding,
                left: sizing.containerPadding,
                height: itemHeight,
                borderRadius: itemRadius,
                backgroundColor: indicatorBg,
                zIndex: 2,
              },
          indicatorStyle,
        ]}
      />
      {options.map((opt) => {
        const isSelected = selected === opt.value;
        const isDisabled = groupDisabled || opt.disabled;
        const selectedTextColor = isOutlined ? '$color12' : '$color1';
        const unselectedTextColor = isOutlined ? '$color10' : '$color12';
        const selectedSubColor = isOutlined ? '$color11' : '$color1';
        const unselectedSubColor = isOutlined ? '$color10' : '$color10';
        return (
          <View
            key={opt.value}
            onLayout={(e: LayoutChangeEvent) => {
              const { x, width } = e.nativeEvent.layout;
              setLayouts((prev) => {
                const existing = prev[opt.value];
                if (existing && existing.x === x && existing.width === width)
                  return prev;
                return { ...prev, [opt.value]: { x, width } };
              });
            }}
            onPress={isDisabled ? undefined : () => select(opt.value)}
            ai="center"
            jc="center"
            h={itemHeight}
            px={sizing.paddingX}
            flex={fullWidth ? 1 : undefined}
            borderRadius={isOutlined ? 0 : itemRadius}
            cursor={isDisabled ? 'not-allowed' : 'pointer'}
            userSelect="none"
            zIndex={isSelected ? 3 : 1}
            hoverStyle={
              isDisabled || isSelected
                ? undefined
                : isOutlined
                  ? undefined
                  : { backgroundColor: '$color4' }
            }
            pressStyle={isDisabled ? undefined : { scale: 0.97 }}
          >
            {opt.sublabel != null ? (
              <YStack ai="center" jc="center" gap={1}>
                {typeof opt.label === 'string' || typeof opt.label === 'number' ? (
                  <Text
                    fos={sizing.fontSize}
                    col={isSelected ? selectedTextColor : unselectedTextColor}
                    fontWeight={isSelected ? '700' : '500'}
                    userSelect="none"
                    numberOfLines={1}
                    animation="smooth"
                  >
                    {opt.label}
                  </Text>
                ) : (
                  opt.label
                )}
                {typeof opt.sublabel === 'string' ||
                typeof opt.sublabel === 'number' ? (
                  <Text
                    fos={sizing.sublabelFontSize}
                    col={isSelected ? selectedSubColor : unselectedSubColor}
                    opacity={isSelected && !isOutlined ? 0.75 : 1}
                    fontWeight="500"
                    userSelect="none"
                    numberOfLines={1}
                    animation="smooth"
                  >
                    {opt.sublabel}
                  </Text>
                ) : (
                  opt.sublabel
                )}
              </YStack>
            ) : typeof opt.label === 'string' || typeof opt.label === 'number' ? (
              <Text
                fos={sizing.fontSize}
                col={isSelected ? selectedTextColor : unselectedTextColor}
                fontWeight={isSelected ? '700' : '500'}
                userSelect="none"
                numberOfLines={1}
                animation="smooth"
              >
                {opt.label}
              </Text>
            ) : (
              opt.label
            )}
          </View>
        );
      })}
    </XStack>
  );

  const headerRow =
    leading != null ? (
      <XStack ai="center" jc="space-between" gap="$3" width="100%">
        <View flex={1} minWidth={0}>
          {leading}
        </View>
        {tabsRow}
      </XStack>
    ) : (
      tabsRow
    );

  if (!hasAnyContent) {
    return (
      <XStack
        {...rest}
        alignSelf={fullWidth || leading != null ? 'stretch' : 'flex-start'}
        width={leading != null ? '100%' : rest.width}
      >
        {headerRow}
      </XStack>
    );
  }

  return (
    <YStack gap={contentGap} {...rest}>
      {headerRow}
      <View
        width="100%"
        overflow="hidden"
        onLayout={(e: LayoutChangeEvent) => {
          const w = e.nativeEvent.layout.width;
          if (w !== contentWidth) setContentWidth(w);
        }}
      >
        {contentWidth > 0 && (
          <Animated.View
            style={[
              {
                flexDirection: 'row',
                width: contentWidth * options.length,
              },
              contentSlideStyle,
            ]}
          >
            {options.map((opt) => (
              <View key={opt.value} width={contentWidth}>
                {opt.content ?? null}
              </View>
            ))}
          </Animated.View>
        )}
      </View>
    </YStack>
  );
}
