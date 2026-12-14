import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { api } from "@/api";
import { Dock } from "@/dock";
import { useSession } from "@/session";
import { Body, Button, Display, Muted, Screen } from "@/ui";

export default function Settings() {
  const { profile, token, signOut } = useSession();
  const [message, setMessage] = useState<string | null>(null);

  async function remove() {
    if (!token) return;
    await api.remove(token);
    await signOut();
    router.replace("/welcome");
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 16 }}>
        <Display style={{ fontSize: 32 }}>{profile?.displayName ?? "You"}</Display>
        {profile?.vibeTag ? <Body>{profile.vibeTag}</Body> : null}
        <Muted>{profile?.vibeBlurb}</Muted>
        <Button label="See your vibe again" tone="ghost" onPress={() => router.push({ pathname: "/vibe", params: { tag: profile?.vibeTag ?? "", blurb: profile?.vibeBlurb ?? "", next: "/settings" } })} />
        <Button label="Plus and boosts" tone="ghost" onPress={() => router.push("/plus")} />
        <Button label="Stars" tone="ghost" onPress={() => router.push("/astrology")} />
        <Button label="Edit profile" tone="ghost" onPress={() => router.push("/edit-profile")} />
        <Button label="Safety centre" tone="ghost" onPress={() => router.push("/safety")} />
        <Button
          label="Sign out"
          tone="ghost"
          onPress={() => {
            void signOut().then(() => router.replace("/welcome"));
          }}
        />
        <Button
          label="Delete account"
          tone="danger"
          onPress={() => {
            void remove().catch(() => setMessage("Couldn't delete just now."));
          }}
        />
        {message ? <Muted>{message}</Muted> : null}
        <Muted>Birth details stay private. Deleting the account purges them.</Muted>
      </ScrollView>
      <Dock current="settings" />
    </Screen>
  );
}
