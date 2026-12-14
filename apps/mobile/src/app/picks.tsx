import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { api, ApiError } from "@/api";
import { Dock } from "@/dock";
import { useSession } from "@/session";
import { Banner, Body, Button, Display, Muted, Screen } from "@/ui";
import app from "../../../../config/app.json";
import { fonts } from "@/theme/tokens";
import { useTheme } from "@/theme/Theme";

export default function Picks() {
  const { colors } = useTheme();
  const { token } = useSession();
  const query = useQuery({
    queryKey: ["picks", token],
    enabled: Boolean(token),
    queryFn: () => api.picks(token!),
  });

  return (
    <Screen>
      <View style={{ flex: 1, gap: 12 }}>
        <Display style={{ fontSize: 32 }}>Today</Display>
        {query.isLoading ? <Muted>Gathering today's picks…</Muted> : null}
        {query.isError ? (
          <Banner title="Picks didn't load" body={query.error instanceof ApiError ? query.error.message : "Pull to try again."} />
        ) : null}
        {query.data && query.data.cards.length === 0 ? <Banner title="A quiet day" body="Fewer people nearby than usual. We'll show more when the pool is stronger, not weaker matches." /> : null}
        <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 12 }}>
          {query.data?.cards.map((card) => (
            <Pressable key={card.id} accessibilityRole="button" accessibilityLabel={`${card.displayName}, ${card.ageYears}`} onPress={() => router.push({ pathname: "/card/[id]", params: { id: card.id } })}>
              <View style={{ borderRadius: 28, overflow: "hidden", backgroundColor: colors.raised, minHeight: 420 }}>
                {card.photos[0] ? <Image source={{ uri: card.photos[0].url }} style={{ width: "100%", height: 420 }} contentFit="cover" /> : <View style={{ height: 420 }} />}
                <LinearGradient colors={["transparent", colors.scrim]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 180 }} />
                <View style={{ position: "absolute", left: 16, right: 16, bottom: 16, gap: 6 }}>
                  <Body style={{ fontFamily: fonts.bodyBold, fontSize: 26 }}>
                    {card.displayName}, {card.ageYears}
                    {card.verified ? "  ·  Verified" : ""}
                  </Body>
                  {card.vibeTag ? <Muted>{card.vibeTag}</Muted> : null}
                  {card.cosmic != null ? <Body style={{ color: colors.marigold }}>{card.cosmic}% {app.scoreName}</Body> : null}
                  {card.headline ? <Muted>{card.headline}</Muted> : null}
                  {card.standout ? <Muted>Standout</Muted> : null}
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
        <Button label="Refresh" tone="ghost" onPress={() => void query.refetch()} />
        <Dock current="picks" />
      </View>
    </Screen>
  );
}

export async function haptic(kind: "like" | "pass" | "match") {
  if (Platform.OS === "web") return;
  if (kind === "match") await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else if (kind === "like") await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  else await Haptics.selectionAsync();
}
