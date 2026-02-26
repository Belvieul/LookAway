import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { ACHIEVEMENTS } from "@/constants/content";
import { router } from "expo-router";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, currentDay, clearAll, journalEntries } = useApp();

  const earnedAchievements = ACHIEVEMENTS.filter(a => currentDay >= a.day);
  const firstName = profile?.name?.split(" ")[0] || "Gentleman";

  const handleReset = () => {
    Alert.alert(
      "Reset Journey",
      "This will clear all your progress, stories, and journal entries. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await clearAll();
            router.replace("/onboarding/welcome");
          },
        },
      ]
    );
  };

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
          <View style={styles.profileRow}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>
                {(profile?.name || "G").charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile?.name || "Gentleman"}</Text>
              <Text style={styles.profileSub}>
                Day {currentDay} of 90 · {earnedAchievements.length} achievements
              </Text>
            </View>
          </View>

          <View style={styles.headerDivider} />

          {profile?.hasEvent && (
            <View style={styles.eventCard}>
              <Ionicons name="flag-outline" size={14} color={Colors.gold} />
              <View>
                <Text style={styles.eventName}>{profile.eventName}</Text>
                <Text style={styles.eventDate}>{profile.eventDate}</Text>
              </View>
            </View>
          )}

          {/* Why section */}
          <Text style={styles.whyLabel}>Your Why</Text>
          <View style={styles.whyTags}>
            {(profile?.whyReasons || []).map(reason => (
              <View key={reason} style={styles.whyTag}>
                <Text style={styles.whyTagText}>{reason}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{currentDay}</Text>
            <Text style={styles.statLabel}>Days</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{earnedAchievements.length}</Text>
            <Text style={styles.statLabel}>Badges</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{journalEntries.length}</Text>
            <Text style={styles.statLabel}>Journal</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{90 - currentDay}</Text>
            <Text style={styles.statLabel}>Remaining</Text>
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.sectionDivider} />

          <View style={styles.achievementsGrid}>
            {ACHIEVEMENTS.map(achievement => {
              const earned = currentDay >= achievement.day;
              return (
                <View
                  key={achievement.id}
                  style={[styles.achievementCard, !earned && styles.achievementCardLocked]}
                >
                  <View style={[styles.achievementIcon, earned && styles.achievementIconEarned]}>
                    <MaterialCommunityIcons
                      name={achievement.icon as any}
                      size={22}
                      color={earned ? Colors.navy : "rgba(180, 154, 103, 0.3)"}
                    />
                  </View>
                  <Text style={[styles.achievementTitle, !earned && styles.achievementTitleLocked]}>
                    {achievement.title}
                  </Text>
                  <Text style={[styles.achievementDesc, !earned && styles.achievementDescLocked]}>
                    {earned ? achievement.description : `Day ${achievement.day}`}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Journal Preview */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Journal</Text>
            <Pressable onPress={() => router.push("/journal/entry")}>
              <Text style={styles.sectionLink}>New Entry</Text>
            </Pressable>
          </View>
          <View style={styles.sectionDivider} />

          {journalEntries.length === 0 ? (
            <View style={styles.emptyJournal}>
              <Feather name="edit-3" size={28} color="rgba(180, 154, 103, 0.3)" />
              <Text style={styles.emptyText}>No journal entries yet</Text>
              <Text style={styles.emptySubtext}>
                The gentleman who records his journey grows faster than the one who does not.
              </Text>
            </View>
          ) : (
            <View style={styles.journalList}>
              {journalEntries.slice(0, 3).map(entry => (
                <View key={entry.id} style={styles.journalCard}>
                  <Text style={styles.journalDate}>{entry.date}</Text>
                  <Text style={styles.journalPreview} numberOfLines={2}>
                    {entry.learned}
                  </Text>
                </View>
              ))}
              {journalEntries.length > 3 && (
                <Text style={styles.moreEntries}>
                  +{journalEntries.length - 3} more entries
                </Text>
              )}
            </View>
          )}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.sectionDivider} />

          <Pressable style={styles.settingRow} onPress={handleReset}>
            <View style={styles.settingLeft}>
              <Feather name="refresh-cw" size={16} color={Colors.burgundy} />
              <Text style={[styles.settingText, { color: Colors.burgundy }]}>
                Reset Journey
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={Colors.burgundy} />
          </Pressable>
        </View>

        {/* Footer quote */}
        <View style={styles.footerQuote}>
          <View style={styles.ornamentRow}>
            <View style={styles.ornamentLine} />
            <Text style={styles.ornamentSymbol}>❦</Text>
            <View style={styles.ornamentLine} />
          </View>
          <Text style={styles.footerQuoteText}>
            "You are building a foundation that will last."
          </Text>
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
    gap: 14,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderWidth: 1,
    borderColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(180, 154, 103, 0.1)",
  },
  avatarText: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 28,
    color: Colors.gold,
  },
  profileInfo: { gap: 4 },
  profileName: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 26,
    color: Colors.softWhite,
    lineHeight: 30,
  },
  profileSub: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: "rgba(180, 154, 103, 0.6)",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  headerDivider: { height: 1, backgroundColor: Colors.gold, opacity: 0.4 },

  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.3)",
    padding: 12,
  },
  eventName: {
    fontFamily: "Lora_600SemiBold",
    fontSize: 14,
    color: Colors.softWhite,
  },
  eventDate: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: "rgba(180, 154, 103, 0.6)",
    letterSpacing: 0.5,
    marginTop: 2,
  },

  whyLabel: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 9,
    color: "rgba(180, 154, 103, 0.6)",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  whyTags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  whyTag: {
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.3)",
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  whyTagText: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: "rgba(180, 154, 103, 0.7)",
    letterSpacing: 0.5,
    textTransform: "capitalize",
  },

  statsRow: {
    flexDirection: "row",
    backgroundColor: Colors.navyLight,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(180, 154, 103, 0.2)",
  },
  statCard: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    gap: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(180, 154, 103, 0.2)",
    alignSelf: "stretch",
    marginVertical: 10,
  },
  statNumber: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 26,
    color: Colors.gold,
    lineHeight: 30,
  },
  statLabel: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 9,
    color: "rgba(180, 154, 103, 0.6)",
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  section: { marginHorizontal: 20, marginTop: 24, gap: 0 },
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
    marginBottom: 10,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.3,
    marginBottom: 16,
  },
  sectionLink: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  achievementsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  achievementCard: {
    width: "47%",
    backgroundColor: Colors.navy,
    padding: 16,
    gap: 8,
    alignItems: "center",
  },
  achievementCardLocked: {
    backgroundColor: Colors.creamDark,
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  achievementIconEarned: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  achievementTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 15,
    color: Colors.softWhite,
    textAlign: "center",
  },
  achievementTitleLocked: { color: "rgba(47, 47, 47, 0.4)" },
  achievementDesc: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 16,
  },
  achievementDescLocked: { color: "rgba(47, 47, 47, 0.3)" },

  emptyJournal: {
    paddingVertical: 30,
    alignItems: "center",
    gap: 8,
  },
  emptyText: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 18,
    color: "rgba(47, 47, 47, 0.4)",
  },
  emptySubtext: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 13,
    color: "rgba(47, 47, 47, 0.35)",
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 260,
  },
  journalList: { gap: 10 },
  journalCard: {
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 14,
    backgroundColor: Colors.softWhite,
    gap: 6,
  },
  journalDate: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 9,
    color: Colors.gold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  journalPreview: {
    fontFamily: "Lora_400Regular",
    fontSize: 13,
    color: Colors.charcoal,
    lineHeight: 20,
  },
  moreEntries: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 11,
    color: "rgba(47, 47, 47, 0.4)",
    textAlign: "center",
    marginTop: 4,
  },

  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "rgba(109, 46, 58, 0.2)",
    paddingHorizontal: 14,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  settingText: {
    fontFamily: "Lora_400Regular",
    fontSize: 14,
    color: Colors.charcoal,
  },

  footerQuote: {
    marginHorizontal: 32,
    marginTop: 32,
    gap: 16,
    alignItems: "center",
  },
  ornamentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  ornamentLine: { flex: 1, height: 1, backgroundColor: Colors.gold, opacity: 0.3 },
  ornamentSymbol: {
    color: Colors.gold,
    fontSize: 18,
    opacity: 0.5,
    fontFamily: "CormorantGaramond_400Regular",
  },
  footerQuoteText: {
    fontFamily: "CormorantGaramond_400Regular_Italic",
    fontSize: 16,
    color: "rgba(47, 47, 47, 0.5)",
    textAlign: "center",
    lineHeight: 24,
  },
});
