import { type ReactNode, useState } from 'react';
import {
  RadioGroup,
  Text,
  ToggleGroup,
  View,
  XStack,
  YStack,
  type XStackProps,
} from 'tamagui';

export type RadioOption<T extends string = string> = {
  value: T;
  label: string;
  description?: ReactNode;
  disabled?: boolean;
  /** Icon rendered left of the label. `card` variant only. */
  icon?: ReactNode;
  /** Body content rendered below the header. `card` variant only. */
  content?: ReactNode;
};

export type RadioVariant = 'filled' | 'chip' | 'chip-ghost' | 'card';
export type RadioSize = 'small' | 'medium' | 'large';
export type RadioLayout = 'row' | 'grid' | 'inline';

export type RadioProps<T extends string = string> = Omit<
  XStackProps,
  'children' | 'onChange'
> & {
  options: RadioOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  variant?: RadioVariant;
  size?: RadioSize;
  layout?: RadioLayout;
  columns?: number;
  disabled?: boolean;
};

const SIZE_TOKENS: Record<
  RadioSize,
  { fontSize: number; height: number; paddingX: number; radius: number; gap: number }
> = {
  small: { fontSize: 14, height: 36, paddingX: 16, radius: 8, gap: 8 },
  medium: { fontSize: 16, height: 56, paddingX: 20, radius: 10, gap: 10 },
  large: { fontSize: 18, height: 64, paddingX: 24, radius: 12, gap: 12 },
};

const CARD_SIZE_TOKENS: Record<
  RadioSize,
  {
    padding: number;
    radius: number;
    gap: number;
    titleSize: number;
    descSize: number;
    indicator: number;
  }
> = {
  small: { padding: 12, radius: 12, gap: 8, titleSize: 14, descSize: 12, indicator: 20 },
  medium: { padding: 16, radius: 14, gap: 10, titleSize: 16, descSize: 13, indicator: 24 },
  large: { padding: 20, radius: 16, gap: 12, titleSize: 18, descSize: 14, indicator: 28 },
};

