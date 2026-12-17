import { Link } from 'expo-router';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { COMPONENT_ROUTES_V2, routeHref } from '@/components/component-routes';
import { InstallCommand } from '@/components/ui/install-command';
import { REGISTRY_V2 } from '@/registry/registry.v2';

export default function V2Index() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const components = COMPONENT_ROUTES_V2.filter((c) => c.name !== 'v2/index');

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

          {components.length === 0 ? (
            <Text fontSize={15} color="color11">
              No v2 components yet.
            </Text>
          ) : (
            <>
              <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh`} />
              <YStack gap="2">
                {components.map((c) => (
                  <Link key={c.name} href={routeHref(c.name) as never} asChild>
                    <YStack
                      padding="4"
                      borderWidth={1}
                      borderColor="color5 hover:color7"
                      borderRadius="4"
                      backgroundColor="color1 hover:color2"
                      cursor="pointer"
                    >
                      <Text fontSize={15} fontWeight="600" color="color12">
                        {c.title}
                      </Text>
                      <Text fontSize={13} color="color10">
                        {REGISTRY_V2[c.name.slice('v2/'.length)]?.description}
                      </Text>
                    </YStack>
                  </Link>
                ))}
              </YStack>
            </>
          )}
        </YStack>
      </ScrollView>
    </View>
  );
}
