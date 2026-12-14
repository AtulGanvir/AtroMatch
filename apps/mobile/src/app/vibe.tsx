import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useSession } from "@/session";
import { Body, Button, Display, Muted, Screen } from "@/ui";
import { useTheme } from "@/theme/Theme";

export default function Vibe() {
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ tag?: string; blurb?: string; next?: string }>();
  const { profile } = useSession();
  const tag = params.tag || profile?.vibeTag || "Your vibe";
  const blurb = params.blurb || profile?.vibeBlurb || "A sketch of how you move through the world.";
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShown(true), 240);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: "center", gap: 18 }}>
        <Muted>YOUR VIBE</Muted>
        <Display style={{ opacity: shown ? 1 : 0 }}>{tag}</Display>
        <Body>{blurb}</Body>
        <View style={{ backgroundColor: colors.raised, borderRadius: 24, padding: 18, gap: 8 }}>
          <Muted>This is a personality sketch from your birth moment. It is not a prediction, and you can hide it later.</Muted>
        </View>
        <Button
          label="Continue"
          onPress={() => router.replace((params.next || (profile?.status === "active" ? "/picks" : "/photos")) as never)}
        />
      </View>
    </Screen>
  );
}
