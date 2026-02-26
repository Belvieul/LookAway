import { Redirect } from "expo-router";
import { useApp } from "@/context/AppContext";
import { View, ActivityIndicator } from "react-native";
import { Colors } from "@/constants/colors";

export default function Index() {
  const { profile, isLoading } = useApp();

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.navy, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={Colors.gold} />
      </View>
    );
  }

  if (!profile || !profile.onboardingComplete) {
    return <Redirect href="/onboarding/welcome" />;
  }

  return <Redirect href="/(tabs)" />;
}
