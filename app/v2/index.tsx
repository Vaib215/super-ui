import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { InstallCommand } from '@/components/ui/install-command';
import { PreviewGrid } from '@/components/preview-grid';
import { v2PreviewItems } from '@/components/v2-previews';
import { REGISTRY_V2 } from '@/registry/registry.v2';

export default function V2Index() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 64 }}>
        <YStack gap="5" maxWidth={1100} width="100%" alignSelf="center">
          <YStack gap="3">
            <Text fontSize={32} fontWeight="700" color="color12">
              Super UI v2
            </Text>
            <Text fontSize={15} color="color10">
              Installs to <Text fontFamily="mono">components/v2</Text>, so you can use it
              alongside v1.
            </Text>
          </YStack>

          {Object.keys(REGISTRY_V2).length === 0 ? (
            <Text fontSize={15} color="color11">
              No v2 components yet.
            </Text>
          ) : (
            <>
              <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh`} />
              <PreviewGrid items={v2PreviewItems('/v2/')} />
            </>
          )}
        </YStack>
      </ScrollView>
    </View>
  );
}
