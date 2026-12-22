import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import {
  AccessibilityInfo,
  Platform,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import { haptic } from '@/components/v2/haptics';
import Animated, {
  cancelAnimation,
  css,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  Text,
  View,
  XStack,
  YStack,
  useTheme,
  useThemeName,
  type ColorTokens,
  type TextProps,
  type YStackProps,
} from 'tamagui';

export type OtpStatus = 'idle' | 'verifying' | 'error' | 'success';

const isWeb = Platform.OS === 'web';
const onlyDigits = (s: string) => s.replace(/\D/g, '');

/**
 * Turns whatever the hidden input now holds into the code. A paste or SMS autofill
 * replaces the code instead of being squeezed in after the digits already typed.
 */
function nextCode(text: string, prev: string, length: number) {
  const digits = onlyDigits(text);
  if (digits.length <= length) return digits;
  const inserted = text.startsWith(prev)
    ? text.slice(prev.length)
    : text.endsWith(prev)
      ? text.slice(0, text.length - prev.length)
      : text;
  const pasted = onlyDigits(inserted);
  return (pasted.length >= length ? pasted : digits).slice(0, length);
}

function useColor(token: string, fallback: string) {
  const theme = useTheme() as Record<string, { val?: string } | undefined>;
  return theme[token]?.val ?? fallback;
}

type OtpContextValue = { status: OtpStatus };
const OtpContext = createContext<OtpContextValue>({ status: 'idle' });

// ── Root ─────────────────────────────────────────────────────────

export type OtpInputProps = Omit<YStackProps, 'children' | 'onFocus' | 'onBlur' | 'ref'> & {
  /** Number of boxes. */
  length?: number;
  /** Controlled code. Pair with `onValueChange`. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Same as `onValueChange`, so `TextInput`-style props (e.g. `useNumpad().inputProps`) spread on. */
  onChangeText?: (value: string) => void;
  /** Called when the last box is filled, by typing, paste, autofill or a bound numpad. */
  onComplete?: (value: string) => void;
  /** `verifying` and `success` lock the input. `error` shakes the row and turns it red. */
  status?: OtpStatus;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Set to `false` to keep the system keyboard hidden, e.g. when paired with `<Numpad>`. */
  showSoftInputOnFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  /** The hidden `TextInput`. Call `.focus()` on it to start typing. */
  ref?: Ref<TextInputInstance | null>;
  /** Show dots instead of digits. Same as `mask`. */
  secure?: boolean;
  /**
   * PIN mode: filled boxes show a solid dot instead of the digit, or this character
   * if you pass a string (e.g. `"*"`). The hidden input becomes a password field, so
   * screen readers and autofill never get the digits.
   */
  mask?: boolean | string;
  /** Same as `mask`, for `TextInput`-style props. */
  secureTextEntry?: boolean;
  /** Box width in px. Boxes shrink to fit narrow containers. */
  cellWidth?: number;
  cellHeight?: number;
  cellGap?: number;
  /** Box corner radius in px. */
  cellRadius?: number;
  fontSize?: number;
  /** Rendered below the boxes, e.g. `<OtpInput.Resend>` or `<OtpInput.Message>`. */
  children?: ReactNode;
  accessibilityLabel?: string;
  /**
   * Success notification haptic when `status` becomes `success`, error notification
   * (with the shake) when it becomes `error` (native only). No per-digit haptic.
   * Defaults to true.
   */
  haptics?: boolean;
};

function OtpInputRoot({
  length = 6,
  value,
  defaultValue = '',
  onValueChange,
  onChangeText,
  onComplete,
  status = 'idle',
  disabled = false,
  autoFocus,
  showSoftInputOnFocus = true,
  onFocus,
  onBlur,
  ref,
  secure = false,
  mask,
  secureTextEntry = false,
  cellWidth = 46,
  cellHeight = 55,
  cellGap = 10,
  cellRadius = 4,
  fontSize = 22,
  children,
  accessibilityLabel,
  haptics = true,
  ...rest
}: OtpInputProps) {
  const inputRef = useRef<TextInputInstance | null>(null);
  useImperativeHandle(ref, () => inputRef.current as TextInputInstance, []);

  const [inner, setInner] = useState(() => onlyDigits(defaultValue).slice(0, length));
  const code = onlyDigits(value ?? inner).slice(0, length);
  const [focused, setFocused] = useState(false);
  const locked = disabled || status === 'verifying' || status === 'success';
  const reducedMotion = useReducedMotion();

  const handleChange = (text: string) => {
    if (locked) return;
    const next = nextCode(text, code, length);
    if (next === code) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    onChangeText?.(next);
  };

  // Fire onComplete however the code got full (typing, paste, or a numpad driving `value`).
  const onCompleteRef = useRef(onComplete);
  const prevLength = useRef(code.length);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });
  useEffect(() => {
    if (code.length === length && prevLength.current < length) onCompleteRef.current?.(code);
    prevLength.current = code.length;
  }, [code, length]);

  // Haptic when the status turns to success or error.
  const prevStatus = useRef(status);
  useEffect(() => {
    if (status !== prevStatus.current && haptics) {
      if (status === 'success') haptic.success();
      else if (status === 'error') haptic.error();
    }
    prevStatus.current = status;
  }, [status, haptics]);

  // Shake on error.
  const shake = useSharedValue(0);
  useEffect(() => {
    if (status !== 'error' || reducedMotion) return;
    const t = (x: number) => withTiming(x, { duration: 50 });
    shake.set(withSequence(t(-10), t(9), t(-7), t(5), t(-3), t(0)));
    return () => {
      cancelAnimation(shake);
      shake.set(0);
    };
  }, [status, reducedMotion, shake]);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  const masked = secure || secureTextEntry || (mask !== undefined && mask !== false && mask !== '');
  const maskChar = typeof mask === 'string' && mask !== '' ? mask : undefined;
  const showCaret = focused && !locked && code.length < length;
  const label =
    accessibilityLabel ?? (masked ? `PIN, ${length} digits` : `Verification code, ${length} digits`);
  // `background` is an off-white in this theme; cells are paper white like the design.
  const surface: ColorTokens = useThemeName().startsWith('dark') ? 'color1' : 'white1';

  return (
    <OtpContext.Provider value={{ status }}>
      <YStack ai="center" gap={24} opacity={disabled ? 0.5 : 1} {...rest}>
        <Animated.View style={[{ maxWidth: '100%' }, shakeStyle]}>
          <View position="relative">
            <XStack gap={cellGap} aria-hidden>
              {Array.from({ length }, (_, i) => (
                <Cell
                  key={i}
                  char={code[i]}
                  caret={showCaret && i === code.length}
                  active={focused && !locked && i === Math.min(code.length, length - 1)}
                  status={status}
                  secure={masked}
                  maskChar={maskChar}
                  width={cellWidth}
                  height={cellHeight}
                  radius={cellRadius}
                  fontSize={fontSize}
                  surface={surface}
                  reducedMotion={reducedMotion}
                />
              ))}
            </XStack>
            <TextInput
              ref={inputRef}
              value={code}
              onChangeText={handleChange}
              onFocus={() => {
                setFocused(true);
                onFocus?.();
              }}
              onBlur={() => {
                setFocused(false);
                onBlur?.();
              }}
              editable={!disabled}
              autoFocus={autoFocus}
              showSoftInputOnFocus={showSoftInputOnFocus}
              keyboardType="number-pad"
              inputMode={isWeb && !showSoftInputOnFocus ? 'none' : 'numeric'}
              // Masked: a password field, so assistive tech reads bullets, never the digits.
              secureTextEntry={masked}
              textContentType={masked ? 'none' : 'oneTimeCode'}
              autoComplete={masked ? 'off' : Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
              autoCorrect={false}
              spellCheck={false}
              caretHidden
              selection={isWeb ? { start: code.length, end: code.length } : undefined}
              selectionColor="transparent"
              cursorColor="transparent"
              accessibilityLabel={label}
              aria-label={label}
              aria-invalid={status === 'error'}
              aria-busy={status === 'verifying'}
              aria-disabled={disabled || undefined}
              style={
                {
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  opacity: 0,
                  color: 'transparent',
                  fontSize: 1,
                  ...(isWeb && { caretColor: 'transparent', outlineStyle: 'none', cursor: locked ? 'default' : 'text' }),
                } as TextInputProps['style']
              }
            />
          </View>
        </Animated.View>
        {children}
      </YStack>
    </OtpContext.Provider>
  );
}

