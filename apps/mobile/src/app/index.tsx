import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { destination, useSession } from "@/session";
import { useTheme } from "@/theme/Theme";

export default function Index() {
  const { colors } = useTheme();
  const { ready, token, profile } = useSession();
  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.midnight, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.marigold} />
      </View>
    );
  }
  return <Redirect href={destination(profile, token) as never} />;
}
