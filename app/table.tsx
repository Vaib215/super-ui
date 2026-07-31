import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { Table } from '@/components/ui/table';

export default function TableShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/add | sh -s table`;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={32} fontWeight="700" color="$color12">
            Table
          </Text>
          <Text fontSize={15} color="$color10">
            A compound table primitive — container, header, body, footer, rows, and
            cells. Every part accepts the full set of Tamagui props for layout,
            spacing, color, and borders.
          </Text>
        </YStack>

        <YStack gap="$3" marginBottom="$5">
          <Text fontSize={20} fontWeight="600" color="$color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="$color10">
            Writes <Text fontFamily="$mono">components/ui/table.tsx</Text> into your
            project. Requires <Text fontFamily="$mono">tamagui</Text>.
          </Text>
        </YStack>

        <YStack gap="$7">
          <ComponentPreview
            title="Basic"
            description="Three columns with a footer total row. Cells take an `align` prop and a `bold` shorthand."
            code={`<Table>
  <Table.Header>
    <Table.Row>
      <Table.HeaderCell>Price per share</Table.HeaderCell>
      <Table.HeaderCell align="right">Share</Table.HeaderCell>
      <Table.HeaderCell align="right">Total Price</Table.HeaderCell>
    </Table.Row>
  </Table.Header>

  <Table.Body>
    <Table.Row>
      <Table.Cell>₹1302.60</Table.Cell>
      <Table.Cell align="right">1200</Table.Cell>
      <Table.Cell align="right">₹15,63,120.00</Table.Cell>
    </Table.Row>
  </Table.Body>

  <Table.Footer>
    <Table.Row>
      <Table.Cell bold>Total</Table.Cell>
      <Table.Cell align="right" bold>1200</Table.Cell>
      <Table.Cell align="right" bold>₹15,63,120.00</Table.Cell>
    </Table.Row>
  </Table.Footer>
