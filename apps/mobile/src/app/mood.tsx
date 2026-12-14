import { useQuery } from "@tanstack/react-query";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { Dock } from "@/dock";
import { useSession } from "@/session";
import { Banner, Body, Display, Muted, Screen } from "@/ui";
import { useTheme } from "@/theme/Theme";

export default function Mood() {
  const { colors } = useTheme();
  const { token } = useSession();
  const query = useQuery({ queryKey: ["mood", token], enabled: Boolean(token), queryFn: () => api.mood(token!) });
  return (
    <Screen>
      <View style={{ flex: 1, gap: 16 }}>
        <Muted>MOON MOOD</Muted>
        {query.isLoading ? <Muted>Reading today…</Muted> : null}
        {query.isError ? <Banner title="Mood is unavailable" body={query.error instanceof ApiError ? query.error.message : "Try again shortly."} /> : null}
        {query.data ? (
          <View style={{ backgroundColor: colors.raised, borderRadius: 28, padding: 22, gap: 10 }}>
            <Display style={{ fontSize: 32 }}>{query.data.title}</Display>
            <Body>{query.data.body}</Body>
            <Muted>
              Today's vibe around you: {query.data.todayVibe}. {query.data.todayBlurb}
            </Muted>
          </View>
        ) : null}
        <Dock current="mood" />
      </View>
    </Screen>
  );
}
