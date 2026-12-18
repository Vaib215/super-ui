import { ArrowUpRight } from '@tamagui/lucide-icons-2';
import { Link } from 'expo-router';
import { memo, useState, type ReactElement } from 'react';
import { useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

export type PreviewItem = {
  slug: string;
  title: string;
  href: string;
  preview: () => ReactElement;
  /** Render the preview at this width and scale it down to fit narrower cards. */
  designWidth?: number;
};

const MIN_CARD = 280;
const MAX_COLUMNS = 3;
const GAP = 12;
/** Every preview gets the same box, so rows line up whatever the component's size. */
const PREVIEW_HEIGHT = 220;
/** Matches the permanent drawer in app/_layout.tsx, for the first guess before layout. */
const DRAWER = 280;
const PAGE_PADDING = 32;

const columnsFor = (width: number) =>
  Math.max(1, Math.min(MAX_COLUMNS, Math.floor((width + GAP) / (MIN_CARD + GAP))));

/**
 * A grid of preview cards. Columns come from the grid's own width (not the window),
 * so it never overflows next to the sidebar. Cells use percentage widths with a gutter,
 * so every card in a row is the same width.
 */
export function PreviewGrid({ items }: { items: PreviewItem[] }) {
  const window = useWindowDimensions();
  const guess = window.width - (window.width >= 768 ? DRAWER : 0) - PAGE_PADDING;
  const [columns, setColumns] = useState(() => columnsFor(Math.min(guess, 1100)));

  const onLayout = (e: LayoutChangeEvent) => {
    const next = columnsFor(e.nativeEvent.layout.width);
    if (next !== columns) setColumns(next);
  };

  return (
    <View onLayout={onLayout} role="list">
      <XStack flexWrap="wrap" marginHorizontal={-GAP / 2}>
        {items.map((item) => (
          <View
            key={item.slug}
            role="listitem"
            width={`${100 / columns}%`}
            paddingHorizontal={GAP / 2}
            paddingBottom={GAP}
          >
            <PreviewCard item={item} />
          </View>
        ))}
      </XStack>
    </View>
  );
}

const PreviewCard = memo(function PreviewCard({ item }: { item: PreviewItem }) {
  return (
    <YStack
      borderWidth={1}
      borderColor="color5 hover:color7"
      borderRadius="4"
      backgroundColor="color1"
      overflow="hidden"
    >
      <Link href={item.href as never} asChild>
        <XStack
          role="link"
          aria-label={`${item.title}, open docs`}
          ai="center"
          jc="space-between"
          paddingHorizontal="3"
          paddingVertical="3"
          borderBottomWidth={1}
          borderBottomColor="color4"
          cursor="pointer"
          backgroundColor="color1 hover:color2 press:color3"
          outlineStyle="focus-visible:solid"
          outlineWidth="focus-visible:2px"
          outlineColor="focus-visible:blue8"
          outlineOffset={-2}
        >
          <Text fontSize={15} fontWeight="600" color="color12" numberOfLines={1}>
            {item.title}
          </Text>
          <ArrowUpRight size={16} color="color10" aria-hidden />
        </XStack>
      </Link>
      <View
        height={PREVIEW_HEIGHT}
        padding="3"
        ai="center"
        jc="center"
        overflow="hidden"
        backgroundColor="color1"
      >
        {item.designWidth ? (
          <Scaled width={item.designWidth}>{item.preview()}</Scaled>
        ) : (
          item.preview()
        )}
      </View>
    </YStack>
  );
});

/** Lays children out at `width` and shrinks them to the space available, never enlarging. */
function Scaled({ width, children }: { width: number; children: ReactElement }) {
  const [available, setAvailable] = useState(width);
  const scale = Math.min(1, available / width);
  return (
    <View
      alignSelf="stretch"
      ai="center"
      onLayout={(e) => setAvailable(e.nativeEvent.layout.width)}
    >
      <View width={width} ai="center" transform={[{ scale }]}>
        {children}
      </View>
    </View>
  );
}
