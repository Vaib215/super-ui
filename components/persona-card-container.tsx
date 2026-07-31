import React, { useEffect, useId, useState } from 'react';
import { ImageSourcePropType } from 'react-native';
import { View, ViewProps } from 'tamagui';
import Svg, {
  ClipPath,
  Defs,
  FeBlend,
  FeColorMatrix,
  FeComposite,
  FeFlood,
  FeGaussianBlur,
  FeOffset,
  Filter,
  G,
  Image as SvgImage,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

interface CardContainerProps {
  width?: number;
  aspectRatio?: number;
  imageSource?: ImageSourcePropType;
  children?: React.ReactNode;
}

const CLIP_PATH =
  'M15.4995 222.074V30.0742C15.4995 17.2303 25.9115 6.81836 38.7553 6.81836H198.639C211.483 6.81836 221.895 17.2303 221.895 30.0741V222.074C221.895 233.664 213.36 243.486 201.883 245.102L121.941 256.362C119.789 256.665 117.605 256.665 115.454 256.362L35.5119 245.102C24.0345 243.486 15.4995 233.664 15.4995 222.074Z';

const CARD_PATH =
  'M14.7727 222.074V30.0742C14.7727 17.2303 25.1847 6.81836 38.0285 6.81836H197.912C210.756 6.81836 221.168 17.2303 221.168 30.0741V222.074C221.168 233.664 212.633 243.486 201.156 245.102L121.214 256.362C119.062 256.665 116.879 256.665 114.727 256.362L34.7851 245.102C23.3077 243.486 14.7727 233.664 14.7727 222.074Z';

const STROKE_PATH =
  'M38.0286 6.98926H197.912C210.662 6.98932 220.997 17.3246 220.997 30.0742V222.073C220.997 233.579 212.525 243.329 201.132 244.934L121.19 256.192C119.054 256.493 116.886 256.493 114.75 256.192L34.8088 244.934C23.4156 243.329 14.9436 233.579 14.9436 222.073V30.0742C14.9436 17.3245 25.2789 6.98926 38.0286 6.98926Z';

const START_Y = 280;
const END_Y = 0;
const DELAY_MS = 2000;
const DURATION_MS = 500;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export default function PersonaCardContainer({
  width = 220,
  aspectRatio = 0.84,
  imageSource,
  children,
  ...props
}: CardContainerProps & ViewProps) {
  const [translateY, setTranslateY] = useState(START_Y);
  const uid = useId().replace(/:/g, '');
  const shadowId = `cardShadow-${uid}`;
  const gradientId = `cardGradient-${uid}`;
  const clipId = `cardClip-${uid}`;

  useEffect(() => {
    let raf: number;
    let cancelled = false;
    const delayTimer = setTimeout(() => {
      const start = Date.now();
      const tick = () => {
        if (cancelled) return;
        const elapsed = Date.now() - start;
        const t = Math.min(1, elapsed / DURATION_MS);
        setTranslateY(START_Y + (END_Y - START_Y) * easeOutCubic(t));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(delayTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const height = width / aspectRatio;

  return (
    <View pos="relative" w={width} aspectRatio={aspectRatio} {...props}>
      <View pos="absolute" t={0} l={0} r={0} b={0}>
        <Svg width={width} height={height} viewBox="0 0 236 280">
          <Defs>
            <Filter
              id={shadowId}
              x="-2%"
              y="0%"
              width="106%"
              height="106%"
              filterUnits="userSpaceOnUse">
              <FeFlood floodOpacity="0" result="BackgroundImageFix" />
              <FeColorMatrix
                in="SourceAlpha"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 127 0"
                result="hardAlpha1"
              />
              <FeOffset dy="7.95455" />
              <FeGaussianBlur stdDeviation="7.38636" />
              <FeColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.3 0" />
              <FeBlend mode="normal" in2="BackgroundImageFix" result="shadow1" />
              <FeColorMatrix
                in="SourceAlpha"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 127 0"
                result="hardAlpha2"
              />
              <FeOffset dy="2.27273" />
              <FeGaussianBlur stdDeviation="2.27273" />
              <FeColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.4 0" />
              <FeBlend mode="normal" in2="shadow1" result="shadow2" />
              <FeBlend mode="normal" in="SourceGraphic" in2="shadow2" result="shape" />
              <FeColorMatrix
                in="SourceAlpha"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 127 0"
                result="hardAlpha3"
              />
              <FeOffset dy="-3.40909" />
              <FeComposite in2="hardAlpha3" operator="arithmetic" k2="-1" k3="1" />
              <FeColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.2 0" />
              <FeBlend mode="normal" in2="shape" result="finalShape" />
            </Filter>

            <LinearGradient
              id={gradientId}
              x1="117.97"
              y1="6.81836"
              x2="117.97"
              y2="256.818"
              gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor="white" />
              <Stop offset="1" stopColor="white" />
            </LinearGradient>
          </Defs>

          <G filter={`url(#${shadowId})`}>
            <Path d={CARD_PATH} fill={`url(#${gradientId})`} />
            <Path d={STROKE_PATH} stroke="white" strokeWidth="0.340909" fill="none" />
          </G>
        </Svg>
      </View>

      {imageSource ? (
        <View pos="absolute" t={0} l={0} r={0} b={0} zi={20} pointerEvents="none">
          <Svg width={width} height={height} viewBox="0 0 236 280">
            <Defs>
              <ClipPath id={clipId}>
                <Path d={CLIP_PATH} />
              </ClipPath>
            </Defs>
            <G clipPath={`url(#${clipId})`}>
              <G transform={`translate(0, ${translateY})`}>
                <SvgImage
                  href={imageSource}
                  x="-40"
                  y="150"
                  width="240"
                  height="120"
                  preserveAspectRatio="xMidYMid meet"
                />
              </G>
            </G>
          </Svg>
        </View>
      ) : null}

      {children ? (
        <View pos="absolute" t={0} l={0} r={0} b={0} br="$6" overflow="hidden">
          {children}
        </View>
      ) : null}

      <View pos="absolute" t={0} l={0} r={0} b={0} pointerEvents="none">
        <Svg width={width} height={height} viewBox="0 0 236 280">
          <Path d={STROKE_PATH} stroke="white" strokeWidth="0.340909" fill="none" />
        </Svg>
      </View>
    </View>
  );
}
