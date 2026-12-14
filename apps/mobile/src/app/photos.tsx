import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Image } from "expo-image";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Body, Button, Display, Muted, Screen } from "@/ui";

export default function Photos() {
  const { token, profile, refreshProfile } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const count = profile?.photos.length ?? 0;

  async function add() {
    if (!token) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError("Photo access is needed to build your profile.");
      return;
    }
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    if (picked.canceled || !picked.assets[0]) return;
    const asset = picked.assets[0];
    setBusy(true);
    setError(null);
    try {
      await api.upload(token, "/v1/me/photos", { uri: asset.uri, name: "photo.jpg", type: asset.mimeType ?? "image/jpeg" });
      await refreshProfile();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "That photo didn't upload.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 16, paddingTop: 12 }}>
        <Display>Three photos, minimum</Display>
        <Body>Face visible. No group shot first. Up to six.</Body>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {profile?.photos.map((photo) => (
            <Image key={photo.id} source={{ uri: photo.url }} style={{ width: 104, height: 136, borderRadius: 16 }} />
          ))}
        </View>
        <Muted>{count} of 6</Muted>
        {error ? <Muted>{error}</Muted> : null}
        <Button label="Add a photo" tone="ghost" busy={busy} disabled={count >= 6} onPress={() => void add()} />
        <Button label="Continue" disabled={count < 3} onPress={() => router.replace("/selfie")} />
      </View>
    </Screen>
  );
}
