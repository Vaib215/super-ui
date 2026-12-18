import { Delete } from '@tamagui/lucide-icons-2';
import * as Haptics from 'expo-haptics';
import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Platform, type TextInputInstance } from 'react-native';
import {
  KeyboardController,
  useReanimatedKeyboardAnimation,
} from 'react-native-keyboard-controller';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import {
  Text,
  View,
  XStack,
  YStack,
  useThemeName,
  type ColorTokens,
  type YStackProps,
} from 'tamagui';

export type NumpadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

const ROWS: [NumpadKey, string][][] = [
  [['1', ''], ['2', 'ABC'], ['3', 'DEF']],
  [['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO']],
  [['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']],
];

const SLIDE = { duration: 280, easing: Easing.bezier(0.2, 0.8, 0.2, 1) };
const REPEAT_DELAY = 400;
const REPEAT_INTERVAL = 70;

const isWeb = Platform.OS === 'web';
const digitsOnly = (s: string, max: number) => s.replace(/\D/g, '').slice(0, max);

/** The numpad that last took input. On web, only it answers physical key presses. */
let activeOwner: object | null = null;

// ── Hook ─────────────────────────────────────────────────────────

export type UseNumpadOptions = {
  /** Controlled value (digits only). Pair with `onValueChange`. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Stop accepting digits at this length. */
  maxLength?: number;
  /** Called once the value reaches `maxLength`. */
  onComplete?: (value: string) => void;
  /** Controlled visibility. Pair with `onVisibleChange`. */
  visible?: boolean;
  defaultVisible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  /** Slide the numpad in when the bound input gains focus. Default `true`. */
  showOnFocus?: boolean;
  /** Slide the numpad out when the bound input loses focus, like a keyboard. Default `true`. */
  hideOnBlur?: boolean;
};

/** Spread onto a `TextInput`, `OtpInput` or `PhoneInput` to drive it from the numpad. */
export type NumpadInputProps = {
  ref: RefObject<TextInputInstance | null>;
  value: string;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  /** Keeps the system keyboard hidden while the input is focused. */
  showSoftInputOnFocus: false;
};

export type NumpadController = {
  value: string;
  setValue: (value: string) => void;
  clear: () => void;
  /** Append a digit, as if its key was pressed. */
  press: (key: NumpadKey) => void;
  /** Remove the last digit. */
  backspace: () => void;
  maxLength: number;
  visible: boolean;
  show: () => void;
  hide: () => void;
  /** Ref to the bound input. The numpad focuses it on the first key press. */
  inputRef: RefObject<TextInputInstance | null>;
  inputProps: NumpadInputProps;
  /** Used by `<Numpad>`. */
  _internal: { owner: object };
};

/**
 * Binds a `<Numpad>` to a text input so it works as that input's keyboard.
 * Spread `inputProps` on the input and pass the controller to `<Numpad numpad={...}>`.
 */
