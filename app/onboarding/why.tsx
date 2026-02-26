import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { Feather } from "@expo/vector-icons";
import type { WhyReason } from "@/context/AppContext";

const WHY_OPTIONS: { id: WhyReason; text: string }[] = [
  { id: "confident", text: "Feel confident in any room" },
  { id: "event", text: "An important event is coming" },
  { id: "respected", text: "To be respected" },
  { id: "family", text: "Family expectations" },
  { id: "attract", text: "Attract the right people" },
  { id: "bestself", text: "Become my best self" },
  { id: "other", text: "Something else" },
];

export default function WhyScreen() {
  const insets = useSafeAreaInsets();
  const { name } = useLocalSearchParams<{ name: string }>();
  const [selected, setSelected] = useState<WhyReason[]>([]);
  const [customWhy, setCustomWhy] = useState("");

  const toggleOption = (id: WhyReason) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  const handleContinue = () => {
    if (selected.length === 0) return;
    router.push({
      pathname: "/onboarding/assessment",
      params: {
        name: name || "",
        whyReasons: JSON.stringify(selected),
        customWhy: customWhy.trim(),
      },
    });
  };

  return (
    <LinearGradient colors={[Colors.navy, Colors.navyMid]} style={styles.container}>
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
            <View style={[styles.stepDot, styles.stepDotActive]} />
            <View style={styles.stepDot} />
            <View style={styles.stepDot} />
          </View>

          <Text style={styles.label}>Your Foundation</Text>
          <Text style={styles.title}>Why are you{"\n"}here?</Text>
          <View style={styles.divider} />
          <Text style={styles.body}>
            A man who knows his reason is harder to discourage. Choose all that apply.
          </Text>

          <View style={styles.options}>
            {WHY_OPTIONS.map(option => {
              const isSelected = selected.includes(option.id);
              return (
                <Pressable
                  key={option.id}
                  style={[styles.option, isSelected && styles.optionSelected]}
                  onPress={() => toggleOption(option.id)}
                >
                  <View style={[styles.optionCheck, isSelected && styles.optionCheckSelected]}>
                    {isSelected && <Feather name="check" size={12} color={Colors.navy} />}
                  </View>
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                    {option.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {selected.includes("other") && (
            <TextInput
              style={styles.input}
              placeholder="Tell me more..."
              placeholderTextColor={Colors.textMuted}
              value={customWhy}
              onChangeText={setCustomWhy}
              multiline
              numberOfLines={3}
            />
          )}

          <View style={styles.footer}>
            <View style={styles.divider} />
            <Pressable
              style={({ pressed }) => [
                styles.button,
                selected.length === 0 && styles.buttonDisabled,
                pressed && selected.length > 0 && styles.buttonPressed,
              ]}
              onPress={handleContinue}
              disabled={selected.length === 0}
            >
              <Text style={[styles.buttonText, selected.length === 0 && styles.buttonTextDisabled]}>
                Continue
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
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
  options: { gap: 10 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.25)",
  },
  optionSelected: {
    borderColor: Colors.gold,
    backgroundColor: "rgba(180, 154, 103, 0.1)",
  },
  optionCheck: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  optionCheckSelected: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  optionText: {
    fontFamily: "Lora_400Regular",
    fontSize: 15,
    color: Colors.textLight,
  },
  optionTextSelected: {
    color: Colors.gold,
  },
  input: {
    fontFamily: "Lora_400Regular",
    fontSize: 15,
    color: Colors.softWhite,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.4)",
    padding: 14,
    minHeight: 80,
    textAlignVertical: "top",
  },
  footer: { gap: 24, marginTop: 8 },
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
