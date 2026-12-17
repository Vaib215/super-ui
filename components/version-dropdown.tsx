import { Check, ChevronDown } from '@tamagui/lucide-icons-2';
import { Link, usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { Text, View, XStack } from 'tamagui';

import {
  ROUTES,
  switchVersionHref,
  versionFromPath,
  type RouteVersion,
} from '@/components/component-routes';

const LABELS: Record<RouteVersion, string> = { latest: 'Latest', v2: 'v2', v1: 'v1' };

export function VersionDropdown() {
  const pathname = usePathname();
  const current = versionFromPath(pathname);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<any>(null);

  useEffect(() => {
    if (!open || Platform.OS !== 'web') return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <View ref={rootRef} position="relative" zIndex={10}>
      <XStack
        role="button"
        tabIndex={0}
        aria-label={`Library version: ${LABELS[current]}`}
        aria-expanded={open}
        ai="center"
        gap="1"
        paddingHorizontal="2"
        paddingVertical={2}
        borderRadius="3"
        borderWidth={1}
        borderColor="color6 hover:color7"
        backgroundColor="color1 hover:color2 press:color3"
        cursor="pointer"
        onPress={() => setOpen((o) => !o)}
        onKeyDown={(e: any) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          setOpen((o) => !o);
        }}
      >
        <Text fontSize={13} fontWeight="500" color="color12">
          {LABELS[current]}
        </Text>
        <ChevronDown size={14} color="color11" />
      </XStack>

      {open ? (
        <View
          position="absolute"
          top="100%"
          right={0}
          marginTop={4}
          width={120}
          padding={4}
          borderRadius="4"
          borderWidth={1}
          borderColor="color6"
          backgroundColor="color1"
          boxShadow="0 8px 24px rgba(0,0,0,0.12)"
        >
          {(Object.keys(ROUTES) as RouteVersion[]).map((version) => (
            <Link
              key={version}
              href={switchVersionHref(pathname, version) as never}
              onPress={() => setOpen(false)}
              asChild
            >
              <XStack
                tabIndex={0}
                ai="center"
                jc="space-between"
                paddingHorizontal="2"
                paddingVertical="1"
                borderRadius="2"
                backgroundColor="transparent hover:color3 focus:color3"
                cursor="pointer"
                aria-current={version === current ? 'true' : undefined}
                onKeyDown={(e: any) => {
                  if (e.key === 'Enter') e.currentTarget.click();
                }}
              >
                <Text
                  fontSize={13}
                  fontWeight={version === current ? '600' : '500'}
                  color="color12"
                >
                  {LABELS[version]}
                </Text>
                {version === current ? <Check size={14} color="color12" /> : null}
              </XStack>
            </Link>
          ))}
        </View>
      ) : null}
    </View>
  );
}
