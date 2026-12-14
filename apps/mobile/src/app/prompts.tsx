import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Button, Display, Field, Muted, Screen } from "@/ui";

const library = [
  ["sunday", "My ideal Sunday is"],
  ["green", "A green flag I look for"],
  ["vibe", "My vibe tag is accurate because"],
] as const;

export default function Prompts() {
  const { token, refreshProfile } = useSession();
  const [answers, setAnswers] = useState(["", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!token) return;
    setBusy(true);
    setError(null);
    try {
      await api.prompts(
        token,
        library.map(([key], index) => ({ key, answer: answers[index] ?? "" })),
      );
      await refreshProfile();
      router.replace("/lifestyle");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Add a little more to each answer.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 14, paddingTop: 12 }}>
        <Display>Three prompts</Display>
        {library.map(([key, label], index) => (
          <Field
            key={key}
            label={label}
            value={answers[index] ?? ""}
            onChangeText={(value) => setAnswers((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)))}
          />
        ))}
        {error ? <Muted>{error}</Muted> : null}
        <Button label="Continue" busy={busy} onPress={() => void submit()} />
      </View>
    </Screen>
  );
}
