import { X } from '@tamagui/lucide-icons-2';
import { type ReactNode, useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';
import { Sheet as TSheet, Text, View, XStack, YStack } from 'tamagui';

export type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  snapPoints?: number[];
  snapPointsMode?: 'percent' | 'constant' | 'fit' | 'mixed';
  /** Max width (px) for the sheet frame on web. Centers the frame horizontally. */
  maxWidth?: number;
  modal?: boolean;
  dismissOnOverlayPress?: boolean;
  showCloseButton?: boolean;
  disableDrag?: boolean;
  /**
   * When set, the sheet's open/closed state is mirrored to the URL on web as
   * `?<paramKey>=1`. Refreshing while the param is set re-opens the sheet,
   * and pressing browser back closes the sheet instead of leaving the page.
   */
  paramKey?: string;
  children: ReactNode;
};

const HISTORY_KEY = '__sheet_open__';

const getParams = () => new URLSearchParams(window.location.search);

const buildUrl = (params: URLSearchParams) => {
  const search = params.toString();
  return window.location.pathname + (search ? `?${search}` : '') + window.location.hash;
};

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  snapPoints = [60],
  snapPointsMode = 'percent',
  maxWidth,
  modal = true,
  dismissOnOverlayPress = true,
  showCloseButton = true,
  disableDrag = false,
  paramKey,
  children,
}: SheetProps) {
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    if (!paramKey || Platform.OS !== 'web' || typeof window === 'undefined') return;

    const params = getParams();
    if (!params.has(paramKey)) return;

    const withoutParam = getParams();
    withoutParam.delete(paramKey);
    const urlWithoutParam = buildUrl(withoutParam);
    const urlWithParam = window.location.pathname + window.location.search + window.location.hash;

    window.history.replaceState(null, '', urlWithoutParam);
    window.history.pushState({ [HISTORY_KEY]: true }, '', urlWithParam);

    onOpenChange(true);
  }, [paramKey, onOpenChange]);

  useEffect(() => {
    if (!open || Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onOpenChange(false);
      return true;
    });
    return () => sub.remove();
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open || Platform.OS !== 'web' || typeof window === 'undefined') return;

    let poppedByBack = false;
    const alreadyPushed =
      (window.history.state as Record<string, unknown> | null)?.[HISTORY_KEY] === true;

    if (!alreadyPushed) {
      if (paramKey) {
        const params = getParams();
        params.set(paramKey, '1');
        window.history.pushState({ [HISTORY_KEY]: true }, '', buildUrl(params));
      } else {
        window.history.pushState({ [HISTORY_KEY]: true }, '');
      }
    }

    const onPop = () => {
      poppedByBack = true;
      if (paramKey) {
        const params = getParams();
        onOpenChange(params.has(paramKey));
      } else {
        onOpenChange(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('keydown', onKey);
      if (!poppedByBack) {
        const state = window.history.state as Record<string, unknown> | null;
        if (state?.[HISTORY_KEY]) {
          window.history.back();
        }
      }
    };
  }, [open, paramKey, onOpenChange]);

  const hasHeader = !!title || showCloseButton;

  return (
    <TSheet
      open={open}
      onOpenChange={onOpenChange}
      modal={modal}
      snapPointsMode={snapPointsMode}
      snapPoints={snapPointsMode === 'fit' ? undefined : snapPoints}
      dismissOnSnapToBottom
      dismissOnOverlayPress={dismissOnOverlayPress}
      disableDrag={disableDrag}
      transition="smooth"
    >
      <TSheet.Overlay
        bg="rgba(0,0,0,0.5)"
        transition="quick"
        opacity="enter:0 exit:0"
      />
      <TSheet.Background
        bg="background"
        btlr="5"
        btrr="5"
        {...(maxWidth && Platform.OS === 'web'
          ? { maxWidth, marginHorizontal: 'auto', width: '100%' }
          : null)}
      />
      <TSheet.Container
        overflow="hidden"
        btlr="5"
        btrr="5"
        {...(maxWidth && Platform.OS === 'web'
          ? { maxWidth, marginHorizontal: 'auto', width: '100%' }
          : null)}
      >
        <YStack flex={1}>
          {hasHeader && (
            <XStack
              ai="center"
              jc="space-between"
              px="4"
              pt="4"
              pb={`${description ? "2" : "3"}`}
              gap="3"
            >
              {title ? (
                <Text fos={20} fontWeight="700" col="color12" flex={1} numberOfLines={1}>
                  {title}
                </Text>
              ) : (
                <View flex={1} />
              )}
              {showCloseButton && (
                <View
                  onPress={() => onOpenChange(false)}
                  role="button"
                  aria-label="Close"
                  cursor="pointer"
                  p="2"
                  m="-2"
                  borderRadius="3"
                  backgroundColor="hover:color3 press:color4"
                >
                  <X size={22} color="color12" />
                </View>
              )}
            </XStack>
          )}
          {description && (
            <Text fos={14} col="color10" px="4" pb="3" lh="20px">
              {description}
            </Text>
          )}
          <TSheet.ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
            {children}
          </TSheet.ScrollView>
        </YStack>
      </TSheet.Container>
    </TSheet>
  );
}
