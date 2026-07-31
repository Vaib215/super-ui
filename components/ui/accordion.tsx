import { type ReactNode, useEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Text, View, XStack, YStack, type ViewProps } from 'tamagui';

export type AccordionItem = {
  id: string | number;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

export type AccordionProps = Omit<ViewProps, 'children'> & {
  items: AccordionItem[];
  /** Allow multiple items open at once. Defaults to false. */
  multiple?: boolean;
  /** Controlled set of open ids. */
  value?: (string | number)[];
  /** Uncontrolled initial set of open ids. */
  defaultValue?: (string | number)[];
  onValueChange?: (ids: (string | number)[]) => void;
  /** Show the trailing chevron icon. Defaults to true. */
  showChevron?: boolean;
};

const SPRING = { damping: 26, stiffness: 260, mass: 0.9 };

function Chevron({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 9L12 15L18 9"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function AccordionRow({
  item,
  open,
  onToggle,
  showChevron,
}: {
  item: AccordionItem;
  open: boolean;
  onToggle: () => void;
  showChevron: boolean;
}) {
  const animation = useSharedValue(open ? 1 : 0);
  const measuredHeight = useSharedValue(0);

  useEffect(() => {
    animation.value = withSpring(open ? 1 : 0, SPRING);
  }, [open, animation]);

  const contentStyle = useAnimatedStyle(() => ({
    height: animation.value * measuredHeight.value,
    opacity: animation.value,
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${animation.value * 180}deg` }],
  }));

  return (
    <YStack>
      <XStack
        ai="center"
        jc="space-between"
        paddingHorizontal="$4"
        paddingVertical="$3.5"
        gap="$3"
        opacity={item.disabled ? 0.5 : 1}
        cursor={item.disabled ? 'default' : 'pointer'}
        hoverStyle={item.disabled ? undefined : { backgroundColor: '$color2' }}
        pressStyle={item.disabled ? undefined : { backgroundColor: '$color3' }}
        onPress={item.disabled ? undefined : onToggle}
      >
        <View flex={1}>
          {typeof item.label === 'string' ? (
            <Text fontSize={15} fontWeight="600" color="$color12">
              {item.label}
            </Text>
          ) : (
            item.label
          )}
        </View>
        {showChevron ? (
          <Animated.View style={chevronStyle}>
            <Chevron color="#9a9a9a" />
          </Animated.View>
        ) : null}
      </XStack>
      <Animated.View style={[{ overflow: 'hidden' }, contentStyle]}>
        <View
          onLayout={(e: LayoutChangeEvent) => {
            const h = e.nativeEvent.layout.height;
            if (h && h !== measuredHeight.value) measuredHeight.value = h;
          }}
          paddingHorizontal="$4"
          paddingBottom="$3.5"
        >
          {typeof item.content === 'string' ? (
            <Text fontSize={14} color="$color11" lineHeight={22}>
              {item.content}
            </Text>
          ) : (
            item.content
          )}
        </View>
      </Animated.View>
    </YStack>
  );
}

function AccordionSeparator() {
  return <View height={1} backgroundColor="$color5" marginHorizontal="$4" />;
}

export function Accordion({
  items,
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  showChevron = true,
  ...rest
}: AccordionProps) {
  const [internal, setInternal] = useState<(string | number)[]>(defaultValue ?? []);
  const isControlled = value !== undefined;
  const openIds = isControlled ? value : internal;

  const setOpenIds = (next: (string | number)[]) => {
    if (!isControlled) setInternal(next);
    onValueChange?.(next);
  };

  const toggle = (id: string | number) => {
    const isOpen = openIds.includes(id);
    if (multiple) {
      setOpenIds(isOpen ? openIds.filter((x) => x !== id) : [...openIds, id]);
    } else {
      setOpenIds(isOpen ? [] : [id]);
    }
  };

  return (
    <YStack
      width="100%"
      borderWidth={1}
      borderColor="$color5"
      borderRadius="$5"
      backgroundColor="$color1"
      overflow="hidden"
      {...rest}
    >
      {items.map((item, i) => (
        <YStack key={String(item.id)}>
          {i > 0 ? <AccordionSeparator /> : null}
          <AccordionRow
            item={item}
            open={openIds.includes(item.id)}
            onToggle={() => toggle(item.id)}
            showChevron={showChevron}
          />
        </YStack>
      ))}
    </YStack>
  );
}
