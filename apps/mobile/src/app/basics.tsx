import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Button, Chip, Display, Field, Muted, Screen } from "@/ui";

const genders = [
  ["woman", "Woman"],
  ["man", "Man"],
  ["nonbinary", "Non-binary"],
] as const;
const shows = [
  ["women", "Women"],
  ["men", "Men"],
  ["everyone", "Everyone"],
] as const;
const intents = [
  ["dating", "Dating"],
  ["serious", "Something serious"],
  ["marriage", "Marriage-minded"],
] as const;

export default function Basics() {
  const { token, refreshProfile } = useSession();
  const [name, setName] = useState("");
  const [bornOn, setBornOn] = useState("");
  const [gender, setGender] = useState<(typeof genders)[number][0]>("woman");
  const [showMe, setShowMe] = useState<(typeof shows)[number][0]>("men");
  const [intent, setIntent] = useState<(typeof intents)[number][0]>("serious");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!token) return;
    setBusy(true);
    setError(null);
    try {
      await api.basics(token, { displayName: name, bornOn, gender, showMe, intent });
      await refreshProfile();
      router.replace("/birth");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Check those details.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 16, paddingTop: 12 }}>
        <Display>The basics</Display>
        <Field label="First name" value={name} onChangeText={setName} placeholder="Ananya" />
        <Field label="Birthday" value={bornOn} onChangeText={setBornOn} placeholder="1998-04-12" />
        <Muted>You must be 18. Your birthday is never shown.</Muted>
        <Row options={genders} value={gender} onChange={setGender} />
        <Row options={shows} value={showMe} onChange={setShowMe} />
        <Row options={intents} value={intent} onChange={setIntent} />
        {error ? <Muted>{error}</Muted> : null}
        <Button label="Continue" busy={busy} disabled={!name.trim() || bornOn.length !== 10} onPress={() => void submit()} />
      </View>
    </Screen>
  );
}

function Row<T extends string>({ options, value, onChange }: { options: ReadonlyArray<readonly [T, string]>; value: T; onChange: (value: T) => void }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {options.map(([key, label]) => (
        <Chip key={key} label={label} selected={value === key} onPress={() => onChange(key)} />
      ))}
    </View>
  );
}
