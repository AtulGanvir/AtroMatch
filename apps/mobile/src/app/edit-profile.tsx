import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Button, Display, Field, Muted, Screen } from "@/ui";

export default function EditProfile() {
  const { token, profile, refreshProfile } = useSession();
  const [work, setWork] = useState(profile?.work ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!token) return;
    setBusy(true);
    setError(null);
    try {
      await api.lifestyle(token, { work, languages: profile?.languages ?? [], diet: profile?.diet });
      await refreshProfile();
      setSaved(true);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Couldn't save your profile.");
    } finally {
      setBusy(false);
    }
  }

  if (!profile) {
    return (
      <Screen>
        <Muted>Sign in to edit your profile.</Muted>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 14, paddingTop: 12 }}>
        <Display>Edit profile</Display>
        <Field label="Work" value={work} onChangeText={setWork} />
        <Muted>
          {profile.displayName}, {profile.ageYears}. Photos and prompts stay as they are. Birth details can be corrected once from support.
        </Muted>
        {error ? <Muted>{error}</Muted> : null}
        {saved ? <Muted>Saved.</Muted> : null}
        <Button label="Save" busy={busy} onPress={() => void save()} />
      </View>
    </Screen>
  );
}
