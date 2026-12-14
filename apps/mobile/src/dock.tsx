import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { fonts } from "@/theme/tokens";
import { useTheme } from "@/theme/Theme";

const items = [
  ["picks", "Picks", "/picks"],
  ["likes", "Likes", "/likes"],
  ["matches", "Matches", "/matches"],
  ["mood", "Mood", "/mood"],
  ["settings", "You", "/settings"],
] as const;

export function Dock({ current }: { current: (typeof items)[number][0] }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.line }}>
      {items.map(([key, label, href]) => (
        <Pressable key={key} accessibilityRole="button" accessibilityLabel={label} onPress={() => router.replace(href as never)} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 6 }}>
          <Text style={{ fontFamily: current === key ? fonts.bodyBold : fonts.body, color: current === key ? colors.marigold : colors.muted, fontSize: 13 }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
