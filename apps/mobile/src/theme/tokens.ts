import type { ColorSchemeName } from "react-native";

/** Semantic palette. Names stay stable for screens; values come from docs/design/tokens.json. */
export type Palette = {
  midnight: string;
  raised: string;
  ink: string;
  marigold: string;
  marigoldDeep: string;
  cream: string;
  muted: string;
  line: string;
  sage: string;
  danger: string;
  scrim: string;
  onAccent: string;
  onDanger: string;
};

export const darkColors: Palette = {
  midnight: "#0D0A1C",
  raised: "#171330",
  ink: "#221C40",
  marigold: "#F2B54A",
  marigoldDeep: "#DDA136",
  cream: "#F4F1FF",
  muted: "#B9B3D3",
  line: "#3A3460",
  sage: "#4ADE9A",
  danger: "#FF8A80",
  scrim: "rgba(0,0,0,0.6)",
  onAccent: "#1B1630",
  onDanger: "#1B1630",
};

export const lightColors: Palette = {
  midnight: "#FBF7F2",
  raised: "#FFFFFF",
  ink: "#F3EEE7",
  marigold: "#5B3FD6",
  marigoldDeep: "#4A31B8",
  cream: "#1B1630",
  muted: "#5A546E",
  line: "#DDD5CA",
  sage: "#1F7A4D",
  danger: "#B42318",
  scrim: "rgba(13,10,28,0.55)",
  onAccent: "#FFFFFF",
  onDanger: "#FFFFFF",
};

export const colors = darkColors;

export type ThemeChoice = "system" | "light" | "dark";

export function resolveColors(choice: ThemeChoice, system: ColorSchemeName): Palette {
  const mode = choice === "system" ? (system === "light" ? "light" : "dark") : choice;
  return mode === "light" ? lightColors : darkColors;
}

export const motion = {
  press: 100,
  card: 250,
  reveal: 900,
  celebration: 1600,
};

export const fonts = {
  display: "Fraunces_600SemiBold",
  displaySoft: "Fraunces_500Medium",
  body: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodyBold: "Inter_600SemiBold",
};
