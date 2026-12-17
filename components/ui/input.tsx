import { Image, type ImageSource } from 'expo-image';
import {
  type ComponentRef,
  type ComponentType,
  forwardRef,
  useEffect,
  useState,
} from 'react';
import { Input as TInput } from '@tamagui/input';
import { Pressable } from 'react-native';
import {
  type InputProps as TInputProps,
  Text,
  XStack,
  YStack,
  styled,
} from 'tamagui';

import {
  DatePickerSheet,
  formatDateDDMMYYYY,
  parseDateDDMMYYYY,
} from './date-picker-sheet';

export type InputVariant = 'outlined' | 'ghost' | 'bordered';
export type InputSize = 'small' | 'medium' | 'large';
export type InputType = 'text' | 'phone' | 'email' | 'date';

export type InputIconProps = { size?: number; color?: string };
export type InputIconComponent = ComponentType<InputIconProps>;
export type InputIconImage = string | number | ImageSource;
export type InputIcon = InputIconComponent | InputIconImage;

export type InputProps = Omit<TInputProps, 'size'> & {
  variant?: InputVariant;
  inputSize?: InputSize;
  type?: InputType;
  label?: string;
  error?: string;
  validate?: boolean;
  icon?: InputIcon;
  iconAfter?: InputIcon;
};

const SIZE_TOKENS: Record<
  InputSize,
  {
    fontSize: number;
    height: number;
    labelSize: number;
    paddingX: number;
    iconSize: number;
    radius: number;
  }
> = {
  small: { fontSize: 14, height: 36, labelSize: 11, paddingX: 10, iconSize: 16, radius: 10 },
  medium: { fontSize: 18, height: 44, labelSize: 12, paddingX: 12, iconSize: 18, radius: 12 },
  large: { fontSize: 22, height: 56, labelSize: 13, paddingX: 14, iconSize: 20, radius: 14 },
};

const isIconComponent = (icon: InputIcon): icon is InputIconComponent =>
  typeof icon === 'function';

function InputIconView({
  icon,
  size,
  color,
}: {
  icon: InputIcon;
  size: number;
  color: string;
}) {
  if (isIconComponent(icon)) {
    const Icon = icon;
    return <Icon size={size} color={color} />;
  }
  return (
    <Image source={icon} style={{ width: size, height: size }} contentFit="contain" />
  );
}

