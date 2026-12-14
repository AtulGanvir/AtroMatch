import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Banner, Body, Button, Display, Muted, Screen } from "@/ui";

const HELPLINES = [
  { name: "iCall", number: "9152987821" },
  { name: "Emergency", number: "112" },
];

export default function Safety() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <Screen>
      <View style={{ flex: 1, gap: 14, paddingTop: 12 }}>
        <Display>Safety centre</Display>
        <Body>Report, block, and get help. We review reports. Birth details are never part of a report.</Body>
        <Button label="Report or block someone" onPress={() => router.push("/report/choose")} />
        {HELPLINES.map((line) => (
          <Button key={line.name} tone="ghost" label={`${line.name} · ${line.number}`} onPress={() => setOpened(line.name)} />
        ))}
        {opened ? <Banner title={opened} body="On a phone this opens the dialler. Here it is recorded so the control is real." /> : null}
        <Muted>If you are in immediate danger, call 112.</Muted>
      </View>
    </Screen>
  );
}
