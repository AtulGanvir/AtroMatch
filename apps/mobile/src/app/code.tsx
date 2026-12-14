import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { destination, useSession } from "@/session";
import { Body, Button, Display, Field, Muted, Screen } from "@/ui";

export default function Code() {
  const { phone, devCode } = useLocalSearchParams<{ phone: string; devCode?: string }>();
  const { setSession } = useSession();
  const [code, setCode] = useState(devCode && devCode.length === 6 ? devCode : "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const session = await api.verify(String(phone), code);
      await setSession(session.accessToken, session.refreshToken);
      const profile = await api.me(session.accessToken);
      router.replace(destination(profile, session.accessToken) as never);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "That code didn't work.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 18, justifyContent: "center" }}>
        <Display>Enter the code</Display>
        <Body>Sent to {phone}.</Body>
        {devCode ? <Muted>Development code: {devCode}</Muted> : null}
        <Field label="6-digit code" value={code} onChangeText={setCode} keyboardType="number-pad" />
        {error ? <Muted>{error}</Muted> : null}
        <Button label="Continue" onPress={() => void submit()} busy={busy} disabled={code.length !== 6} />
      </View>
    </Screen>
  );
}
