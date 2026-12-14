import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Body, Button, Display, Muted, Screen } from "@/ui";

export default function Selfie() {
  const { token, refreshProfile } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function take() {
    if (!token) return;
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    const result = permission.granted
      ? await ImagePicker.launchCameraAsync({ quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    setBusy(true);
    setError(null);
    try {
      await api.upload(token, "/v1/me/verification", { uri: asset.uri, name: "selfie.jpg", type: asset.mimeType ?? "image/jpeg" });
      await refreshProfile();
      router.replace("/prompts");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "The selfie check didn't pass.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: "center", gap: 16 }}>
        <Display>A live selfie</Display>
        <Body>Required before you appear in anyone's picks. It earns your verified badge and is not kept as a profile photo.</Body>
        {error ? <Muted>{error}</Muted> : null}
        <Button label="Take selfie" busy={busy} onPress={() => void take()} />
      </View>
    </Screen>
  );
}
