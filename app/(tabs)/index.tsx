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
import { Feather, Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { PILLARS, DAILY_TASKS } from "@/constants/content";
import * as Haptics from "expo-haptics";

function GreetingText() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function PillarProgressBar({
  pillar,
  score,
}: {
  pillar: typeof PILLARS[0];
  score: number;
}) {
  const pct = (score / 10) * 100;
  return (
    <Pressable
      style={styles.pillarRow}
      onPress={() => router.push(`/pillar/${pillar.id}`)}
    >
      <View style={styles.pillarInfo}>
        <Text style={styles.pillarName}>{pillar.title}</Text>
        <Text style={styles.pillarScore}>{score}/10</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
      </View>
    </Pressable>
  );
}

function TaskItem({ task, streak }: { task: typeof DAILY_TASKS[0]; streak?: number }) {
  const { todayTasks, toggleTask } = useApp();
  const done = todayTasks[task.id] ?? false;

  const handleToggle = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleTask(task.id);
  };

  return (
    <Pressable style={styles.taskRow} onPress={handleToggle}>
      <View style={[styles.taskCheck, done && styles.taskCheckDone]}>
        {done && <Feather name="check" size={11} color={Colors.navy} />}
      </View>
      <View style={styles.taskInfo}>
        <Text style={[styles.taskLabel, done && styles.taskLabelDone]}>
          {task.label}
        </Text>
        {streak !== undefined && streak > 0 && (
          <View style={styles.streakBadge}>
            <Feather name="zap" size={8} color={Colors.gold} />
            <Text style={styles.streakText}>{streak} day{streak > 1 ? "s" : ""}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, currentDay, daysUntilEvent, currentQuote, todayTasks, habitStreaks } = useApp();

  const completedCount = Object.values(todayTasks).filter(Boolean).length;
  const totalCount = DAILY_TASKS.length;

  const firstName = profile?.name?.split(" ")[0] || "Gentleman";

  const getStreakForTask = (taskId: string) => {
    const streak = habitStreaks[taskId];
    return streak?.currentStreak || 0;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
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
        <LinearGradient
          colors={[Colors.navy, Colors.navyLight]}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{GreetingText()}, {firstName}.</Text>
              <View style={styles.headerMeta}>
                <Text style={styles.dayText}>Day {currentDay} of 90</Text>
                {daysUntilEvent !== null && (
                  <>
                    <Text style={styles.metaDot}>·</Text>
                    <Text style={styles.eventText}>
                      {profile?.eventName
                        ? `${profile.eventName} in ${daysUntilEvent}d`
                        : `Event in ${daysUntilEvent}d`}
                    </Text>
                  </>
                )}
              </View>
            </View>
            <Pressable
              style={styles.journalBtn}
              onPress={() => router.push("/journal/entry")}
            >
              <Feather name="edit-3" size={18} color={Colors.gold} />
            </Pressable>
          </View>

          {/* Day Progress */}
          <View style={styles.dayProgressContainer}>
            <View style={styles.dayProgressTrack}>
              <View
                style={[
                  styles.dayProgressFill,
                  { width: `${(currentDay / 90) * 100}%` as any },
                ]}
              />
            </View>
            <Text style={styles.dayProgressLabel}>{Math.round((currentDay / 90) * 100)}% complete</Text>
          </View>
        </LinearGradient>

        {/* Quote of the Day */}
        <View style={styles.quoteCard}>
          <View style={styles.quoteMark}>
            <Text style={styles.quoteMarkText}>"</Text>
          </View>
          <Text style={styles.quoteText}>{currentQuote.text}</Text>
          <View style={styles.quoteFooter}>
            <View style={styles.quoteDivider} />
            <Text style={styles.quoteAuthor}>{currentQuote.author}</Text>
          </View>
        </View>

        {/* Today's Non-Negotiables */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Non-Negotiables</Text>
            <Text style={styles.sectionCount}>{completedCount}/{totalCount}</Text>
          </View>
          <View style={styles.sectionDivider} />
          <View style={styles.tasksContainer}>
            {DAILY_TASKS.map(task => (
              <TaskItem key={task.id} task={task} />
            ))}
          </View>
        </View>

        {/* Five Pillars */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Five Pillars</Text>
            <Pressable onPress={() => router.push("/(tabs)/pillars")}>
              <Text style={styles.sectionLink}>View all</Text>
            </Pressable>
          </View>
          <View style={styles.sectionDivider} />
          <View style={styles.pillarsContainer}>
            {PILLARS.map(pillar => (
              <PillarProgressBar
                key={pillar.id}
                pillar={pillar}
                score={profile?.pillarScores?.[pillar.id] ?? 5}
              />
            ))}
          </View>
        </View>

        {/* Quick Access */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Access</Text>
          <View style={styles.sectionDivider} />
          <View style={styles.quickGrid}>
            <Pressable
              style={styles.quickCard}
              onPress={() => router.push("/(tabs)/tools")}
            >
              <Ionicons name="mic-outline" size={24} color={Colors.gold} />
              <Text style={styles.quickLabel}>Speech Lab</Text>
            </Pressable>
            <Pressable
              style={styles.quickCard}
              onPress={() => router.push("/(tabs)/tools")}
            >
              <Ionicons name="book-outline" size={24} color={Colors.gold} />
              <Text style={styles.quickLabel}>Story Crafter</Text>
            </Pressable>
            <Pressable
              style={styles.quickCard}
              onPress={() => router.push("/(tabs)/tools")}
            >
              <Ionicons name="reader-outline" size={24} color={Colors.gold} />
              <Text style={styles.quickLabel}>Etiquette</Text>
            </Pressable>
            <Pressable
              style={styles.quickCard}
              onPress={() => router.push("/(tabs)/calendar")}
            >
              <Ionicons name="calendar-outline" size={24} color={Colors.gold} />
              <Text style={styles.quickLabel}>Calendar</Text>
            </Pressable>
          </View>
        </View>

        {/* Ornament footer */}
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
    gap: 16,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 26,
    color: Colors.softWhite,
    lineHeight: 32,
  },
  headerMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  dayText: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 1,
  },
  metaDot: {
    color: "rgba(180, 154, 103, 0.5)",
    fontSize: 12,
  },
  eventText: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 11,
    color: "rgba(180, 154, 103, 0.7)",
    letterSpacing: 0.5,
  },
  journalBtn: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  dayProgressContainer: { gap: 6 },
  dayProgressTrack: {
    height: 2,
    backgroundColor: "rgba(180, 154, 103, 0.2)",
    overflow: "hidden",
  },
  dayProgressFill: {
    height: "100%",
    backgroundColor: Colors.gold,
  },
  dayProgressLabel: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: Colors.textMuted,
    letterSpacing: 1,
    textAlign: "right",
  },

  quoteCard: {
    backgroundColor: Colors.navy,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 24,
    gap: 12,
  },
  quoteMark: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  quoteMarkText: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 22,
    color: Colors.gold,
    lineHeight: 26,
  },
  quoteText: {
    fontFamily: "CormorantGaramond_400Regular_Italic",
    fontSize: 18,
    color: Colors.softWhite,
    lineHeight: 28,
  },
  quoteFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  quoteDivider: {
    width: 24,
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.6,
  },
  quoteAuthor: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  section: {
    marginHorizontal: 20,
    marginTop: 24,
    gap: 0,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 22,
    color: Colors.charcoal,
  },
  sectionCount: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
    color: Colors.gold,
  },
  sectionLink: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  sectionDivider: {
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.3,
    marginBottom: 16,
  },

  tasksContainer: { gap: 4 },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.creamDark,
  },
  taskCheck: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  taskCheckDone: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  taskLabel: {
    fontFamily: "Lora_400Regular",
    fontSize: 15,
    color: Colors.charcoal,
  },
  taskLabelDone: {
    color: "rgba(47, 47, 47, 0.4)",
    textDecorationLine: "line-through",
  },

  pillarsContainer: { gap: 12 },
  pillarRow: { gap: 6 },
  pillarInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  pillarName: {
    fontFamily: "Lora_400Regular",
    fontSize: 14,
    color: Colors.charcoal,
  },
  pillarScore: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    color: Colors.gold,
  },
  progressTrack: {
    height: 3,
    backgroundColor: Colors.creamDark,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.gold,
  },

  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickCard: {
    width: "47%",
    backgroundColor: Colors.navy,
    padding: 20,
    gap: 10,
    alignItems: "flex-start",
  },
  quickLabel: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    color: Colors.softWhite,
    letterSpacing: 0.5,
  },

  ornamentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 40,
    marginTop: 32,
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
