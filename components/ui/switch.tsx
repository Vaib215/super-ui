import { type ComponentRef, forwardRef, type ReactNode, useState } from 'react';
import { Text, View, XStack, type XStackProps } from 'tamagui';

export type SwitchSize = 'small' | 'medium' | 'large';

export type SwitchProps = Omit<XStackProps, 'children' | 'onChange'> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: ReactNode;
  size?: SwitchSize;
  /** Track color when on. Defaults to black. */
  onColor?: string;
  /** Track color when off. */
  offColor?: string;
};

const SIZE_TOKENS: Record<
  SwitchSize,
  { width: number; height: number; thumb: number; padding: number; fontSize: number; gap: number }
> = {
  small: { width: 36, height: 22, thumb: 18, padding: 2, fontSize: 13, gap: 8 },
  medium: { width: 52, height: 32, thumb: 26, padding: 3, fontSize: 15, gap: 10 },
  large: { width: 68, height: 40, thumb: 34, padding: 3, fontSize: 17, gap: 12 },
};

const TRACK_INSET_SHADOW = [
  '0px 1.88px 1.88px 0px rgba(0, 0, 0, 0.15) inset',
  '0px 1.88px 1.88px 0px rgba(128, 128, 128, 0.18) inset',
  '0px -0.31px 0.63px 0px rgba(255, 255, 255, 0.2) inset',
  '0px -0.31px 0.63px 0px rgba(94, 94, 94, 0.3) inset',
].join(', ');

const THUMB_SHADOW =
  '0px 2px 4px rgba(0, 0, 0, 0.18), 0px 0px 1px rgba(0, 0, 0, 0.25)';

export const Switch = forwardRef<ComponentRef<typeof XStack>, SwitchProps>(function Switch(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    disabled = false,
    label,
    size = 'medium',
    onColor = '#111111',
    offColor = '#E5E7EB',
    ...rest
  },
  ref
) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : internalChecked;
  const sizing = SIZE_TOKENS[size];
  const travel = sizing.width - sizing.thumb - sizing.padding * 2;

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) setInternalChecked(next);
    onCheckedChange?.(next);
  };

  return (
    <XStack
      ref={ref}
      ai="center"
      gap={sizing.gap}
      onPress={toggle}
      accessibilityRole="switch"
      accessibilityState={{ checked: isChecked, disabled }}
      // @ts-expect-error – web a11y
      aria-checked={isChecked}
      // @ts-expect-error – web a11y
      aria-disabled={disabled}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      o={disabled ? 0.5 : 1}
      userSelect="none"
      {...rest}
    >
      <View
        width={sizing.width}
        height={sizing.height}
        borderRadius={sizing.height / 2}
        padding={sizing.padding}
        backgroundColor={isChecked ? onColor : offColor}
        animation="bouncy"
        style={{ boxShadow: TRACK_INSET_SHADOW }}
      >
        <View
          width={sizing.thumb}
          height={sizing.thumb}
          borderRadius={sizing.thumb / 2}
          backgroundColor="#FFFFFF"
          x={isChecked ? travel : 0}
          animation="bouncy"
          style={{ boxShadow: THUMB_SHADOW }}
        />
      </View>
      {label != null && label !== false ? (
        typeof label === 'string' || typeof label === 'number' ? (
          <Text fos={sizing.fontSize} col="$color12" userSelect="none">
            {label}
          </Text>
        ) : (
          label
        )
      ) : null}
    </XStack>
  );
});
