import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { View } from "react-native";
import { api } from "@/api";
import { useSession } from "@/session";
import { Body, Button, Display, Muted, Screen } from "@/ui";
import { useTheme } from "@/theme/Theme";

export default function Celebrate() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token, profile } = useSession();
  const query = useQuery({ queryKey: ["matches", token], enabled: Boolean(token), queryFn: () => api.matches(token!) });
  const match = query.data?.find((item) => item.id === id);
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: "center", gap: 16 }}>
        <Muted>IT'S A MATCH</Muted>
        <Display>
          {profile?.vibeTag ?? "You"} × {match?.other.vibeTag ?? match?.other.displayName ?? "them"}
        </Display>
        <Body>You both said yes. The longer reading is unlocked, and neither of you has to perform a perfect opener.</Body>
        <View style={{ backgroundColor: colors.raised, borderRadius: 24, padding: 18 }}>
          <Body>{match ? `${match.other.displayName} is waiting.` : "Opening the match…"}</Body>
        </View>
        <Button label="Say hello" onPress={() => router.replace({ pathname: "/chat/[id]", params: { id: String(id) } })} />
        <Button label="Why you matched" tone="ghost" onPress={() => router.push({ pathname: "/why/[id]", params: { id: String(id) } })} />
      </View>
    </Screen>
  );
}
