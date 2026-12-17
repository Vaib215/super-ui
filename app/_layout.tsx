import "@/global.css";
import { ThemeProvider } from "@/components/theme-provider";
import TamaguiProvider from "@/components/tamagui-provider";
import {
  CommandPalette,
  openCommandPalette,
} from "@/components/command-palette";
import {
  ROUTES,
  routeHref,
  switchVersionHref,
  versionFromPath,
  type RouteVersion,
} from "@/components/component-routes";
import {
  PTSerif_400Regular,
  PTSerif_700Bold,
} from "@expo-google-fonts/pt-serif";
import { isWeb } from "@tamagui/constants";
import { useFonts } from "expo-font";
import { Link, usePathname } from "expo-router";
import {
  Drawer,
  DrawerContentScrollView,
  type DrawerContentComponentProps,
} from "expo-router/drawer";
import { useWindowDimensions } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { Text, Theme, View, XStack, YStack } from "tamagui";

function SearchTrigger() {
  return (
    <XStack
      ai="center"
      jc="space-between"
      paddingHorizontal="3"
      paddingVertical="2"
      marginBottom="2"
      borderRadius="3"
      borderWidth={1}
      borderColor="color6 hover:color7"
      backgroundColor="color2 hover:color3 press:color4"
      cursor="pointer"
      onPress={() => openCommandPalette()}
    >
      <Text fontSize={13} color="color10">
        Search components...
      </Text>
      <Text
        fontSize={11}
        fontWeight="500"
        color="color11"
        paddingHorizontal="1-5"
        paddingVertical={1}
        borderRadius="2"
        backgroundColor="color4"
      >
        ⌘K
      </Text>
    </XStack>
  );
}

function VersionSwitcher({ pathname }: { pathname: string }) {
  const current = versionFromPath(pathname);

  return (
    <XStack
      padding={2}
      marginBottom="2"
      borderRadius="3"
      backgroundColor="color3"
      role="group"
      aria-label="Library version"
    >
      {(Object.keys(ROUTES) as RouteVersion[]).map((version) => {
        const active = version === current;
        return (
          <Link
            key={version}
            href={switchVersionHref(pathname, version) as never}
            asChild
          >
            <View
              flex={1}
              ai="center"
              paddingVertical="1"
              borderRadius="2"
              backgroundColor={`${active ? "color1" : "transparent"} hover:${active ? "color1" : "color4"}`}
              cursor="pointer"
              aria-current={active ? "true" : undefined}
            >
              <Text
                fontSize={13}
                fontWeight={active ? "600" : "500"}
                color={`${active ? "color12" : "color11"}`}
              >
                {version}
              </Text>
            </View>
          </Link>
        );
      })}
    </XStack>
  );
}

function DrawerContent(props: DrawerContentComponentProps) {
  const pathname = usePathname();

  return (
    <Theme name="light">
      <View flex={1} backgroundColor="color1">
        <DrawerContentScrollView
          {...props}
          contentContainerStyle={{ paddingVertical: 16 }}
        >
          <YStack gap="1" paddingHorizontal="3">
            <Text
              fontSize={18}
              fontWeight="700"
              color="color12"
              paddingHorizontal="2"
              paddingBottom="2"
            >
              Super UI
            </Text>
            <VersionSwitcher pathname={pathname} />
            {isWeb ? <SearchTrigger /> : null}
            {ROUTES[versionFromPath(pathname)].map((c) => {
              const href = routeHref(c.name);
              const active = pathname === href;
              return (
                <Link key={c.name} href={href as never} asChild>
                  <View
                    paddingHorizontal="3"
                    paddingVertical="2"
                    borderRadius="3"
                    backgroundColor={`${active ? "color4" : "transparent"} hover:${active ? "color4" : "color2"} press:color3`}
                    cursor="pointer"
                  >
                    <Text
                      fontSize={14}
                      fontWeight={active ? "600" : "500"}
                      color={`${active ? "color12" : "color11"}`}
                    >
                      {c.title}
                    </Text>
                  </View>
                </Link>
              );
            })}
          </YStack>
        </DrawerContentScrollView>
      </View>
    </Theme>
  );
}

export default function Layout() {
  const [loaded] = useFonts({
    "PT Serif": PTSerif_400Regular,
    "PT Serif Bold": PTSerif_700Bold,
  });

  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <TamaguiProvider>
          <ThemeProvider>
            <Drawer
              drawerContent={DrawerContent}
              screenOptions={{
                headerShown: !isWide,
                headerTitle: "",
                headerStyle: { backgroundColor: "#ffffff" },
                headerTintColor: "#111111",
                headerShadowVisible: false,
                drawerType: isWide ? "permanent" : "front",
                drawerStyle: { width: 280, backgroundColor: "#ffffff" },
                swipeEnabled: !isWide,
                overlayColor: isWeb ? "transparent" : undefined,
              }}
            >
              {Object.values(ROUTES).flat().map((c) => (
                <Drawer.Screen
                  key={c.name}
                  name={c.name}
                  options={{ title: c.title, drawerLabel: c.title }}
                />
              ))}
            </Drawer>
            <CommandPalette />
          </ThemeProvider>
        </TamaguiProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
