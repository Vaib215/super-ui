export function adjustsFontSizeToFit(maxWidth: number, text: string): number {
  const avgCharWidthRatio = 0.6;
  return maxWidth / (text.length * avgCharWidthRatio);
}
