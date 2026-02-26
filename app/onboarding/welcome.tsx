import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";

const { width, height } = Dimensions.get("window");

const FadeIn = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 1000, easing: Easing.out(Easing.quad) }));
    translateY.value = withDelay(delay, withTiming(0, { duration: 1000, easing: Easing.out(Easing.quad) }));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
};

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[Colors.navy, Colors.navyMid, '#1A2B3C']}
      style={styles.container}
    >
      <View style={[
        styles.inner,
        {
          paddingTop: Platform.OS === "web" ? 67 : insets.top,
          paddingBottom: Platform.OS === "web" ? 34 : insets.bottom,
        }
      ]}>
        <View style={styles.topSection}>
          <FadeIn delay={200}>
            <View style={styles.ornamentRow}>
              <View style={styles.ornamentLine} />
              <Text style={styles.ornamentSymbol}>❦</Text>
              <View style={styles.ornamentLine} />
            </View>
          </FadeIn>

          <FadeIn delay={500}>
            <Text style={styles.title}>The Expensive{"\n"}Book</Text>
          </FadeIn>

          <FadeIn delay={800}>
            <Text style={styles.subtitle}>90-Day Gentleman's Transformation</Text>
          </FadeIn>

          <FadeIn delay={1100}>
            <View style={styles.divider} />
          </FadeIn>

          <FadeIn delay={1400}>
            <Text style={styles.body}>
              You are about to begin a 90-day journey toward becoming the man you were meant to be: attractive, luxurious, gentleman-like, charismatic, and intelligent.
            </Text>
          </FadeIn>

          <FadeIn delay={1700}>
            <Text style={styles.body}>
              This is not about pretending.
            </Text>
          </FadeIn>

          <FadeIn delay={2000}>
            <Text style={styles.bodyEmphasis}>This is about becoming.</Text>
          </FadeIn>
        </View>

        <FadeIn delay={2500}>
          <View style={styles.bottomSection}>
            <View style={styles.divider} />
            <Pressable
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => router.push("/onboarding/name")}
            >
              <Text style={styles.buttonText}>Begin</Text>
            </Pressable>
          </View>
        </FadeIn>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 40,
    justifyContent: "space-between",
  },
  topSection: {
    flex: 1,
    justifyContent: "center",
    gap: 20,
  },
  ornamentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  ornamentLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.6,
  },
  ornamentSymbol: {
    color: Colors.gold,
    fontSize: 20,
    fontFamily: "CormorantGaramond_400Regular",
  },
  title: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 52,
    color: Colors.softWhite,
    lineHeight: 60,
    letterSpacing: 1,
  },
  subtitle: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.4,
  },
  body: {
    fontFamily: "Lora_400Regular",
    fontSize: 16,
    color: Colors.textLight,
    lineHeight: 26,
  },
  bodyEmphasis: {
    fontFamily: "CormorantGaramond_400Regular_Italic",
    fontSize: 22,
    color: Colors.gold,
    lineHeight: 30,
  },
  bottomSection: {
    gap: 24,
    paddingBottom: 8,
  },
  button: {
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingVertical: 16,
    alignItems: "center",
    backgroundColor: "transparent",
  },
  buttonPressed: {
    backgroundColor: "rgba(180, 154, 103, 0.15)",
  },
  buttonText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 13,
    color: Colors.gold,
    letterSpacing: 4,
    textTransform: "uppercase",
  },
});
