import { Check } from '@tamagui/lucide-icons-2';
import {
  createContext,
  isValidElement,
  useContext,
  type ComponentType,
  type ReactNode,
} from 'react';
import {
  Text,
  View,
  XStack,
  useTheme,
  type ColorTokens,
  type TextProps,
  type ViewProps,
  type XStackProps,
} from 'tamagui';

export type ChipVariant = 'subtle' | 'outline' | 'solid';
export type ChipSize = 'sm' | 'md' | 'lg';

/** An icon component (e.g. from `@tamagui/lucide-icons-2`) or any element. */
export type ChipIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

const SIZES: Record<
  ChipSize,
  {
    height: number;
    paddingX: number;
    fontSize: number;
    icon: number;
    dot: number;
    check: number;
    gap: number;
  }
> = {
  sm: { height: 28, paddingX: 12, fontSize: 13, icon: 14, dot: 6, check: 18, gap: 6 },
  md: { height: 34, paddingX: 14, fontSize: 15, icon: 16, dot: 7, check: 22, gap: 8 },
  lg: { height: 42, paddingX: 16, fontSize: 16, icon: 18, dot: 8, check: 26, gap: 10 },
};

const VARIANTS: Record<
  ChipVariant,
  { bg: string; bgHover: string; border: string; text: string; strong: string; icon: string }
> = {
  subtle: {
    bg: 'color3',
    bgHover: 'color4',
    border: 'transparent',
    text: 'color11',
    strong: 'color12',
    icon: 'color11',
  },
  // `color1` rather than `background`: the theme's `background` is a light grey.
  outline: {
    bg: 'color1',
    bgHover: 'color2',
    border: 'color5',
    text: 'color11',
    strong: 'color12',
    icon: 'color11',
  },
  solid: {
    bg: 'color12',
    bgHover: 'color11',
    border: 'transparent',
    text: 'color3',
    strong: 'color1',
    icon: 'color3',
  },
};

type ChipContextValue = { size: ChipSize; variant: ChipVariant; strong: string };
const ChipContext = createContext<ChipContextValue>({
  size: 'md',
  variant: 'subtle',
  strong: 'color12',
});

export type ChipProps = Omit<XStackProps, 'children'> & {
  /**
   * `subtle` is a grey fill, `outline` a white fill with a hairline border (for
   * tinted backgrounds), `solid` an inverted fill.
   */
  variant?: ChipVariant;
  size?: ChipSize;
  /** Leading icon. */
  icon?: ChipIcon;
  /** Leading colored dot. `true` uses the accent blue, or pass a color. */
  dot?: boolean | ColorTokens;
  /** Leading filled circle with a check mark. `true` uses the accent blue, or pass a color. */
  check?: boolean | ColorTokens;
  /** Anything else to put before the label. Overrides icon, dot and check. */
  leading?: ReactNode;
  /** Something to put after the label. */
  trailing?: ReactNode;
  /** Label color. Bold runs (`<Chip.Strong>`) use the variant's strong color. */
  color?: ColorTokens;
  /** Icon color. */
  iconColor?: ColorTokens;
  /** Props for the label text. */
  textProps?: TextProps;
  disabled?: boolean;
  /** Label. Strings and `<Chip.Strong>` runs are laid out as one line of text. */
  children?: ReactNode;
};

