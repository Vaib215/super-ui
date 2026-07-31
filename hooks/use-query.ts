import { useEffect, useState } from 'react';
import type { ChartResponse } from '@/types/charts.types';

type Options = { url: string };

function buildMockChart(metric: string, symbol: string): ChartResponse {
  const seed = (metric + symbol).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const today = new Date();
  const values = Array.from({ length: 90 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (89 - i));
    const t = i / 12;
    const wave = Math.sin(t + seed * 0.07) * 18 + Math.cos(t * 0.4) * 8;
    const drift = i * 0.45;
    const noise = ((Math.sin(seed + i * 1.7) + 1) / 2) * 6;
    return {
      date: date.toISOString(),
      value: 80 + wave + drift + noise,
    };
  });
  return { datasets: [{ values }] };
}

export default function useQuery<T>({ url }: Options): { data: T | undefined } {
  const [data, setData] = useState<T | undefined>(undefined);

  useEffect(() => {
    if (url.includes('/api/stock/chart')) {
      const params = new URLSearchParams(url.split('?')[1] ?? '');
      const metric = params.get('metric') ?? 'price';
      const symbol = params.get('symbol') ?? 'AAPL';
      setData(buildMockChart(metric, symbol) as unknown as T);
    }
  }, [url]);

  return { data };
}
