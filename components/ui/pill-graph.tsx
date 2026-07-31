import { useCallback, useMemo, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { View, XStack, type ViewProps } from 'tamagui';

export type PillGraphValue = {
  id: string;
  value: number;
  label?: string;
};

export type PillGraphProps = Omit<ViewProps, 'children'> & {
  values: PillGraphValue[];
  selectedId?: string;
  defaultSelectedId?: string;
  onSelect?: (value: PillGraphValue) => void;
  height?: number;
  pillWidth?: number;
  pillGap?: number;
  initialScroll?: 'start' | 'end';
  positiveColor?: string;
  negativeColor?: string;
  activeColor?: string;
  lineColor?: string;
};

const POSITIVE = '#90DFB1';
const POSITIVE_ACTIVE = '#159F4C';
const NEGATIVE = '#F5B4BB';
const LINE = '#B7BEC7';

export function PillGraph({
  values,
  selectedId: selectedProp,
  defaultSelectedId,
  onSelect,
  height = 110,
  pillWidth = 9,
  pillGap = 6,
  initialScroll = 'end',
  positiveColor = POSITIVE,
  negativeColor = NEGATIVE,
  activeColor = POSITIVE_ACTIVE,
  lineColor = LINE,
  ...rest
}: PillGraphProps) {
  const scrollRef = useRef<ScrollView>(null);
  const initialScrollDone = useRef(false);

  const [internalSelected, setInternalSelected] = useState<string | undefined>(
    defaultSelectedId
  );
  const isControlled = selectedProp !== undefined;
  const selectedId = isControlled ? selectedProp : internalSelected;

  const selectValue = (v: PillGraphValue) => {
    if (!isControlled) setInternalSelected(v.id);
    onSelect?.(v);
  };

  const handleContentSizeChange = useCallback(() => {
    if (initialScrollDone.current) return;
    if (initialScroll === 'end') {
      scrollRef.current?.scrollToEnd({ animated: false });
    }
    initialScrollDone.current = true;
  }, [initialScroll]);

  const maxAbs = useMemo(
    () => values.reduce((acc, v) => Math.max(acc, Math.abs(v.value)), 1),
    [values]
  );

  const halfHeight = height / 2;
  const usableHeight = Math.max(halfHeight - 6, 1);
  const cellWidth = pillWidth + pillGap;

  return (
    <View {...rest}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onContentSizeChange={handleContentSizeChange}
      >
        <View position="relative" height={height} paddingHorizontal={pillGap}>
          <View
            position="absolute"
            top={halfHeight}
            left={0}
            right={0}
            height={1}
            backgroundColor={lineColor}
          />

          <XStack height={height}>
            {values.map((v) => {
              const isActive = v.id === selectedId;
              const isPositive = v.value >= 0;
              const absValue = Math.abs(v.value);
              const pillH = Math.max(
                (absValue / maxAbs) * usableHeight,
                pillWidth
              );
              const color = isActive
                ? activeColor
                : isPositive
                  ? positiveColor
                  : negativeColor;

              return (
                <View
                  key={v.id}
                  width={cellWidth}
                  height={height}
                  cursor="pointer"
                  onPress={() => selectValue(v)}
                  pressStyle={{ opacity: 0.7 }}
                  hoverStyle={{ opacity: 0.9 }}
                  ai="center"
                  jc="center"
                  position="relative"
                >
                  <View
                    position="absolute"
                    top={isPositive ? halfHeight - pillH : halfHeight}
                    width={pillWidth}
                    height={pillH}
                    backgroundColor={color}
                    borderTopLeftRadius={isPositive ? pillWidth / 2 : 0}
                    borderTopRightRadius={isPositive ? pillWidth / 2 : 0}
                    borderBottomLeftRadius={!isPositive ? pillWidth / 2 : 0}
                    borderBottomRightRadius={!isPositive ? pillWidth / 2 : 0}
                  />
                </View>
              );
            })}
          </XStack>
        </View>
      </ScrollView>
    </View>
  );
}
