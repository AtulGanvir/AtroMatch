import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { api, ApiError } from "@/api";
import { haptic } from "@/app/picks";
import { useSession } from "@/session";
import { Body, Button, Display, Field, Muted, Screen } from "@/ui";
import { fonts } from "@/theme/tokens";
import { useTheme } from "@/theme/Theme";

export default function CardScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useSession();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["picks", token], enabled: Boolean(token), queryFn: () => api.picks(token!) });
  const card = query.data?.cards.find((item) => item.id === id);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function like() {
    if (!token || !id) return;
    setBusy(true);
    setError(null);
    try {
      const result = await api.like(token, id, note || undefined);
      await haptic(result.matched ? "match" : "like");
      await client.invalidateQueries({ queryKey: ["picks", token] });
      if (result.matched && result.matchId) router.replace({ pathname: "/celebrate/[id]", params: { id: result.matchId } });
      else router.back();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "The like didn't send.");
    } finally {
      setBusy(false);
    }
  }

  async function pass() {
    if (!token || !id) return;
    await api.pass(token, id);
    await haptic("pass");
    await client.invalidateQueries({ queryKey: ["picks", token] });
    router.back();
  }

  if (!card) {
    return (
      <Screen>
        <Muted>{query.isLoading ? "Opening the profile…" : "That pick is no longer in today's set."}</Muted>
        <Button label="Back to picks" onPress={() => router.replace("/picks")} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 24 }}>
        {card.photos.map((photo) => (
          <Image key={photo.id} source={{ uri: photo.url }} style={{ width: "100%", height: 440, borderRadius: 28 }} contentFit="cover" />
        ))}
        <Display>
          {card.displayName}, {card.ageYears}
        </Display>
        <Muted>
          {card.distanceKm} km · {card.cityLabel ?? "Nearby"}
          {card.verified ? " · Verified" : ""}
        </Muted>
        {card.vibeTag ? <Body style={{ color: colors.marigold }}>{card.vibeTag}</Body> : null}
        {card.cosmic != null ? (
          <Body style={{ fontFamily: fonts.displaySoft, fontSize: 28 }}>{card.cosmic}% Cosmic Match</Body>
        ) : (
          <Muted>Stars are off for you. This is just a person you might like.</Muted>
        )}
        {card.headline ? <Body>{card.headline}</Body> : null}
        {card.prompts.map((prompt) => (
          <View key={prompt.id} style={{ backgroundColor: colors.raised, borderRadius: 20, padding: 16, gap: 6 }}>
            <Muted>{prompt.prompt}</Muted>
            <Body>{prompt.answer}</Body>
          </View>
        ))}
        <Muted>
          {[card.heightCm ? `${card.heightCm} cm` : null, card.work, card.diet].filter(Boolean).join(" · ")}
        </Muted>
        <Field label="A note, if you want" value={note} onChangeText={setNote} placeholder="Your Sunday sounds like mine" />
        {error ? <Muted>{error}</Muted> : null}
        <Button label="Like" busy={busy} onPress={() => void like()} />
        <Button label="Pass" tone="ghost" onPress={() => void pass()} />
      </ScrollView>
    </Screen>
  );
}