</Table>`}
          >
            <View width="100%" maxWidth={520}>
              <Table>
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>Price per share</Table.HeaderCell>
                    <Table.HeaderCell align="right">Share</Table.HeaderCell>
                    <Table.HeaderCell align="right">Total Price</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>

                <Table.Body>
                  <Table.Row>
                    <Table.Cell>₹1302.60</Table.Cell>
                    <Table.Cell align="right">1200</Table.Cell>
                    <Table.Cell align="right">₹15,63,120.00</Table.Cell>
                  </Table.Row>
                </Table.Body>

                <Table.Footer>
                  <Table.Row>
                    <Table.Cell bold>Total</Table.Cell>
                    <Table.Cell align="right" bold>
                      1200
                    </Table.Cell>
                    <Table.Cell align="right" bold>
                      ₹15,63,120.00
                    </Table.Cell>
                  </Table.Row>
                </Table.Footer>
              </Table>
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Multiple rows"
            description="Stack any number of rows in the body. Add row dividers by passing borderBottom props directly to Table.Row."
            code={`<Table>
  <Table.Header>
    <Table.Row>
      <Table.HeaderCell>Item</Table.HeaderCell>
      <Table.HeaderCell align="right">Qty</Table.HeaderCell>
      <Table.HeaderCell align="right">Amount</Table.HeaderCell>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    {rows.map((r, i) => (
      <Table.Row
        key={r.id}
        borderBottomWidth={i < rows.length - 1 ? 1 : 0}
        borderBottomColor="$color4"
      >
        <Table.Cell>{r.name}</Table.Cell>
        <Table.Cell align="right">{r.qty}</Table.Cell>
        <Table.Cell align="right">{r.amount}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table>`}
          >
            <View width="100%" maxWidth={520}>
              <Table>
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>Item</Table.HeaderCell>
                    <Table.HeaderCell align="right">Qty</Table.HeaderCell>
                    <Table.HeaderCell align="right">Amount</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {[
                    { id: '1', name: 'Coffee beans', qty: 2, amount: '₹480.00' },
                    { id: '2', name: 'Milk', qty: 1, amount: '₹65.00' },
                    { id: '3', name: 'Pastry', qty: 3, amount: '₹540.00' },
                  ].map((r, i, arr) => (
                    <Table.Row
                      key={r.id}
                      borderBottomWidth={i < arr.length - 1 ? 1 : 0}
                      borderBottomColor="$color4"
                    >
                      <Table.Cell>{r.name}</Table.Cell>
                      <Table.Cell align="right">{r.qty}</Table.Cell>
                      <Table.Cell align="right">{r.amount}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
                <Table.Footer borderTopWidth={1} borderTopColor="$color5">
                  <Table.Row>
                    <Table.Cell bold>Total</Table.Cell>
                    <Table.Cell align="right" bold>
                      6
                    </Table.Cell>
                    <Table.Cell align="right" bold>
                      ₹1,085.00
                    </Table.Cell>
                  </Table.Row>
                </Table.Footer>
              </Table>
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Highly customized"
            description="Every subcomponent accepts Tamagui props — pass backgrounds, borders, padding, radii, colors per part."
            code={`<Table
  borderWidth={1}
  borderColor="$color5"
  borderRadius="$5"
  overflow="hidden"
>
  <Table.Header
    backgroundColor="$color3"
    paddingHorizontal="$3"
    borderBottomWidth={0}
  >
    <Table.Row paddingVertical="$2.5">
      <Table.HeaderCell
        textProps={{ color: '$color12', fontWeight: '600', fontSize: 12 }}
      >
        PRICE
      </Table.HeaderCell>
      <Table.HeaderCell
        align="right"
        textProps={{ color: '$color12', fontWeight: '600', fontSize: 12 }}
      >
        SHARES
      </Table.HeaderCell>
    </Table.Row>
  </Table.Header>
  <Table.Body paddingHorizontal="$3">
    <Table.Row>
      <Table.Cell>₹1302.60</Table.Cell>
      <Table.Cell align="right">1200</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table>`}
          >
            <View width="100%" maxWidth={420}>
              <Table
                borderWidth={1}
                borderColor="$color5"
                borderRadius="$5"
                overflow="hidden"
              >
                <Table.Header
                  backgroundColor="$color3"
                  paddingHorizontal="$3"
                  borderBottomWidth={0}
                >
                  <Table.Row paddingVertical="$2.5">
                    <Table.HeaderCell
                      textProps={{ color: '$color12', fontWeight: '600', fontSize: 12 }}
                    >
                      PRICE
                    </Table.HeaderCell>
                    <Table.HeaderCell
                      align="right"
                      textProps={{ color: '$color12', fontWeight: '600', fontSize: 12 }}
                    >
                      SHARES
                    </Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body paddingHorizontal="$3">
                  <Table.Row borderBottomWidth={1} borderBottomColor="$color4">
                    <Table.Cell>₹1302.60</Table.Cell>
                    <Table.Cell align="right">1200</Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>₹1289.40</Table.Cell>
                    <Table.Cell align="right">850</Table.Cell>
                  </Table.Row>
                </Table.Body>
              </Table>
            </View>
          </ComponentPreview>

          <ComponentPreview
            title="Custom cell content"
            description="Cells accept any ReactNode — pass your own elements for full control over a single cell."
            code={`<Table.Cell align="right">
  <YStack ai="flex-end">
    <Text fontWeight="700" color="$color12">₹15,63,120.00</Text>
    <Text fontSize={12} color="$green10">+2.4%</Text>
  </YStack>
</Table.Cell>`}
          >
            <View width="100%" maxWidth={520}>
              <Table>
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>Symbol</Table.HeaderCell>
                    <Table.HeaderCell align="right">Value</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  <Table.Row>
                    <Table.Cell>RELIANCE</Table.Cell>
                    <Table.Cell align="right">
                      <YStack ai="flex-end">
                        <Text fontWeight="700" color="$color12" fontSize={15}>
                          ₹15,63,120.00
                        </Text>
                        <Text fontSize={12} color="$green10">
                          +2.4%
                        </Text>
                      </YStack>
                    </Table.Cell>
                  </Table.Row>
                </Table.Body>
              </Table>
            </View>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
