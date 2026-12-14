import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { View } from "react-native";
import { api } from "@/api";
import { useSession } from "@/session";
import { Body, Button, Display, Muted, Screen } from "@/ui";
import { useTheme } from "@/theme/Theme";

export default function Story() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useSession();
  const query = useQuery({ queryKey: ["story", id], enabled: Boolean(token && id), queryFn: () => api.story(token!, String(id)) });
  const [index, setIndex] = useState(0);
  const card = query.data?.cards[index];
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: "center", gap: 16 }}>
        <Muted>STAR DUO</Muted>
        {query.isLoading ? <Muted>Composing the story…</Muted> : null}
        {card ? (
          <View style={{ backgroundColor: colors.raised, borderRadius: 28, padding: 24, gap: 12, minHeight: 280, justifyContent: "flex-end" }}>
            <Muted>{card.kicker}</Muted>
            <Display style={{ fontSize: 32 }}>{card.title}</Display>
            <Body>{card.body}</Body>
          </View>
        ) : null}
        <Button
          label={card && index < (query.data?.cards.length ?? 1) - 1 ? "Next" : "Done"}
          onPress={() => setIndex((value) => Math.min(value + 1, (query.data?.cards.length ?? 1) - 1))}
        />
      </View>
    </Screen>
  );
}
