import { useQuery } from "@tanstack/react-query";
import { View } from "react-native";
import { api } from "@/api";
import { Dock } from "@/dock";
import { useSession } from "@/session";
import { Banner, Body, Display, Muted, Screen } from "@/ui";

export default function Likes() {
  const { token } = useSession();
  const query = useQuery({ queryKey: ["likes", token], enabled: Boolean(token), queryFn: () => api.likes(token!) });
  return (
    <Screen>
      <View style={{ flex: 1, gap: 12 }}>
        <Display style={{ fontSize: 32 }}>Likes</Display>
        {query.isLoading ? <Muted>Checking who liked you…</Muted> : null}
        {query.data?.locked ? <Banner title={`${query.data.count} people liked you`} body="Seeing who is a Plus feature. The daily picks and the reasons stay free." /> : null}
        {query.data && !query.data.locked && query.data.people.length === 0 ? <Banner title="No new likes" body="When someone likes you, they'll show up here." /> : null}
        {query.data?.people.map((person) => (
          <View key={person.id}>
            <Body>{person.displayName}</Body>
            {person.headline ? <Muted>{person.headline}</Muted> : null}
          </View>
        ))}
        <Dock current="likes" />
      </View>
    </Screen>
  );
}
