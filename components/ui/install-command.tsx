import { Check, Copy, Terminal } from '@tamagui/lucide-icons-2';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Text, View, XStack } from 'tamagui';

export type InstallCommandProps = {
  command: string;
};

export function InstallCommand({ command }: InstallCommandProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await Clipboard.setStringAsync(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <XStack
      alignItems="center"
      backgroundColor="$color2"
      borderWidth={1}
      borderColor="$color5"
      borderRadius="$4"
      paddingHorizontal="$3"
      paddingVertical="$3"
      gap="$3"
    >
      <Terminal size={14} color="$color10" />
      <Text
        flex={1}
        fontFamily="$mono"
        fontSize={13}
        color="$color12"
        // @ts-expect-error — selectable is valid on web Text
        selectable
      >
        {command}
      </Text>
      <View
        padding="$2"
        borderRadius="$3"
        backgroundColor="$color3"
        borderWidth={1}
        borderColor="$color5"
        pressStyle={{ backgroundColor: '$color4' }}
        hoverStyle={{ backgroundColor: '$color4' }}
        cursor="pointer"
        onPress={copy}
      >
        {copied ? <Check size={14} color="$green10" /> : <Copy size={14} color="$color11" />}
      </View>
    </XStack>
  );
}
