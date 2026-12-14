import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Banner, Body, Button, Display, Muted, Screen } from "@/ui";
import { fonts } from "@/theme/tokens";
import { useTheme } from "@/theme/Theme";

export default function Why() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useSession();
  const [vedic, setVedic] = useState(false);
  const query = useQuery({ queryKey: ["why", id], enabled: Boolean(token && id), queryFn: () => api.why(token!, String(id)) });
  const data = query.data;
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 28 }}>
        <Muted>WHY YOU MATCHED</Muted>
        {query.isLoading ? <Muted>Reading the two of you…</Muted> : null}
        {query.isError ? <Banner title="The reading didn't load" body={query.error instanceof ApiError ? query.error.message : "Try again."} /> : null}
        {data ? (
          <>
            <Display>{data.cosmic}% Cosmic Match</Display>
            <Muted>
              {data.total} of {data.max}
            </Muted>
            <Body>{data.headline}</Body>
            {data.watchout ? <Muted>{data.watchout}</Muted> : null}
            {data.kootas.map((row) => (
              <View key={row.key} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                <Body>{vedic ? row.vedic : row.label}</Body>
                <Body style={{ fontFamily: fonts.bodyBold }}>
                  {row.pointsLabel}/{row.max}
                  {row.cancelled ? " · eased" : ""}
                </Body>
              </View>
            ))}
            <Muted>
              You: {data.you.vibeTag}
              {data.you.nakshatra ? ` (${data.you.nakshatra}, Moon in ${data.you.rashi})` : ""}
            </Muted>
            <Muted>
              Them: {data.them.vibeTag}
              {data.them.nakshatra ? ` (${data.them.nakshatra}, Moon in ${data.them.rashi})` : ""}
            </Muted>
            {data.manglikLine ? <Body>{data.manglikLine}</Body> : null}
            {data.cancellations.map((line) => (
              <Muted key={line}>{line}</Muted>
            ))}
            <Body>{data.howItWorks}</Body>
            <Button label={vedic ? "Plain words" : "Show traditional names"} tone="ghost" onPress={() => setVedic((value) => !value)} />
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
