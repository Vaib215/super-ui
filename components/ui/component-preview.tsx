import { Check, Copy } from '@tamagui/lucide-icons-2';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { Text, View, XStack, YStack, useMedia } from 'tamagui';

type Tab = 'preview' | 'code';

export type ComponentPreviewProps = {
  title?: string;
  description?: string;
  code: string;
  children: React.ReactNode;
};

export function ComponentPreview({ title, description, code, children }: ComponentPreviewProps) {
  const [tab, setTab] = useState<Tab>('preview');
  const [copied, setCopied] = useState(false);
  const media = useMedia();
  const sideBySide = media.gtMd;

  const copy = async () => {
    await Clipboard.setStringAsync(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const previewPane = (
    <View
      borderWidth={1}
      borderColor="color5"
      borderRadius="4"
      padding="5"
      minHeight={140}
      justifyContent="center"
      backgroundColor="color1"
      flex={sideBySide ? 1 : undefined}
      flexBasis={sideBySide ? 0 : undefined}
      minWidth={0}
    >
      {children}
    </View>
  );

  const codePane = (
    <View
      borderWidth={1}
      borderColor="color5"
      borderRadius="4"
      backgroundColor="color2"
      overflow="hidden"
      position="relative"
      flex={sideBySide ? 1 : undefined}
      flexBasis={sideBySide ? 0 : undefined}
      minWidth={0}
    >
      <View
        position="absolute"
        top={8}
        right={8}
        zIndex={1}
        padding="2"
        borderRadius="3"
        backgroundColor="color3 hover:color4 press:color4"
        borderWidth={1}
        borderColor="color5"
        cursor="pointer"
        onPress={copy}
      >
        {copied ? <Check size={14} color="green10" /> : <Copy size={14} color="color11" />}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View paddingTop="4" paddingBottom="4" paddingLeft="4" paddingRight="8">
            <Text
              fontFamily="mono"
              fontSize={12}
              lineHeight="20px"
              color="color12"
              userSelect="text"
            >
              {code}
            </Text>
          </View>
        </ScrollView>
      </ScrollView>
    </View>
  );

  return (
    <YStack gap="3">
      {(title || description) && (
        <YStack gap="1">
          {title && (
            <Text fontSize={18} fontWeight="600" color="color12">
              {title}
            </Text>
          )}
          {description && (
            <Text fontSize={13} color="color10">
              {description}
            </Text>
          )}
        </YStack>
      )}

      {sideBySide ? (
        <XStack gap="4" alignItems="stretch">
          {previewPane}
          {codePane}
        </XStack>
      ) : (
        <>
          <XStack gap="1" borderBottomWidth={1} borderBottomColor="color5">
            <TabButton active={tab === 'preview'} onPress={() => setTab('preview')} label="Preview" />
            <TabButton active={tab === 'code'} onPress={() => setTab('code')} label="Code" />
          </XStack>
          {tab === 'preview' ? previewPane : codePane}
        </>
      )}
    </YStack>
  );
}

function TabButton({
  active,
  onPress,
  label,
}: {
  active: boolean;
  onPress: () => void;
  label: string;
}) {
  return (
    <View
      onPress={onPress}
      paddingHorizontal="3"
      paddingVertical="2"
      borderBottomWidth={2}
      borderBottomColor={`${active ? "color12" : "transparent"}`}
      marginBottom={-1}
      cursor="pointer"
    >
      <Text
        fontSize={14}
        fontWeight={active ? '600' : '500'}
        color={`${active ? "color12" : "color10"}`}
      >
        {label}
      </Text>
    </View>
  );
}
