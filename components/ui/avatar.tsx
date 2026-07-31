import {
  type ComponentProps,
  type ComponentRef,
  type ReactNode,
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { YStack, Text, type YStackProps } from 'tamagui';
import Image from '@/components/ui/image';

type AvatarStatus = 'idle' | 'loading' | 'loaded' | 'error';

type AvatarContextValue = {
  size: number;
  status: AvatarStatus;
  setStatus: (status: AvatarStatus) => void;
};

const AvatarContext = createContext<AvatarContextValue | null>(null);

const useAvatarContext = () => {
  const ctx = useContext(AvatarContext);
  if (!ctx) throw new Error('Avatar subcomponents must be used inside <Avatar>');
  return ctx;
};

export type AvatarProps = Omit<YStackProps, 'children'> & {
  size?: number;
  children: ReactNode;
};

const AvatarRoot = forwardRef<ComponentRef<typeof YStack>, AvatarProps>(
  function Avatar({ size = 40, children, ...rest }, ref) {
    const [status, setStatus] = useState<AvatarStatus>('idle');

    const value = useMemo(
      () => ({ size, status, setStatus }),
      [size, status]
    );

    return (
      <AvatarContext.Provider value={value}>
        <YStack
          ref={ref}
          width={size}
          height={size}
          borderRadius={size / 2}
          overflow="hidden"
          backgroundColor="$color5"
          alignItems="center"
          justifyContent="center"
          position="relative"
          {...rest}
        >
          {children}
        </YStack>
      </AvatarContext.Provider>
    );
  }
);

export type AvatarImageProps = Omit<
  ComponentProps<typeof Image>,
  'width' | 'height'
>;

export const AvatarImage = forwardRef<
  ComponentRef<typeof Image>,
  AvatarImageProps
>(function AvatarImage({ onLoadStart, onLoad, onError, ...rest }, ref) {
  const { size, status, setStatus } = useAvatarContext();

  const handleLoadStart = useCallback(
    (e: any) => {
      setStatus('loading');
      onLoadStart?.(e);
    },
    [onLoadStart, setStatus]
  );

  const handleLoad = useCallback(
    (e: any) => {
      setStatus('loaded');
      onLoad?.(e);
    },
    [onLoad, setStatus]
  );

  const handleError = useCallback(
    (e: any) => {
      setStatus('error');
      onError?.(e);
    },
    [onError, setStatus]
  );

  if (status === 'error') return null;

  return (
    <Image
      ref={ref}
      width={size}
      height={size}
      onLoadStart={handleLoadStart}
      onLoad={handleLoad}
      onError={handleError}
      {...rest}
    />
  );
});

export type AvatarFallbackProps = Omit<YStackProps, 'children'> & {
  children?: ReactNode;
};

export const AvatarFallback = forwardRef<
  ComponentRef<typeof YStack>,
  AvatarFallbackProps
>(function AvatarFallback({ children, ...rest }, ref) {
  const { size, status } = useAvatarContext();

  if (status === 'loaded') return null;

  return (
    <YStack
      ref={ref}
      position="absolute"
      top={0}
      left={0}
      right={0}
      bottom={0}
      alignItems="center"
      justifyContent="center"
      backgroundColor="$color5"
      {...rest}
    >
      {typeof children === 'string' ? (
        <Text
          fontSize={size * 0.4}
          fontWeight="600"
          color="$color12"
          userSelect="none"
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </YStack>
  );
});

export const Avatar = Object.assign(AvatarRoot, {
  Image: AvatarImage,
  Fallback: AvatarFallback,
});
