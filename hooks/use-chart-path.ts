import { useCallback, useMemo, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import type { ChartValue } from '@/types/charts.types';

type Point = {
  date: string;
  x: number;
  y: number;
};

export default function useChartPath(values: ChartValue[] | undefined) {
  const [chartSize, setChartSize] = useState({ width: 0, height: 0 });

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setChartSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height }
    );
  }, []);

  const { path, points } = useMemo<{ path: string; points: Point[] }>(() => {
    if (
      !values ||
      values.length === 0 ||
      chartSize.width === 0 ||
      chartSize.height === 0
    ) {
      return { path: '', points: [] };
    }

    const nums = values.map((v) => v.value);
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const range = max - min || 1;
    const padding = 4;
    const usableHeight = Math.max(chartSize.height - padding * 2, 1);
    const stepX = chartSize.width / Math.max(values.length - 1, 1);

    const points: Point[] = values.map((v, i) => ({
      date: v.date,
      x: i * stepX,
      y: padding + (1 - (v.value - min) / range) * usableHeight,
    }));

    const tension = 0.2;
    const segments: string[] = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`];
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] ?? points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] ?? p2;
      const c1x = p1.x + (p2.x - p0.x) * tension;
      const c1y = p1.y + (p2.y - p0.y) * tension;
      const c2x = p2.x - (p3.x - p1.x) * tension;
      const c2y = p2.y - (p3.y - p1.y) * tension;
      segments.push(
        `C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
      );
    }

    return { path: segments.join(' '), points };
  }, [values, chartSize]);

  return { path, points, chartSize, handleLayout };
}
