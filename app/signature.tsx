import { useRef, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Signature, type SignatureHandle } from '@/components/ui/signature';

export default function SignatureShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s signature`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Signature
          </Text>
          <Text fontSize={15} color="$color10">
            A signature pad backed by expo-drawpad. Exposes an imperative ref so the
            parent can clear the canvas, undo strokes, check if empty, and read the
            drawing as raw paths or an SVG string.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/signature.tsx</Text> into
            your project. Requires <Text fontFamily="$mono">tamagui</Text>,{' '}
            <Text fontFamily="$mono">expo-drawpad</Text>, and{' '}
            <Text fontFamily="$mono">react-native-reanimated</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Default"
            description="Sign with your finger or mouse. Clear empties the canvas; Submit reads the SVG."
            code={`const sigRef = useRef<SignatureHandle>(null);

<Signature ref={sigRef} />
<Button onPress={() => sigRef.current?.clear()}>Clear</Button>
<Button onPress={async () => {
  if (sigRef.current?.isEmpty()) return;
  const svg = await sigRef.current?.getSVG();
  console.log(svg);
}}>Submit</Button>`}
          >
            <DefaultDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Custom stroke"
            description="Set stroke color, width, and brush type."
            code={`<Signature stroke="#2563eb" strokeWidth={4} brushType="solid" />`}
          >
            <CustomStrokeDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Imperative API"
            description="The ref handle exposes: clear, undo, isEmpty, getPaths, getSVG."
            code={`type SignatureHandle = {
  clear: () => void;
  undo: () => void;
  isEmpty: () => boolean;
  getPaths: () => string[];
  getSVG: () => Promise<string | undefined>;
};`}
          >
            <ApiDemo />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function DefaultDemo() {
  const sigRef = useRef<SignatureHandle>(null);
  const [result, setResult] = useState<string | null>(null);

  const submit = async () => {
    if (sigRef.current?.isEmpty()) {
      setResult('Canvas is empty.');
      return;
    }
    const svg = await sigRef.current?.getSVG();
    setResult(svg ? `SVG length: ${svg.length} chars` : 'No SVG.');
  };

  return (
    <YStack gap="$3" width="100%" maxWidth={420}>
      <Signature ref={sigRef} height={200} />
      <XStack gap="$3" jc="space-between">
        <Button
          variant="secondary"
          size="small"
          onPress={() => {
            sigRef.current?.clear();
            setResult(null);
          }}
          flex={1}
        >
          Clear
        </Button>
        <Button size="small" onPress={submit} flex={1}>
          Submit
        </Button>
      </XStack>
      {result && (
        <View padding="$2" backgroundColor="$color2" borderRadius="$3">
          <Text fontSize={12} fontFamily="$mono" color="$color11">
            {result}
          </Text>
        </View>
      )}
    </YStack>
  );
}

function CustomStrokeDemo() {
  const sigRef = useRef<SignatureHandle>(null);
  return (
    <YStack gap="$3" width="100%" maxWidth={420}>
      <Signature ref={sigRef} height={200} stroke="#2563eb" strokeWidth={4} />
      <XStack jc="center">
        <Button variant="secondary" size="small" onPress={() => sigRef.current?.clear()}>
          Clear
        </Button>
      </XStack>
    </YStack>
  );
}

function ApiDemo() {
  const sigRef = useRef<SignatureHandle>(null);
  const [pathsCount, setPathsCount] = useState<number | null>(null);

  return (
    <YStack gap="$3" width="100%" maxWidth={420}>
      <Signature ref={sigRef} height={200} />
      <XStack gap="$2" flexWrap="wrap">
        <Button variant="secondary" size="small" onPress={() => sigRef.current?.undo()}>
          Undo
        </Button>
        <Button variant="secondary" size="small" onPress={() => sigRef.current?.clear()}>
          Clear
        </Button>
        <Button
          variant="secondary"
          size="small"
          onPress={() => setPathsCount(sigRef.current?.getPaths().length ?? 0)}
        >
          Count strokes
        </Button>
      </XStack>
      {pathsCount !== null && (
        <View padding="$2" backgroundColor="$color2" borderRadius="$3">
          <Text fontSize={12} fontFamily="$mono" color="$color11">
            paths: {pathsCount}
          </Text>
        </View>
      )}
    </YStack>
  );
}
