import { useColorScheme } from "react-native";
import { TamaguiProvider as TamaguiProviderOG } from "tamagui";
import config from "@/tamagui.config";

export default function TamaguiProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const scheme = useColorScheme();
  return (
    <TamaguiProviderOG
      config={config}
      defaultTheme={"light"}
    >
      {children}
    </TamaguiProviderOG>
  );
}
