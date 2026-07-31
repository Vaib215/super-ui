import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { Text, View, XStack, YStack, type ViewProps } from 'tamagui';

export type CalendarGraphValue = { date: string; pnl: number };
export type CalendarGraphColumns = 7 | 14;

export type CalendarGraphProps = Omit<ViewProps, 'children'> & {
  values: CalendarGraphValue[];
  month?: string;
  defaultMonth?: string;
  columnsPerRow?: CalendarGraphColumns;
  selectedDate?: string;
  defaultSelectedDate?: string;
  onSelectDate?: (date: string | undefined) => void;
  weekStartsOn?: 0 | 1;
  noTradesLabel?: string;
  profitLabel?: string;
  lossLabel?: string;
};

const PROFIT_COLOR = '#16A34A';
const LOSS_COLOR = '#DC2626';
const NEUTRAL_LABEL = '#D1D5DB';
const MUTED = '#9CA3AF';
const DAY_TEXT = '#374151';
const WEEKDAY_TEXT = '#6B7280';

const WEEKDAY_LABELS_MON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAY_LABELS_SUN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type DayCell = { date: string; day: number; pnl?: number } | null;

export function CalendarGraph({
  values,
  month: monthProp,
  defaultMonth,
  columnsPerRow = 7,
  selectedDate: selectedProp,
  defaultSelectedDate,
  onSelectDate,
  weekStartsOn = 1,
  noTradesLabel = 'No Trades',
  profitLabel = 'Profitable Trades',
  lossLabel = 'Loss Trades',
  ...rest
}: CalendarGraphProps) {
  const today = dayjs();
  const [internalMonth, setInternalMonth] = useState(
    defaultMonth ?? today.format('YYYY-MM')
  );
  const isControlledMonth = monthProp !== undefined;
  const month = isControlledMonth ? monthProp : internalMonth;
  void setInternalMonth;

  const [internalSelected, setInternalSelected] = useState<string | undefined>(
    defaultSelectedDate
  );
  const isControlledSelected = selectedProp !== undefined;
  const selectedDate = isControlledSelected ? selectedProp : internalSelected;

  const toggleDate = (d: string) => {
    const next = d === selectedDate ? undefined : d;
    if (!isControlledSelected) setInternalSelected(next);
    onSelectDate?.(next);
  };

  const valueMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const v of values) m.set(v.date, v.pnl);
    return m;
  }, [values]);

  const days = useMemo<DayCell[]>(() => {
    const start = dayjs(`${month}-01`);
    if (!start.isValid()) return [];
    const offset = (start.day() - weekStartsOn + 7) % 7;
    const daysInMonth = start.daysInMonth();
    const result: DayCell[] = [];
    for (let i = 0; i < offset; i++) result.push(null);
    for (let i = 1; i <= daysInMonth; i++) {
      const d = start.date(i);
      const dateStr = d.format('YYYY-MM-DD');
      const pnl = valueMap.get(dateStr);
      result.push({ date: dateStr, day: i, pnl });
    }
    while (result.length % 7 !== 0) result.push(null);
    return result;
  }, [month, valueMap, weekStartsOn]);

  const rows = useMemo<DayCell[][]>(() => {
    const out: DayCell[][] = [];
    for (let i = 0; i < days.length; i += columnsPerRow) {
      const row: DayCell[] = days.slice(i, i + columnsPerRow);
      while (row.length < columnsPerRow) row.push(null);
      out.push(row);
    }
    return out;
  }, [days, columnsPerRow]);

  const weekdayLabels =
    weekStartsOn === 1 ? WEEKDAY_LABELS_MON : WEEKDAY_LABELS_SUN;
  const headerLabels =
    columnsPerRow === 14 ? [...weekdayLabels, ...weekdayLabels] : weekdayLabels;

  return (
    <YStack
      bw={1}
      boc="$color6"
      br="$6"
      bg="$color1"
      px="$4"
      py="$4"
      gap="$3"
      {...rest}
    >
      <XStack>
        {headerLabels.map((label, i) => (
          <View
            key={`${label}-${i}`}
            flex={1}
            flexBasis={0}
            minWidth={0}
            ai="center"
          >
            <Text fos={12} fontWeight="600" col={WEEKDAY_TEXT}>
              {label}
            </Text>
          </View>
        ))}
      </XStack>

      <YStack gap="$3">
        {rows.map((row, ri) => (
          <XStack key={`row-${ri}`}>
            {row.map((cell, ci) => (
              <DayBox
                key={`cell-${ri}-${ci}`}
                cell={cell}
                isSelected={cell?.date === selectedDate}
                onPress={cell ? () => toggleDate(cell.date) : undefined}
              />
            ))}
          </XStack>
        ))}
      </YStack>

      <View height={1} bg="$color5" mt="$2" />

      <XStack jc="center" gap="$4" flexWrap="wrap">
        <LegendItem color={NEUTRAL_LABEL} label={noTradesLabel} />
        <LegendItem color={PROFIT_COLOR} label={profitLabel} />
        <LegendItem color={LOSS_COLOR} label={lossLabel} />
      </XStack>
    </YStack>
  );
}

function DayBox({
  cell,
  isSelected,
  onPress,
}: {
  cell: DayCell;
  isSelected: boolean;
  onPress?: () => void;
}) {
  const isProfit = cell?.pnl !== undefined && cell.pnl > 0;
  const isLoss = cell?.pnl !== undefined && cell.pnl < 0;
  const isTradeDay = isProfit || isLoss;
  const textColor = isProfit ? PROFIT_COLOR : isLoss ? LOSS_COLOR : DAY_TEXT;

  return (
    <View flex={1} flexBasis={0} minWidth={0} ai="center" jc="center" h={36}>
      {cell ? (
        <View
          w={32}
          h={32}
          ai="center"
          jc="center"
          br="$3"
          bw={1.5}
          boc={isSelected ? PROFIT_COLOR : 'transparent'}
          cursor="pointer"
          onPress={onPress}
          hoverStyle={
            isSelected ? undefined : { backgroundColor: '$color3' }
          }
          pressStyle={{ backgroundColor: '$color4' }}
        >
          <Text fos={14} col={textColor} fontWeight={isTradeDay ? '700' : '400'}>
            {cell.day}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <XStack ai="center" gap="$1.5">
      <View w={10} h={10} br={2} backgroundColor={color} />
      <Text fos={12} col={MUTED}>
        {label}
      </Text>
    </XStack>
  );
}
