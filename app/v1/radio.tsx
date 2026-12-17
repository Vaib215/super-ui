import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import Svg, { Path } from 'react-native-svg';

import { Badge } from '@/components/ui/badge';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Radio } from '@/components/ui/radio';

export default function RadioShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/v1/add | sh -s radio`;

  const [marital, setMarital] = useState<'single' | 'married'>('single');
  const [account, setAccount] = useState<'savings' | 'current'>('savings');
  const [sector, setSector] = useState<string>('private');
  const [verify, setVerify] = useState<'upi' | 'bank'>('upi');
  const [sign, setSign] = useState<'auto' | 'custom'>('auto');
  const [range, setRange] = useState<'1M' | '3M' | '6M' | 'Max'>('Max');

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Radio
          </Text>
          <Text fontSize={15} color="color10">
            Single-select group rendered as pills, chips, or a grid. One option is selected at a
            time.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/ui/radio.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">@tamagui/radio-group</Text> and{' '}
            <Text fontFamily="mono">@tamagui/toggle-group</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Filled row"
            description="Two pills stretched across a row. Selected is filled black, unselected is muted."
            code={`const [marital, setMarital] = useState<'single' | 'married'>('single');

<Text>Marital status</Text>
<Radio
  value={marital}
  onValueChange={setMarital}
  options={[
    { value: 'single', label: 'Single' },
    { value: 'married', label: 'Married' },
  ]}
/>`}
          >
            <YStack gap="2" w="100%">
              <Text fos={13} col="color10">
                Marital status
              </Text>
              <Radio
                value={marital}
                onValueChange={setMarital}
                options={[
                  { value: 'single', label: 'Single' },
                  { value: 'married', label: 'Married' },
                ]}
              />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Chips (inline, small)"
            description="Auto-width outlined chips. Selected gets a subtle fill."
            code={`const [account, setAccount] = useState<'savings' | 'current'>('savings');

<Radio
  variant="chip"
  size="small"
  layout="inline"
  value={account}
  onValueChange={setAccount}
  options={[
    { value: 'savings', label: 'Savings' },
    { value: 'current', label: 'Current' },
  ]}
/>`}
          >
            <Radio
              variant="chip"
              size="small"
              layout="inline"
              value={account}
              onValueChange={setAccount}
              options={[
                { value: 'savings', label: 'Savings' },
                { value: 'current', label: 'Current' },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Chip ghost (inline, small)"
            description="Non-selected chips have no background or border. Selected chip gets a subtle fill."
            code={`const [range, setRange] = useState<'1M' | '3M' | '6M' | 'Max'>('Max');

<Radio
  variant="chip-ghost"
  size="small"
  layout="inline"
  value={range}
  onValueChange={setRange}
  options={[
    { value: '1M', label: '1M' },
    { value: '3M', label: '3M' },
    { value: '6M', label: '6M' },
    { value: 'Max', label: 'Max' },
  ]}
/>`}
          >
            <Radio
              variant="chip-ghost"
              size="small"
              layout="inline"
              value={range}
              onValueChange={setRange}
              options={[
                { value: '1M', label: '1M' },
                { value: '3M', label: '3M' },
                { value: '6M', label: '6M' },
                { value: 'Max', label: 'Max' },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Grid"
            description="Two-column grid of equal-width options."
            code={`const [sector, setSector] = useState('private');

<Radio
  layout="grid"
  columns={2}
  value={sector}
  onValueChange={setSector}
  options={[
    { value: 'private', label: 'Private Sector' },
    { value: 'public', label: 'Public Sector' },
    { value: 'govt', label: 'Govt. Sector' },
    { value: 'professional', label: 'Professional' },
    { value: 'housewife', label: 'Housewife' },
    { value: 'student', label: 'Student' },
    { value: 'business', label: 'Business' },
    { value: 'farmer', label: 'Farmer' },
  ]}
/>`}
          >
            <Radio
              layout="grid"
              columns={2}
              value={sector}
              onValueChange={setSector}
              options={[
                { value: 'private', label: 'Private Sector' },
                { value: 'public', label: 'Public Sector' },
                { value: 'govt', label: 'Govt. Sector' },
                { value: 'professional', label: 'Professional' },
                { value: 'housewife', label: 'Housewife' },
                { value: 'student', label: 'Student' },
                { value: 'business', label: 'Business' },
                { value: 'farmer', label: 'Farmer' },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Cards with description"
            description="Full-width cards with a title and helper text. Selected card has a thick black border."
            code={`const [verify, setVerify] = useState<'upi' | 'bank'>('upi');

