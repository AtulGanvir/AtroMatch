import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api } from "@/api";
import { useSession } from "@/session";
import { Button, Display, Field, Screen } from "@/ui";

export default function Lifestyle() {
  const { token, refreshProfile } = useSession();
  const [work, setWork] = useState("");
  const [languages, setLanguages] = useState("English");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!token) return;
    setBusy(true);
    await api.lifestyle(token, { work, languages: languages.split(",").map((item) => item.trim()).filter(Boolean), diet: "vegetarian" });
    await refreshProfile();
    setBusy(false);
    router.replace("/preferences");
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 16, paddingTop: 12 }}>
        <Display>How you live</Display>
        <Field label="Work" value={work} onChangeText={setWork} placeholder="Designer" />
        <Field label="Languages" value={languages} onChangeText={setLanguages} placeholder="English, Kannada" />
        <Button label="Continue" busy={busy} onPress={() => void submit()} />
      </View>
    </Screen>
  );
}
