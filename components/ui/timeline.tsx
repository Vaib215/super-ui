import {
  Children,
  cloneElement,
  isValidElement,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { type LayoutChangeEvent } from 'react-native';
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

export type TimelineProps = Omit<YStackProps, 'children'> & {
  children: ReactNode;
};

function TimelineRoot({ children, ...rest }: TimelineProps) {
  const items = Children.toArray(children).filter(isValidElement);
  const lastIndex = items.length - 1;
  return (
    <YStack width="100%" {...rest}>
      {items.map((child, i) =>
        cloneElement(child as ReactElement<TimelineItemProps>, {
          _isLast: i === lastIndex,
        })
      )}
    </YStack>
  );
}

export type TimelineConnectorVariant = 'solid' | 'dashed' | 'dotted' | 'none';

export type TimelineConnectorProps = {
  /** Line color. Defaults to "$color8". */
  color?: ViewProps['backgroundColor'];
  /** Line thickness in px. Defaults to 1. */
  thickness?: number;
  /** Dash length for "dashed" variant. Defaults to 4. */
  dashLength?: number;
  /** Dot diameter for "dotted" variant. Defaults to 2. */
  dotSize?: number;
  /** Gap between dashes/dots. Defaults to 4. */
  gap?: number;
};

export type TimelineItemProps = Omit<XStackProps, 'children'> & {
  children?: ReactNode;
  /** Content rendered inside the marker (icon, number, anything). */
  marker?: ReactNode;
  /** Diameter of the marker circle in px. Defaults to 24. */
  markerSize?: number;
  /** Props forwarded to the marker container — set bg, border, radius, size, etc. */
  markerProps?: Omit<ViewProps, 'children'>;
  /** Connector line style. Defaults to "dashed". Use "none" to hide. */
  connectorVariant?: TimelineConnectorVariant;
  /** Tune connector color, thickness, dash/dot size, and gap. */
  connectorProps?: TimelineConnectorProps;
  /** Spacing between this item and the next. Defaults to "$5". */
  contentPadding?: YStackProps['paddingBottom'];
  /** Gap between the marker column and content column. Defaults to "$3". */
  contentGap?: XStackProps['gap'];
  /** Internal: injected by Timeline root. */
  _isLast?: boolean;
};

function Connector({
  variant,
  color = '$color8',
  thickness = 1,
  dashLength = 4,
  dotSize = 2,
  gap = 4,
}: { variant: Exclude<TimelineConnectorVariant, 'none'> } & TimelineConnectorProps) {
  const [height, setHeight] = useState(0);

  if (variant === 'solid') {
    return (
      <View
        flex={1}
        width={thickness}
        marginVertical={4}
        backgroundColor={color}
      />
    );
  }

  const segment = variant === 'dashed' ? dashLength : dotSize;
  const step = segment + gap;
  const count = height > 0 ? Math.max(1, Math.floor((height + gap) / step)) : 0;

  return (
    <View
      flex={1}
      width={Math.max(thickness, variant === 'dotted' ? dotSize : thickness)}
      marginVertical={4}
      alignItems="center"
      overflow="hidden"
      onLayout={(e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height)}
    >
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          width={variant === 'dotted' ? dotSize : thickness}
          height={segment}
          marginBottom={i < count - 1 ? gap : 0}
          borderRadius={variant === 'dotted' ? dotSize / 2 : 0}
          backgroundColor={color}
        />
      ))}
    </View>
  );
}

function TimelineItem({
  children,
  marker,
  markerSize = 24,
  markerProps,
  connectorVariant = 'dashed',
  connectorProps,
  contentPadding = '$5',
  contentGap = '$3',
  _isLast,
  ...rest
}: TimelineItemProps) {
  const showConnector = !_isLast && connectorVariant !== 'none';

  return (
    <XStack alignItems="stretch" gap={contentGap} {...rest}>
      <YStack alignItems="center" width={markerSize}>
        <View
          width={markerSize}
          height={markerSize}
          borderRadius={markerSize / 2}
          backgroundColor="$green10"
          alignItems="center"
          justifyContent="center"
          {...markerProps}
        >
          {marker}
        </View>
        {showConnector ? (
          <Connector
            variant={connectorVariant as Exclude<TimelineConnectorVariant, 'none'>}
            {...connectorProps}
          />
        ) : null}
      </YStack>
      <YStack flex={1} paddingBottom={_isLast ? 0 : contentPadding}>
        {children}
      </YStack>
    </XStack>
  );
}

export type TimelineTextProps = TextProps & { children?: ReactNode };

function TimelineTitle({ children, ...rest }: TimelineTextProps) {
  return (
    <Text fontSize={15} fontWeight="700" color="$color12" {...rest}>
      {children}
    </Text>
  );
}

function TimelineDescription({ children, ...rest }: TimelineTextProps) {
  return (
    <Text fontSize={13} color="$color10" {...rest}>
      {children}
    </Text>
  );
}

export const Timeline = Object.assign(TimelineRoot, {
  Item: TimelineItem,
  Title: TimelineTitle,
  Description: TimelineDescription,
});