export function useNumpad({
  value: valueProp,
  defaultValue = '',
  onValueChange,
  maxLength = Number.POSITIVE_INFINITY,
  onComplete,
  visible: visibleProp,
  defaultVisible = false,
  onVisibleChange,
  showOnFocus = true,
  hideOnBlur = true,
}: UseNumpadOptions = {}): NumpadController {
  const [innerValue, setInnerValue] = useState(() => digitsOnly(defaultValue, maxLength));
  const [innerVisible, setInnerVisible] = useState(defaultVisible);
  const value = valueProp ?? innerValue;
  const visible = visibleProp ?? innerVisible;

  const [owner] = useState(() => ({}));
  const inputRef = useRef<TextInputInstance | null>(null);

  // Read the newest value and callbacks from timers (key repeat) without re-subscribing.
  const valueRef = useRef(value);
  const latest = useRef({ valueProp, onValueChange, onComplete, visibleProp, onVisibleChange });
  useEffect(() => {
    valueRef.current = value;
    latest.current = { valueProp, onValueChange, onComplete, visibleProp, onVisibleChange };
  });

  const setValue = useCallback(
    (text: string) => {
      const next = digitsOnly(text, maxLength);
      const prev = valueRef.current;
      if (next === prev) return;
      valueRef.current = next;
      const l = latest.current;
      if (l.valueProp === undefined) setInnerValue(next);
      l.onValueChange?.(next);
      if (next.length === maxLength && prev.length < maxLength) l.onComplete?.(next);
    },
    [maxLength]
  );

  const setVisible = useCallback((next: boolean) => {
    const l = latest.current;
    if (l.visibleProp === undefined) setInnerVisible(next);
    l.onVisibleChange?.(next);
  }, []);

  const show = useCallback(() => {
    activeOwner = owner;
    setVisible(true);
  }, [owner, setVisible]);
  const hide = useCallback(() => setVisible(false), [setVisible]);

  // A key press can blur the input for a moment (e.g. a tap inside a ScrollView on native).
  // Hide a beat later, and cancel if focus or a key press comes back first.
  const blurTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancelHide = () => clearTimeout(blurTimer.current);
  useEffect(() => cancelHide, []);

  const focusInput = () => {
    cancelHide();
    const input = inputRef.current;
    if (input && !input.isFocused?.()) input.focus();
  };

  return {
    value,
    setValue,
    clear: () => setValue(''),
    press: (key) => {
      focusInput();
      setValue(valueRef.current + key);
    },
    backspace: () => {
      focusInput();
      setValue(valueRef.current.slice(0, -1));
    },
    maxLength,
    visible,
    show,
    hide,
    inputRef,
    inputProps: {
      ref: inputRef,
      value,
      onChangeText: setValue,
      onFocus: () => {
        cancelHide();
        if (showOnFocus) show();
      },
      onBlur: () => {
        if (!hideOnBlur) return;
        cancelHide();
        blurTimer.current = setTimeout(hide, 120);
      },
      showSoftInputOnFocus: false,
    },
    _internal: { owner },
  };
}

// ── Dock ─────────────────────────────────────────────────────────

type DockContextValue = { numpadProgress: SharedValue<number> };
const DockContext = createContext<DockContextValue | null>(null);

export type NumpadDockProps = YStackProps & {
  /** Distance from the dock's bottom edge to the bottom of the screen, e.g. a tab bar. */
  keyboardOffset?: number;
  /** Pad the bottom safe-area inset while neither keyboard is showing. Default `true`. */
  safeArea?: boolean;
  /** Follow the system keyboard. Default `true`. */
  enabled?: boolean;
};

/**
 * Put at the bottom of a screen. Whatever it holds (a button, say) stays pinned above
 * the `<Numpad>` inside it, or above the system keyboard when that is open instead.
 * Requires `KeyboardProvider` from react-native-keyboard-controller.
 */
function NumpadDock({
  keyboardOffset = 0,
  safeArea = true,
  enabled = true,
  children,
  ...rest
}: NumpadDockProps) {
  const numpadProgress = useSharedValue(0);
  const { height } = useReanimatedKeyboardAnimation();
  const safeBottom = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const inset = safeArea ? safeBottom : 0;

  const style = useAnimatedStyle(() => {
    // keyboard-controller reports the open keyboard as a negative height.
    const keyboard = enabled ? Math.max(0, -height.get() - keyboardOffset) : 0;
    const resting = inset * (1 - numpadProgress.get());
    return { paddingBottom: Math.max(keyboard, resting) };
  });

  return (
    <DockContext.Provider value={{ numpadProgress }}>
      <Animated.View style={style}>
        <YStack width="100%" {...rest}>
          {children}
        </YStack>
      </Animated.View>
    </DockContext.Provider>
  );
}

// ── Numpad ───────────────────────────────────────────────────────

export type NumpadProps = Omit<YStackProps, 'children'> & {
  /** Controller from `useNumpad`. Key presses edit its value and it decides `visible`. */
  numpad?: NumpadController;
  onKeyPress?: (key: NumpadKey) => void;
  onBackspace?: () => void;
  /** Slide in or out like a keyboard. Defaults to the controller's state, else `true`. */
  visible?: boolean;
  /** Ignore presses and dim the digits. */
  disabled?: boolean;
  /** Light haptic tap on each press (iOS and Android). Default `true`. */
  haptics?: boolean;
  /** Keep deleting while backspace is held. Default `true`. */
  repeatBackspace?: boolean;
  /** Content for the empty bottom-left cell, e.g. a "+" or a biometrics icon. */
  accessory?: ReactNode;
  onAccessoryPress?: () => void;
  accessoryLabel?: string;
  /** Show ABC, DEF… under the digits. Default `true`. */
  letters?: boolean;
  /** Pad the bottom safe-area inset. Default `true`. */
  safeArea?: boolean;
  /** Web: answer the physical keyboard's digits and Backspace. Defaults to `true` when bound. */
  hardwareKeyboard?: boolean;
  keyHeight?: number;
  trayColor?: ColorTokens;
  keyColor?: ColorTokens;
  keyPressColor?: ColorTokens;
  textColor?: ColorTokens;
};

