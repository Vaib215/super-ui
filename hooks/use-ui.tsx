import { isWeb, useMedia } from 'tamagui';

export default function useUI() {
  const { gtMd } = useMedia();
  const isDesktop = gtMd && isWeb;
  const desktop = (
    data: string | number | any,
    fallback: string | number | any | undefined = undefined
  ) => (isDesktop ? data : fallback);

  return { isDesktop, desktop };
}
