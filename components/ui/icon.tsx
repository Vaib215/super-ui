import { HugeiconsIcon, type HugeiconsProps, type IconSvgElement } from '@hugeicons/react-native';
import { themed, type IconProps as LucideIconProps } from '@tamagui/helpers-icon';
import type { ComponentType, FC } from 'react';
import type React from 'react';

type LucideIconComponent = ComponentType<LucideIconProps>;

type HugeiconModeProps = {
  mode?: 'hugeicon';
  icon: IconSvgElement;
} & Omit<HugeiconsProps, 'icon'>;

type LucideModeProps = {
  mode: 'lucide';
  icon: LucideIconComponent;
} & Omit<LucideIconProps, 'icon'>;

export type IconProps = HugeiconModeProps | LucideModeProps;

const ThemedHugeicon = themed(HugeiconsIcon as unknown as FC<LucideIconProps>) as unknown as FC<
  HugeiconsProps
>;

export default function Icon(props: HugeiconModeProps): React.JSX.Element;
export default function Icon(props: LucideModeProps): React.JSX.Element;
export default function Icon({ mode = 'hugeicon', icon, ...rest }: IconProps) {
  if (mode === 'lucide') {
    const LucideIcon = icon as LucideIconComponent;
    return <LucideIcon {...(rest as LucideIconProps)} />;
  }

  return (
    <ThemedHugeicon icon={icon as IconSvgElement} {...(rest as Omit<HugeiconsProps, 'icon'>)} />
  );
}
