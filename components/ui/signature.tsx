import DrawPad, { type BrushType, type DrawPadHandle } from 'expo-drawpad';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import { View, type ViewProps } from 'tamagui';

export type SignatureHandle = {
  clear: () => void;
  undo: () => void;
  isEmpty: () => boolean;
  getPaths: () => string[];
  getSVG: () => Promise<string | undefined>;
};

export type SignatureProps = Omit<ViewProps, 'children'> & {
  height?: number;
  stroke?: string;
  strokeWidth?: number;
  brushType?: BrushType;
  onDrawStart?: () => void;
  onDrawEnd?: () => void;
};

export const Signature = forwardRef<SignatureHandle, SignatureProps>(function Signature(
  {
    height = 280,
    stroke = '#111111',
    strokeWidth = 3,
    brushType = 'solid',
    onDrawStart,
    onDrawEnd,
    ...rest
  },
  ref
) {
  const drawRef = useRef<DrawPadHandle>(null);
  const pathLength = useSharedValue(1);
  const playing = useSharedValue(false);
  const signed = useSharedValue(false);

  useImperativeHandle(
    ref,
    () => ({
      clear: () => drawRef.current?.erase(),
      undo: () => drawRef.current?.undo(),
      isEmpty: () => !signed.value,
      getPaths: () => drawRef.current?.getPaths() ?? [],
      getSVG: async () => drawRef.current?.getSVG?.(),
    }),
    [signed]
  );

  return (
    <View
      height={height}
      borderWidth={1}
      borderColor="$color6"
      borderRadius="$5"
      backgroundColor="$color1"
      overflow="hidden"
      {...rest}
    >
      <DrawPad
        ref={drawRef}
        stroke={stroke}
        strokeWidth={strokeWidth}
        brushType={brushType}
        pathLength={pathLength}
        playing={playing}
        signed={signed}
        onDrawStart={onDrawStart}
        onDrawEnd={onDrawEnd}
      />
    </View>
  );
});
