import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Body, Button, Chip, Display, Field, Muted, Screen } from "@/ui";

const weights = [
  ["off", "Off"],
  ["light", "Light"],
  ["balanced", "Balanced"],
  ["stars", "Stars-first"],
] as const;

export default function Preferences() {
  const { token, refreshProfile } = useSession();
  const [weight, setWeight] = useState<(typeof weights)[number][0]>("balanced");
  const [cityQuery, setCityQuery] = useState("Bengaluru");
  const [city, setCity] = useState<{ label: string; latitude: number; longitude: number; timezone: string } | null>(null);
  const [places, setPlaces] = useState<typeof city[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function search() {
    if (!token) return;
    const result = await api.places(token, cityQuery);
    setPlaces(result.places);
  }

  async function submit() {
    if (!token || !city) return;
    setBusy(true);
    setError(null);
    try {
      await api.preferences(token, { astrologyWeight: weight, ageMin: 21, ageMax: 40, maxDistanceKm: 50, city });
      await api.activate(token);
      await refreshProfile();
      router.replace("/picks");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Couldn't finish setup.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 14, paddingTop: 8 }}>
        <Display>How much should the stars matter?</Display>
        <Body>Off is a complete dating app. Stars-first leans on the chart. Balanced is the default.</Body>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {weights.map(([key, label]) => (
            <Chip key={key} label={label} selected={weight === key} onPress={() => setWeight(key)} />
          ))}
        </View>
        <Field label="Where you are now" value={cityQuery} onChangeText={setCityQuery} />
        <Button label="Find city" tone="ghost" onPress={() => void search()} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {places.map((item) => item && <Chip key={item.label} label={item.label} selected={city?.label === item.label} onPress={() => setCity(item)} />)}
        </View>
        {error ? <Muted>{error}</Muted> : null}
        <Button label="See my first picks" busy={busy} disabled={!city} onPress={() => void submit()} />
      </View>
    </Screen>
  );
}
