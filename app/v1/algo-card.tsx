import { Activity01Icon, ChartColumnIcon, ChartIncreaseIcon } from '@hugeicons/core-free-icons';
import { Platform, ScrollView } from 'react-native';
import { Text, View, XStack, YStack } from 'tamagui';

import { AlgoCard } from '@/components/algo-card';
import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';

export default function AlgoCardShowcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';
  const installCommand = `curl -fsSL ${origin}/v1/add | sh -s algo-card`;

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5" maxWidth={1100} width="100%" alignSelf="center">
          <Text fontSize={32} fontWeight="700" color="color12">
            Algo Card
          </Text>
          <Text fontSize={15} color="color10">
            Strategy summary card showing a heading, category tag, and key performance
            stats. Use in lists of trading strategies or algos.
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5" maxWidth={1100} width="100%" alignSelf="center">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={installCommand} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">components/algo-card.tsx</Text> into your
            project. Requires <Text fontFamily="mono">tamagui</Text>,{' '}
            <Text fontFamily="mono">expo-image</Text>,{' '}
            <Text fontFamily="mono">expo-router</Text>,{' '}
            <Text fontFamily="mono">react-native-reanimated</Text>,{' '}
            <Text fontFamily="mono">react-native-svg</Text>,{' '}
            <Text fontFamily="mono">@hugeicons/react-native</Text>,{' '}
            <Text fontFamily="mono">@hugeicons/core-free-icons</Text>, and{' '}
            <Text fontFamily="mono">@tamagui/lucide-icons-2</Text>.
          </Text>
        </YStack>

        <YStack gap="7" maxWidth={1100} width="100%" alignSelf="center">
          <ComponentPreview
            title="Default"
            description="Title, category badge, three stat rows, and an arrow action."
            code={`<AlgoCard
  title="Curvature Curve Spread Strategy"
  category="Option Buying"
  stats={[
    { label: 'ROI(3m)', value: '18.75%' },
    { label: 'Capital Required', value: '₹40,000' },
    { label: 'Calmar Ratio', value: '0.375' },
  ]}
  onArrowPress={() => {}}
/>`}
          >
            <AlgoCard
              title="Curvature Curve Spread Strategy"
              category="Option Buying"
              stats={[
                { label: 'ROI(3m)', value: '18.75%' },
                { label: 'Capital Required', value: '₹40,000' },
                { label: 'Calmar Ratio', value: '0.375' },
              ]}
              onArrowPress={() => {}}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Custom category icon"
            description="Pass any Hugeicons icon as `categoryIcon` for the badge."
            code={`<AlgoCard
  title="Momentum Breakout"
  category="Trend Following"
  categoryIcon={ChartIncreaseIcon}
  stats={[
    { label: 'ROI(6m)', value: '24.10%' },
    { label: 'Capital Required', value: '₹1,00,000' },
    { label: 'Sharpe Ratio', value: '1.82' },
  ]}
  onArrowPress={() => {}}
/>`}
          >
            <AlgoCard
              title="Momentum Breakout"
              category="Trend Following"
              categoryIcon={ChartIncreaseIcon}
              stats={[
                { label: 'ROI(6m)', value: '24.10%' },
                { label: 'Capital Required', value: '₹1,00,000' },
                { label: 'Sharpe Ratio', value: '1.82' },
              ]}
              onArrowPress={() => {}}
            />
          </ComponentPreview>

          <ComponentPreview
            title="No arrow"
            description="Omit `onArrowPress` to render a read-only card."
            code={`<AlgoCard
  title="Volatility Crush"
  category="Option Selling"
  categoryIcon={Activity01Icon}
  stats={[
    { label: 'ROI(1m)', value: '6.40%' },
    { label: 'Capital Required', value: '₹2,50,000' },
    { label: 'Max Drawdown', value: '-4.20%' },
  ]}
/>`}
          >
            <AlgoCard
              title="Volatility Crush"
              category="Option Selling"
              categoryIcon={Activity01Icon}
              stats={[
                { label: 'ROI(1m)', value: '6.40%' },
                { label: 'Capital Required', value: '₹2,50,000' },
                { label: 'Max Drawdown', value: '-4.20%' },
              ]}
            />
          </ComponentPreview>

          <ComponentPreview
            title="Grid of cards"
            description="Render multiple in a wrapping row."
            code={`<XStack gap="3" flexWrap="wrap">
  <AlgoCard ... />
  <AlgoCard ... />
</XStack>`}
          >
            <XStack gap="3" flexWrap="wrap">
              <View flex={1} minWidth={280} maxWidth={420}>
                <AlgoCard
                  title="Iron Condor Weekly"
                  category="Option Selling"
                  categoryIcon={ChartColumnIcon}
                  stats={[
                    { label: 'ROI(3m)', value: '12.30%' },
                    { label: 'Capital Required', value: '₹80,000' },
                    { label: 'Calmar Ratio', value: '0.521' },
                  ]}
                  onArrowPress={() => {}}
                />
              </View>
              <View flex={1} minWidth={280} maxWidth={420}>
                <AlgoCard
                  title="Bank Nifty Scalper"
                  category="Intraday"
                  categoryIcon={Activity01Icon}
                  stats={[
                    { label: 'ROI(3m)', value: '21.05%' },
                    { label: 'Capital Required', value: '₹1,50,000' },
                    { label: 'Calmar Ratio', value: '0.812' },
                  ]}
                  onArrowPress={() => {}}
                />
              </View>
            </XStack>
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
