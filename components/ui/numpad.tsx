import { Delete } from '@tamagui/lucide-icons-2';
import { KeyboardController } from 'react-native-keyboard-controller';
import { Text, View, XStack, YStack, type ViewProps } from 'tamagui';

export type NumpadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

export type NumpadProps = Omit<ViewProps, 'onPress' | 'children'> & {
  onKeyPress?: (digit: NumpadKey) => void;
  onBackspace?: () => void;
  /**
   * Render a label or icon in the otherwise-empty bottom-left cell. The
   * pressable cell calls `onAccessoryPress` when tapped.
   */
  accessory?: React.ReactNode;
  onAccessoryPress?: () => void;
  /** Size of digit text. Backspace icon scales relative to this. */
  digitSize?: number;
  /** Height of each key. */
  keyHeight?: number;
  /** Dismiss any native keyboard on every keypress. Default `true`. */
  dismissNativeKeyboard?: boolean;
};

type Cell =
  | { kind: 'digit'; value: NumpadKey }
  | { kind: 'backspace' }
  | { kind: 'accessory' };

const LAYOUT: Cell[][] = [
  [{ kind: 'digit', value: '1' }, { kind: 'digit', value: '2' }, { kind: 'digit', value: '3' }],
  [{ kind: 'digit', value: '4' }, { kind: 'digit', value: '5' }, { kind: 'digit', value: '6' }],
  [{ kind: 'digit', value: '7' }, { kind: 'digit', value: '8' }, { kind: 'digit', value: '9' }],
  [{ kind: 'accessory' }, { kind: 'digit', value: '0' }, { kind: 'backspace' }],
];

export function Numpad({
  onKeyPress,
  onBackspace,
  accessory,
  onAccessoryPress,
  digitSize = 32,
  keyHeight = 64,
  dismissNativeKeyboard = true,
  ...rest
}: NumpadProps) {
  const handle = (cell: Cell) => {
    if (dismissNativeKeyboard) KeyboardController.dismiss();
    if (cell.kind === 'digit') onKeyPress?.(cell.value);
    else if (cell.kind === 'backspace') onBackspace?.();
    else onAccessoryPress?.();
  };

  return (
    <YStack
      width="100%"
      backgroundColor="$color1"
      paddingVertical="$2"
      paddingHorizontal="$2"
      gap="$2"
      {...rest}
    >
      {LAYOUT.map((row, ri) => (
        <XStack key={ri} gap="$2">
          {row.map((cell, ci) => (
            <Key
              key={`${ri}-${ci}`}
              cell={cell}
              accessory={accessory}
              digitSize={digitSize}
              height={keyHeight}
              onPress={() => handle(cell)}
            />
          ))}
        </XStack>
      ))}
    </YStack>
  );
}

function Key({
  cell,
  accessory,
  digitSize,
  height,
  onPress,
}: {
  cell: Cell;
  accessory?: React.ReactNode;
  digitSize: number;
  height: number;
  onPress: () => void;
}) {
  const empty = cell.kind === 'accessory' && !accessory;
  if (empty) return <View flexGrow={1} flexShrink={1} flexBasis={0} height={height} />;

  return (
    <View
      flexGrow={1}
      flexShrink={1}
      flexBasis={0}
      height={height}
      ai="center"
      jc="center"
      borderRadius="$4"
      cursor="pointer"
      userSelect="none"
      pressStyle={{ backgroundColor: '$color4' }}
      hoverStyle={{ backgroundColor: '$color3' }}
      onPress={onPress}
      // @ts-expect-error – web a11y
      aria-label={
        cell.kind === 'digit'
          ? `Number ${cell.value}`
          : cell.kind === 'backspace'
            ? 'Backspace'
            : 'Accessory'
      }
    >
      {cell.kind === 'digit' && (
        <Text fontSize={digitSize} fontWeight="500" color="$color12" userSelect="none">
          {cell.value}
        </Text>
      )}
      {cell.kind === 'backspace' && <Delete size={digitSize * 0.9} color="$color12" />}
      {cell.kind === 'accessory' && accessory}
    </View>
  );
}
