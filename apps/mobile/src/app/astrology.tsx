import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Body, Button, Chip, Display, Muted, Screen } from "@/ui";

const weights = [
  ["off", "Off"],
  ["light", "Light"],
  ["balanced", "Balanced"],
  ["stars", "Stars-first"],
] as const;

export default function AstrologySettings() {
  const { token, profile, refreshProfile } = useSession();
  const [weight, setWeight] = useState<(typeof weights)[number][0]>((profile?.astrologyWeight as (typeof weights)[number][0]) ?? "balanced");
  const [nadi, setNadi] = useState(Boolean(profile?.nadiDealbreaker));
  const [mars, setMars] = useState(Boolean(profile?.manglikOptIn));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save() {
    if (!token) return;
    setError(null);
    try {
      await api.preferences(token, {
        astrologyWeight: weight,
        nadiDealbreaker: nadi,
        manglikOptIn: mars,
        ageMin: profile?.ageMin ?? 21,
        ageMax: profile?.ageMax ?? 40,
        maxDistanceKm: profile?.maxDistanceKm ?? 25,
      });
      await refreshProfile();
      setSaved(true);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Couldn't save.");
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 14, paddingTop: 8 }}>
        <Display>Stars</Display>
        <Body>How much the chart should matter. Off still leaves you a full dating app.</Body>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {weights.map(([key, label]) => (
            <Chip key={key} label={label} selected={weight === key} onPress={() => setWeight(key)} />
          ))}
        </View>
        <Chip label="Long-term harmony must be strong" selected={nadi} onPress={() => setNadi((value) => !value)} />
        <Muted>This is the Nadi check. It stays off until you turn it on.</Muted>
        <Chip label="I care about a Mars-pattern match" selected={mars} onPress={() => setMars((value) => !value)} />
        <Muted>Manglik status is private. It is only compared, and only shown after a match, if you both opt in.</Muted>
        {error ? <Muted>{error}</Muted> : null}
        {saved ? <Muted>Saved.</Muted> : null}
        <Button label="Save" onPress={() => void save()} />
      </View>
    </Screen>
  );
}
