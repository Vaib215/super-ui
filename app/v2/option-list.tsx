import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { Button } from '@/components/ui/button';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { OptionList } from '@/components/v2/option-list';

const DROP = ['withdraw everything', 'move to something safer', 'wait it out', 'add more money'];

const SIZES = [
  { value: 'small', description: 'less risk, less return', low: '-2%', high: '+8%' },
  { value: 'medium', description: 'medium risk, medium return', low: '-6%', high: '+16%' },
  { value: 'big', description: 'high risk, high return', low: '-12%', high: '+28%' },
];

export default function OptionListShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Option List
          </Text>
          <Text fontSize={15} color="color10">
            A list of bordered rows to pick one answer from, or several. Rows can carry a
            description and a trailing slot, and tinted accent or destructive tones. A standalone
            checkbox card covers consent lines. Arrow keys move between rows on the web.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s option-list`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/option-list.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text> and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Question"
            description="Uncontrolled. Tap a row, or Tab in and use the arrow keys."
            code={`<OptionList aria-label="If your money dropped 20% in a month">
  <OptionList.Item value="withdraw" title="withdraw everything" />
  <OptionList.Item value="safer" title="move to something safer" />
  <OptionList.Item value="wait" title="wait it out" />
  <OptionList.Item value="add" title="add more money" />
</OptionList>`}
          >
            <Frame>
              <Question>if your money dropped 20%{'\n'}in a month, you would</Question>
              <OptionList aria-label="If your money dropped 20% in a month">
                {DROP.map((label) => (
                  <OptionList.Item key={label} value={label} title={label} />
                ))}
              </OptionList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Rich rows"
            description="description adds a muted second line. trailing renders before the radio and never wraps; the title column wraps instead."
            code={`function Range({ low, high }) {
  return (
    <Text fontFamily="mono" fontSize={12}>
      <Text color="red10">{low}</Text>
      <Text color="color10"> to </Text>
      <Text color="green10">{high}</Text>
    </Text>
  );
}

<OptionList defaultValue="medium" aria-label="Position size">
  <OptionList.Item
    value="small"
    title="small"
    description="less risk, less return"
    trailing={<Range low="-2%" high="+8%" />}
  />
  {/* medium, big */}
</OptionList>`}
          >
            <Frame>
              <OptionList defaultValue="medium" aria-label="Position size">
                {SIZES.map((s) => (
                  <OptionList.Item
                    key={s.value}
                    value={s.value}
                    title={s.value}
                    description={s.description}
                    trailing={<Range low={s.low} high={s.high} />}
                  />
                ))}
              </OptionList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Controlled"
            description="Own the value with value and onValueChange, e.g. to enable a continue button."
            code={`const [value, setValue] = useState<string | null>(null);

<OptionList value={value} onValueChange={setValue}>
  <OptionList.Item value="not" title="not steady" />
  <OptionList.Item value="somewhat" title="somewhat steady" />
  <OptionList.Item value="very" title="very steady" />
</OptionList>
<Button disabled={!value}>continue</Button>`}
          >
            <ControlledDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Multiple"
            description="multiple switches to checkboxes and an array value. Arrow keys move focus, Space toggles."
            code={`<OptionList
  multiple
  defaultValue={['stocks']}
  onValueChange={(values) => console.log(values)}
>
  <OptionList.Item value="stocks" title="stocks" />
  <OptionList.Item value="funds" title="mutual funds" />
  <OptionList.Item value="gold" title="gold" />
  <OptionList.Item value="fd" title="fixed deposits" />
</OptionList>`}
          >
            <MultipleDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Destructive"
            description="tone='destructive' turns the selected row red: a 1.5px red border, a light red fill and a red radio. Unselected rows stay neutral. Set it on the list, or on single items to flag only the risky choice."
            code={`<OptionList tone="destructive" defaultValue="keep" aria-label="Open positions">
  <OptionList.Item
    value="keep"
    title="Keep open positions running"
    description="2 open positions close at their own target or stop-loss"
  />
  <OptionList.Item
    value="exit"
    title="Close open positions now"
    description="Closes 2 positions at market price · now +₹930"
  />
</OptionList>`}
          >
            <DestructiveDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Consent checkbox"
            description="OptionList.Checkbox is one bordered checkbox card for agreements: the box sits before the text, and checking it tints the card blue with a 1.5px border (tone='accent' by default). It is a checkbox to screen readers, toggles with Space or Enter, and is controlled with checked / onCheckedChange or uncontrolled with defaultChecked."
            code={`const [agreed, setAgreed] = useState(true);

<OptionList.Checkbox checked={agreed} onCheckedChange={setAgreed}>
  I agree to the addendum, terms, fees and charges and the points above
</OptionList.Checkbox>
<Button disabled={!agreed}>Continue</Button>`}
          >
            <ConsentDemo />
          </ComponentPreview>

          <ComponentPreview
            title="Filled radio"
            description="The filled radio style draws the picked radio as a solid disc with a white dot. indicatorColor colors it apart from the border, and selectedBorderWidth thickens the picked row's border."
            code={`<OptionList
  defaultValue="medium"
  radioStyle="filled"
  indicatorColor="#0164FD"
  selectedColor="#1F1F1F"
  selectedBorderWidth={1.5}
  gap={12}
>
  <OptionList.Item
    value="small"
    title="small"
    description="less risk, less return"
    minHeight={58}
    paddingVertical={0}
    titleProps={{ fontWeight: '500', lineHeight: '20px', letterSpacing: 0.16 }}
    descriptionProps={{ color: '#8A8F9C' }}
  />
  {/* … */}
