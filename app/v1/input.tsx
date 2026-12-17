import { Calendar, Search } from '@tamagui/lucide-icons-2';
import { useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Input } from '@/components/ui/input';

export default function InputShowcase() {
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [account, setAccount] = useState('');
  const [dob, setDob] = useState('');

  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/v1/add | sh -s input`;

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Input
          </Text>
          <Text fontSize={15} color="color10">
            Text field with variants, sizes, and built-in types.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/ui/input.tsx</Text> into your project. No
            CLI, no config — just curl. Requires <Text fontFamily="mono">tamagui</Text> and{' '}
            <Text fontFamily="mono">@tamagui/input</Text> in your project.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Ghost (default)"
            description="No border. Use inline or inside a card."
            code={`<Input placeholder="Ghost input" />`}
          >
            <Input placeholder="Ghost input" />
          </ComponentPreview>

          <ComponentPreview
            title="Outlined"
            description="Bottom border. Common for forms."
            code={`<Input variant="outlined" placeholder="Outlined input" />`}
          >
            <Input variant="outlined" placeholder="Outlined input" />
          </ComponentPreview>

          <ComponentPreview
            title="Bordered with icon"
            description="Full border, rounded corners, and a trailing icon."
            code={`<Input
  variant="bordered"
  type="date"
  placeholder="Pick a date"
  iconAfter={Calendar}
/>`}
          >
            <Input
              variant="bordered"
              type="date"
              placeholder="Pick a date"
              iconAfter={Calendar}
              defaultValue="03/01/2026"
            />
          </ComponentPreview>

          <ComponentPreview
            title="Bordered with leading icon"
            description="Place icons on either side via icon / iconAfter."
            code={`<Input variant="bordered" placeholder="Search" icon={Search} />`}
          >
            <Input variant="bordered" placeholder="Search" icon={Search} />
          </ComponentPreview>

          <ComponentPreview
            title="Phone (+91)"
            description="Hardcoded +91 prefix, 10 digits, numeric keyboard."
            code={`<Input
  type="phone"
  placeholder="98765 43210"
  value={phone}
  onChangeText={setPhone}
/>`}
          >
            <Input
              type="phone"
              placeholder="98765 43210"
              value={phone}
              onChangeText={setPhone}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Email"
            description="Email keyboard with validation on blur."
            code={`<Input
  type="email"
  placeholder="example@xyz.com"
  value={email}
  onChangeText={setEmail}
/>`}
          >
            <Input
              type="email"
              placeholder="example@xyz.com"
              value={email}
              onChangeText={setEmail}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Date of birth"
            description="Tap to open an iOS-style wheel picker in a sheet. Works on web, iOS, and Android."
            code={`<Input
  type="date"
  placeholder="Date of birth (DD/MM/YYYY)"
  value={dob}
  onChangeText={setDob}
/>`}
          >
            <Input
              type="date"
              placeholder="Date of birth (DD/MM/YYYY)"
              value={dob}
              onChangeText={setDob}
            />
          </ComponentPreview>

          <ComponentPreview
            title="With label"
            description="Optional label rendered above the input."
            code={`<Input
  variant="outlined"
  label="Outline Number Input Field"
  placeholder="Bank Account Number"
  keyboardType="number-pad"
/>`}
          >
            <Input
              variant="outlined"
              label="Outline Number Input Field"
              placeholder="Bank Account Number"
              value={account}
              onChangeText={setAccount}
              keyboardType="number-pad"
            />
          </ComponentPreview>

          <ComponentPreview
            title="Error state"
            description="Pass an error string to mark the field as invalid."
            code={`<Input
  label="Email"
  type="email"
  error="Please enter a valid email"
  defaultValue="not-an-email"
/>`}
          >
            <Input
              label="Email"
              type="email"
              error="Please enter a valid email"
              defaultValue="not-an-email"
            />
          </ComponentPreview>

          <ComponentPreview
            title="Sizes"
            description="small, medium (default), large."
            code={`<Input inputSize="small"  variant="outlined" label="Small"  placeholder="Small input" />
<Input inputSize="medium" variant="outlined" label="Medium" placeholder="Medium input" />
<Input inputSize="large"  variant="outlined" label="Large"  placeholder="Large input" />`}
          >
            <YStack gap="4">
              <Input inputSize="small" variant="outlined" label="Small" placeholder="Small input" />
              <Input inputSize="medium" variant="outlined" label="Medium" placeholder="Medium input" />
              <Input inputSize="large" variant="outlined" label="Large" placeholder="Large input" />
            </YStack>
          </ComponentPreview>

          <ComponentPreview
            title="Disabled"
            description="Forwards standard TextInput props."
            code={`<Input
  variant="outlined"
  label="Disabled"
  defaultValue="Read only"
  editable={false}
/>`}
          >
            <Input
              variant="outlined"
              label="Disabled"
              defaultValue="Read only"
              editable={false}
            />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
