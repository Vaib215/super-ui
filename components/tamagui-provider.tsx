import { Platform } from "react-native";
import { TamaguiProvider as TamaguiProviderOG } from "tamagui";
import config from "@/tamagui.config";

const isWeb = Platform.OS === "web";

/**
 * Tamagui's CSS in two blocks. The design system (tokens, themes, fonts) is about 750 KB
 * and the same on every page, so `scripts/extract-design-css.ts` moves it into one cached
 * stylesheet after export. The runtime block keeps only the rules this page used.
 * Separate precedences keep React from merging the two blocks into one tag.
 */
function WebCSS() {
  const full = config.getCSS();
  const runtime = config.getCSS({ exclude: "design-system" });
  const designSystem = full.endsWith(runtime)
    ? full.slice(0, full.length - runtime.length)
    : full;
  return (
    <>
      <style precedence="tamagui-design-system" href="tamagui-design-system">
        {designSystem}
      </style>
      <style precedence="default" href="tamagui-css">
        {runtime}
      </style>
    </>
  );
}

export default function TamaguiProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TamaguiProviderOG
      config={config}
      defaultTheme={"light"}
      disableInjectCSS={isWeb}
    >
      {isWeb ? <WebCSS /> : null}
      {children}
    </TamaguiProviderOG>
  );
}
