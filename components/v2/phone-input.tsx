import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { Platform, TextInput, type TextInputInstance, type TextInputProps } from 'react-native';
import {
  Text,
  View,
  XStack,
  YStack,
  getConfig,
  getVariableValue,
  useTheme,
  useThemeName,
  type YStackProps,
} from 'tamagui';

const isWeb = Platform.OS === 'web';
const onlyDigits = (s: string) => s.replace(/\D/g, '');

/** Number of digits a mask holds: one per `#`. */
export const maskLength = (mask: string) => (mask.match(/#/g) ?? []).length;

/**
 * Lays digits into a mask, where `#` is a digit and anything else is a literal.
 * Stops after the last digit, so `formatWithMask('98765', '##### #####')` is `"98765"`.
 */
export function formatWithMask(digits: string, mask: string) {
  let out = '';
  let i = 0;
  for (const ch of mask) {
    if (i >= digits.length) break;
    if (ch === '#') out += digits[i++];
    else out += ch;
  }
  return out + digits.slice(i);
}

function useColor(token: string, fallback: string) {
  const theme = useTheme() as Record<string, { val?: string } | undefined>;
  return theme[token]?.val ?? fallback;
}

let bodyFamily: string | undefined;
function webFontFamily() {
  if (!isWeb) return undefined;
  if (bodyFamily === undefined) {
    try {
      bodyFamily = String(getVariableValue(getConfig().fonts.body?.family) ?? '');
    } catch {
      bodyFamily = '';
    }
  }
  return bodyFamily || undefined;
}

export type PhoneInputProps = Omit<YStackProps, 'children' | 'onFocus' | 'onBlur' | 'ref'> & {
  /** Controlled value: digits only, without the prefix. Pair with `onValueChange`. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (digits: string) => void;
  /** Same as `onValueChange`, so `TextInput`-style props (e.g. `useNumpad().inputProps`) spread on. */
  onChangeText?: (digits: string) => void;
  /** Called when every `#` in the mask is filled. */
  onComplete?: (digits: string) => void;
  /** Small label above the number. */
  label?: string;
  /** Fixed text before the divider, e.g. a country code like "+44". */
  prefix?: string;
  /** `#` is a digit, anything else is shown as typed. Also sets the max length. */
  mask?: string;
  /** Defaults to the mask with every `#` as `0`. */
  placeholder?: string;
  /** `true` or a message turns the border red. A message replaces `helperText`. */
  error?: boolean | string;
  helperText?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Set to `false` to keep the system keyboard hidden, e.g. when paired with `<Numpad>`. */
  showSoftInputOnFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  onSubmitEditing?: () => void;
  ref?: Ref<TextInputInstance | null>;
  /** Extra props for the underlying `TextInput`. */
  inputProps?: Omit<TextInputProps, 'value' | 'onChangeText' | 'onFocus' | 'onBlur' | 'editable'>;
};

export function PhoneInput({
  value,
  defaultValue = '',
  onValueChange,
  onChangeText,
  onComplete,
  label = 'phone number',
  prefix,
  mask = '### ### ####',
  placeholder,
  error,
  helperText,
  disabled = false,
  autoFocus,
  showSoftInputOnFocus = true,
  onFocus,
  onBlur,
  onSubmitEditing,
  ref,
  inputProps,
  ...rest
}: PhoneInputProps) {
  const inputRef = useRef<TextInputInstance | null>(null);
  useImperativeHandle(ref, () => inputRef.current as TextInputInstance, []);

  const max = maskLength(mask) || Number.POSITIVE_INFINITY;
  const prefixDigits = onlyDigits(prefix ?? '');
  const [inner, setInner] = useState(() => onlyDigits(defaultValue).slice(0, max));
  const digits = onlyDigits(value ?? inner).slice(0, max);
  const [focused, setFocused] = useState(false);

  const handleChange = (text: string) => {
    let next = onlyDigits(text);
    // Autofill often brings the country code along.
    if (next.length > max && prefixDigits && next.startsWith(prefixDigits)) {
      next = next.slice(prefixDigits.length);
    }
    next = next.slice(0, max);
    if (next === digits) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    onChangeText?.(next);
  };

  const onCompleteRef = useRef(onComplete);
  const prevLength = useRef(digits.length);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });
  useEffect(() => {
    if (digits.length === max && prevLength.current < max) onCompleteRef.current?.(digits);
    prevLength.current = digits.length;
  }, [digits, max]);

  const ink = useColor('color12', '#202020');
  const faint = useColor('color8', '#bbbbbb');
  const caret = useColor('blue10', '#0090ff');

  const invalid = !!error;
  const message = typeof error === 'string' && error ? error : helperText;
  const borderColor = invalid ? 'red10' : focused ? 'color12' : 'color5';
  const borderWidth = invalid || focused ? 1.5 : 1;
  // Keep the content still when the border thickens.
  const inset = borderWidth - 1;
  // `background` is an off-white in this theme; the field is paper white like the design.
  const dark = useThemeName().startsWith('dark');
  const surface = disabled ? 'color2' : dark ? 'color1' : 'white1';

  // The visible label and prefix are hidden from screen readers and folded into the
  // input's own name, so it reads "mobile number, country code +91" (plus any error).
  const a11yLabel = [
    label,
    prefix ? `country code ${prefix}` : null,
    invalid && typeof error === 'string' && error ? error : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <YStack width="100%" gap={6} opacity={disabled ? 0.55 : 1} {...rest}>
      <View
        borderWidth={borderWidth}
        borderColor={borderColor}
        borderRadius={4}
        backgroundColor={surface}
        paddingHorizontal={16 - inset}
        paddingTop={11 - inset}
        paddingBottom={8 - inset}
        cursor={disabled ? 'not-allowed' : 'text'}
        onPress={disabled ? undefined : () => inputRef.current?.focus()}
        // Native: a pressable wrapper must not swallow the input as one accessibility element.
        {...(isWeb ? null : { accessible: false })}
      >
        <Text fontSize={12} lineHeight="15px" color="color10" userSelect="none" aria-hidden>
          {label}
        </Text>
        <XStack ai="center" height={26} marginTop={2}>
          {prefix ? (
            <XStack ai="center" aria-hidden>
              <Text fontSize={17} lineHeight="22px" color="color12" userSelect="none">
                {prefix}
              </Text>
              <View width={1} height={18} backgroundColor="color5" marginLeft={11} marginRight={12} />
            </XStack>
          ) : null}
          <TextInput
            ref={inputRef}
            value={formatWithMask(digits, mask)}
            onChangeText={handleChange}
            onFocus={() => {
              setFocused(true);
              onFocus?.();
            }}
            onBlur={() => {
              setFocused(false);
              onBlur?.();
            }}
            onSubmitEditing={onSubmitEditing}
            editable={!disabled}
            autoFocus={autoFocus}
            showSoftInputOnFocus={showSoftInputOnFocus}
            placeholder={placeholder ?? mask.replace(/#/g, '0')}
            placeholderTextColor={faint}
            keyboardType="phone-pad"
            inputMode={isWeb && !showSoftInputOnFocus ? 'none' : 'tel'}
            textContentType="telephoneNumber"
            autoComplete="tel"
            autoCorrect={false}
            selectionColor={caret}
            cursorColor={caret}
            accessibilityLabel={a11yLabel}
            aria-invalid={invalid}
            aria-disabled={disabled || undefined}
            {...inputProps}
            style={[
              {
                flex: 1,
                height: 26,
                padding: 0,
                margin: 0,
                fontSize: 17,
                letterSpacing: 0.3,
                color: ink,
                fontFamily: webFontFamily(),
                ...(isWeb && { outlineStyle: 'none', caretColor: caret }),
              } as TextInputProps['style'],
              inputProps?.style,
            ]}
          />
        </XStack>
      </View>
      {message ? (
        <Text
          fontSize={12}
          lineHeight="16px"
          color={invalid ? 'red10' : 'color10'}
          paddingHorizontal={2}
          role={invalid ? 'alert' : undefined}
          aria-live={invalid ? 'assertive' : 'polite'}
        >
          {message}
        </Text>
      ) : null}
    </YStack>
  );
}
