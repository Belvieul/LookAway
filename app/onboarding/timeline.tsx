import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { Feather } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import type { WhyReason } from "@/context/AppContext";

export default function TimelineScreen() {
  const insets = useSafeAreaInsets();
  const { saveProfile } = useApp();
  const params = useLocalSearchParams<{
    name: string;
    whyReasons: string;
    customWhy: string;
    pillarScores: string;
  }>();

  const [hasEvent, setHasEvent] = useState<boolean | null>(null);
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [saving, setSaving] = useState(false);

  const handleBegin = async () => {
    if (hasEvent === null) return;
    if (hasEvent && (!eventName.trim() || !eventDate.trim())) return;
    setSaving(true);

    const whyReasons: WhyReason[] = params.whyReasons ? JSON.parse(params.whyReasons) : [];
    const pillarScores = params.pillarScores ? JSON.parse(params.pillarScores) : {};

    await saveProfile({
      name: params.name || "Gentleman",
      whyReasons,
      customWhy: params.customWhy,
      pillarScores,
      hasEvent: !!hasEvent,
      eventName: hasEvent ? eventName.trim() : undefined,
      eventDate: hasEvent ? eventDate.trim() : undefined,
      startDate: new Date().toISOString().split("T")[0],
      onboardingComplete: true,
    });

    router.replace("/(tabs)");
  };

  const canContinue = hasEvent !== null && (!hasEvent || (eventName.trim() && eventDate.trim()));

  return (
    <LinearGradient colors={[Colors.navy, Colors.navyMid]} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={[
          styles.inner,
          {
            paddingTop: Platform.OS === "web" ? 67 + 20 : insets.top + 20,
            paddingBottom: Platform.OS === "web" ? 34 : insets.bottom,
          }
        ]}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Feather name="arrow-left" size={20} color={Colors.gold} />
          </Pressable>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={styles.stepIndicator}>
              <View style={styles.stepDot} />
              <View style={styles.stepDot} />
              <View style={styles.stepDot} />
              <View style={[styles.stepDot, styles.stepDotActive]} />
            </View>

            <Text style={styles.label}>Your Timeline</Text>
            <Text style={styles.title}>Is there an{"\n"}event ahead?</Text>
            <View style={styles.divider} />
            <Text style={styles.body}>
              A deadline sharpens focus. If you have an event — a gala, a meeting, a ceremony — name it and own it.
            </Text>

            <View style={styles.options}>
              <Pressable
                style={[styles.option, hasEvent === true && styles.optionSelected]}
                onPress={() => setHasEvent(true)}
              >
                <View style={[styles.radio, hasEvent === true && styles.radioSelected]}>
                  {hasEvent === true && <View style={styles.radioDot} />}
                </View>
                <View style={styles.optionContent}>
                  <Text style={[styles.optionTitle, hasEvent === true && styles.optionTitleSelected]}>
                    Yes, I have an event
                  </Text>
                  <Text style={styles.optionSub}>Name it. Set the date. Train toward it.</Text>
                </View>
              </Pressable>

              <Pressable
                style={[styles.option, hasEvent === false && styles.optionSelected]}
                onPress={() => setHasEvent(false)}
              >
                <View style={[styles.radio, hasEvent === false && styles.radioSelected]}>
                  {hasEvent === false && <View style={styles.radioDot} />}
                </View>
                <View style={styles.optionContent}>
                  <Text style={[styles.optionTitle, hasEvent === false && styles.optionTitleSelected]}>
                    No, standard 90-day journey
                  </Text>
                  <Text style={styles.optionSub}>The journey itself is the destination.</Text>
                </View>
              </Pressable>
            </View>

            {hasEvent && (
              <View style={styles.eventFields}>
                <TextInput
                  style={styles.input}
                  placeholder="Event name (e.g., The Ambassador's Dinner)"
                  placeholderTextColor={Colors.textMuted}
                  value={eventName}
                  onChangeText={setEventName}
                  autoCapitalize="words"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Date (DD/MM/YYYY)"
                  placeholderTextColor={Colors.textMuted}
                  value={eventDate}
                  onChangeText={setEventDate}
                  keyboardType="numeric"
                />
              </View>
            )}

            <View style={styles.footer}>
              <View style={styles.quoteContainer}>
                <Text style={styles.quote}>
                  "Your future self is counting on you. Begin today."
                </Text>
              </View>
              <View style={styles.divider} />
              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  !canContinue && styles.buttonDisabled,
                  pressed && canContinue && styles.buttonPressed,
                ]}
                onPress={handleBegin}
                disabled={!canContinue || saving}
              >
                <Text style={[styles.buttonText, !canContinue && styles.buttonTextDisabled]}>
                  {saving ? "Beginning..." : "Begin Journey"}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 40 },
  backButton: { width: 40, height: 40, justifyContent: "center", marginBottom: 4 },
  scroll: { gap: 20, paddingBottom: 40 },
  stepIndicator: { flexDirection: "row", gap: 8, marginBottom: 8 },
  stepDot: { width: 24, height: 2, backgroundColor: "rgba(180, 154, 103, 0.3)" },
  stepDotActive: { backgroundColor: Colors.gold },
  label: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  title: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 42,
    color: Colors.softWhite,
    lineHeight: 50,
  },
  divider: { height: 1, backgroundColor: Colors.gold, opacity: 0.4 },
  body: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 15,
    color: Colors.textMuted,
    lineHeight: 24,
  },
  options: { gap: 12 },
  option: {
    flexDirection: "row",
    gap: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.25)",
    alignItems: "flex-start",
  },
  optionSelected: {
    borderColor: Colors.gold,
    backgroundColor: "rgba(180, 154, 103, 0.1)",
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.4)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  radioSelected: { borderColor: Colors.gold },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.gold,
  },
  optionContent: { flex: 1, gap: 4 },
  optionTitle: {
    fontFamily: "Lora_400Regular",
    fontSize: 15,
    color: Colors.textLight,
  },
  optionTitleSelected: { color: Colors.gold },
  optionSub: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 13,
    color: Colors.textMuted,
  },
  eventFields: { gap: 12 },
  input: {
    fontFamily: "Lora_400Regular",
    fontSize: 15,
    color: Colors.softWhite,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.4)",
    padding: 14,
  },
  footer: { gap: 20, marginTop: 8 },
  quoteContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderLeftWidth: 2,
    borderLeftColor: Colors.gold,
    paddingLeft: 16,
  },
  quote: {
    fontFamily: "CormorantGaramond_400Regular_Italic",
    fontSize: 18,
    color: Colors.gold,
    lineHeight: 28,
    opacity: 0.8,
  },
  button: {
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonDisabled: { borderColor: "rgba(180, 154, 103, 0.3)" },
  buttonPressed: { backgroundColor: "rgba(180, 154, 103, 0.15)" },
  buttonText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 13,
    color: Colors.gold,
    letterSpacing: 4,
    textTransform: "uppercase",
  },
  buttonTextDisabled: { color: "rgba(180, 154, 103, 0.4)" },
});
