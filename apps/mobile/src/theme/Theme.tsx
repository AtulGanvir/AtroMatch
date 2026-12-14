import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { Platform, useColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";
import { Palette, ThemeChoice, resolveColors } from "@/theme/tokens";

interface ThemeValue {
  choice: ThemeChoice;
  colors: Palette;
  setChoice: (choice: ThemeChoice) => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);
const KEY = "themeChoice";

async function readChoice(): Promise<ThemeChoice> {
  const raw = Platform.OS === "web" ? globalThis.localStorage?.getItem(KEY) : await SecureStore.getItemAsync(KEY);
  return raw === "light" || raw === "dark" || raw === "system" ? raw : "system";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [choice, setChoiceState] = useState<ThemeChoice>("system");
  useEffect(() => {
    void readChoice().then(setChoiceState);
  }, []);
  function setChoice(next: ThemeChoice) {
    setChoiceState(next);
    if (Platform.OS === "web") globalThis.localStorage?.setItem(KEY, next);
    else void SecureStore.setItemAsync(KEY, next);
  }
  return <ThemeContext.Provider value={{ choice, colors: resolveColors(choice, system ?? "dark"), setChoice }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("Theme missing");
  return value;
}
