import { type ReactNode } from 'react';
import {
  Text,
  View,
  XStack,
  YStack,
  type TextProps,
  type ViewProps,
  type XStackProps,
  type YStackProps,
} from 'tamagui';

export type CellAlign = 'left' | 'center' | 'right';

function alignToTextAlign(align: CellAlign): 'left' | 'center' | 'right' {
  return align;
}

export type TableProps = Omit<YStackProps, 'children'> & {
  children: ReactNode;
};

function TableRoot({ children, ...rest }: TableProps) {
  return (
    <YStack width="100%" backgroundColor="$color1" {...rest}>
      {children}
    </YStack>
  );
}

export type TableSectionProps = Omit<YStackProps, 'children'> & {
  children: ReactNode;
};

function TableHeader({ children, ...rest }: TableSectionProps) {
  return (
    <YStack borderBottomWidth={1} borderBottomColor="$color5" {...rest}>
      {children}
    </YStack>
  );
}

function TableBody({ children, ...rest }: TableSectionProps) {
  return <YStack {...rest}>{children}</YStack>;
}

function TableFooter({ children, ...rest }: TableSectionProps) {
  return <YStack {...rest}>{children}</YStack>;
}

export type TableRowProps = Omit<XStackProps, 'children'> & {
  children: ReactNode;
};

function TableRow({ children, ...rest }: TableRowProps) {
  return (
    <XStack
      ai="center"
      paddingVertical="$3"
      paddingHorizontal="$1"
      gap="$3"
      {...rest}
    >
      {children}
    </XStack>
  );
}

export type TableCellProps = Omit<ViewProps, 'children'> & {
  children?: ReactNode;
  /** Horizontal alignment of cell content. Defaults to "left". */
  align?: CellAlign;
  /** Column width proportion. Defaults to 1. */
  flex?: number;
  /** Extra props forwarded to the inner Text when children is a string/number. */
  textProps?: TextProps;
  /** Convenience: bold + darker text color (e.g. footer "Total" row). */
  bold?: boolean;
};

function renderCellContent(
  children: ReactNode,
  align: CellAlign,
  baseTextProps: TextProps,
  extraTextProps?: TextProps
) {
  if (children == null || children === false) return null;
  if (typeof children === 'string' || typeof children === 'number') {
    return (
      <Text
        width="100%"
        textAlign={alignToTextAlign(align)}
        {...baseTextProps}
        {...extraTextProps}
      >
        {children}
      </Text>
    );
  }
  return (
    <View width="100%" flexDirection="row" justifyContent={align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start'}>
      {children}
    </View>
  );
}

function TableHeaderCell({
  children,
  align = 'left',
  flex = 1,
  textProps,
  bold,
  ...rest
}: TableCellProps) {
  return (
    <View flex={flex} {...rest}>
      {renderCellContent(
        children,
        align,
        {
          fontSize: 14,
          color: '$color10',
          fontWeight: bold ? '600' : '400',
          fontVariant: ['tabular-nums'],
        },
        textProps
      )}
    </View>
  );
}

function TableCell({
  children,
  align = 'left',
  flex = 1,
  textProps,
  bold,
  ...rest
}: TableCellProps) {
  return (
    <View flex={flex} {...rest}>
      {renderCellContent(
        children,
        align,
        {
          fontSize: 15,
          color: '$color12',
          fontWeight: bold ? '700' : '500',
          fontVariant: ['tabular-nums'],
        },
        textProps
      )}
    </View>
  );
}

export const Table = Object.assign(TableRoot, {
  Header: TableHeader,
  Body: TableBody,
  Footer: TableFooter,
  Row: TableRow,
  HeaderCell: TableHeaderCell,
  Cell: TableCell,
});
