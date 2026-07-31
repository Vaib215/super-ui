import { LegendList } from '@legendapp/list/react-native';
import { type ReactNode } from 'react';
import Svg, { Path } from 'react-native-svg';
import { Text, View, XStack, YStack, type ViewProps } from 'tamagui';

export type MenuListItem = {
  id: string | number;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
};

export type MenuListProps = Omit<ViewProps, 'children'> & {
  items: MenuListItem[];
  /** Show the trailing chevron on each row. Defaults to true. */
  showChevron?: boolean;
};

function Chevron({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 6L15 12L9 18"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function MenuRow({ item, showChevron }: { item: MenuListItem; showChevron: boolean }) {
  return (
    <XStack
      ai="center"
      paddingHorizontal="$4"
      paddingVertical="$3.5"
      gap="$3"
      opacity={item.disabled ? 0.5 : 1}
      cursor={item.onPress && !item.disabled ? 'pointer' : 'default'}
      hoverStyle={
        item.onPress && !item.disabled ? { backgroundColor: '$color2' } : undefined
      }
      pressStyle={
        item.onPress && !item.disabled ? { backgroundColor: '$color3' } : undefined
      }
      onPress={item.disabled ? undefined : item.onPress}
    >
      {item.icon ? (
        <View ai="center" jc="center" width={32} height={32}>
          {item.icon}
        </View>
      ) : null}
      <YStack flex={1} gap={2}>
        {typeof item.label === 'string' ? (
          <Text fontSize={16} fontWeight="500" color="$color12">
            {item.label}
          </Text>
        ) : (
          item.label
        )}
        {item.description ? (
          typeof item.description === 'string' ? (
            <Text fontSize={13} color="$color10">
              {item.description}
            </Text>
          ) : (
            item.description
          )
        ) : null}
      </YStack>
      {item.trailing ?? (showChevron ? <Chevron color="#9a9a9a" /> : null)}
    </XStack>
  );
}

function MenuSeparator() {
  return <View height={1} backgroundColor="$color5" marginHorizontal="$4" />;
}

export function MenuList({ items, showChevron = true, ...rest }: MenuListProps) {
  return (
    <YStack
      width="100%"
      borderWidth={1}
      borderColor="$color5"
      borderRadius="$5"
      backgroundColor="$color1"
      overflow="hidden"
      {...rest}
    >
      <LegendList
        data={items}
        keyExtractor={(item: MenuListItem) => String(item.id)}
        scrollEnabled={false}
        estimatedItemSize={64}
        recycleItems={false}
        ItemSeparatorComponent={MenuSeparator}
        renderItem={({ item }: { item: MenuListItem }) => (
          <MenuRow item={item} showChevron={showChevron} />
        )}
      />
    </YStack>
  );
}