const BareInput = styled(TInput, {
  bg: 'transparent',
  bw: 0,
  col: 'color12',
  outlineStyle: 'none',
  px: 0,
  f: 1,
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toStringValue = (v: unknown): string =>
  v == null ? '' : typeof v === 'string' ? v : String(v);

export const Input = forwardRef<ComponentRef<typeof TInput>, InputProps>(function Input(
  {
    variant = 'ghost',
    inputSize = 'medium',
    type = 'text',
    label,
    error,
    validate = true,
    value,
    defaultValue,
    onChangeText,
    onBlur,
    placeholder,
    placeholderTextColor,
    editable,
    disabled,
    icon,
    iconAfter,
    ...rest
  },
  ref
) {
  const sizing = SIZE_TOKENS[inputSize as InputSize];
  const isBordered = variant === 'bordered';
  const isOutlined = variant === 'outlined';
  const [internalError, setInternalError] = useState<string | undefined>(undefined);
  const [internalValue, setInternalValue] = useState<string>(toStringValue(defaultValue));
  const [externalErrorDismissed, setExternalErrorDismissed] = useState(false);
  const [dateSheetOpen, setDateSheetOpen] = useState(false);

  useEffect(() => {
    setExternalErrorDismissed(false);
  }, [error]);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? toStringValue(value) : internalValue;
  const isDisabled = editable === false || disabled === true;

  const shownError = (externalErrorDismissed ? undefined : error) ?? internalError;
  const hasError = !!shownError;

  const handleChange = (text: string) => {
    let next = text;
    if (type === 'phone') {
      next = next.replace(/[^\d]/g, '').slice(0, 10);
    }
    if (!isControlled) setInternalValue(next);
    if (internalError) setInternalError(undefined);
    if (error && !externalErrorDismissed) setExternalErrorDismissed(true);
    onChangeText?.(next);
  };

  const handleBlur: TInputProps['onBlur'] = (e) => {
    if (validate && currentValue.length > 0) {
      if (type === 'email' && !EMAIL_RE.test(currentValue)) {
        setInternalError('Please enter a valid email');
      } else if (type === 'phone' && currentValue.length !== 10) {
        setInternalError('Please enter a valid 10-digit number');
      }
    }
    onBlur?.(e);
  };

  const keyboardType: TInputProps['keyboardType'] =
    type === 'phone' ? 'phone-pad' : type === 'email' ? 'email-address' : 'default';
  const autoCapitalize: TInputProps['autoCapitalize'] = type === 'email' ? 'none' : undefined;

  const borderColor = hasError ? 'red10' : 'color7';
  const labelColor = hasError ? 'red10' : 'color10';
  const iconColor = hasError ? '#dc2626' : '#222';

  const {
    backgroundColor: bgOverride,
    bg: bgShortOverride,
    borderColor: bcOverride,
    bc: bcShortOverride,
    borderWidth: bwOverride,
    bw: bwShortOverride,
    borderRadius: brOverride,
    br: brShortOverride,
    ...inputRest
  } = rest as TInputProps & {
    bg?: TInputProps['backgroundColor'];
    bc?: TInputProps['borderColor'];
    bw?: TInputProps['borderWidth'];
    br?: TInputProps['borderRadius'];
  };
  const containerBg = bgOverride ?? bgShortOverride ?? 'transparent';
  const containerBc = bcOverride ?? bcShortOverride ?? borderColor;
  const containerBw = bwOverride ?? bwShortOverride ?? 1;
  const containerBr = brOverride ?? brShortOverride ?? sizing.radius;

  const containerFrameProps = isBordered
    ? {
        bw: containerBw,
        bc: containerBc,
        br: containerBr,
        px: sizing.paddingX,
        bg: containerBg,
      }
    : isOutlined
      ? { bbw: containerBw, bbc: containerBc, px: sizing.paddingX, bg: containerBg }
      : { px: 0, bg: containerBg };

  if (type === 'date') {
    const parsed = currentValue ? parseDateDDMMYYYY(currentValue) : undefined;
    const display = currentValue || placeholder || 'DD/MM/YYYY';
    const isPlaceholder = !currentValue;
    return (
      <YStack gap={4} w="100%" o={isDisabled ? 0.5 : 1}>
        {label && (
          <Text fos={sizing.labelSize} col={labelColor} ls={0.2}>
            {label}
          </Text>
        )}
        <Pressable
          onPress={() => {
            if (!isDisabled) setDateSheetOpen(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={label ?? placeholder ?? 'Pick a date'}
        >
          <XStack ai="center" h={sizing.height} gap={8} {...containerFrameProps}>
            {icon ? (
              <InputIconView icon={icon} size={sizing.iconSize} color={iconColor} />
            ) : null}
            <Text
              f={1}
              fos={sizing.fontSize}
              col={isPlaceholder ? 'color9' : 'color12'}
              numberOfLines={1}
            >
              {display}
            </Text>
            {iconAfter ? (
              <InputIconView icon={iconAfter} size={sizing.iconSize} color={iconColor} />
            ) : null}
          </XStack>
        </Pressable>
        {hasError && (
          <Text fos={sizing.labelSize} col="red10">
            {shownError}
          </Text>
        )}
        <DatePickerSheet
          open={dateSheetOpen}
          onOpenChange={setDateSheetOpen}
          value={parsed}
          onChange={(d) => {
            const formatted = formatDateDDMMYYYY(d);
            if (!isControlled) setInternalValue(formatted);
            if (internalError) setInternalError(undefined);
            if (error && !externalErrorDismissed) setExternalErrorDismissed(true);
            onChangeText?.(formatted);
          }}
        />
      </YStack>
    );
  }

  return (
    <YStack gap={4} w="100%" o={isDisabled ? 0.5 : 1}>
      {label && (
        <Text fos={sizing.labelSize} col={labelColor} ls={0.2}>
          {label}
        </Text>
      )}
      <XStack
        ai="center"
        h={sizing.height}
        gap={isBordered ? 8 : 6}
        pe={isDisabled ? 'none' : 'auto'}
        {...containerFrameProps}
      >
        {icon ? (
          <InputIconView icon={icon} size={sizing.iconSize} color={iconColor} />
        ) : null}
        {type === 'phone' && (
          <>
            <Text fos={sizing.fontSize} col="color12">
              +91
            </Text>
            <YStack w={1} h={sizing.fontSize * 1.1} bg="color8" />
          </>
        )}
        <BareInput
          ref={ref}
          fos={sizing.fontSize}
          h={sizing.height}
          value={currentValue}
          onChangeText={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor ?? 'color9'}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          disabled={disabled}
          {...inputRest}
        />
        {iconAfter ? (
          <InputIconView icon={iconAfter} size={sizing.iconSize} color={iconColor} />
        ) : null}
      </XStack>
      {hasError && (
        <Text fos={sizing.labelSize} col="red10">
          {shownError}
        </Text>
      )}
    </YStack>
  );
});