<Radio
  variant="card"
  value={verify}
  onValueChange={setVerify}
  options={[
    {
      value: 'upi',
      label: 'Via UPI',
      description: 'Up to ₹1 will be temporarily charged.\\nIt will be refunded within 24 hrs.',
    },
    {
      value: 'bank',
      label: 'Enter account number & IFSC code',
      description: 'We will deposit ₹1 to this bank account to verify it',
    },
  ]}
/>`}
          >
            <Radio
              variant="card"
              value={verify}
              onValueChange={setVerify}
              options={[
                {
                  value: 'upi',
                  label: 'Via UPI',
                  description:
                    'Up to ₹1 will be temporarily charged.\nIt will be refunded within 24 hrs.',
                },
                {
                  value: 'bank',
                  label: 'Enter account number & IFSC code',
                  description: 'We will deposit ₹1 to this bank account to verify it',
                },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Cards with icon and content"
            description="Card options can include an icon (left of label), a ReactNode description (e.g. inline Badge), and a `content` slot for body content below the header."
            code={`<Radio
  variant="card"
  value={sign}
  onValueChange={setSign}
  options={[
    {
      value: 'auto',
      icon: <WandIcon />,
      label: 'Autogenerated',
      description: <Badge size="small">Most used</Badge>,
      content: (
        <View bg="color2" br="3" p="5" ai="center">
          <Text fontFamily="cursive" fos={32}>Ravi Katiyar</Text>
        </View>
      ),
    },
    { value: 'custom', icon: <PenIcon />, label: 'Custom signature' },
  ]}
/>`}
          >
            <View width="100%" maxWidth={360}>
              <Radio
                variant="card"
                value={sign}
                onValueChange={setSign}
                options={[
                  {
                    value: 'auto',
                    icon: (
                      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                        <Path
                          d="M15 4V2 M15 16v-2 M8 9h2 M20 9h2 M17.8 11.8L19 13 M17.8 6.2L19 5 M3 21l9-9 M12.2 6.2L11 5"
                          stroke="#222"
                          strokeWidth={1.6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </Svg>
                    ),
                    label: 'Autogenerated',
                    description: <Badge size="small">Most used</Badge>,
                    content: (
                      <View
                        backgroundColor="color2"
                        borderRadius="3"
                        paddingVertical="5"
                        ai="center"
                        jc="center"
                      >
                        <Text
                          fontSize={32}
                          color="color12"
                          fontFamily={'"Brush Script MT", cursive'}
                        >
                          Ravi Katiyar
                        </Text>
                      </View>
                    ),
                  },
                  {
                    value: 'custom',
                    icon: (
                      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                        <Path
                          d="M12 19l7-7 3 3-7 7-3-3z M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z M2 2l7.586 7.586"
                          stroke="#222"
                          strokeWidth={1.6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </Svg>
                    ),
                    label: 'Custom signature',
                  },
                ]}
              />
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="small, medium (default), large."
            code={`<Radio size="small" defaultValue="a" options={[{ value: 'a', label: 'Small A' }, { value: 'b', label: 'Small B' }]} />
<Radio size="medium" defaultValue="a" options={[{ value: 'a', label: 'Medium A' }, { value: 'b', label: 'Medium B' }]} />
<Radio size="large" defaultValue="a" options={[{ value: 'a', label: 'Large A' }, { value: 'b', label: 'Large B' }]} />`}
          >
            <YStack gap="3" w="100%">
              <Radio
                size="small"
                defaultValue="a"
                options={[
                  { value: 'a', label: 'Small A' },
                  { value: 'b', label: 'Small B' },
                ]}
              />
              <Radio
                size="medium"
                defaultValue="a"
                options={[
                  { value: 'a', label: 'Medium A' },
                  { value: 'b', label: 'Medium B' },
                ]}
              />
              <Radio
                size="large"
                defaultValue="a"
                options={[
                  { value: 'a', label: 'Large A' },
                  { value: 'b', label: 'Large B' },
                ]}
              />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Pass `disabled` on the group or per-option."
            code={`<Radio
  disabled
  defaultValue="a"
  options={[{ value: 'a', label: 'Single' }, { value: 'b', label: 'Married' }]}
/>

<Radio
  defaultValue="a"
  options={[
    { value: 'a', label: 'Single' },
    { value: 'b', label: 'Married', disabled: true },
  ]}
/>`}
          >
            <YStack gap="3" w="100%">
              <Radio
                disabled
                defaultValue="a"
                options={[
                  { value: 'a', label: 'Single' },
                  { value: 'b', label: 'Married' },
                ]}
              />
              <Radio
                defaultValue="a"
                options={[
                  { value: 'a', label: 'Single' },
                  { value: 'b', label: 'Married', disabled: true },
                ]}
              />
            </YStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
