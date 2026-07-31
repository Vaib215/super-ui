import { Check } from '@tamagui/lucide-icons-2';
import { type ComponentRef, forwardRef, type ReactNode, useState } from 'react';
import { Text, View, XStack, type XStackProps } from 'tamagui';

export type CheckboxSize = 'small' | 'medium' | 'large';
export type CheckboxVariant = 'default' | 'ghost';

export type CheckboxIconProps = {
  size: number;
  color: string;
  strokeWidth: number;
};

export type CheckboxProps = Omit<XStackProps, 'children' | 'onChange'> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: ReactNode;
  size?: CheckboxSize;
  variant?: CheckboxVariant;
  /** Custom check icon. Pass a node, or a render function that receives sizing props. */
  icon?: ReactNode | ((props: CheckboxIconProps) => ReactNode);
};

const SIZE_TOKENS: Record<CheckboxSize, { box: number; icon: number; ghostIcon: number; fontSize: number; gap: number; radius: number }> = {
  small: { box: 18, icon: 12, ghostIcon: 16, fontSize: 14, gap: 8, radius: 4 },
  medium: { box: 22, icon: 16, ghostIcon: 20, fontSize: 16, gap: 10, radius: 5 },
  large: { box: 26, icon: 18, ghostIcon: 24, fontSize: 18, gap: 12, radius: 6 },
};

export const Checkbox = forwardRef<ComponentRef<typeof XStack>, CheckboxProps>(function Checkbox(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    disabled = false,
    label,
    size = 'medium',
    variant = 'default',
    icon,
    ...rest
  },
  ref
) {
  const renderIcon = (props: CheckboxIconProps) => {
    if (typeof icon === 'function') return icon(props);
    if (icon != null) return icon;
    return <Check size={props.size} color={props.color} strokeWidth={props.strokeWidth} />;
  };

  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : internalChecked;
  const sizing = SIZE_TOKENS[size];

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
      accessibilityRole="checkbox"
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
      {variant === 'ghost' ? (
        <View
          ai="center"
          jc="center"
          w={sizing.box}
          h={sizing.box}
          o={isChecked ? 1 : 0.35}
          transition="bouncy"
          hoverStyle={disabled ? undefined : { o: isChecked ? 1 : 0.5 }}
          pressStyle={disabled ? undefined : { scale: 0.9 }}
        >
          {renderIcon({
            size: sizing.ghostIcon,
            color: '$color12',
            strokeWidth: isChecked ? 2.25 : 1.5,
          })}
        </View>
      ) : (
        <XStack
          ai="center"
          jc="center"
          w={sizing.box}
          h={sizing.box}
          borderRadius={sizing.radius}
          borderWidth={1.5}
          borderColor={isChecked ? '$color12' : '$color12'}
          backgroundColor={isChecked ? '$color12' : 'transparent'}
          transition="bouncy"
          hoverStyle={disabled ? undefined : { borderColor: '$color11', backgroundColor: isChecked ? '$color11' : 'transparent' }}
          pressStyle={disabled ? undefined : { scale: 0.92 }}
        >
          <View
            ai="center"
            jc="center"
            scale={isChecked ? 1 : 0}
            o={isChecked ? 1 : 0}
            transition="bouncy"
          >
            {renderIcon({ size: sizing.icon, color: '$color1', strokeWidth: 3 })}
          </View>
        </XStack>
      )}
      {label != null && label !== false && (
        typeof label === 'string' || typeof label === 'number' ? (
          <Text fos={sizing.fontSize} col="$color12" userSelect="none">
            {label}
          </Text>
        ) : (
          label
        )
      )}
    </XStack>
  );
});