type FlashKey = NumpadKey | 'backspace';

// iOS keyboard tray: a cool blue-grey, not a neutral grey. The theme has no slate scale.
const TRAY_LIGHT = '#d1d4da';
const TRAY_DARK = '#232427';
// Native: each key is one accessible element named by its aria-label.
const nativeGroup = isWeb ? null : { accessible: true };

function NumpadRoot({
  numpad,
  onKeyPress,
  onBackspace,
  visible: visibleProp,
  disabled = false,
  haptics = true,
  repeatBackspace = true,
  accessory,
  onAccessoryPress,
  accessoryLabel = 'Accessory',
  letters = true,
  safeArea = true,
  hardwareKeyboard,
  keyHeight = 48,
  trayColor,
  keyColor,
  keyPressColor,
  textColor = 'color12',
  ...rest
}: NumpadProps) {
  const dark = useThemeName().startsWith('dark');
  const tray = trayColor ?? ((dark ? TRAY_DARK : TRAY_LIGHT) as ColorTokens);
  const key = keyColor ?? (dark ? 'color7' : 'white1');
  const keyPress = keyPressColor ?? (dark ? 'color9' : 'color6');

  const visible = visibleProp ?? numpad?.visible ?? true;
  const listenToKeyboard = isWeb && (hardwareKeyboard ?? !!numpad);
  // Bound to an input, focus stays in that input (which takes physical typing), so the
  // keys stay out of the Tab order. On their own, keys are focusable buttons.
  const focusableKeys = !numpad;
  const safeBottom = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const reducedMotion = useReducedMotion();
  const dock = useContext(DockContext);

  const [ownOwner] = useState(() => ({}));
  const owner = numpad?._internal.owner ?? ownOwner;

  const [flash, setFlash] = useState<FlashKey | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Everything the key handlers need, read at press time so the handlers never change
  // and the memoized keys don't re-render on every keystroke.
  const live = useRef({
    disabled,
    haptics,
    repeatBackspace,
    listenToKeyboard,
    owner,
    numpad,
    onKeyPress,
    onBackspace,
    onAccessoryPress,
  });
  useEffect(() => {
    live.current = {
      disabled,
      haptics,
      repeatBackspace,
      listenToKeyboard,
      owner,
      numpad,
      onKeyPress,
      onBackspace,
      onAccessoryPress,
    };
  });

  const flashKey = useCallback((k: FlashKey) => {
    clearTimeout(flashTimer.current);
    setFlash(k);
    flashTimer.current = setTimeout(() => setFlash(null), 110);
  }, []);

  const tap = useCallback(() => {
    const l = live.current;
    if (l.listenToKeyboard) activeOwner = l.owner;
    if (l.haptics && !isWeb) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const press = useCallback((k: NumpadKey) => {
    const l = live.current;
    if (l.disabled) return;
    l.numpad?.press(k);
    l.onKeyPress?.(k);
  }, []);

  const back = useCallback(() => {
    const l = live.current;
    if (l.disabled) return;
    l.numpad?.backspace();
    l.onBackspace?.();
  }, []);

  const pressDigit = useCallback(
    (k: NumpadKey) => {
      if (live.current.disabled) return;
      tap();
      press(k);
    },
    [tap, press]
  );

  const pressAccessory = useCallback(() => {
    if (live.current.disabled) return;
    tap();
    live.current.onAccessoryPress?.();
  }, [tap]);

  // Backspace: one delete on release, or a steady repeat while held.
  const repeat = useRef<{ delay?: ReturnType<typeof setTimeout>; tick?: ReturnType<typeof setInterval>; fired: boolean }>({ fired: false });
  const stopRepeat = useCallback(() => {
    clearTimeout(repeat.current.delay);
    clearInterval(repeat.current.tick);
  }, []);
  useEffect(() => stopRepeat, [stopRepeat]);
  useEffect(() => {
    if (disabled) stopRepeat();
  }, [disabled, stopRepeat]);
  useEffect(
    () => () => {
      clearTimeout(flashTimer.current);
      if (activeOwner === owner) activeOwner = null;
    },
    [owner]
  );

  const backspaceIn = useCallback(() => {
    repeat.current.fired = false;
    const l = live.current;
    if (l.disabled || !l.repeatBackspace) return;
    stopRepeat();
    repeat.current.delay = setTimeout(() => {
      repeat.current.fired = true;
      tap();
      back();
      repeat.current.tick = setInterval(back, REPEAT_INTERVAL);
    }, REPEAT_DELAY);
  }, [stopRepeat, tap, back]);

  const backspacePress = useCallback(() => {
    // A hold already deleted (and repeated); the release adds nothing.
    if (repeat.current.fired) {
      repeat.current.fired = false;
      return;
    }
    if (live.current.disabled) return;
    tap();
    back();
  }, [tap, back]);

  // ── Slide in / out ──
  const ownProgress = useSharedValue(visible ? 1 : 0);
  const progress = dock?.numpadProgress ?? ownProgress;
  const contentHeight = useSharedValue(0);
  const [measured, setMeasured] = useState(false);
  const mounted = useRef(false);

  useEffect(() => {
    const to = visible ? 1 : 0;
    if (!mounted.current || reducedMotion) progress.set(to);
    else progress.set(withTiming(to, SLIDE));
    mounted.current = true;
    if (visible) {
      if (listenToKeyboard) activeOwner = owner;
      // The numpad replaces the system keyboard, so put that one away.
      if (!isWeb) void KeyboardController.dismiss({ keepFocus: true });
    }
  }, [visible, reducedMotion, progress, owner, listenToKeyboard]);

  const outerStyle = useAnimatedStyle(() => ({
    height: contentHeight.get() * progress.get(),
  }));
  const innerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: contentHeight.get() * (1 - progress.get()) }],
  }));

  // ── Web: physical keyboard ──
  useEffect(() => {
    if (!listenToKeyboard || !visible || disabled || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeOwner !== owner || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      // A focused field already receives the keystroke itself.
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      // So does a focused button (Enter/Space), so only digits and Backspace are taken.
      if (/^[0-9]$/.test(e.key)) {
        press(e.key as NumpadKey);
        flashKey(e.key as NumpadKey);
      } else if (e.key === 'Backspace') {
        back();
        flashKey('backspace');
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [listenToKeyboard, visible, disabled, owner, press, back, flashKey]);

  // Web: pressing a key must not steal focus from the bound input.
  const trayRef = useRef<any>(null);
  useEffect(() => {
    const node = trayRef.current as HTMLElement | null;
    if (!isWeb || !node?.addEventListener || focusableKeys) return;
    const keep = (e: MouseEvent) => e.preventDefault();
    node.addEventListener('mousedown', keep);
    return () => node.removeEventListener('mousedown', keep);
  }, [focusableKeys]);

  const common = {
    height: keyHeight,
    keyColor: key,
    pressColor: keyPress,
    textColor,
    disabled,
    focusable: focusableKeys,
  };

  return (
    <Animated.View
      style={[{ overflow: 'hidden', width: '100%' }, measured ? outerStyle : visible ? null : { height: 0 }]}
      pointerEvents={visible ? 'auto' : 'none'}
      aria-hidden={!visible}
    >
      <Animated.View
        style={measured ? innerStyle : null}
        onLayout={(e) => {
          contentHeight.set(e.nativeEvent.layout.height);
          if (!measured) setMeasured(true);
        }}
      >
        <YStack
          ref={trayRef}
          role="group"
          aria-label="Number pad"
          aria-disabled={disabled || undefined}
          backgroundColor={tray}
          paddingHorizontal={6}
          paddingTop={6}
          paddingBottom={6 + (safeArea ? safeBottom : 0)}
          gap={7}
          userSelect="none"
          {...rest}
        >
          {ROWS.map((row, r) => (
            <XStack key={r} gap={6}>
              {row.map(([digit, sub]) => (
                <Key
                  key={digit}
                  {...common}
                  digit={digit}
                  sub={letters ? sub : ''}
                  label={digit}
                  flash={flash === digit}
                  onDigit={pressDigit}
                />
              ))}
            </XStack>
          ))}
          <XStack gap={6}>
            {accessory ? (
              <Key {...common} bare label={accessoryLabel} onPress={pressAccessory}>
                {accessory}
              </Key>
            ) : (
              <View flexGrow={1} flexShrink={1} flexBasis={0} height={keyHeight} aria-hidden />
            )}
            <Key {...common} digit="0" sub="" label="0" flash={flash === '0'} onDigit={pressDigit} />
            <Key
              {...common}
              bare
              backspace
              label="Delete"
              flash={flash === 'backspace'}
              onPressIn={backspaceIn}
              onPressOut={stopRepeat}
              onPress={backspacePress}
            />
          </XStack>
        </YStack>
      </Animated.View>
    </Animated.View>
  );
}

type KeyProps = {
  label: string;
  height: number;
  keyColor: ColorTokens;
  pressColor: ColorTokens;
  textColor: ColorTokens;
  disabled: boolean;
  /** In the Tab order, with Enter/Space to press. Off when bound to an input. */
  focusable: boolean;
  /** A digit key: renders the digit and its letters, and calls `onDigit(digit)`. */
  digit?: NumpadKey;
  sub?: string;
  onDigit?: (digit: NumpadKey) => void;
  /** The delete key: renders the delete icon. */
  backspace?: boolean;
  /** No key cap until pressed, like the backspace on iOS. */
  bare?: boolean;
  flash?: boolean;
  onPress?: () => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  children?: ReactNode;
};

/** Memoized with stable handlers, so a keystroke only re-renders the key that flashes. */
const Key = memo(function Key({
  label,
  height,
  keyColor,
  pressColor,
  textColor,
  disabled,
  focusable,
  digit,
  sub = '',
  onDigit,
  backspace = false,
  bare = false,
  flash = false,
  onPress,
  onPressIn,
  onPressOut,
  children,
}: KeyProps) {
  const rest = bare ? 'transparent' : keyColor;
  const activate = () => {
    if (digit !== undefined) onDigit?.(digit);
    else onPress?.();
  };
  return (
    <View
      role="button"
      aria-label={label}
      aria-disabled={disabled || undefined}
      tabIndex={focusable && !disabled ? 0 : -1}
      {...nativeGroup}
      // Basis 0 so every key gets the same width, whatever its label.
      flexGrow={1}
      flexShrink={1}
      flexBasis={0}
      minWidth={0}
      height={height}
      borderRadius={5}
      ai="center"
      jc="center"
      cursor={disabled ? 'default' : 'pointer'}
      backgroundColor={flash ? pressColor : disabled ? rest : (`${rest} press:${pressColor}` as typeof rest)}
      // iOS key caps: a hairline darker edge at the bottom, no blur.
      boxShadow={bare ? undefined : '0px 1px 0px rgba(0,0,0,0.35)'}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={1}
      onPress={activate}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onKeyDown={
        focusable
          ? (e: any) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              if (!disabled) activate();
            }
          : undefined
      }
    >
      {digit !== undefined ? (
        <YStack ai="center" opacity={disabled ? 0.4 : 1} aria-hidden>
          <Text fontSize={25} lineHeight={sub ? '28px' : '30px'} fontWeight="400" color={textColor} userSelect="none">
            {digit}
          </Text>
          {sub ? (
            <Text fontSize={10} lineHeight="12px" fontWeight="700" color={textColor} userSelect="none">
              {sub}
            </Text>
          ) : null}
        </YStack>
      ) : backspace ? (
        <Delete aria-hidden size={24} strokeWidth={1.75} color={textColor} opacity={disabled ? 0.4 : 1} />
      ) : (
        children
      )}
    </View>
  );
});

export const Numpad = Object.assign(NumpadRoot, {
  Dock: NumpadDock,
});
