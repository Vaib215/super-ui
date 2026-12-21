import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useContext,
  type ComponentType,
  type ReactNode,
} from 'react';
import { Text, View, XStack, useTheme, type ColorTokens, type TextProps } from 'tamagui';

export type FinePrintSize = 'sm' | 'md' | 'lg';

const FONT_SIZES: Record<FinePrintSize, number> = { sm: 11, md: 12, lg: 13 };

/** An icon component (e.g. `Lock` from `@tamagui/lucide-icons-2`) or any element. */
export type FinePrintIcon =
  ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | ReactNode;

type FinePrintContextValue = { color: ColorTokens; font: TextProps['fontFamily'] };

const FinePrintContext = createContext<FinePrintContextValue>({ color: 'color10', font: undefined });

export type FinePrintProps = Omit<TextProps, 'children' | 'fontFamily'> & {
  size?: FinePrintSize;
  /** Font for the caption and its links, e.g. "figtree" (a config font key). Defaults to the body font. */
  fontFamily?: string;
  /** Text color. Links use it too unless they set their own. */
  color?: ColorTokens;
  /**
   * Pieces to show joined by `separator`, e.g.
   * `['every trade has a stop-loss', 'ID 12345']`. Empty items are skipped.
   */
  items?: ReactNode[];
  /** Placed between `items`. */
  separator?: ReactNode;
  /**
   * Small decorative icon before the text, e.g. a lock. Sits on the first line
   * and is hidden from screen readers.
   */
  icon?: FinePrintIcon;
  /** Icon color. Defaults to the text color. */
  iconColor?: ColorTokens;
  /** Icon size in px. Defaults to the font size plus 2. */
  iconSize?: number;
  children?: ReactNode;
};

/**
 * Small muted caption: legal lines, disclaimers and footers. Nest
 * `<FinePrint.Link>` for inline pressable words.
 */
function FinePrintRoot({
  size = 'md',
  color = 'color10',
  items,
  separator = ' · ',
  textAlign = 'center',
  icon,
  iconColor,
  iconSize,
  fontFamily,
  children,
  ...rest
}: FinePrintProps) {
  const theme = useTheme();
  const font = fontFamily as TextProps['fontFamily'];
  const ctx = { color, font };
  const fontSize = FONT_SIZES[size];
  const lineHeight = Math.round(fontSize * 1.45);
  const text = (
    <Text
      fontFamily={font}
      fontSize={fontSize}
      lineHeight={`${lineHeight}px`}
      color={color}
      textAlign={textAlign}
      {...(icon != null && { flexShrink: 1, minWidth: 0 })}
      {...rest}
    >
      {items ? joinItems(items, separator) : null}
      {items && children != null ? separator : null}
      {children}
    </Text>
  );

  if (icon == null || icon === false) {
    return <FinePrintContext.Provider value={ctx}>{text}</FinePrintContext.Provider>;
  }

  const d = iconSize ?? fontSize + 2;
  const node = renderIcon(icon, d, resolveColor(theme, iconColor ?? color));
  return (
    <FinePrintContext.Provider value={ctx}>
      <XStack
        ai="flex-start"
        jc={textAlign === 'left' ? 'flex-start' : textAlign === 'right' ? 'flex-end' : 'center'}
        gap={Math.round(fontSize / 2)}
      >
        {/* Centred on the first line, so it stays put when the caption wraps. */}
        <View aria-hidden flexShrink={0} marginTop={Math.max(0, (lineHeight - d) / 2)}>
          {node}
        </View>
        {text}
      </XStack>
    </FinePrintContext.Provider>
  );
}

function renderIcon(icon: FinePrintIcon, size: number, color: string) {
  if (isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && icon && '$$typeof' in icon)) {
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

/** Joins nodes with a separator, skipping empty ones. Usable inside any text. */
export function joinItems(items: ReactNode[], separator: ReactNode = ' · '): ReactNode[] {
  const kept = Children.toArray(items).filter((item) => item !== '');
  return kept.map((item, i) => (
    <Fragment key={i}>
      {i > 0 ? separator : null}
      {item}
    </Fragment>
  ));
}

export type FinePrintLinkProps = Omit<TextProps, 'children' | 'fontFamily'> & {
  children: ReactNode;
  /** Defaults to the surrounding FinePrint's font. */
  fontFamily?: string;
  /** Underline the link. Off by default, matching the bold-only style. */
  underline?: boolean;
  disabled?: boolean;
};

/**
 * Bold pressable word inside fine print, e.g. "terms". A focusable link on web
 * (Tab to it, Enter to follow) and a link to screen readers on every platform.
 */
function FinePrintLink({
  children,
  underline = false,
  disabled = false,
  onPress,
  color,
  fontFamily,
  ...rest
}: FinePrintLinkProps) {
  const ctx = useContext(FinePrintContext);
  return (
    <Text
      role="link"
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onPress={disabled ? undefined : onPress}
      onKeyDown={(e: any) => {
        if (disabled || e.key !== 'Enter') return;
        e.preventDefault();
        onPress?.(e);
      }}
      fontFamily={(fontFamily as TextProps['fontFamily']) ?? ctx.font}
      fontWeight="600"
      color={color ?? ctx.color}
      textDecorationLine={underline ? 'underline' : 'none'}
      opacity={disabled ? 0.6 : 'hover:0.75 press:0.5'}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      borderRadius={2}
      outlineStyle="focus-visible:solid"
      outlineWidth="focus-visible:2px"
      outlineColor="focus-visible:blue8"
      outlineOffset={1}
      {...rest}
    >
      {children}
    </Text>
  );
}

export const FinePrint = Object.assign(FinePrintRoot, {
  Link: FinePrintLink,
});
