import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Body, Button, Chip, Display, Field, Muted, Screen } from "@/ui";

const precisions = [
  ["exact", "Exact time"],
  ["morning", "Morning"],
  ["afternoon", "Afternoon"],
  ["evening", "Evening"],
  ["night", "Night"],
  ["unknown", "I don't know"],
] as const;

export default function Birth() {
  const { token, refreshProfile } = useSession();
  const [query, setQuery] = useState("Bengaluru");
  const [places, setPlaces] = useState<Array<{ label: string; latitude: number; longitude: number; timezone: string }>>([]);
  const [place, setPlace] = useState<(typeof places)[number] | null>(null);
  const [precision, setPrecision] = useState<(typeof precisions)[number][0]>("exact");
  const [time, setTime] = useState("09:15");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function search() {
    if (!token) return;
    const result = await api.places(token, query);
    setPlaces(result.places);
  }

  async function submit() {
    if (!token || !place) return;
    setBusy(true);
    setError(null);
    try {
      const profile = await api.birth(token, {
        time: precision === "exact" ? time : null,
        timePrecision: precision,
        latitude: place.latitude,
        longitude: place.longitude,
        timezone: place.timezone,
        placeLabel: place.label,
      });
      await refreshProfile();
      router.replace({ pathname: "/vibe", params: { tag: profile.vibeTag ?? "", blurb: profile.vibeBlurb ?? "", next: "/photos" } });
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "We couldn't read that birth.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 14, paddingTop: 8 }}>
        <Display>Where were you born?</Display>
        <Muted>Never shown on your profile. Used only to read your chart.</Muted>
        <Field label="City" value={query} onChangeText={setQuery} placeholder="Start typing a city" />
        <Button label="Search cities" tone="ghost" onPress={() => void search()} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {places.map((item) => (
            <Chip key={item.label} label={item.label} selected={place?.label === item.label} onPress={() => setPlace(item)} />
          ))}
        </View>
        <Body>What time were you born?</Body>
        <Muted>Your birth certificate usually has it. Most scores only need the day.</Muted>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {precisions.map(([key, label]) => (
            <Chip key={key} label={label} selected={precision === key} onPress={() => setPrecision(key)} />
          ))}
        </View>
        {precision === "exact" ? <Field label="Time" value={time} onChangeText={setTime} placeholder="14:30" /> : null}
        {error ? <Muted>{error}</Muted> : null}
        <Button label="Reveal my vibe" busy={busy} disabled={!place} onPress={() => void submit()} />
      </View>
    </Screen>
  );
}
