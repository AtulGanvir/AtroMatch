import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { Body, Button, Display, Field, Muted, Screen } from "@/ui";

export default function Phone() {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const result = await api.requestOtp(phone);
      router.push({ pathname: "/code", params: { phone, devCode: result.devCode ?? "" } });
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Couldn't send a code.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 18, justifyContent: "center" }}>
        <Display>Your number</Display>
        <Body>We'll text a code. No email, no password.</Body>
        <Field label="Mobile number" value={phone} onChangeText={setPhone} placeholder="98765 43210" keyboardType="phone-pad" />
        {error ? <Muted>{error}</Muted> : null}
        <Button label="Send code" onPress={() => void submit()} busy={busy} disabled={phone.trim().length < 8} />
      </View>
    </Screen>
  );
}
