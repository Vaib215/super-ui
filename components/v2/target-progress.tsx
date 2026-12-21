import { Check } from '@tamagui/lucide-icons-2';
import { useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { Text, View, XStack, YStack, type ColorTokens, type TextProps, type YStackProps } from 'tamagui';

import { ProgressBar } from '@/components/v2/progress-bar';

const nativeGroup = Platform.OS === 'web' ? null : { accessible: true };
const plain = (n: ReactNode) => typeof n === 'string' || typeof n === 'number';

/** Indian digit grouping: 1200000 → "12,00,000". */
function groupIndian(n: number) {
  const [int, dec] = Math.abs(n).toFixed(0).split('.');
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return (rest ? `${rest},${last3}` : last3) + (dec ? `.${dec}` : '');
}

/** "₹1,20,000". The default `format`. */
export function formatRupees(n: number) {
  return `${n < 0 ? '−' : ''}₹${groupIndian(Math.round(n))}`;
}

/** "₹1.2L", "₹3.5Cr", "₹8,000". The default for the captions. */
export function formatRupeesShort(n: number) {
  const abs = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  const trim = (v: number) => String(Math.round(v * 10) / 10);
  if (abs >= 1e7) return `${sign}₹${trim(abs / 1e7)}Cr`;
  if (abs >= 1e4) return `${sign}₹${trim(abs / 1e5)}L`;
  return formatRupees(n);
}

export type TargetProgressProps = Omit<YStackProps, 'children'> & {
  /** The amount to reach. */
  target: number;
  /** What's there now. */
  current: number;
  /** First row label, e.g. "You picked". */
  targetLabel?: ReactNode;
  /** Second row label, e.g. "In your account". */
  currentLabel?: ReactNode;
  /** Bold total row label, e.g. "Add to continue". */
  remainingLabel?: ReactNode;
  /** Total row label once `current` reaches `target`. */
  completeLabel?: ReactNode;
  /** Formats the row values. Defaults to rupees with Indian grouping. */
  format?: (amount: number) => string;
  /** Caption under the bar's start. Defaults to "₹1.2L available". */
  currentCaption?: (current: number) => ReactNode;
  /** Caption under the bar's end. Defaults to "₹0.8L to add", or "fully covered". */
  remainingCaption?: (remaining: number, complete: boolean) => ReactNode;
  /** Bar fill. */
  barColor?: ColorTokens;
  /** Bar track. */
  trackColor?: ColorTokens;
  /** Bar fill once complete. Defaults to `barColor`. */
  completeColor?: ColorTokens;
  /** Bar height in px. */
  barThickness?: number;
  /** Fill the bar from empty on mount. Skipped under reduced motion. */
  animateOnMount?: boolean;
  /** Milliseconds for the fill. */
  animationDuration?: number;
  /** Hide the divider and the total row. */
  hideTotal?: boolean;
  /** The hairline above the total row. */
  hairlineColor?: ColorTokens;
  /** Font for every text (rows, captions, total), e.g. "figtree" (a config font key). Defaults to the body font. */
  fontFamily?: string;
};

/**
 * How far an amount is from a target: two label/value rows, a thin bar with
 * captions under both ends, and a bold "still needed" total.
 */
export function TargetProgress({
  target,
  current,
  targetLabel = 'Target',
  currentLabel = 'Available',
  remainingLabel = 'Remaining',
  completeLabel = 'Target reached',
  format = formatRupees,
  currentCaption,
  remainingCaption,
  barColor = 'green10',
  trackColor = 'color4',
  completeColor,
  barThickness = 8,
  animateOnMount = true,
  animationDuration = 700,
  hideTotal = false,
  hairlineColor = 'color4',
  fontFamily,
  ...rest
}: TargetProgressProps) {
  const font = fontFamily as TextProps['fontFamily'];
  const safeTarget = Number.isFinite(target) && target > 0 ? target : 0;
  const safeCurrent = Number.isFinite(current) ? Math.max(0, current) : 0;
  const remaining = Math.max(0, safeTarget - safeCurrent);
  const complete = safeCurrent >= safeTarget;
  const ratio = safeTarget > 0 ? Math.min(1, safeCurrent / safeTarget) : 1;

  // Start empty, then let ProgressBar animate to the value on the UI thread.
  const [shown, setShown] = useState(!animateOnMount);
  useEffect(() => {
    if (!animateOnMount) return;
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [animateOnMount]);

  const startCaption = currentCaption
    ? currentCaption(safeCurrent)
    : `${formatRupeesShort(safeCurrent)} available`;
  const endCaption = remainingCaption
    ? remainingCaption(remaining, complete)
    : complete
      ? 'fully covered'
      : `${formatRupeesShort(remaining)} to add`;

  return (
    <YStack backgroundColor="color2" borderRadius={14} padding={20} {...rest}>
      <YStack gap={10}>
        <Row label={targetLabel} value={format(safeTarget)} font={font} />
        <Row label={currentLabel} value={format(safeCurrent)} font={font} />
      </YStack>

      <YStack gap={6} marginTop={18}>
        <ProgressBar
          value={shown ? ratio : 0}
          thickness={barThickness}
          color={complete ? (completeColor ?? barColor) : barColor}
          trackColor={trackColor}
          animationDuration={animationDuration}
          aria-label={plain(currentLabel) ? String(currentLabel) : 'Progress'}
          aria-valuetext={`${format(safeCurrent)} of ${format(safeTarget)}`}
        />
        <XStack jc="space-between" gap={12} aria-hidden>
          <Caption font={font}>{startCaption}</Caption>
          <Caption textAlign="right" font={font}>
            {endCaption}
          </Caption>
        </XStack>
      </YStack>

      {!hideTotal && (
        <>
          <View height={1} backgroundColor={hairlineColor} marginTop={16} marginBottom={15} aria-hidden />
          <XStack
            {...nativeGroup}
            role={complete ? 'status' : undefined}
            ai="center"
            jc="space-between"
            gap={12}
            // The design sits the 24pt total 16pt off the card's bottom edge, not the 20pt padding.
            marginBottom={-4}
          >
            <Text
              fontFamily={font}
              flexShrink={1}
              fontSize={15}
              lineHeight="20px"
              fontWeight="500"
              letterSpacing={0.15}
              color="color12"
            >
              {complete ? completeLabel : remainingLabel}
            </Text>
            {complete ? (
              <View
                width={24}
                height={24}
                borderRadius={12}
                backgroundColor={completeColor ?? barColor}
                ai="center"
                jc="center"
                aria-hidden
              >
                <Check size={15} color="white" strokeWidth={2.5} />
              </View>
            ) : (
              <Text fontFamily={font} fontSize={18} lineHeight="24px" fontWeight="600" color="color12">
                {format(remaining)}
              </Text>
            )}
          </XStack>
        </>
      )}
    </YStack>
  );
}

function Row({ label, value, font }: { label: ReactNode; value: string; font: TextProps['fontFamily'] }) {
  return (
    <XStack {...nativeGroup} ai="center" jc="space-between" gap={12}>
      <Text fontFamily={font} flexShrink={1} fontSize={14} lineHeight="20px" letterSpacing={0.14} color="color11">
        {label}
        {Platform.OS === 'web' && plain(label) ? (
          <Text position="absolute" width={1} height={1} overflow="hidden" opacity={0}>
            {': '}
          </Text>
        ) : null}
      </Text>
      <Text fontFamily={font} fontSize={15} lineHeight="20px" fontWeight="500" color="color12">
        {value}
      </Text>
    </XStack>
  );
}

function Caption({
  children,
  textAlign,
  font,
}: {
  children: ReactNode;
  textAlign?: 'right';
  font: TextProps['fontFamily'];
}) {
  return plain(children) ? (
    <Text fontFamily={font} fontSize={12} lineHeight="16px" color="color10" textAlign={textAlign}>
      {children}
    </Text>
  ) : (
    <>{children}</>
  );
}
