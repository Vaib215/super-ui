import { useMedia } from 'tamagui';

export default function useResponsiveness() {
  const media = useMedia();
  const isDesktop = !!media.gtMd;

  function desktop<T>(desktopValue: T, mobileValue: T): T {
    return isDesktop ? desktopValue : mobileValue;
  }

  return { desktop, isDesktop };
}
