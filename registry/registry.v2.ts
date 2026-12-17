import type { RegistryEntry } from '@/registry/registry';

/** v2 components. `bun run new <name>` adds an entry here. */
export const REGISTRY_V2: Record<string, RegistryEntry> = {
  'carousel': {
    files: [{ path: 'components/v2/carousel.tsx' }],
    dependencies: [
      'tamagui',
      'react-native-gesture-handler',
      'react-native-reanimated',
      'react-native-worklets',
      '@tamagui/lucide-icons-2',
    ],
    description: 'Swipeable, animated carousel with a pagination pill that tracks the drag. Controlled, uncontrolled, or driven by the useCarousel hook; supports loop, autoplay, peek, and slide / fade / scale effects.',
    example: `import { Carousel, useCarousel } from '@/components/v2/carousel';

const carousel = useCarousel({ loop: true });

<Carousel carousel={carousel}>
  <Carousel.Content>
    <SlideOne />
    <SlideTwo />
  </Carousel.Content>
  <Carousel.Dots />
</Carousel>
<Button onPress={carousel.next}>Next</Button>`,
  },
};
