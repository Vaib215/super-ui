export type ChartValue = {
  date: string;
  value: number;
};

export type ChartDataset = {
  values: ChartValue[];
};

export type ChartResponse = {
  datasets: ChartDataset[];
};
