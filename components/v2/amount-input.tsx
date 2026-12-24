import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import {
  AccessibilityInfo,
  Platform,
  TextInput,
  type LayoutChangeEvent,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import Animated, { css, useReducedMotion } from 'react-native-reanimated';
import { Text, View, XStack, YStack, useTheme, type ColorTokens, type YStackProps } from 'tamagui';

import { Chip } from './chip';
import { haptic } from '@/components/v2/haptics';

const isWeb = Platform.OS === 'web';

export type AmountPreset = number | { value: number; label?: string };

export type AmountInputProps = Omit<YStackProps, 'children' | 'onFocus' | 'onBlur' | 'ref'> & {
  /**
   * Controlled amount. `null` is empty. A digit string is accepted too, so
   * `useNumpad().inputProps` can be spread on and drive it.
   */
  value?: number | string | null;
  defaultValue?: number | null;
  /** Called with the new amount (`null` when cleared) on typing, numpad keys and presets. */
  onChangeValue?: (value: number | null) => void;
  /** Called with the raw digits, like a `TextInput`. Lets `useNumpad().inputProps` stay in sync. */
  onChangeText?: (text: string) => void;
  /** Shown before the number. Default `₹`. */
  prefix?: string;
  /** Shown after the number, e.g. ` USDC`. */
  suffix?: string;
  /** Grouping and decimal separator. Default `en-IN` (1,00,000). */
  locale?: string;
  /** Format the whole-number part yourself. Overrides `locale`. */
  format?: (value: number) => string;
  /** Allowed decimal places. Default `0` (whole numbers, number pad). */
  decimals?: number;
  /** Most digits before the decimal point. Default `10`. */
  maxDigits?: number;
  min?: number;
  max?: number;
  /** Message when below `min`. Receives the formatted minimum. */
  minMessage?: (min: string) => string;
  /** Message when above `max`. Receives the formatted maximum. */
  maxMessage?: (max: string) => string;
  /** Show this error instead of the computed min / max one. `false` hides errors. */
  error?: ReactNode | false;
  /** Muted line under the amount while there's no error. */
  hint?: ReactNode;
  /** Quick-pick chips under the amount. */
  presets?: readonly AmountPreset[];
  /** `set` replaces the amount; `add` adds to it. Default `set`. */
  presetMode?: 'set' | 'add';
  /** Chip text. Defaults to `₹10,000` (`set`) or `+₹10,000` (`add`). */
  presetLabel?: (value: number, formatted: string) => string;
  /** Called after a chip changes the amount. */
  onPresetPress?: (preset: number, next: number) => void;
  /** Shown in place of the number when empty. Default `0`. */
  placeholder?: string;
  /** Amount size in px. Shrinks to fit the width. Default `40`. */
  fontSize?: number;
  /** Smallest size the amount shrinks to. Default `20`. */
  minFontSize?: number;
  fontFamily?: string;
  fontWeight?: '300' | '400' | '500' | '600';
  /** Line under the amount, as wide as the text. Default `true`. */
  underline?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Set to `false` to keep the system keyboard hidden, e.g. when paired with `<Numpad>`. */
  showSoftInputOnFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  /** The hidden `TextInput`. Call `.focus()` on it to start typing. */
  ref?: Ref<TextInputInstance | null>;
  /**
   * Haptics (iOS and Android): a light tap when a chip is pressed and a warning as the amount
   * goes over `max`. Default `true`. `setHapticsEnabled` in haptics.ts turns all of them off.
   */
  haptics?: boolean;
  /** Screen-reader name of the field. Default `Amount`. */
  accessibilityLabel?: string;
  caretColor?: ColorTokens;
  /** Rendered under the chips, e.g. a summary of what the amount changes. */
  children?: ReactNode;
};

/** Keep digits and one decimal point; trim leading zeros and extra digits. */
function sanitize(raw: string, decimals: number, maxDigits: number) {
  let s = raw.replace(decimals > 0 ? /[^\d.,]/g : /\D/g, '');
  if (decimals > 0) {
    // Accept a comma as the decimal point too (some keyboards type one).
    s = s.replace(/,/g, '.');
    const dot = s.indexOf('.');
    if (dot >= 0) {
      const int = s.slice(0, dot);
      const frac = s
        .slice(dot + 1)
        .replace(/\./g, '')
        .slice(0, decimals);
      s = `${int}.${frac}`;
    }
  }
  const [int = '', frac] = s.split('.');
  let i = int.replace(/^0+(?=\d)/, '').slice(0, maxDigits);
  if (frac !== undefined && i === '') i = '0';
  return frac !== undefined ? `${i}.${frac}` : i;
}

const parse = (text: string): number | null => (text === '' ? null : Number(text));

const toText = (v: number | string | null | undefined, decimals: number, maxDigits: number) => {
  if (v == null) return '';
  if (typeof v === 'string') return sanitize(v, decimals, maxDigits);
  if (!Number.isFinite(v)) return '';
  return sanitize(
    decimals > 0 ? String(Number(v.toFixed(decimals))) : String(Math.trunc(v)),
    decimals,
    maxDigits,
  );
};

function useFormatter(locale: string, format?: (value: number) => string) {
  return useMemo(() => {
    const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    // Whatever sits between the digits of "1.5": Hermes on iOS has no `formatToParts`.
    const point =
      new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(1.5).slice(1, -1) || '.';
    const formatWhole = format ?? ((n: number) => whole.format(n));
    /** Formats the text being typed, keeping a trailing point or zeros. */
    const formatText = (text: string) => {
      if (text === '') return '';
      const [int, frac] = text.split('.');
      const head = formatWhole(Number(int));
      return frac === undefined ? head : `${head}${point}${frac}`;
    };
    const formatNumber = (n: number) => {
      const [int, frac] = String(n).split('.');
      return frac ? `${formatWhole(Number(int))}${point}${frac}` : formatWhole(Number(int));
    };
    return { formatText, formatNumber };
  }, [locale, format]);
}

/**
 * A large, centred amount with an underline, typed with the system number pad (or a bound
 * `<Numpad>`), plus optional quick-pick chips. Formats as you type and shrinks to fit.
 */
export function AmountInput({
  value,
  defaultValue = null,
  onChangeValue,
  onChangeText,
  prefix = '₹',
  suffix = '',
  locale = 'en-IN',
  format,
  decimals = 0,
  maxDigits = 10,
  min,
  max,
  minMessage = (m) => `Minimum is ${m}`,
  maxMessage = (m) => `Maximum is ${m}`,
  error: errorProp,
  hint,
  presets,
  presetMode = 'set',
  presetLabel,
  onPresetPress,
  placeholder = '0',
  fontSize = 40,
  minFontSize = 20,
  fontFamily,
  fontWeight = '400',
  underline = true,
  disabled = false,
  autoFocus,
  showSoftInputOnFocus = true,
  onFocus,
  onBlur,
  ref,
  haptics = true,
  accessibilityLabel = 'Amount',
  caretColor = 'color12',
  children,
  ...rest
}: AmountInputProps) {
  const inputRef = useRef<TextInputInstance | null>(null);
  useImperativeHandle(ref, () => inputRef.current as TextInputInstance, []);
  const reducedMotion = useReducedMotion();
  const { formatText, formatNumber } = useFormatter(locale, format);

  // The text being typed ("12." keeps its point). Re-derived when the value changes from outside.
  const controlled = value !== undefined;
  const [text, setText] = useState(() => toText(controlled ? value : defaultValue, decimals, maxDigits));
  const external = controlled ? toText(value, decimals, maxDigits) : null;
  if (external !== null && parse(external) !== parse(text)) setText(external);
  const amount = parse(external ?? text);

  const [focused, setFocused] = useState(false);
  // `add` mode: the chip that produced the current amount stays highlighted until the amount changes.
  const [added, setAdded] = useState<{ preset: number; result: number } | null>(null);

  const commit = useCallback(
    (next: string) => {
      setText(next);
      onChangeValue?.(parse(next));
      onChangeText?.(next);
    },
    [onChangeValue, onChangeText],
  );

  const handleChange = (raw: string) => {
    if (disabled) return;
    const next = sanitize(raw, decimals, maxDigits);
    if (next === text) return;
    commit(next);
  };

  const pressPreset = (preset: number) => {
    if (disabled) return;
    const base = presetMode === 'add' ? (amount ?? 0) : 0;
    const raw = base + preset;
    const nextText = toText(raw, decimals, maxDigits);
    const next = parse(nextText) ?? 0;
    if (presetMode === 'add') setAdded({ preset, result: next });
    if (nextText !== text) commit(nextText);
    onPresetPress?.(preset, next);
    if (haptics) haptic.light();
    if (!isWeb) AccessibilityInfo.announceForAccessibility(`${prefix}${formatNumber(next)}${suffix}`);
  };

  // ── Validation ──
  const formattedMin = min != null ? `${prefix}${formatNumber(min)}${suffix}` : '';
  const formattedMax = max != null ? `${prefix}${formatNumber(max)}${suffix}` : '';
  const computedError =
    amount != null && min != null && amount < min
      ? minMessage(formattedMin)
      : amount != null && max != null && amount > max
        ? maxMessage(formattedMax)
        : null;
  const error = errorProp === false ? null : (errorProp ?? computedError);
  const invalid = error != null;

  // Warn once as the amount goes over `max`, not on every keystroke while it stays over.
  const overMax = amount != null && max != null && amount > max;
  const wasOverMax = useRef(overMax);
  useEffect(() => {
    if (overMax && !wasOverMax.current && haptics) haptic.warning();
    wasOverMax.current = overMax;
  }, [overMax, haptics]);

  // ── Auto-shrink ──
  // A hidden copy at full size gives the natural width; the visible copy scales down to fit.
  const [boxWidth, setBoxWidth] = useState(0);
  const [naturalWidth, setNaturalWidth] = useState(0);
  const display = text === '' ? placeholder : formatText(text);
  const caretRoom = 6;
  const sidePad = underline ? 14 : 0;
  const available = boxWidth - sidePad * 2 - caretRoom;
  const size =
    boxWidth > 0 && naturalWidth > available
      ? Math.max(minFontSize, Math.floor((fontSize * available) / naturalWidth))
      : fontSize;
  const lineHeight = Math.round(size * 1.2);

  // In px on native too: Tamagui reads a bare number as a multiple of the font size.
  const textStyle = { fontSize: size, lineHeight: `${lineHeight}px` } as const;
  const showCaret = focused && !disabled;

  return (
    <YStack width="100%" ai="center" opacity={disabled ? 0.5 : 1} {...rest}>
      <View
        width="100%"
        ai="center"
        // Clips the wide, invisible measurer inside.
        overflow="hidden"
        onLayout={(e: LayoutChangeEvent) => setBoxWidth(e.nativeEvent.layout.width)}
      >
        {/* Measurer: same text at full size, never wraps, invisible. */}
        <View
          position="absolute"
          top={0}
          left={0}
          width={10000}
          ai="flex-start"
          opacity={0}
          pointerEvents="none"
          aria-hidden
        >
          <Text
            fontSize={fontSize}
            lineHeight={`${Math.round(fontSize * 1.2)}px`}
            fontFamily={fontFamily as any}
            fontWeight={fontWeight}
            numberOfLines={1}
            whiteSpace="nowrap"
            onLayout={(e: LayoutChangeEvent) => setNaturalWidth(e.nativeEvent.layout.width)}
          >
            {prefix}
            {display}
            {suffix}
          </Text>
        </View>

        <View
          position="relative"
          maxWidth="100%"
          paddingHorizontal={sidePad}
          paddingBottom={6}
          borderBottomWidth={underline ? (focused ? 2 : 1.5) : 0}
          marginBottom={underline && !focused ? 0.5 : 0}
          borderColor={invalid ? 'red10' : 'color12'}
          cursor={disabled ? 'not-allowed' : 'text'}
          onPress={() => inputRef.current?.focus()}
        >
          <XStack ai="center" jc="center" aria-hidden>
            <Text
              {...textStyle}
              fontFamily={fontFamily as any}
              fontWeight={fontWeight}
              color={text === '' ? 'color8' : invalid ? 'red10' : 'color12'}
              numberOfLines={1}
              whiteSpace="nowrap"
              fontVariant={['tabular-nums']}
            >
              {text !== '' || prefix ? prefix : ''}
              {text === '' ? (
                <Text {...textStyle} fontFamily={fontFamily as any} fontWeight={fontWeight} color="color8">
                  {placeholder}
                </Text>
              ) : (
                display
              )}
              {suffix}
            </Text>
            <View width={caretRoom} ai="center" jc="center">
              {showCaret ? (
                <Caret height={Math.round(size * 0.95)} color={caretColor} reducedMotion={reducedMotion} />
              ) : null}
            </View>
          </XStack>

          <TextInput
            ref={inputRef}
            value={text}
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
            keyboardType={decimals > 0 ? 'decimal-pad' : 'number-pad'}
            inputMode={isWeb && !showSoftInputOnFocus ? 'none' : decimals > 0 ? 'decimal' : 'numeric'}
            autoCorrect={false}
            spellCheck={false}
            caretHidden
            selection={isWeb ? { start: text.length, end: text.length } : undefined}
            selectionColor="transparent"
            cursorColor="transparent"
            accessibilityLabel={accessibilityLabel}
            aria-label={accessibilityLabel}
            // Read as the formatted amount, not the raw digits.
            accessibilityValue={{ text: text === '' ? 'empty' : `${prefix}${display}${suffix}` }}
            aria-invalid={invalid}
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
                ...(isWeb && {
                  caretColor: 'transparent',
                  outlineStyle: 'none',
                  cursor: disabled ? 'not-allowed' : 'text',
                }),
              } as TextInputProps['style']
            }
          />
        </View>
      </View>

      {error != null ? (
        <Text role="alert" marginTop={10} fontSize={12} lineHeight="16px" color="red10" textAlign="center">
          {error}
        </Text>
      ) : hint != null ? (
        <Text marginTop={10} fontSize={12} lineHeight="16px" color="color10" textAlign="center">
          {hint}
        </Text>
      ) : null}

      {presets && presets.length > 0 ? (
        <XStack
          role="group"
          aria-label="Quick amounts"
          marginTop={20}
          gap={6}
          jc="center"
          flexWrap="wrap"
          rowGap={8}
        >
          {presets.map((p) => {
            const preset = typeof p === 'number' ? p : p.value;
            const formatted = `${prefix}${formatNumber(preset)}${suffix}`;
            const label =
              (typeof p === 'number' ? undefined : p.label) ??
              (presetLabel
                ? presetLabel(preset, formatted)
                : presetMode === 'add'
                  ? `+${formatted}`
                  : formatted);
            const selected =
              presetMode === 'add' ? added?.preset === preset && added.result === amount : amount === preset;
            return (
              <Chip
                key={preset}
                size="sm"
                variant={selected ? 'solid' : 'subtle'}
                color={selected ? 'color1' : 'color12'}
                disabled={disabled}
                aria-pressed={selected}
                aria-label={presetMode === 'add' ? `Add ${formatted}` : `Set to ${formatted}`}
                onPress={() => pressPreset(preset)}
              >
                {label}
              </Chip>
            );
          })}
        </XStack>
      ) : null}

      {children}
    </YStack>
  );
}

// Steady for most of the cycle, then a quick fade, like the system caret.
const BLINK = css.keyframes({
  '0%': { opacity: 1 },
  '40%': { opacity: 1 },
  '50%': { opacity: 0 },
  '90%': { opacity: 0 },
  '100%': { opacity: 1 },
});

/** CSS animation: runs on the UI thread natively and as real CSS on the web, no per-frame JS. */
function Caret({
  height,
  color,
  reducedMotion,
}: {
  height: number;
  color: ColorTokens;
  reducedMotion: boolean;
}) {
  const theme = useTheme() as Record<string, { val?: string } | undefined>;
  const resolved = theme[color]?.val ?? '#202020';
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { width: 2, height, borderRadius: 1, backgroundColor: resolved },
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
