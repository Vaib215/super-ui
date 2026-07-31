import { ChevronRight } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Sheet } from '@/components/ui/sheet';

const APPS = [
  { name: 'Paytm', color: '#00BAF2', initial: 'P' },
  { name: 'Cred', color: '#000', initial: 'C' },
  { name: 'BHIM App', color: '#F58220', initial: 'B' },
  { name: 'Mobikwik App', color: '#2553A1', initial: 'M' },
  { name: 'Amazon Pay', color: '#FF9900', initial: 'A' },
];

export default function SheetShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s sheet`;

  const [openBasic, setOpenBasic] = useState(false);
  const [openList, setOpenList] = useState(false);
  const [openNoHeader, setOpenNoHeader] = useState(false);

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Sheet
          </Text>
          <Text fontSize={15} color="$color10">
            Bottom sheet with a title, description, close button, and built-in back-button handling
            on iOS, Android, and web.
          </Text>
          <Text fontSize={13} color="$color11">
            • Android: hardware back closes the sheet{'\n'}• Web: browser back and Escape close the
            sheet{'\n'}• iOS: native swipe-down gesture{'\n'}• Pass <Text fontFamily="$mono">paramKey</Text>{' '}
            to mirror open state to <Text fontFamily="$mono">?key=1</Text> in the URL — refreshing
            re-opens the sheet, and back keeps the user on the same page.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/sheet.tsx</Text> into your project.
            Requires <Text fontFamily="$mono">tamagui</Text> and{' '}
            <Text fontFamily="$mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Select app (URL-synced)"
            description="With paramKey set, the URL gets ?upiPicker=1 while open. Refreshing re-opens the sheet; pressing browser back closes it without leaving the page."
            code={`const [open, setOpen] = useState(false);

<Button onPress={() => setOpen(true)}>Open sheet</Button>

<Sheet
  open={open}
  onOpenChange={setOpen}
  paramKey="upiPicker"
  title="Select app"
  description={'Up to ₹1 will be temporarily charged.\\nIt will be refunded within 24 hrs.'}
  snapPoints={[70]}
>
  <YStack>
    {apps.map((app) => (
      <XStack key={app.name} ai="center" px="$4" py="$3" gap="$3"
        borderBottomWidth={1} borderBottomColor="$color5"
        pressStyle={{ backgroundColor: '$color3' }}
        cursor="pointer"
      >
        <View w={32} h={32} bg={app.color} br={6} ai="center" jc="center">
          <Text col="white" fontWeight="700">{app.initial}</Text>
        </View>
        <Text flex={1} fos={16} col="$color12">{app.name}</Text>
        <ChevronRight size={18} color="$color10" />
      </XStack>
    ))}
  </YStack>
</Sheet>`}
          >
            <Button onPress={() => setOpenList(true)}>Open select-app sheet</Button>
            <Sheet
              open={openList}
              onOpenChange={setOpenList}
              paramKey="upiPicker"
              title="Select app"
              description={
                'Up to ₹1 will be temporarily charged.\nIt will be refunded within 24 hrs.'
              }
              snapPoints={[70]}
            >
              <YStack>
                {APPS.map((app, i) => (
                  <XStack
                    key={app.name}
                    ai="center"
                    px="$4"
                    py="$3"
                    gap="$3"
                    borderBottomWidth={i === APPS.length - 1 ? 0 : 1}
                    borderBottomColor="$color5"
                    pressStyle={{ backgroundColor: '$color3' }}
                    hoverStyle={{ backgroundColor: '$color2' }}
                    cursor="pointer"
                    onPress={() => setOpenList(false)}
                  >
                    <View
                      w={32}
                      h={32}
                      backgroundColor={app.color}
                      br={6}
                      ai="center"
                      jc="center"
                    >
                      <Text col="white" fontWeight="700">
                        {app.initial}
                      </Text>
                    </View>
                    <Text flex={1} fos={16} col="$color12">
                      {app.name}
                    </Text>
                    <ChevronRight size={18} color="$color10" />
                  </XStack>
                ))}
              </YStack>
            </Sheet>
          </ComponentPreview>

          <ComponentPreview
            title="Basic with title"
            description="Just a title and arbitrary body content."
            code={`const [open, setOpen] = useState(false);

<Sheet open={open} onOpenChange={setOpen} title="Edit profile">
  <YStack px="$4" gap="$3">
    <Text>Form goes here…</Text>
  </YStack>
</Sheet>`}
          >
            <Button onPress={() => setOpenBasic(true)}>Open basic sheet</Button>
            <Sheet open={openBasic} onOpenChange={setOpenBasic} title="Edit profile">
              <YStack px="$4" gap="$3">
                <Text fos={15} col="$color12">
                  Press the browser back button, the Escape key, or the X button to close.
                </Text>
                <Text fos={13} col="$color10">
                  On Android the hardware back button works too.
                </Text>
              </YStack>
            </Sheet>
          </ComponentPreview>

          <ComponentPreview
            title="Headerless"
            description="Omit the title and hide the close button if you want a clean canvas."
            code={`<Sheet open={open} onOpenChange={setOpen} showCloseButton={false}>
  <YStack px="$4" pt="$2" gap="$3">
    …
  </YStack>
</Sheet>`}
          >
            <Button onPress={() => setOpenNoHeader(true)}>Open headerless sheet</Button>
            <Sheet
              open={openNoHeader}
              onOpenChange={setOpenNoHeader}
              showCloseButton={false}
              snapPoints={[40]}
            >
              <YStack px="$4" pt="$2" gap="$3">
                <Text fos={18} fontWeight="600" col="$color12">
                  Custom layout
                </Text>
                <Text fos={14} col="$color10">
                  Drag down, tap the overlay, or press back to close.
                </Text>
                <Button onPress={() => setOpenNoHeader(false)}>Done</Button>
              </YStack>
            </Sheet>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