export function Radio<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  variant = 'filled',
  size = 'medium',
  layout = 'row',
  columns = 2,
  disabled: groupDisabled = false,
  ...rest
}: RadioProps<T>) {
  const [internal, setInternal] = useState<T | undefined>(defaultValue);
  const isControlled = value !== undefined;
  const selected = isControlled ? value : internal;
  const sizing = SIZE_TOKENS[size];

  const select = (v: T) => {
    if (!isControlled) setInternal(v);
    onValueChange?.(v);
  };

  if (variant === 'card') {
    const cardSizing = CARD_SIZE_TOKENS[size];
    return (
      <RadioGroup
        value={selected ?? ''}
        onValueChange={(v) => v && select(v as T)}
        disabled={groupDisabled}
        gap={cardSizing.gap}
        {...rest}
      >
        {options.map((opt) => {
          const isSelected = selected === opt.value;
          const isDisabled = groupDisabled || opt.disabled;
          const borderColor = isSelected ? '$color12' : '$color7';
          const borderWidth = isSelected ? 2 : 1;
          return (
            <RadioGroup.Item
              key={opt.value}
              value={opt.value}
              unstyled
              disabled={isDisabled}
              onPress={isDisabled ? undefined : () => select(opt.value)}
              backgroundColor="transparent"
              borderWidth={0}
              padding={0}
              margin={0}
              cursor={isDisabled ? 'not-allowed' : 'pointer'}
              o={isDisabled ? 0.5 : 1}
              userSelect="none"
              ai="stretch"
              jc="flex-start"
              fd="column"
              pressStyle={isDisabled ? undefined : { scale: 0.99 }}
            >
              <YStack
                gap={cardSizing.gap}
                w="100%"
                borderWidth={borderWidth}
                borderColor={borderColor}
                borderRadius={cardSizing.radius}
                padding={cardSizing.padding - (isSelected ? 1 : 0)}
                hoverStyle={
                  isDisabled || isSelected ? undefined : { borderColor: '$color8' }
                }
              >
                <XStack ai="flex-start" jc="space-between" gap={12} w="100%">
                  <XStack flex={1} gap={10} ai="center">
                    {opt.icon ? (
                      <View ai="center" jc="center">
                        {opt.icon}
                      </View>
                    ) : null}
                    <YStack flex={1} gap={4}>
                      {typeof opt.label === 'string' ? (
                        <Text
                          fos={cardSizing.titleSize}
                          col="$color12"
                          fontWeight="600"
                          style={{ textAlign: 'left' }}
                        >
                          {opt.label}
                        </Text>
                      ) : (
                        opt.label
                      )}
                      {opt.description != null ? (
                        typeof opt.description === 'string' ? (
                          <Text
                            fos={cardSizing.descSize}
                            col="$color10"
                            lh={cardSizing.descSize * 1.4}
                            style={{ textAlign: 'left' }}
                          >
                            {opt.description}
                          </Text>
                        ) : (
                          opt.description
                        )
                      ) : null}
                    </YStack>
                  </XStack>
                  <View
                    w={cardSizing.indicator}
                    h={cardSizing.indicator}
                    br={cardSizing.indicator / 2}
                    borderWidth={isSelected ? 0 : 1.5}
                    borderColor="$color7"
                    backgroundColor={isSelected ? '$color12' : 'transparent'}
                    ai="center"
                    jc="center"
                    mt={2}
                      >
                    <RadioGroup.Indicator
                      unstyled
                      w={cardSizing.indicator * 0.42}
                      h={cardSizing.indicator * 0.42}
                      br={cardSizing.indicator * 0.21}
                      backgroundColor="white"
                    />
                  </View>
                </XStack>
                {opt.content ? <View w="100%">{opt.content}</View> : null}
              </YStack>
            </RadioGroup.Item>
          );
        })}
      </RadioGroup>
    );
  }

  const renderItem = (opt: RadioOption<T>, stretch: boolean) => {
    const isSelected = selected === opt.value;
    const isDisabled = groupDisabled || opt.disabled;

    const filledBg = isSelected ? '$color12' : '$color3';
    const filledFg = isSelected ? '$color1' : '$color12';
    const chipBg = isSelected ? '$color5' : '$background';
    const chipFg = '$color12';
    const chipBorder = isSelected ? '$color10' : '$color6';
    const ghostBg = isSelected ? '$color3' : 'transparent';
    const ghostBorder = isSelected ? '$color7' : 'transparent';
    const isChipLike = variant === 'chip' || variant === 'chip-ghost';

    return (
      <ToggleGroup.Item
        key={opt.value}
        value={opt.value}
        unstyled
        disabled={isDisabled}
        onPress={isDisabled ? undefined : () => select(opt.value)}
        backgroundColor="transparent"
        borderWidth={0}
        padding={0}
        margin={0}
        flex={stretch ? 1 : undefined}
        o={isDisabled ? 0.5 : 1}
        cursor={isDisabled ? 'not-allowed' : 'pointer'}
        userSelect="none"
        pressStyle={isDisabled ? undefined : { scale: 0.98 }}
      >
        <View
          ai="center"
          jc="center"
          h={sizing.height}
          px={sizing.paddingX}
          w="100%"
          borderRadius={isChipLike ? 999 : sizing.radius}
          backgroundColor={
            variant === 'filled' ? filledBg : variant === 'chip-ghost' ? ghostBg : chipBg
          }
          borderWidth={isChipLike ? 1 : 0}
          borderColor={
            variant === 'chip'
              ? chipBorder
              : variant === 'chip-ghost'
                ? ghostBorder
                : 'transparent'
          }
          userSelect="none"
          transition="bouncy"
          hoverStyle={
            isDisabled
              ? undefined
              : variant === 'filled'
                ? { backgroundColor: isSelected ? '$color11' : '$color4' }
                : variant === 'chip-ghost'
                  ? { backgroundColor: isSelected ? '$color4' : '$color2' }
                  : { backgroundColor: isSelected ? '$color6' : '$color3' }
          }
        >
          <Text
            fos={sizing.fontSize}
            col={variant === 'filled' ? filledFg : chipFg}
            fontWeight={isChipLike && isSelected ? '600' : '500'}
            userSelect="none"
            numberOfLines={1}
          >
            {opt.label}
          </Text>
        </View>
      </ToggleGroup.Item>
    );
  };

  if (layout === 'grid') {
    const rows: RadioOption<T>[][] = [];
    for (let i = 0; i < options.length; i += columns) {
      rows.push(options.slice(i, i + columns));
    }
    return (
      <ToggleGroup
        type="single"
        value={selected ?? ''}
        onValueChange={(v) => v && select(v as T)}
        disabled={groupDisabled}
        disableDeactivation
        fd="column"
        gap={sizing.gap}
        {...rest}
      >
        {rows.map((row, ri) => (
          <XStack key={ri} gap={sizing.gap}>
            {row.map((opt) => renderItem(opt, true))}
            {row.length < columns &&
              Array.from({ length: columns - row.length }).map((_, i) => (
                <View key={`spacer-${i}`} flex={1} />
              ))}
          </XStack>
        ))}
      </ToggleGroup>
    );
  }

  return (
    <ToggleGroup
      type="single"
      value={selected ?? ''}
      onValueChange={(v) => v && select(v as T)}
      disabled={groupDisabled}
      disableDeactivation
      fd="row"
      gap={sizing.gap}
      flexWrap={layout === 'inline' ? 'wrap' : 'nowrap'}
      {...rest}
    >
      {options.map((opt) => renderItem(opt, layout === 'row'))}
    </ToggleGroup>
  );
}