const Cell = memo(function Cell({
  char,
  caret,
  active,
  status,
  secure,
  maskChar,
  width,
  height,
  radius,
  fontSize,
  surface,
  reducedMotion,
}: {
  char: string | undefined;
  caret: boolean;
  active: boolean;
  status: OtpStatus;
  secure: boolean;
  maskChar: string | undefined;
  width: number;
  height: number;
  radius: number;
  fontSize: number;
  surface: ColorTokens;
  reducedMotion: boolean;
}) {
  const filled = char !== undefined;
  const strong = filled || active;
  const borderColor =
    status === 'error'
      ? 'red10'
      : status === 'success'
        ? 'green10'
        : strong
          ? 'color12'
          : 'color5';

  return (
    <View
      width={width}
      height={height}
      flexShrink={1}
      minWidth={24}
      borderRadius={radius}
      borderWidth={strong || status !== 'idle' ? 1.5 : 1}
      borderColor={borderColor}
      backgroundColor={surface}
      ai="center"
      jc="center"
    >
      {filled ? (
        secure && maskChar === undefined ? (
          <View width={10} height={10} borderRadius={5} backgroundColor={status === 'error' ? 'red10' : 'color12'} />
        ) : (
          <Text fontSize={fontSize} lineHeight={`${Math.round(fontSize * 1.25)}px`} fontWeight="400" color={status === 'error' ? 'red10' : 'color12'}>
            {secure ? maskChar : char}
          </Text>
        )
      ) : caret ? (
        <Caret height={Math.round(fontSize * 1.05)} reducedMotion={reducedMotion} />
      ) : null}
    </View>
  );
});

