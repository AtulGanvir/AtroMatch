import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { View } from "react-native";
import { api } from "@/api";
import { useSession } from "@/session";
import { Body, Display, Muted, Screen } from "@/ui";
import { useTheme } from "@/theme/Theme";

export default function Dates() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useSession();
  const query = useQuery({ queryKey: ["dates", id], enabled: Boolean(token && id), queryFn: () => api.dates(token!, String(id)) });
  return (
    <Screen>
      <View style={{ flex: 1, gap: 14, paddingTop: 12 }}>
        <Display>First date ideas</Display>
        <Muted>Three starting points from how the two of you line up. Edit them into something that fits the city.</Muted>
        {query.isLoading ? <Muted>Thinking of places…</Muted> : null}
        {query.data?.ideas.map((idea) => (
          <View key={idea.title} style={{ backgroundColor: colors.raised, borderRadius: 20, padding: 16, gap: 6 }}>
            <Body>{idea.title}</Body>
            <Muted>{idea.why}</Muted>
          </View>
        ))}
      </View>
    </Screen>
  );
}
