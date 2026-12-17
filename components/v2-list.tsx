import { Link } from 'expo-router';
import { Text, YStack } from 'tamagui';

import { COMPONENT_ROUTES_V2 } from '@/components/component-routes';
import { REGISTRY_V2 } from '@/registry/registry.v2';

/** Cards for every v2 component. `basePath` keeps links on the current version. */
export function V2List({ basePath }: { basePath: '/' | '/v2/' }) {
  return (
    <YStack gap="2">
      {COMPONENT_ROUTES_V2.filter((c) => c.name !== 'v2/index').map((c) => {
        const slug = c.name.slice('v2/'.length);
        return (
          <Link key={slug} href={`${basePath}${slug}` as never} asChild>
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
                {REGISTRY_V2[slug]?.description}
              </Text>
            </YStack>
          </Link>
        );
      })}
    </YStack>
  );
}
