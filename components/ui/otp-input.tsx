import { Ban, Eye, EyeOff } from '@tamagui/lucide-icons-2';
import {
  type ComponentRef,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Platform, Pressable, TextInput, type TextInputProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Text, View, XStack, YStack } from 'tamagui';

export type OtpInputProps = {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChangeText?: (value: string) => void;
  onComplete?: (value: string) => void;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  size?: number;
  gap?: number;
  variant?: 'underline' | 'outline';
  /**
   * Prevent the OS soft keyboard from appearing when this input is focused.
   * Useful when driving the value with a custom on-screen keyboard such as
   * `<Numpad />`. The cursor still blinks on focus.
   */
  suppressNativeKeyboard?: boolean;
  /**
   * Show an eye toggle button next to the cells that masks/unmasks the digits.
   * When hidden, entered digits render as a bullet instead of the numeral.
   */
  toggleVisibility?: boolean;
  /** Initial masked state when `toggleVisibility` is enabled. Defaults to `true` (digits hidden). */
  defaultHidden?: boolean;
};

const toDigits = (s: string, max: number) => s.replace(/\D/g, '').slice(0, max);

export const OtpInput = forwardRef<ComponentRef<typeof TextInput>, OtpInputProps>(
  function OtpInput(
    {
      length = 6,
      value,
      defaultValue = '',
      onChangeText,
      onComplete,
      error,
      disabled = false,
      autoFocus,
      size = 22,
      gap = 28,
      variant = 'underline',
      suppressNativeKeyboard = false,
      toggleVisibility = false,
      defaultHidden = true,
    },
    ref
  ) {
    const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
    useImperativeHandle(ref, () => inputRef.current as ComponentRef<typeof TextInput>, []);

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(() => toDigits(defaultValue, length));
    const currentValue = isControlled ? toDigits(value ?? '', length) : internalValue;

    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(defaultHidden);
    const [externalErrorDismissed, setExternalErrorDismissed] = useState(false);
    useEffect(() => {
      setExternalErrorDismissed(false);
    }, [error]);

    const shownError = externalErrorDismissed ? undefined : error;
    const hasError = !!shownError;

    const shake = useSharedValue(0);
    const shakeStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: shake.value }],
    }));

    useEffect(() => {
      if (hasError) {
        shake.value = withSequence(
          withTiming(-10, { duration: 50 }),
          withTiming(10, { duration: 50 }),
          withTiming(-8, { duration: 50 }),
          withTiming(8, { duration: 50 }),
          withTiming(-4, { duration: 50 }),
          withTiming(0, { duration: 50 })
        );
      }
    }, [hasError, shake]);

    const cursorOpacity = useSharedValue(0);
    useEffect(() => {
      if (focused && !disabled) {
        cursorOpacity.value = 1;
        cursorOpacity.value = withRepeat(
          withSequence(withTiming(0, { duration: 500 }), withTiming(1, { duration: 500 })),
          -1,
          true
        );
      } else {
        cursorOpacity.value = 0;
      }
    }, [focused, disabled, cursorOpacity]);

    const cursorStyle = useAnimatedStyle(() => ({
      opacity: cursorOpacity.value,
    }));

    const handleChange = (text: string) => {
      const next = toDigits(text, length);
      if (!isControlled) setInternalValue(next);
      if (error && !externalErrorDismissed) setExternalErrorDismissed(true);
      onChangeText?.(next);
      if (next.length === length) onComplete?.(next);
    };

    const cursorIndex = currentValue.length;
    const digitColor = hasError ? 'red10' : 'color12';
    const dotColor = hasError ? 'red10' : 'color9';
    const isOutline = variant === 'outline';
    const cellWidth = isOutline ? size * 2.4 : size;
    const cellHeight = isOutline ? size * 2.4 : size * 1.6;
    const resolvedGap = isOutline ? Math.min(gap, 10) : gap;

    return (
      <YStack gap={10} ai="flex-start" o={disabled ? 0.5 : 1}>
        <Animated.View style={shakeStyle}>
         <XStack ai="center" gap={resolvedGap}>
          <View position="relative">
            <XStack gap={resolvedGap} ai="center">
              {Array.from({ length }).map((_, i) => {
                const char = currentValue[i];
                const isCursorHere =
                  focused && !disabled && i === cursorIndex && cursorIndex < length;
                const isActiveCell = isOutline && isCursorHere;
                return (
                  <View
                    key={i}
                    ai="center"
                    jc="center"
                    width={cellWidth}
                    height={cellHeight}
                    position="relative"
                    {...(isOutline && {
                      borderWidth: isActiveCell ? 2 : 1,
                      borderColor: hasError
                        ? 'red10'
                        : isActiveCell
                          ? 'color12'
                          : 'color6',
                      borderRadius: 10,
                    })}
                  >
                    {char !== undefined ? (
                      hidden && toggleVisibility ? (
                        <View
                          width={size * 0.5}
                          height={size * 0.5}
                          borderRadius={size}
                          backgroundColor={digitColor}
                        />
                      ) : (
                        <Text fos={size} col={digitColor} fontWeight="500" lh={`${size * 1.2}px`}>
                          {char}
                        </Text>
                      )
                    ) : (
                      <View
                        width={4}
                        height={4}
                        borderRadius={2}
                        backgroundColor={dotColor}
                        o={isCursorHere ? 0 : 1}
                      />
                    )}
                    {isCursorHere && (
                      <Animated.View
                        pointerEvents="none"
                        style={[
                          cursorStyle,
                          {
                            position: 'absolute',
                            width: 1.5,
                            height: size * 0.95,
                            backgroundColor: hasError ? '#e5484d' : '#888',
                          },
                        ]}
                      />
                    )}
                  </View>
                );
              })}
            </XStack>
            <TextInput
              ref={inputRef}
              value={currentValue}
              onChangeText={handleChange}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              keyboardType="number-pad"
              inputMode="numeric"
              showSoftInputOnFocus={!suppressNativeKeyboard}
              caretHidden={suppressNativeKeyboard}
              contextMenuHidden={suppressNativeKeyboard}
              maxLength={length}
              autoComplete={
                Platform.select({
                  android: 'sms-otp',
                  default: 'one-time-code',
                }) as TextInputProps['autoComplete']
              }
              textContentType="oneTimeCode"
              editable={!disabled}
              autoFocus={autoFocus}
              accessibilityLabel={`${length} digit verification code`}
              accessibilityHint={`Enter the ${length} digit code sent to you.`}
              // @ts-expect-error – web-only aria
              aria-label={`${length} digit verification code`}
              selectionColor="transparent"
              cursorColor="transparent"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: 0,
                color: 'transparent',
                // @ts-expect-error – web-only
                caretColor: 'transparent',
              }}
            />
          </View>
          {toggleVisibility && (
            <Pressable
              onPress={() => setHidden((h) => !h)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={hidden ? 'Show code' : 'Hide code'}
            >
              {hidden ? (
                <Eye size={size * 0.9} color="color11" />
              ) : (
                <EyeOff size={size * 0.9} color="color11" />
              )}
            </Pressable>
          )}
         </XStack>
        </Animated.View>
        {hasError && (
          <XStack ai="center" gap={6}>
            <Ban size={14} color="red10" />
            <Text fos={13} col="red10">
              {shownError}
            </Text>
          </XStack>
        )}
      </YStack>
    );
  }
);
