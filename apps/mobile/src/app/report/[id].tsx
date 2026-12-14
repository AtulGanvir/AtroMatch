import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Banner, Body, Button, Chip, Display, Field, Muted, Screen } from "@/ui";

const REASONS = ["Harassment", "Fake profile", "Scam", "Underage", "Something else"];

export default function Report() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useSession();
  const [reason, setReason] = useState(REASONS[0]);
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(alsoBlock: boolean) {
    if (!token || !id || id === "choose") return;
    setBusy(true);
    setError(null);
    try {
      await api.report(token, id, reason);
      if (alsoBlock) await api.block(token, id);
      setDone(true);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "The report didn't send.");
    } finally {
      setBusy(false);
    }
  }

  if (id === "choose") {
    return (
      <Screen>
        <View style={{ gap: 12, paddingTop: 12 }}>
          <Display>Who?</Display>
          <Body>Open a profile or a chat, then use Report. From here you can still reach the safety centre.</Body>
          <Button label="Back to safety" onPress={() => router.replace("/safety")} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 12, paddingTop: 8 }}>
        <Display>Report</Display>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {REASONS.map((item) => (
            <Chip key={item} label={item} selected={reason === item} onPress={() => setReason(item)} />
          ))}
        </View>
        <Field label="Details, optional" value={detail} onChangeText={setDetail} />
        {error ? <Muted>{error}</Muted> : null}
        {done ? <Banner title="Received" body="A person will look at this. You can also block them so they disappear from your picks." /> : null}
        <Button label="Send report" busy={busy} disabled={done} onPress={() => void submit(false)} />
        <Button label="Report and block" tone="danger" busy={busy} disabled={done} onPress={() => void submit(true)} />
      </View>
    </Screen>
  );
}
