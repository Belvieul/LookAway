import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { Feather } from "@expo/vector-icons";

const PILLARS = [
  {
    id: "attractiveness",
    title: "Attractiveness",
    description: "Grooming, posture, style, physical presence",
  },
  {
    id: "luxurious",
    title: "Luxurious",
    description: "Refined tastes, understated elegance, cultural knowledge",
  },
  {
    id: "gentleman",
    title: "Gentleman-Like",
    description: "Manners, etiquette, grace under pressure",
  },
  {
    id: "charisma",
    title: "Charisma",
    description: "Conversation, storytelling, making others feel valued",
  },
  {
    id: "intelligence",
    title: "Intelligence",
    description: "Curiosity, reading, critical thinking",
  },
];

function ScoreSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.scoreRow}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
        <Pressable
          key={n}
          style={[styles.scoreBtn, value === n && styles.scoreBtnActive]}
          onPress={() => onChange(n)}
        >
          <Text style={[styles.scoreBtnText, value === n && styles.scoreBtnTextActive]}>
            {n}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function AssessmentScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    name: string;
    whyReasons: string;
    customWhy: string;
  }>();

  const [scores, setScores] = useState<Record<string, number>>({
    attractiveness: 5,
    luxurious: 5,
    gentleman: 5,
    charisma: 5,
    intelligence: 5,
  });

  const handleContinue = () => {
    router.push({
      pathname: "/onboarding/timeline",
      params: {
        ...params,
        pillarScores: JSON.stringify(scores),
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
            <View style={styles.stepDot} />
            <View style={[styles.stepDot, styles.stepDotActive]} />
            <View style={styles.stepDot} />
          </View>

          <Text style={styles.label}>Baseline Assessment</Text>
          <Text style={styles.title}>Where do you{"\n"}stand today?</Text>
          <View style={styles.divider} />
          <Text style={styles.body}>
            Honesty here is the starting point of transformation. Rate yourself 1–10 on each pillar.
          </Text>

          <View style={styles.pillars}>
            {PILLARS.map(pillar => (
              <View key={pillar.id} style={styles.pillarCard}>
                <Text style={styles.pillarTitle}>{pillar.title}</Text>
                <Text style={styles.pillarDesc}>{pillar.description}</Text>
                <ScoreSelector
                  value={scores[pillar.id]}
                  onChange={v => setScores(prev => ({ ...prev, [pillar.id]: v }))}
                />
                <View style={styles.scoreLabels}>
                  <Text style={styles.scoreLabel}>Beginner</Text>
                  <Text style={styles.scoreValue}>{scores[pillar.id]}/10</Text>
                  <Text style={styles.scoreLabel}>Expert</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.footer}>
            <View style={styles.divider} />
            <Pressable
              style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
              onPress={handleContinue}
            >
              <Text style={styles.buttonText}>Continue</Text>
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
  pillars: { gap: 20 },
  pillarCard: {
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.25)",
    padding: 16,
    gap: 10,
  },
  pillarTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 20,
    color: Colors.softWhite,
  },
  pillarDesc: {
    fontFamily: "Lora_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 20,
  },
  scoreRow: {
    flexDirection: "row",
    gap: 4,
    flexWrap: "wrap",
  },
  scoreBtn: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreBtnActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  scoreBtnText: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    color: "rgba(180, 154, 103, 0.6)",
  },
  scoreBtnTextActive: {
    color: Colors.navy,
  },
  scoreLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scoreLabel: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  scoreValue: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 18,
    color: Colors.gold,
  },
  footer: { gap: 24, marginTop: 8 },
  button: {
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonPressed: { backgroundColor: "rgba(180, 154, 103, 0.15)" },
  buttonText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 13,
    color: Colors.gold,
    letterSpacing: 4,
    textTransform: "uppercase",
  },
});