// Steady for most of the cycle, then a quick fade, like the system caret.
const BLINK = css.keyframes({
  '0%': { opacity: 1 },
  '40%': { opacity: 1 },
  '50%': { opacity: 0 },
  '90%': { opacity: 0 },
  '100%': { opacity: 1 },
});

const SPIN = css.keyframes({
  from: { transform: [{ rotate: '0deg' }] },
  to: { transform: [{ rotate: '360deg' }] },
});

/** CSS animation: runs on the UI thread natively and as real CSS on the web, no per-frame JS. */
function Caret({ height, reducedMotion }: { height: number; reducedMotion: boolean }) {
  const color = useColor('blue10', '#0090ff');
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { width: 2, height, borderRadius: 1, backgroundColor: color },
        reducedMotion
          ? null
          : {
              animationName: BLINK,
              animationDuration: '1100ms',
              animationIterationCount: 'infinite',
              animationTimingFunction: 'linear',
            },
      ]}
    />
  );
}

// ── Resend ───────────────────────────────────────────────────────

export type OtpResendProps = Omit<TextProps, 'children' | 'onPress'> & {
  /** Countdown length. Restarts after each resend. */
  seconds?: number;
  /** Called when the link is pressed. Return a promise to show `sendingLabel` until it settles. */
  onResend?: () => void | Promise<unknown>;
  /** Shown once the countdown ends. */
  label?: string;
  /** Shown while counting down. Receives the time left as "0:24". */
  countdownLabel?: (time: string, secondsLeft: number) => string;
  sendingLabel?: string;
};

const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** "resend code in 0:24", which turns into a pressable "resend code" at zero. */
function OtpResend({
  seconds = 30,
  onResend,
  label = 'resend code',
  countdownLabel = (time) => `resend code in ${time}`,
  sendingLabel = 'sending…',
  ...rest
}: OtpResendProps) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + seconds * 1000);
  const [now, setNow] = useState(() => Date.now());
  const [sending, setSending] = useState(false);
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));

  // One render per second: wake just after the next whole second, not on a fast poll.
  useEffect(() => {
    if (left === 0) return;
    const wait = ((endsAt - Date.now()) % 1000 || 1000) + 20;
    const timer = setTimeout(() => setNow(Date.now()), wait);
    return () => clearTimeout(timer);
  }, [now, endsAt, left]);

  const restart = useCallback(() => {
    const t = Date.now();
    setNow(t);
    setEndsAt(t + seconds * 1000);
  }, [seconds]);

  const resend = async () => {
    if (left > 0 || sending) return;
    setSending(true);
    try {
      await onResend?.();
    } finally {
      setSending(false);
      restart();
    }
  };

  const ready = left === 0 && !sending;
  // The name is updated with the countdown but nothing here is a live region,
  // so screen readers hear it when they reach the button, not every second.
  const a11yLabel = sending
    ? sendingLabel
    : ready
      ? label
      : `${label}, available in ${left} ${left === 1 ? 'second' : 'seconds'}`;

  return (
    <Text
      role="button"
      aria-label={a11yLabel}
      aria-disabled={!ready || undefined}
      aria-busy={sending || undefined}
      tabIndex={0}
      fontSize={13}
      lineHeight="18px"
      textAlign="center"
      color={ready ? 'color12' : 'color10'}
      fontWeight={ready ? '600' : '400'}
      textDecorationLine={ready ? 'underline' : 'none'}
      cursor={ready ? 'pointer' : 'default'}
      opacity={ready ? 'hover:0.7 press:0.5' : 1}
      borderRadius={4}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={2}
      onPress={ready ? resend : undefined}
      onKeyDown={(e: any) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (ready) void resend();
      }}
      {...rest}
    >
      {sending ? sendingLabel : ready ? label : countdownLabel(formatTime(left), left)}
    </Text>
  );
}

