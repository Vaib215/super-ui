import { Children, Fragment, createContext, useContext, type ReactNode } from 'react';
import { Text, type ColorTokens, type TextProps } from 'tamagui';

export type FinePrintSize = 'sm' | 'md' | 'lg';

const FONT_SIZES: Record<FinePrintSize, number> = { sm: 11, md: 12, lg: 13 };

const FinePrintContext = createContext<{ color: ColorTokens }>({ color: 'color10' });

export type FinePrintProps = Omit<TextProps, 'children'> & {
  size?: FinePrintSize;
  /** Text color. Links use it too unless they set their own. */
  color?: ColorTokens;
  /**
   * Pieces to show joined by `separator`, e.g.
   * `['every trade has a stop-loss', 'ID 12345']`. Empty items are skipped.
   */
  items?: ReactNode[];
  /** Placed between `items`. */
  separator?: ReactNode;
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
  children,
  ...rest
}: FinePrintProps) {
  return (
    <FinePrintContext.Provider value={{ color }}>
      <Text
        fontSize={FONT_SIZES[size]}
        lineHeight={`${Math.round(FONT_SIZES[size] * 1.45)}px`}
        color={color}
        textAlign={textAlign}
        {...rest}
      >
        {items ? joinItems(items, separator) : null}
        {items && children != null ? separator : null}
        {children}
      </Text>
    </FinePrintContext.Provider>
  );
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

export type FinePrintLinkProps = Omit<TextProps, 'children'> & {
  children: ReactNode;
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
