import { router } from "expo-router";
import { View } from "react-native";
import app from "../../../../config/app.json";
import { Body, Button, Display, Muted, Screen } from "@/ui";
import { useTheme } from "@/theme/Theme";

const cards = [
  { title: "Photos first", body: "You see a person, not a chart. The score stays a quiet line underneath." },
  { title: "A cosmic match", body: "A plain-language percentage, with the longer reading one tap away." },
  { title: "Safe by design", body: "A live selfie before anyone sees you. You decide who messages first." },
];

export default function Welcome() {
  const { colors } = useTheme();
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: "flex-end", gap: 28, paddingBottom: 12 }}>
        <View style={{ gap: 10 }}>
          <Muted>{app.appName.toUpperCase()}</Muted>
          <Display>Dating, with a little help from the stars.</Display>
        </View>
        <View style={{ gap: 12 }}>
          {cards.map((card) => (
            <View key={card.title} style={{ backgroundColor: colors.raised, borderRadius: 20, padding: 16, gap: 4 }}>
              <Body style={{ fontFamily: "Inter_600SemiBold" }}>{card.title}</Body>
              <Muted>{card.body}</Muted>
            </View>
          ))}
        </View>
        <Button label="Continue with phone" onPress={() => router.push("/phone")} />
      </View>
    </Screen>
  );
}