// ── Link ─────────────────────────────────────────────────────────

export type OtpLinkProps = Omit<TextProps, 'children'> & {
  /** E.g. "Forgot PIN? reset it in the app". */
  children: ReactNode;
  disabled?: boolean;
};

/**
 * An underlined link line under the boxes, e.g. "Forgot PIN? reset it". A link to
 * screen readers, focusable on web (Tab, then Enter).
 */
function OtpLink({ children, disabled = false, onPress, ...rest }: OtpLinkProps) {
  return (
    <Text
      role="link"
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      fontSize={13}
      lineHeight="18px"
      textAlign="center"
      color="color12"
      textDecorationLine="underline"
      cursor={disabled ? 'default' : 'pointer'}
      opacity={disabled ? 0.5 : 'hover:0.7 press:0.5'}
      borderRadius={4}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={2}
      onPress={disabled ? undefined : onPress}
      onKeyDown={(e: any) => {
        if (disabled || e.key !== 'Enter') return;
        e.preventDefault();
        onPress?.(e);
      }}
      {...rest}
    >
      {children}
    </Text>
  );
}

// ── Message ──────────────────────────────────────────────────────

export type OtpMessageProps = Omit<TextProps, 'children'> & {
  children: ReactNode;
  /** Show the spinner. Defaults to `true` while `status` is `verifying`. */
  spinner?: boolean;
};

/**
 * A line under the boxes, colored by status, with a spinner while verifying.
 * Announced to screen readers: politely, or as an alert while `status` is `error`.
 */
function OtpMessage({ children, spinner, ...rest }: OtpMessageProps) {
  const { status } = useContext(OtpContext);
  const spinning = spinner ?? status === 'verifying';
  const color = status === 'error' ? 'red10' : status === 'success' ? 'green10' : 'color10';
  const isError = status === 'error';
  const text = typeof children === 'string' || typeof children === 'number' ? String(children) : null;

  // Web: a live region only speaks when its content changes after it is in the page,
  // and this line usually mounts together with its text. Fill it one frame later.
  const [filled, setFilled] = useState(!isWeb);
  useEffect(() => {
    if (!isWeb) return;
    const id = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Native: live regions are Android-only and flaky, so announce explicitly.
  useEffect(() => {
    if (!isWeb && text) AccessibilityInfo.announceForAccessibility(text);
  }, [text]);

  return (
    <XStack
      ai="center"
      jc="center"
      gap={8}
      minHeight={20}
      {...(isWeb && {
        role: isError ? 'alert' : 'status',
        'aria-live': isError ? 'assertive' : 'polite',
      })}
    >
      {spinning ? <Ring /> : null}
      {filled ? (
        <Text fontSize={14} lineHeight="20px" color={color} textAlign="center" {...rest}>
          {children}
        </Text>
      ) : null}
    </XStack>
  );
}

function Ring({ size = 16 }: { size?: number }) {
  const color = useColor('blue10', '#0090ff');
  const reducedMotion = useReducedMotion();
  return (
    <Animated.View
      aria-hidden
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: color,
          // A static three-quarter ring still reads as "busy" with reduced motion.
          borderTopColor: 'transparent',
        },
        reducedMotion
          ? null
          : {
              animationName: SPIN,
              animationDuration: '800ms',
              animationIterationCount: 'infinite',
              animationTimingFunction: 'linear',
            },
      ]}
    />
  );
}

export const OtpInput = Object.assign(OtpInputRoot, {
  Resend: OtpResend,
  Message: OtpMessage,
  Link: OtpLink,
});