</OptionList>`}
          >
            <Frame>
              <OptionList
                defaultValue="medium"
                radioStyle="filled"
                indicatorColor="#0164FD"
                selectedColor="#1F1F1F"
                selectedBorderWidth={1.5}
                gap={12}
                aria-label="Yearly swing"
              >
                {[
                  ['small', 'less risk, less return'],
                  ['medium', 'medium risk, medium return'],
                  ['big', 'high risk, high return'],
                ].map(([v, d]) => (
                  <OptionList.Item
                    key={v}
                    value={v}
                    title={v}
                    description={d}
                    minHeight={58}
                    paddingVertical={0}
                    titleProps={{ fontWeight: '500', lineHeight: '20px', letterSpacing: 0.16 }}
                    descriptionProps={{ color: '#8A8F9C' }}
                  />
                ))}
              </OptionList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled and custom color"
            description="Disable single rows or the whole list. selectedColor recolors the border and radio."
            code={`<OptionList defaultValue="monthly" selectedColor="blue9">
  <OptionList.Item value="weekly" title="every week" trailing="soon" disabled />
  <OptionList.Item value="monthly" title="every month" />
  <OptionList.Item value="yearly" title="every year" />
</OptionList>

<OptionList defaultValue="a" disabled>{...}</OptionList>`}
          >
            <Frame>
              <YStack gap="5">
                <OptionList defaultValue="monthly" selectedColor="blue9" aria-label="Frequency">
                  <OptionList.Item value="weekly" title="every week" trailing="soon" disabled />
                  <OptionList.Item value="monthly" title="every month" />
                  <OptionList.Item value="yearly" title="every year" />
                </OptionList>
                <OptionList defaultValue="a" disabled aria-label="Locked">
                  <OptionList.Item value="a" title="locked answer" />
                  <OptionList.Item value="b" title="other answer" />
                </OptionList>
              </YStack>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function DestructiveDemo() {
  const [value, setValue] = useState('keep');
  return (
    <Frame>
      <OptionList tone="destructive" value={value} onValueChange={setValue} aria-label="Open positions">
        <OptionList.Item
          value="keep"
          title="Keep open positions running"
          description="2 open positions close at their own target or stop-loss"
        />
        <OptionList.Item
          value="exit"
          title="Close open positions now"
          description="Closes 2 positions at market price · now +₹930"
        />
      </OptionList>
    </Frame>
  );
}

function ConsentDemo() {
  const [agreed, setAgreed] = useState(true);
  return (
    <Frame>
      <OptionList.Checkbox checked={agreed} onCheckedChange={setAgreed}>
        I agree to the addendum, terms, fees and charges and the points above
      </OptionList.Checkbox>
      <YStack marginTop="4">
        <Button disabled={!agreed}>Continue</Button>
      </YStack>
    </Frame>
  );
}

function ControlledDemo() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Frame>
      <Question>how steady is{'\n'}your income?</Question>
      <OptionList value={value} onValueChange={setValue} aria-label="How steady is your income">
        <OptionList.Item value="not" title="not steady" />
        <OptionList.Item value="somewhat" title="somewhat steady" />
        <OptionList.Item value="very" title="very steady" />
      </OptionList>
      <YStack gap="3" marginTop="5">
        <Button disabled={!value}>continue</Button>
        <XStack jc="center" gap="3">
          <Text fontSize={13} color="color10">
            value: {value ?? 'null'}
          </Text>
          <Text
            fontSize={13}
            color="blue10"
            cursor="pointer"
            role="button"
            tabIndex={0}
            outlineStyle="focus-visible:solid"
            outlineWidth="focus-visible:2px"
            outlineColor="focus-visible:blue8"
            outlineOffset={2}
            onPress={() => setValue(null)}
            onKeyDown={(e: any) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              setValue(null);
            }}
          >
            clear
          </Text>
        </XStack>
      </YStack>
    </Frame>
  );
}

function MultipleDemo() {
  const [values, setValues] = useState<string[]>(['stocks']);
  return (
    <Frame>
      <OptionList multiple value={values} onValueChange={setValues} aria-label="What do you own">
        <OptionList.Item value="stocks" title="stocks" />
        <OptionList.Item value="funds" title="mutual funds" />
        <OptionList.Item value="gold" title="gold" />
        <OptionList.Item value="fd" title="fixed deposits" />
      </OptionList>
      <Text fontSize={13} color="color10" ta="center" marginTop="3">
        {values.length ? values.join(', ') : 'nothing picked'}
      </Text>
    </Frame>
  );
}

function Range({ low, high }: { low: string; high: string }) {
  return (
    <Text fontFamily="mono" fontSize={12}>
      <Text fontFamily="mono" fontSize={12} color="red10">
        {low}
      </Text>
      <Text fontFamily="mono" fontSize={12} color="color10">
        {' to '}
      </Text>
      <Text fontFamily="mono" fontSize={12} color="green10">
        {high}
      </Text>
    </Text>
  );
}

function Question({ children }: { children: React.ReactNode }) {
  return (
    <Text
      fontFamily="PT Serif Bold"
      fontSize={26}
      lineHeight="32px"
      color="color12"
      ta="center"
      marginBottom="5"
    >
      {children}
    </Text>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={360} alignSelf="center">
      {children}
    </View>
  );
}