function ChipRoot({
  variant = 'subtle',
  size = 'md',
  icon,
  dot,
  check,
  leading,
  trailing,
  color,
  iconColor,
  textProps,
  disabled = false,
  onPress,
  children,
  ...rest
}: ChipProps) {
  const theme = useTheme();
  const sizing = SIZES[size];
  const tokens = VARIANTS[variant];
  const pressable = !!onPress && !disabled;

  let lead: ReactNode = leading;
  if (lead == null) {
    if (check) lead = <ChipCheck color={check === true ? undefined : check} />;
    else if (dot) lead = <ChipDot color={dot === true ? undefined : dot} />;
    else if (icon) {
      const node = renderIcon(icon, sizing.icon, resolveColor(theme, iconColor ?? tokens.icon));
      // Decorative: the label carries the meaning.
      lead = node ? <View aria-hidden>{node}</View> : null;
    }
  }
  // A filled check circle hugs the edge, like an avatar in a pill.
  const hugsStart = leading == null && !!check;

  return (
    <ChipContext.Provider value={{ size, variant, strong: tokens.strong }}>
      <XStack
        // Static text unless it does something.
        role={onPress ? 'button' : undefined}
        aria-disabled={onPress ? disabled : undefined}
        tabIndex={onPress ? (pressable ? 0 : -1) : undefined}
        onPress={pressable ? onPress : undefined}
        onKeyDown={
          pressable
            ? (e: any) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                onPress?.(e);
              }
            : undefined
        }
        alignSelf="flex-start"
        ai="center"
        gap={sizing.gap}
        height={sizing.height}
        paddingLeft={hugsStart ? (sizing.height - sizing.check) / 2 : sizing.paddingX}
        paddingRight={sizing.paddingX + (hugsStart ? 2 : 0)}
        borderRadius={999}
        borderWidth={1}
        borderColor={tokens.border as ColorTokens}
        backgroundColor={
          (pressable
            ? `${tokens.bg} hover:${tokens.bgHover} press:${tokens.bgHover}`
            : tokens.bg) as ColorTokens
        }
        opacity={disabled ? 0.5 : 1}
        // Color-only feedback, so there's no motion to reduce.
        transition="quick"
        cursor={pressable ? 'pointer' : disabled && onPress ? 'not-allowed' : undefined}
        userSelect={onPress ? 'none' : undefined}
        outlineStyle={pressable ? 'focus-visible:solid' : undefined}
        outlineWidth={pressable ? 'focus-visible:2px' : undefined}
        outlineColor={pressable ? 'focus-visible:blue8' : undefined}
        outlineOffset={2}
        {...rest}
      >
        {lead}
        {children == null ? null : isTextLike(children) ? (
          <Text
            fontSize={sizing.fontSize}
            color={color ?? (tokens.text as ColorTokens)}
            numberOfLines={1}
            {...textProps}
          >
            {children}
          </Text>
        ) : (
          children
        )}
        {trailing}
      </XStack>
    </ChipContext.Provider>
  );
}

function isTextLike(node: ReactNode): boolean {
  if (typeof node === 'string' || typeof node === 'number') return true;
  if (Array.isArray(node)) return node.every(isTextLike);
  return isValidElement(node) && node.type === ChipStrong;
}

// ── Parts ────────────────────────────────────────────────────────

export type ChipStrongProps = TextProps;

/** A bold run inside the label, e.g. `<Chip.Strong>1 min</Chip.Strong> to finish`. */
function ChipStrong({ children, ...rest }: ChipStrongProps) {
  const { strong } = useContext(ChipContext);
  return (
    <Text fontWeight="600" color={strong as ColorTokens} {...rest}>
      {children}
    </Text>
  );
}

export type ChipDotProps = Omit<ViewProps, 'children'> & {
  color?: ColorTokens;
  /** Diameter in px. Defaults to the chip size. */
  size?: number;
};

/** Small colored dot for status. */
function ChipDot({ color = 'blue10', size, ...rest }: ChipDotProps) {
  const ctx = useContext(ChipContext);
  const d = size ?? SIZES[ctx.size].dot;
  return (
    <View width={d} height={d} borderRadius={d / 2} backgroundColor={color} aria-hidden {...rest} />
  );
}

export type ChipCheckProps = Omit<ViewProps, 'children'> & {
  /** Circle fill. */
  color?: ColorTokens;
  /** Check mark color. */
  checkColor?: ColorTokens;
  /** Diameter in px. Defaults to the chip size. */
  size?: number;
};

/** Filled circle with a check mark, e.g. "✓ you're in". */
function ChipCheck({ color = 'blue10', checkColor = 'white', size, ...rest }: ChipCheckProps) {
  const ctx = useContext(ChipContext);
  const theme = useTheme();
  const d = size ?? SIZES[ctx.size].check;
  return (
    <View
      width={d}
      height={d}
      borderRadius={d / 2}
      backgroundColor={color}
      ai="center"
      jc="center"
      aria-hidden
      {...rest}
    >
      <Check size={Math.round(d * 0.55)} color={resolveColor(theme, checkColor)} strokeWidth={2} />
    </View>
  );
}

function renderIcon(icon: ChipIcon, size: number, color: string) {
  if (icon == null || icon === false) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && '$$typeof' in (icon as object))) {
    const Icon = icon as ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
    return <Icon size={size} color={color} strokeWidth={1.75} />;
  }
  return icon as ReactNode;
}

function resolveColor(theme: ReturnType<typeof useTheme>, color: string): string {
  const key = color.startsWith('$') ? color.slice(1) : color;
  const value = (theme as Record<string, { val?: unknown } | undefined>)[key]?.val;
  return typeof value === 'string' ? value : color;
}

export const Chip = Object.assign(ChipRoot, {
  Strong: ChipStrong,
  Dot: ChipDot,
  Check: ChipCheck,
});
