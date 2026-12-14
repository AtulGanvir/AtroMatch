import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Body, Button, Chip, Display, Field, Muted, Screen } from "@/ui";
import { useTheme } from "@/theme/Theme";

export default function Chat() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useSession();
  const client = useQueryClient();
  const messages = useQuery({ queryKey: ["messages", id], enabled: Boolean(token && id), queryFn: () => api.messages(token!, String(id)) });
  const openers = useQuery({ queryKey: ["openers", id], enabled: Boolean(token && id), queryFn: () => api.icebreakers(token!, String(id)) });
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function send(body: string) {
    if (!token || !id || !body.trim()) return;
    setError(null);
    try {
      await api.send(token, String(id), body.trim());
      setText("");
      await client.invalidateQueries({ queryKey: ["messages", id] });
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "That didn't send.");
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 10 }}>
        <Display style={{ fontSize: 28 }}>Chat</Display>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Button label="Why you matched" tone="ghost" onPress={() => router.push({ pathname: "/why/[id]", params: { id: String(id) } })} />
          <Button label="Star Duo" tone="ghost" onPress={() => router.push({ pathname: "/story/[id]", params: { id: String(id) } })} />
          <Button label="Date ideas" tone="ghost" onPress={() => router.push({ pathname: "/dates/[id]", params: { id: String(id) } })} />
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
          {messages.isLoading ? <Muted>Loading the thread…</Muted> : null}
          {messages.data?.length === 0 ? <Muted>No messages yet. An opener is a suggestion, never sent for you.</Muted> : null}
          {messages.data?.map((message) => (
            <View key={message.id} style={{ alignSelf: message.mine ? "flex-end" : "flex-start", backgroundColor: message.mine ? colors.marigold : colors.raised, borderRadius: 18, padding: 12, maxWidth: "85%" }}>
              <Body style={{ color: message.mine ? colors.midnight : colors.cream }}>{message.body}</Body>
            </View>
          ))}
        </ScrollView>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "flex-start" }}>
          {openers.data?.map((line) => (
            <Chip key={line} label={line.length > 36 ? `${line.slice(0, 36)}…` : line} onPress={() => void send(line)} />
          ))}
        </View>
        {error ? <Muted>{error}</Muted> : null}
        <Field label="Message" value={text} onChangeText={setText} placeholder="Say something true" />
        <Button label="Send" onPress={() => void send(text)} />
      </View>
    </Screen>
  );
}
