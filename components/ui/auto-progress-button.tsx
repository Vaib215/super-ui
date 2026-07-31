import { X } from '@tamagui/lucide-icons-2';
import {
  type ComponentRef,
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Text, View, XStack, type ViewProps } from 'tamagui';

export type AutoProgressButtonSize = 'small' | 'medium' | 'large';

export type AutoProgressButtonProps = Omit<ViewProps, 'children' | 'onPress'> & {
  duration: number;
  onPress: () => void;
  onCancelPress: () => void;
  children: string;
  size?: AutoProgressButtonSize;
  disabled?: boolean;
};

const FINISH_DURATION = 220;

const SIZE_TOKENS: Record<
  AutoProgressButtonSize,
  { fontSize: number; height: number; cancelSize: number; gap: number; iconSize: number }
> = {
  small: { fontSize: 14, height: 40, cancelSize: 34, gap: 8, iconSize: 14 },
  medium: { fontSize: 16, height: 52, cancelSize: 44, gap: 10, iconSize: 18 },
  large: { fontSize: 18, height: 60, cancelSize: 52, gap: 12, iconSize: 20 },
};

type Phase = 'running' | 'cancelled' | 'completing' | 'done';

export const AutoProgressButton = forwardRef<
  ComponentRef<typeof View>,
  AutoProgressButtonProps
>(function AutoProgressButton(
  {
    duration,
    onPress,
    onCancelPress,
    children,
    size = 'medium',
    disabled = false,
    ...rest
  },
  ref
) {
  const sizing = SIZE_TOKENS[size];
  const [phase, setPhase] = useState<Phase>('running');
  const [containerWidth, setContainerWidth] = useState(0);
  const progress = useSharedValue(0);

  const onPressRef = useRef(onPress);
  useEffect(() => {
    onPressRef.current = onPress;
  }, [onPress]);

  const finishAndFire = useCallback(() => {
    setPhase('done');
    onPressRef.current();
  }, []);

  useEffect(() => {
    if (disabled || phase === 'done') return;

    if (phase === 'running') {
      progress.value = withTiming(
        1,
        { duration, easing: Easing.linear },
        (finished) => {
          if (finished) scheduleOnRN(finishAndFire);
        }
      );
    } else if (phase === 'cancelled') {
      progress.value = withTiming(1, { duration: FINISH_DURATION });
    } else if (phase === 'completing') {
      progress.value = withTiming(1, { duration: FINISH_DURATION }, (finished) => {
        if (finished) scheduleOnRN(finishAndFire);
      });
    }

    return () => {
      cancelAnimation(progress);
    };
  }, [phase, disabled, duration, progress, finishAndFire]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const handleMainPress = () => {
    if (disabled || phase === 'done' || phase === 'completing') return;
    if (phase === 'cancelled') {
      finishAndFire();
      return;
    }
    setPhase('completing');
  };

  const handleCancelPress = () => {
    if (disabled || phase === 'done' || phase === 'completing') return;
    if (phase === 'running') {
      setPhase('cancelled');
    } else {
      onCancelPress();
    }
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  const interactive = !disabled && phase !== 'done' && phase !== 'completing';

  return (
    <XStack ai="center" gap={sizing.gap} {...rest}>
      <View
        ref={ref}
        onPress={handleMainPress}
        onLayout={handleLayout}
        accessibilityRole="button"
        accessibilityState={{ disabled: !interactive }}
        flex={1}
        h={sizing.height}
        borderRadius={sizing.height / 2}
        backgroundColor="$color5"
        cursor={interactive ? 'pointer' : 'default'}
        userSelect="none"
        ai="center"
        jc="center"
        position="relative"
      >
        <Text fos={sizing.fontSize} col="$color12" fontWeight="600" userSelect="none">
          {children}
        </Text>
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              borderRadius: sizing.height / 2,
              overflow: 'hidden',
            },
            fillStyle,
          ]}
        >
          <View
            position="absolute"
            left={0}
            top={0}
            bottom={0}
            width={containerWidth}
            backgroundColor="$color12"
            ai="center"
            jc="center"
          >
            <Text fos={sizing.fontSize} col="$color1" fontWeight="600" userSelect="none">
              {children}
            </Text>
          </View>
        </Animated.View>
      </View>
      <View
        onPress={handleCancelPress}
        accessibilityRole="button"
        accessibilityLabel={
          phase === 'cancelled' ? 'Confirm cancel' : 'Cancel auto progress'
        }
        accessibilityState={{ disabled: !interactive }}
        width={sizing.cancelSize}
        height={sizing.cancelSize}
        borderRadius={sizing.cancelSize / 2}
        ai="center"
        jc="center"
        backgroundColor="$color5"
        pressStyle={interactive ? { backgroundColor: '$color6' } : undefined}
        hoverStyle={interactive ? { backgroundColor: '$color6' } : undefined}
        cursor={interactive ? 'pointer' : 'default'}
        userSelect="none"
      >
        <X size={sizing.iconSize} color="$color12" />
      </View>
    </XStack>
  );
});
