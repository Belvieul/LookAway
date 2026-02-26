import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { CALENDAR_PHASES } from "@/constants/content";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

const PHASE_GRADIENTS: [string, string][] = [
  [Colors.navy, Colors.navyMid],
  [Colors.burgundy, Colors.burgundyLight],
  ['#243040', Colors.navyLight],
];

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const { currentDay } = useApp();
  const [expandedWeek, setExpandedWeek] = useState<string | null>(null);

  const currentPhase = currentDay <= 30 ? 1 : currentDay <= 60 ? 2 : 3;
  const currentWeek = Math.ceil(currentDay / 7);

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
          <Text style={styles.headerLabel}>Your Journey</Text>
          <Text style={styles.headerTitle}>90-Day Calendar</Text>
          <View style={styles.headerDivider} />

          {/* Overall progress */}
          <View style={styles.progressSection}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressDay}>Day {currentDay}</Text>
              <Text style={styles.progressOf}>of 90</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressFill, { width: `${(currentDay / 90) * 100}%` as any }]} />
            </View>
            <View style={styles.phaseLabels}>
              <Text style={styles.phaseLabel}>Foundation</Text>
              <Text style={styles.phaseLabel}>Application</Text>
              <Text style={styles.phaseLabel}>Polish</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Current Phase Banner */}
        <View style={styles.currentPhaseBanner}>
          <Ionicons name="flag" size={14} color={Colors.gold} />
          <Text style={styles.currentPhaseText}>
            Phase {currentPhase}: {CALENDAR_PHASES[currentPhase - 1].title} · Week {currentWeek}
          </Text>
        </View>

        {/* Phases */}
        <View style={styles.phasesContainer}>
          {CALENDAR_PHASES.map((phase, pi) => {
            const isCurrentPhase = phase.phase === currentPhase;
            const gradient = PHASE_GRADIENTS[pi];

            return (
              <View key={phase.phase} style={styles.phaseSection}>
                <LinearGradient colors={gradient} style={styles.phaseHeader}>
                  <View style={styles.phaseHeaderTop}>
                    <View>
                      <Text style={styles.phaseNum}>Phase {phase.phase}</Text>
                      <Text style={styles.phaseTitle}>{phase.title}</Text>
                      <Text style={styles.phaseDays}>Days {phase.days}</Text>
                    </View>
                    {isCurrentPhase && (
                      <View style={styles.activeBadge}>
                        <Text style={styles.activeBadgeText}>Active</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.phaseDivider} />
                  <Text style={styles.phaseDesc}>{phase.description}</Text>
                </LinearGradient>

                {/* Weeks */}
                <View style={styles.weeksContainer}>
                  {phase.weeks.map((week) => {
                    const weekId = `${phase.phase}-${week.week}`;
                    const isCurrentWeek = week.week === currentWeek;
                    const isPastWeek = week.week < currentWeek;
                    const isExpanded = expandedWeek === weekId;

                    return (
                      <Pressable
                        key={weekId}
                        style={[
                          styles.weekCard,
                          isCurrentWeek && styles.weekCardCurrent,
                          isPastWeek && styles.weekCardPast,
                        ]}
                        onPress={() => {
                          setExpandedWeek(isExpanded ? null : weekId);
                          Haptics.selectionAsync();
                        }}
                      >
                        <View style={styles.weekHeader}>
                          <View style={styles.weekLeft}>
                            <View style={[styles.weekDot, isCurrentWeek && styles.weekDotCurrent, isPastWeek && styles.weekDotPast]} />
                            <View>
                              <Text style={[styles.weekNum, isCurrentWeek && styles.weekNumCurrent]}>
                                Week {week.week}
                              </Text>
                              <Text style={styles.weekFocus}>{week.focus}</Text>
                            </View>
                          </View>
                          <Feather
                            name={isExpanded ? "chevron-up" : "chevron-down"}
                            size={14}
                            color={isCurrentWeek ? Colors.gold : "rgba(180, 154, 103, 0.5)"}
                          />
                        </View>

                        {isExpanded && (
                          <View style={styles.weekTasks}>
                            <View style={styles.weekTasksDivider} />
                            {week.tasks.map((task, ti) => (
                              <View key={ti} style={styles.weekTask}>
                                <View style={styles.weekTaskDot} />
                                <Text style={styles.weekTaskText}>{task}</Text>
                              </View>
                            ))}
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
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
    paddingBottom: 24,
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
    fontSize: 38,
    color: Colors.softWhite,
    lineHeight: 44,
  },
  headerDivider: { height: 1, backgroundColor: Colors.gold, opacity: 0.4 },

  progressSection: { gap: 8 },
  progressInfo: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  progressDay: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 36,
    color: Colors.gold,
    lineHeight: 40,
  },
  progressOf: {
    fontFamily: "CormorantGaramond_400Regular",
    fontSize: 18,
    color: "rgba(180, 154, 103, 0.6)",
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: "rgba(180, 154, 103, 0.2)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.gold,
  },
  phaseLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  phaseLabel: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 9,
    color: "rgba(180, 154, 103, 0.5)",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  currentPhaseBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.gold,
    backgroundColor: "rgba(180, 154, 103, 0.08)",
  },
  currentPhaseText: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 0.5,
  },

  phasesContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 24,
  },
  phaseSection: { gap: 0 },
  phaseHeader: { padding: 20, gap: 10 },
  phaseHeaderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  phaseNum: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  phaseTitle: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 26,
    color: Colors.softWhite,
    lineHeight: 30,
  },
  phaseDays: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 11,
    color: "rgba(180, 154, 103, 0.6)",
    marginTop: 4,
    letterSpacing: 1,
  },
  activeBadge: {
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  activeBadgeText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 9,
    color: Colors.gold,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  phaseDivider: { height: 1, backgroundColor: "rgba(180, 154, 103, 0.3)" },
  phaseDesc: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 20,
  },

  weeksContainer: { borderWidth: 1, borderTopWidth: 0, borderColor: Colors.cardBorder },
  weekCard: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBorder,
    backgroundColor: Colors.softWhite,
  },
  weekCardCurrent: {
    backgroundColor: "rgba(180, 154, 103, 0.08)",
  },
  weekCardPast: {
    backgroundColor: Colors.creamDark,
  },
  weekHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  weekLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  weekDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(180, 154, 103, 0.3)",
  },
  weekDotCurrent: { backgroundColor: Colors.gold },
  weekDotPast: { backgroundColor: "rgba(180, 154, 103, 0.5)" },
  weekNum: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 11,
    color: "rgba(47, 47, 47, 0.5)",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  weekNumCurrent: { color: Colors.gold },
  weekFocus: {
    fontFamily: "Lora_400Regular",
    fontSize: 13,
    color: Colors.charcoal,
    marginTop: 2,
  },
  weekTasks: { gap: 8 },
  weekTasksDivider: { height: 1, backgroundColor: Colors.cardBorder, marginTop: 10 },
  weekTask: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 4,
  },
  weekTaskDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.gold,
    marginTop: 7,
    flexShrink: 0,
  },
  weekTaskText: {
    fontFamily: "Lora_400Regular",
    fontSize: 13,
    color: "rgba(47, 47, 47, 0.7)",
    lineHeight: 20,
    flex: 1,
  },

  ornamentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 40,
    marginTop: 24,
    marginBottom: 8,
  },
  ornamentLine: { flex: 1, height: 1, backgroundColor: Colors.gold, opacity: 0.3 },
  ornamentSymbol: {
    color: Colors.gold,
    fontSize: 18,
    opacity: 0.5,
    fontFamily: "CormorantGaramond_400Regular",
  },
});
