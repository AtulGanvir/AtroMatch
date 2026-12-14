import { Fraunces_500Medium, Fraunces_600SemiBold } from "@expo-google-fonts/fraunces";
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { DarkTheme, ThemeProvider as NavigationTheme } from "expo-router";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "@/session";
import { ThemeProvider, useTheme } from "@/theme/Theme";
import { colors as fallback } from "@/theme/tokens";

SplashScreen.preventAutoHideAsync().catch(() => undefined);
const client = new QueryClient();

export default function RootLayout() {
  const [loaded] = useFonts({
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => undefined);
  }, [loaded]);

  if (!loaded) {
    return (
      <View style={{ flex: 1, backgroundColor: fallback.midnight, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={fallback.marigold} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={client}>
        <SessionProvider>
          <ThemeProvider>
            <ThemedStack />
          </ThemeProvider>
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

function ThemedStack() {
  const { colors, choice } = useTheme();
  const navigationTheme = {
    ...DarkTheme,
    colors: { ...DarkTheme.colors, background: colors.midnight, card: colors.raised, text: colors.cream, primary: colors.marigold, border: colors.line },
  };
  const light = colors.midnight === "#FBF7F2";
  return (
    <NavigationTheme value={navigationTheme}>
      <StatusBar style={choice === "light" || (choice === "system" && light) ? "dark" : "light"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.midnight } }} />
    </NavigationTheme>
  );
}
