import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Chip } from '@/components/v2/chip';
import { DetailList } from '@/components/v2/detail-list';

const noop = () => {};

export default function DetailListShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            Detail List
          </Text>
          <Text fontSize={15} color="color10">
            Label and value pairs for summaries, receipts, charges and profile details. Inline or
            stacked rows, a grey card, a white outlined card or no surface, optional captions,
            highlighted rows and a trailing action.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={`curl -fsSL ${origin}/v2/add | sh -s detail-list`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/v2/detail-list.tsx</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>. The status pill below is the{' '}
            <Text fontFamily="mono">chip</Text> component.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview
            title="Figma match"
            description={`The "Summary" card from C1 (review & agree) and the "Consent receipt" from C4 (alphas are live), both at the component defaults. Only the "Enabled" chip takes props: the brand blues and the design's 20pt pill size.`}
            code={`<DetailList>
  <DetailList.Item label="Amount" value="₹1,00,000" />
  <DetailList.Item label="Nubra client ID" value="NB482913" />
  <DetailList.Item
    label="Automatic investment"
    value={
      <Chip
        size="sm"
        dot="#0164FD"
        color="#0150CA"
        backgroundColor="#E6F0FF"
        height={20}
        borderRadius={10}
        paddingLeft={7}
        paddingRight={9}
        textProps={{ fontSize: 13, lineHeight: '16px', fontWeight: '500' }}
      >
        Enabled
      </Chip>
    }
  />
</DetailList>

<DetailList density="compact">
  <DetailList.Item label="Consent recorded" value="12 Dec 2026, 1:24 pm" />
  <DetailList.Item label="Copy of terms & MITC" value="Sent to your email" />
</DetailList>`}
          >
            <Frame>
              {/* The design's cards are 345pt wide (24pt screen margins). */}
              <YStack gap="5" maxWidth={345} width="100%" alignSelf="center">
                <DetailList>
                  <DetailList.Item label="Amount" value="₹1,00,000" />
                  <DetailList.Item label="Nubra client ID" value="NB482913" />
                  <DetailList.Item
                    label="Automatic investment"
                    value={
                      <Chip
                        size="sm"
                        dot="#0164FD"
                        color="#0150CA"
                        backgroundColor="#E6F0FF"
                        height={20}
                        borderRadius={10}
                        paddingLeft={7}
                        paddingRight={9}
                        textProps={{ fontSize: 13, lineHeight: '16px', fontWeight: '500' }}
                      >
                        Enabled
                      </Chip>
                    }
                  />
                </DetailList>
                <DetailList density="compact">
                  <DetailList.Item label="Consent recorded" value="12 Dec 2026, 1:24 pm" />
                  <DetailList.Item label="Copy of terms & MITC" value="Sent to your email" />
                </DetailList>
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Default"
            description="A grey card with a muted label on the left, the value on the right and hairlines between rows. value takes any node, here a Chip."
            code={`<DetailList>
  <DetailList.Item label="Amount" value="₹1,00,000" />
  <DetailList.Item label="Client ID" value="2468753197" />
  <DetailList.Item
    label="Automatic investment"
    value={
      <Chip size="sm" dot height={24} paddingHorizontal={10} backgroundColor="blue3" color="blue10">
        Enabled
      </Chip>
    }
  />
</DetailList>`}
          >
            <Frame>
              <DetailList>
                <DetailList.Item label="Amount" value="₹1,00,000" />
                <DetailList.Item label="Client ID" value="2468753197" />
                <DetailList.Item
                  label="Automatic investment"
                  value={
                    <Chip
                      size="sm"
                      dot
                      height={24}
                      paddingHorizontal={10}
                      backgroundColor="blue3"
                      color="blue10"
                    >
                      Enabled
                    </Chip>
                  }
                />
              </DetailList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Compact"
            description='density="compact" is the receipt style: 13pt text, tight rows, no dividers.'
            code={`<DetailList density="compact">
  <DetailList.Item label="Consent recorded" value="12 Dec 2026, 1:24 pm" />
  <DetailList.Item label="Copy of terms" value="Sent to your email" />
</DetailList>`}
          >
            <Frame>
              <DetailList density="compact">
                <DetailList.Item label="Consent recorded" value="12 Dec 2026, 1:24 pm" />
                <DetailList.Item label="Copy of terms" value="Sent to your email" />
              </DetailList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Outline with a highlighted row"
            description='variant="outline" is a white card with a hairline border. highlight="success" | "info" | "warning" tints a row as an inset tile and enlarges its value. caption adds a line under the label.'
            code={`<DetailList variant="outline">
  <DetailList.Item
    highlight="success"
    label="Brokerage"
    caption="Zero brokerage on every order"
    value="₹0"
  />
  <DetailList.Item
    label="Exchange transaction charge"
    caption="0.00297% of order value"
    value="₹8.10"
  />
  <DetailList.Item label="GST" caption="18% on charges" value="₹1.46" />
</DetailList>`}
          >
            <Frame>
              <DetailList variant="outline">
                <DetailList.Item
                  highlight="success"
                  label="Brokerage"
                  caption="Zero brokerage on every order"
                  value="₹0"
                />
                <DetailList.Item
                  label="Exchange transaction charge"
                  caption="0.00297% of order value"
                  value="₹8.10"
                />
                <DetailList.Item label="GST" caption="18% on charges" value="₹1.46" />
              </DetailList>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Stacked with actions"
            description='layout="stacked" puts a small label above the value, as in a profile. action puts anything at the right; DetailList.Action is the accent "Edit" text button.'
            code={`<DetailList layout="stacked">
  <DetailList.Item label="Full name (as on ID)" value="Ravi Kumar" />
  <DetailList.Item label="Date of birth" value="11/08/2001" />
  <DetailList.Item label="Email" value="ravi.kumar@example.com" />
</DetailList>

<DetailList layout="stacked">
  <DetailList.Item
    label="Marital status"
    value="Single"
    action={<DetailList.Action aria-label="Edit marital status" onPress={edit}>Edit</DetailList.Action>}
  />
  <DetailList.Item
    label="Annual income"
    value="21 - 35 Lakhs"
    action={<DetailList.Action aria-label="Edit annual income" onPress={edit}>Edit</DetailList.Action>}
  />
</DetailList>`}
          >
            <Frame>
              <YStack gap="5">
                <DetailList layout="stacked">
                  <DetailList.Item label="Full name (as on ID)" value="Ravi Kumar" />
                  <DetailList.Item label="Date of birth" value="11/08/2001" />
                  <DetailList.Item label="Mobile number" value="9935604426" />
                  <DetailList.Item label="Email" value="ravi.kumar@example.com" />
                  <DetailList.Item label="Gender" value="Male" />
                </DetailList>
                <DetailList layout="stacked">
                  {[
                    ['Marital status', 'Single'],
                    ['Annual income', '21 - 35 Lakhs'],
                    ['Profession', 'Salaried'],
                  ].map(([label, value]) => (
                    <DetailList.Item
                      key={label}
                      label={label}
                      value={value}
                      action={
                        <DetailList.Action aria-label={`Edit ${label.toLowerCase()}`} onPress={noop}>
                          Edit
                        </DetailList.Action>
                      }
                    />
                  ))}
                </DetailList>
              </YStack>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Plain and tones"
            description='variant="plain" drops the surface. dividers turns hairlines on or off for any layout. Highlights come in success, info and warning.'
            code={`<DetailList variant="plain" dividers>
  <DetailList.Item label="Invested" value="₹50,000" />
  <DetailList.Item label="Current value" value="₹56,120" />
  <DetailList.Item highlight="info" label="Next debit" caption="Auto-pay is on" value="5 Jan" />
  <DetailList.Item highlight="warning" label="Pending" caption="Settles in 1 day" value="₹1,200" />
</DetailList>`}
          >
            <Frame>
              <View paddingHorizontal={12}>
                <DetailList variant="plain" dividers>
                  <DetailList.Item label="Invested" value="₹50,000" />
                  <DetailList.Item label="Current value" value="₹56,120" />
                  <DetailList.Item
                    highlight="info"
                    label="Next debit"
                    caption="Auto-pay is on"
                    value="5 Jan"
                  />
                  <DetailList.Item
                    highlight="warning"
                    label="Pending"
                    caption="Settles in 1 day"
                    value="₹1,200"
                  />
                </DetailList>
              </View>
            </Frame>
          </ComponentPreview>

          <ComponentPreview
            title="Accessibility"
            description="The card is a list and each row a list item. On native a row is one element read as label, caption and value together; rows with an action stay ungrouped so the action is reachable. Dividers are hidden from screen readers. DetailList.Action is a button that works with Tab, Enter and Space; give it an aria-label when several rows share the same text."
            code={`<DetailList.Item
  label="Profession"
  value="Salaried"
  action={<DetailList.Action aria-label="Edit profession" onPress={edit}>Edit</DetailList.Action>}
/>`}
          >
            <Frame>
              <DetailList layout="stacked">
                <DetailList.Item
                  label="Profession"
                  value="Salaried"
                  action={
                    <DetailList.Action aria-label="Edit profession" onPress={noop}>
                      Edit
                    </DetailList.Action>
                  }
                />
              </DetailList>
            </Frame>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <View width="100%" maxWidth={361} alignSelf="center">
      {children}
    </View>
  );
}
