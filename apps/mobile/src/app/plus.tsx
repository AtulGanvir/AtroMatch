import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { View } from "react-native";
import { api, ApiError } from "@/api";
import { useSession } from "@/session";
import { Banner, Body, Button, Display, Muted, Screen } from "@/ui";
import { useTheme } from "@/theme/Theme";

export default function Plus() {
  const { colors } = useTheme();
  const { token } = useSession();
  const query = useQuery({ queryKey: ["plans", token], enabled: Boolean(token), queryFn: () => api.plans(token!) });
  const [note, setNote] = useState<string | null>(null);

  async function buy(planId: string) {
    if (!token) return;
    try {
      const result = await api.checkout(token, planId);
      setNote(result.status === "active" ? "You're in. This environment used the local payment provider." : "The order is waiting on the payment provider.");
    } catch (caught) {
      setNote(caught instanceof ApiError ? caught.message : "Checkout didn't start.");
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: 12, paddingTop: 8 }}>
        <Display>Plus</Display>
        <Body>Daily picks, reasons, chat and safety stay free. Plus adds who liked you and a few extras.</Body>
        {query.data && !query.data.enabled ? <Banner title="Not on sale yet" body="Paid plans turn on after a city has enough people. You can still look." /> : null}
        {query.data?.plans.map((plan) => (
          <View key={plan.id} style={{ backgroundColor: colors.raised, borderRadius: 20, padding: 16, gap: 8 }}>
            <Body>
              {plan.name} · ₹{plan.amountInr}
            </Body>
            <Muted>{plan.detail}</Muted>
            <Button label="Continue" tone="ghost" onPress={() => void buy(plan.id)} />
          </View>
        ))}
        {note ? <Muted>{note}</Muted> : null}
      </View>
    </Screen>
  );
}
