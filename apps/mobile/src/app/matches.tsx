import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Pressable, ScrollView, View } from "react-native";
import { api, ApiError } from "@/api";
import { Dock } from "@/dock";
import { useSession } from "@/session";
import { Banner, Body, Display, Muted, Screen } from "@/ui";
import { useTheme } from "@/theme/Theme";

export default function Matches() {
  const { colors } = useTheme();
  const { token } = useSession();
  const query = useQuery({ queryKey: ["matches", token], enabled: Boolean(token), queryFn: () => api.matches(token!) });
  return (
    <Screen>
      <View style={{ flex: 1, gap: 12 }}>
        <Display style={{ fontSize: 32 }}>Matches</Display>
        {query.isLoading ? <Muted>Looking up your matches…</Muted> : null}
        {query.isError ? <Banner title="Matches didn't load" body={query.error instanceof ApiError ? query.error.message : "Try again."} /> : null}
        {query.data?.length === 0 ? <Banner title="No matches yet" body="When it's mutual, they'll land here with a reason and a way to say hello." /> : null}
        <ScrollView contentContainerStyle={{ gap: 10 }}>
          {query.data?.map((match) => (
            <Pressable key={match.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/chat/[id]", params: { id: match.id } })} style={{ backgroundColor: colors.raised, borderRadius: 20, padding: 16, gap: 4 }}>
              <Body>
                {match.other.displayName}
                {match.other.vibeTag ? ` · ${match.other.vibeTag}` : ""}
              </Body>
              <Muted>{match.lastMessage?.body ?? "Say the first true thing."}</Muted>
            </Pressable>
          ))}
        </ScrollView>
        <Dock current="matches" />
      </View>
    </Screen>
  );
}
