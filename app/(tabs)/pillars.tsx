import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { PILLARS } from "@/constants/content";

const PILLAR_COLORS: Record<string, string[]> = {
  attractiveness: [Colors.navy, Colors.navyMid],
  luxurious: [Colors.burgundy, Colors.burgundyLight],
  gentleman: ['#243548', Colors.navyLight],
  charisma: ['#8B6914', Colors.goldDark],
  intelligence: [Colors.navy, '#1F3350'],
};

export default function PillarsScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useApp();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Platform.OS === "web" ? 67 : insets.top,
            paddingBottom: Platform.OS === "web" ? 34 + 80 : 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={styles.header}>
          <Text style={styles.headerLabel}>Your Foundation</Text>
          <Text style={styles.headerTitle}>Five Pillars</Text>
          <View style={styles.headerDivider} />
          <Text style={styles.headerBody}>
            Each pillar is a domain of mastery. Tap any pillar to explore its content, lessons, and daily practice.
          </Text>
        </LinearGradient>

        <View style={styles.pillarsContainer}>
          {PILLARS.map((pillar, index) => {
            const score = profile?.pillarScores?.[pillar.id] ?? 5;
            const pct = (score / 10) * 100;
            const gradColors = PILLAR_COLORS[pillar.id] || [Colors.navy, Colors.navyMid];

            return (
              <Pressable
                key={pillar.id}
                style={({ pressed }) => [styles.pillarCard, pressed && styles.pillarCardPressed]}
                onPress={() => router.push(`/pillar/${pillar.id}`)}
              >
                <LinearGradient colors={gradColors as any} style={styles.pillarGradient}>
                  <View style={styles.pillarTop}>
                    <View>
                      <Text style={styles.pillarNumber}>0{index + 1}</Text>
                      <Text style={styles.pillarTitle}>{pillar.title}</Text>
                      <Text style={styles.pillarSubtitle}>{pillar.subtitle}</Text>
                    </View>
                    <View style={styles.pillarScoreBadge}>
                      <Text style={styles.pillarScoreText}>{score}</Text>
                      <Text style={styles.pillarScoreMax}>/10</Text>
                    </View>
                  </View>

                  <View style={styles.pillarDivider} />

                  <Text style={styles.pillarDesc} numberOfLines={2}>
                    {pillar.description}
                  </Text>

                  <View style={styles.pillarBottom}>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
                    </View>
                    <View style={styles.pillarFooter}>
                      <Text style={styles.sectionCount}>
                        {pillar.sections.length} sections
                      </Text>
                      <View style={styles.arrowContainer}>
                        <Ionicons name="arrow-forward" size={14} color={Colors.gold} />
                      </View>
                    </View>
                  </View>
                </LinearGradient>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.ornamentRow}>
          <View style={styles.ornamentLine} />
          <Text style={styles.ornamentSymbol}>❦</Text>
          <View style={styles.ornamentLine} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.cream },
  scrollContent: { gap: 0 },

  header: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    paddingTop: 16,
    gap: 12,
  },
  headerLabel: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  headerTitle: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 40,
    color: Colors.softWhite,
    lineHeight: 46,
  },
  headerDivider: {
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.4,
  },
  headerBody: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 22,
  },

  pillarsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },
  pillarCard: {
    overflow: "hidden",
  },
  pillarCardPressed: {
    opacity: 0.9,
  },
  pillarGradient: {
    padding: 22,
    gap: 14,
  },
  pillarTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  pillarNumber: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 2,
    marginBottom: 4,
  },
  pillarTitle: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 28,
    color: Colors.softWhite,
    lineHeight: 32,
  },
  pillarSubtitle: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginTop: 4,
  },
  pillarScoreBadge: {
    flexDirection: "row",
    alignItems: "baseline",
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pillarScoreText: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 24,
    color: Colors.gold,
  },
  pillarScoreMax: {
    fontFamily: "CormorantGaramond_400Regular",
    fontSize: 14,
    color: "rgba(180, 154, 103, 0.6)",
  },
  pillarDivider: {
    height: 1,
    backgroundColor: "rgba(180, 154, 103, 0.3)",
  },
  pillarDesc: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 20,
  },
  pillarBottom: { gap: 10 },
  progressTrack: {
    height: 2,
    backgroundColor: "rgba(180, 154, 103, 0.2)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.gold,
  },
  pillarFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionCount: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: "rgba(180, 154, 103, 0.6)",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  arrowContainer: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },

  ornamentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 40,
    marginTop: 24,
    marginBottom: 8,
  },
  ornamentLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.3,
  },
  ornamentSymbol: {
    color: Colors.gold,
    fontSize: 18,
    opacity: 0.5,
    fontFamily: "CormorantGaramond_400Regular",
  },
});
