import { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View, type TextProps, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme/Theme";
import { fonts } from "@/theme/tokens";

export function Screen({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.midnight }, style]}>
      <View style={{ flex: 1, paddingHorizontal: 22, paddingBottom: 16 }}>{children}</View>
    </SafeAreaView>
  );
}

export function Display(props: TextProps) {
  const { colors } = useTheme();
  return (
    <Text
      accessibilityRole="header"
      maxFontSizeMultiplier={1.5}
      {...props}
      style={[{ fontFamily: fonts.display, color: colors.cream, fontSize: 36, lineHeight: 42 }, props.style]}
    />
  );
}

export function Body(props: TextProps) {
  const { colors } = useTheme();
  return (
    <Text maxFontSizeMultiplier={2} {...props} style={[{ fontFamily: fonts.body, color: colors.cream, fontSize: 16, lineHeight: 24 }, props.style]} />
  );
}

export function Muted(props: TextProps) {
  const { colors } = useTheme();
  return (
    <Text maxFontSizeMultiplier={2} {...props} style={[{ fontFamily: fonts.body, color: colors.muted, fontSize: 14, lineHeight: 20 }, props.style]} />
  );
}

export function Button({
  label,
  onPress,
  tone = "solid",
  disabled,
  busy,
}: {
  label: string;
  onPress: () => void;
  tone?: "solid" | "ghost" | "danger";
  disabled?: boolean;
  busy?: boolean;
}) {
  const { colors } = useTheme();
  const background = tone === "danger" ? colors.danger : tone === "ghost" ? "transparent" : colors.marigold;
  const labelColor = tone === "solid" ? colors.onAccent : tone === "danger" ? colors.onDanger : colors.cream;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled || busy) }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 52,
          borderRadius: 16,
          backgroundColor: background,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 18,
          borderWidth: tone === "ghost" ? 1 : 0,
          borderColor: colors.line,
          opacity: disabled || busy ? 0.38 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}>
      {busy ? <ActivityIndicator color={labelColor} /> : <Text maxFontSizeMultiplier={1.5} style={{ fontFamily: fonts.bodyBold, color: labelColor, fontSize: 16 }}>{label}</Text>}
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "phone-pad" | "number-pad";
}) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Text maxFontSizeMultiplier={2} style={{ fontFamily: fonts.bodyMedium, color: colors.muted, fontSize: 13 }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        maxFontSizeMultiplier={2}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
        autoCapitalize="none"
        style={{
          minHeight: 52,
          borderRadius: 16,
          backgroundColor: colors.raised,
          color: colors.cream,
          paddingHorizontal: 16,
          fontFamily: fonts.body,
          fontSize: 16,
        }}
      />
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: Boolean(selected) }}
      onPress={onPress}
      style={{
        borderRadius: 999,
        borderWidth: 1,
        borderColor: selected ? colors.marigold : colors.line,
        backgroundColor: selected ? colors.marigold : "transparent",
        paddingHorizontal: 14,
        height: 44,
        justifyContent: "center",
        alignSelf: "flex-start",
      }}>
      <Text maxFontSizeMultiplier={1.6} style={{ fontFamily: fonts.bodyMedium, color: selected ? colors.onAccent : colors.cream, fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function Banner({ title, body }: { title: string; body: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ backgroundColor: colors.raised, borderRadius: 18, padding: 16, gap: 6 }}>
      <Text maxFontSizeMultiplier={1.6} style={{ fontFamily: fonts.bodyBold, color: colors.cream, fontSize: 16 }}>{title}</Text>
      <Text maxFontSizeMultiplier={2} style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 14, lineHeight: 20 }}>{body}</Text>
    </View>
  );
}
