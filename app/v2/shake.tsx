import { Bell, Gift } from '@tamagui/lucide-icons-2';
import { useRef, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Input, Text, View, XStack, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Button } from '@/components/v2/button';
import { Shake, type ShakeHandle } from '@/components/v2/shake';

export default function ShakeShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Shake
          </Text>
          <Text fontSize={15} color="color10">
            A wrapper that wiggles its children to draw the eye: a gift waiting to be opened, a bell
            with news, a field filled in wrong. Bursts repeat on an interval or fire from a ref. It
            runs on the UI thread, stops on unmount, and stays still under reduced motion.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s shake`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/shake.tsx</Text> into your project.
            Requires <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">react-native-worklets</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Default"
            description="An attention wiggle: three decaying swings with a small pop, then a two-second rest, on repeat."
            code={`<Shake>
  <GiftTile />
</Shake>`}
          >
            <XStack jc="center">
              <Shake>
                <GiftTile />
              </Shake>
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Bell"
            description='origin="top" swings it from its hanger like a real bell. Pause it with playing={false}, e.g. once the notifications have been seen.'
            code={`<Shake origin="top" angle={16} count={4} interval={2400} playing={!seen}>
  <Bell size={28} />
</Shake>`}
          >
            <BellDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Error shake"
            description='axis="x" slides side to side. playing={false} leaves it idle; ref.current.shake() fires one burst when the form is submitted with an invalid value.'
            code={`const shake = useRef<ShakeHandle>(null);

<Shake ref={shake} axis="x" playing={false} duration={400} count={3} style={{ alignSelf: 'stretch' }}>
  <Input value={email} onChangeText={setEmail} borderColor={error ? 'red9' : 'color6'} />
</Shake>
<Button onPress={() => (valid ? submit() : shake.current?.shake())}>continue</Button>`}
          >
            <ErrorDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Imperative trigger"
            description="ref.shake() plays one burst on demand (restarting one in progress); ref.stop() settles it. onShakeEnd fires after each burst."
            code={`const ref = useRef<ShakeHandle>(null);

<Shake ref={ref} playing={false} onShakeEnd={() => setCount((n) => n + 1)}>
  <GiftTile />
</Shake>
<Button onPress={() => ref.current?.shake()}>shake it</Button>`}
          >
            <ImperativeDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Intensity, count and timing"
            description="angle (or distance for x), intensity, count of swings, duration of a burst, interval between bursts, delay before the first, and scale for the pop."
            code={`<Shake intensity={0.5}>…</Shake>
<Shake>…</Shake>
<Shake intensity={1.8} count={5} duration={800} scale={1.12}>…</Shake>
<Shake delay={600} interval={1000}>…</Shake>`}
          >
            <XStack jc="center" gap="5" flexWrap="wrap">
              {[
                { label: 'gentle', props: { intensity: 0.5 } },
                { label: 'default', props: {} },
                { label: 'strong', props: { intensity: 1.8, count: 5, duration: 800, scale: 1.12 } },
                { label: 'frequent', props: { delay: 600, interval: 1000 } },
              ].map(({ label, props }) => (
                <YStack key={label} ai="center" gap="2">
                  <Shake {...props}>
                    <GiftTile size={56} />
                  </Shake>
                  <Text fontSize={12} color="color10">
                    {label}
                  </Text>
                </YStack>
              ))}
            </XStack>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="Shake is visual only: it adds no role or label, so give the content its own (e.g. a labelled button). With the OS reduced-motion setting on it doesn't move at all, and ref.shake() just calls onShakeEnd. Pair an error shake with a visible message announced by role=alert, as above."
            code={`<Shake>
  <IconButton aria-label="Open your gift" icon={Gift} />
</Shake>`}
          >
            <XStack jc="center">
              <Shake>
                <View
                  role="button"
                  aria-label="Open your gift"
                  tabIndex={0}
                  cursor="pointer"
                  borderRadius={16}
                  outlineStyle="focus-visible:solid"
                  outlineWidth="focus-visible:2px"
                  outlineColor="focus-visible:blue8"
                  outlineOffset={2}
                >
                  <GiftTile size={56} />
                </View>
              </Shake>
            </XStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

/** Gift icon on a dark navy tile, like the design's gift. */
function GiftTile({ size = 72 }: { size?: number }) {
  return (
    <View
      aria-hidden
      width={size}
      height={size}
      borderRadius={size * 0.28}
      backgroundColor="#1b2240"
      ai="center"
      jc="center"
    >
      <Gift size={size * 0.5} color="#f6a53a" strokeWidth={1.75} />
    </View>
  );
}

function BellDemo() {
  const [seen, setSeen] = useState(false);
  return (
    <YStack ai="center" gap="4">
      <View>
        <Shake origin="top" angle={16} count={4} interval={2400} playing={!seen}>
          <Bell size={28} color="#202020" />
        </Shake>
        {!seen ? (
          <View
            aria-hidden
            position="absolute"
            top={-2}
            right={-2}
            width={10}
            height={10}
            borderRadius={5}
            backgroundColor="red9"
            borderWidth={2}
            borderColor="color1"
          />
        ) : null}
      </View>
      <Button size="sm" variant="secondary" fullWidth={false} onPress={() => setSeen((s) => !s)}>
        {seen ? 'new notification' : 'mark as seen'}
      </Button>
    </YStack>
  );
}

function ErrorDemo() {
  const shake = useRef<ShakeHandle>(null);
  const [email, setEmail] = useState('asha@');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = () => {
    if (/^\S+@\S+\.\S+$/.test(email)) {
      setError(null);
      setDone(true);
      return;
    }
    setError('Enter a valid email address');
    setDone(false);
    shake.current?.shake();
  };

  return (
    <YStack gap="3" width="100%" maxWidth={345} alignSelf="center">
      <Text fontSize={13} color="color11">
        email
      </Text>
      <Shake ref={shake} axis="x" playing={false} duration={400} count={3} style={{ alignSelf: 'stretch' }}>
        <Input
          value={email}
          onChangeText={(t: string) => {
            setEmail(t);
            setDone(false);
          }}
          aria-label="email"
          aria-invalid={!!error}
          size="$4"
          borderRadius={4}
          backgroundColor="color1"
          borderColor={error ? 'red9' : 'color6'}
          onSubmitEditing={submit}
        />
      </Shake>
      <Text fontSize={13} color={error ? 'red10' : 'green10'} role={error ? 'alert' : undefined} minHeight={18}>
        {error ?? (done ? 'Looks good' : '')}
      </Text>
      <Button onPress={submit}>continue</Button>
    </YStack>
  );
}

function ImperativeDemo() {
  const ref = useRef<ShakeHandle>(null);
  const [count, setCount] = useState(0);
  return (
    <YStack ai="center" gap="4">
      <Shake ref={ref} playing={false} onShakeEnd={() => setCount((n) => n + 1)} style={{ alignSelf: 'center' }}>
        <GiftTile />
      </Shake>
      <XStack gap="2">
        <Button size="sm" fullWidth={false} onPress={() => ref.current?.shake()}>
          shake it
        </Button>
        <Button size="sm" variant="secondary" fullWidth={false} onPress={() => ref.current?.stop()}>
          stop
        </Button>
      </XStack>
      <Text fontSize={12} color="color10">
        {`bursts finished: ${count}`}
      </Text>
    </YStack>
  );
}
