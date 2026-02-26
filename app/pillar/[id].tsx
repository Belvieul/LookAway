import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Modal,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { PILLARS } from "@/constants/content";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

const PILLAR_GRADIENTS: Record<string, [string, string]> = {
  attractiveness: [Colors.navy, Colors.navyMid],
  luxurious: [Colors.burgundy, Colors.burgundyLight],
  gentleman: ['#1E3044', Colors.navyLight],
  charisma: ['#8B6914', Colors.goldDark],
  intelligence: [Colors.navy, '#1F3350'],
};

function ScoreModal({
  visible,
  currentScore,
  pillarId,
  onClose,
}: {
  visible: boolean;
  currentScore: number;
  pillarId: string;
  onClose: () => void;
}) {
  const { updatePillarScore } = useApp();
  const [score, setScore] = useState(currentScore);

  const handleSave = async () => {
    await updatePillarScore(pillarId, score);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Update Your Score</Text>
          <View style={styles.modalDivider} />
          <Text style={styles.modalBody}>
            Reflect honestly on your progress. Where are you today?
          </Text>

          <View style={styles.scoreGrid}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
              <Pressable
                key={n}
                style={[styles.scoreBtn, score === n && styles.scoreBtnActive]}
                onPress={() => setScore(n)}
              >
                <Text style={[styles.scoreBtnText, score === n && styles.scoreBtnTextActive]}>
                  {n}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.modalActions}>
            <Pressable style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function SectionItem({
  section,
  index,
}: {
  section: { title: string; content: string };
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable
      style={[styles.sectionCard, expanded && styles.sectionCardExpanded]}
      onPress={() => {
        setExpanded(!expanded);
        Haptics.selectionAsync();
      }}
    >
      <View style={styles.sectionCardHeader}>
        <View style={styles.sectionNum}>
          <Text style={styles.sectionNumText}>{String(index + 1).padStart(2, "0")}</Text>
        </View>
        <Text style={styles.sectionCardTitle}>{section.title}</Text>
        <Feather
          name={expanded ? "minus" : "plus"}
          size={16}
          color={Colors.gold}
        />
      </View>
      {expanded && (
        <>
          <View style={styles.sectionCardDivider} />
          <Text style={styles.sectionContent}>{section.content}</Text>
        </>
      )}
    </Pressable>
  );
}

export default function PillarDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useApp();
  const [scoreModalVisible, setScoreModalVisible] = useState(false);

  const pillar = PILLARS.find(p => p.id === id);
  if (!pillar) {
    return (
      <View style={styles.container}>
        <Text>Pillar not found</Text>
      </View>
    );
  }

  const score = profile?.pillarScores?.[pillar.id] ?? 5;
  const gradient = PILLAR_GRADIENTS[pillar.id] || [Colors.navy, Colors.navyMid];
  const pct = (score / 10) * 100;

  return (
    <View style={styles.container}>
      <ScoreModal
        visible={scoreModalVisible}
        currentScore={score}
        pillarId={pillar.id}
        onClose={() => setScoreModalVisible(false)}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom: Platform.OS === "web" ? 34 + 40 : 60,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={gradient as any}
          style={[
            styles.header,
            {
              paddingTop: Platform.OS === "web" ? 67 + 16 : insets.top + 16,
            },
          ]}
        >
          <Pressable style={styles.closeBtn} onPress={() => router.back()}>
            <Feather name="x" size={20} color={Colors.gold} />
          </Pressable>

          <Text style={styles.headerLabel}>{pillar.subtitle}</Text>
          <Text style={styles.headerTitle}>{pillar.title}</Text>

          <View style={styles.headerDivider} />

          <Text style={styles.headerDesc}>{pillar.description}</Text>

          {/* Score row */}
          <Pressable style={styles.scoreRow} onPress={() => setScoreModalVisible(true)}>
            <View style={styles.scoreInfo}>
              <Text style={styles.scoreLabel}>Your current score</Text>
              <View style={styles.scoreDisplay}>
                <Text style={styles.scoreNum}>{score}</Text>
                <Text style={styles.scoreMax}>/10</Text>
              </View>
            </View>
            <View style={styles.scoreEditBtn}>
              <Feather name="edit-2" size={12} color={Colors.navy} />
              <Text style={styles.scoreEditText}>Update</Text>
            </View>
          </Pressable>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
          </View>
        </LinearGradient>

        {/* Daily tasks */}
        <View style={styles.body}>
          <Text style={styles.bodySection}>Daily Practice</Text>
          <View style={styles.bodyDivider} />
          <View style={styles.dailyTasksList}>
            {pillar.dailyTasks.map((task, i) => (
              <View key={i} style={styles.dailyTask}>
                <View style={styles.dailyTaskDot} />
                <Text style={styles.dailyTaskText}>{task}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Sections */}
        <View style={styles.body}>
          <Text style={styles.bodySection}>Deep Study</Text>
          <View style={styles.bodyDivider} />
          <View style={styles.sectionsContainer}>
            {pillar.sections.map((section, i) => (
              <SectionItem key={i} section={section} index={i} />
            ))}
          </View>
        </View>

        {/* Encouragement */}
        <View style={styles.encouragement}>
          <LinearGradient colors={[Colors.navy, Colors.navyMid]} style={styles.encouragementInner}>
            <Text style={styles.encouragementText}>
              "Your future self is counting on you. Begin today."
            </Text>
          </LinearGradient>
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
    gap: 12,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.4)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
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
  headerDivider: { height: 1, backgroundColor: Colors.gold, opacity: 0.4 },
  headerDesc: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 22,
  },

  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.3)",
    padding: 14,
  },
  scoreInfo: { gap: 4 },
  scoreLabel: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 9,
    color: "rgba(180, 154, 103, 0.6)",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  scoreDisplay: { flexDirection: "row", alignItems: "baseline", gap: 2 },
  scoreNum: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 32,
    color: Colors.gold,
    lineHeight: 36,
  },
  scoreMax: {
    fontFamily: "CormorantGaramond_400Regular",
    fontSize: 16,
    color: "rgba(180, 154, 103, 0.5)",
  },
  scoreEditBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.gold,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  scoreEditText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 10,
    color: Colors.navy,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  progressTrack: {
    height: 2,
    backgroundColor: "rgba(180, 154, 103, 0.2)",
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: Colors.gold },

  body: { marginHorizontal: 20, marginTop: 24, gap: 0 },
  bodySection: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 22,
    color: Colors.charcoal,
    marginBottom: 10,
  },
  bodyDivider: {
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.3,
    marginBottom: 16,
  },

  dailyTasksList: { gap: 12 },
  dailyTask: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.creamDark,
  },
  dailyTaskDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.gold,
    marginTop: 6,
    flexShrink: 0,
  },
  dailyTaskText: {
    fontFamily: "Lora_400Regular",
    fontSize: 14,
    color: Colors.charcoal,
    lineHeight: 22,
    flex: 1,
  },

  sectionsContainer: { gap: 8 },
  sectionCard: {
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 16,
    backgroundColor: Colors.softWhite,
  },
  sectionCardExpanded: {
    borderColor: Colors.gold,
    backgroundColor: Colors.cream,
  },
  sectionCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sectionNum: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  sectionNumText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 1,
  },
  sectionCardTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 18,
    color: Colors.charcoal,
    flex: 1,
  },
  sectionCardDivider: {
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.3,
    marginVertical: 12,
  },
  sectionContent: {
    fontFamily: "Lora_400Regular",
    fontSize: 14,
    color: Colors.charcoal,
    lineHeight: 24,
  },

  encouragement: { marginHorizontal: 20, marginTop: 24 },
  encouragementInner: { padding: 24 },
  encouragementText: {
    fontFamily: "CormorantGaramond_400Regular_Italic",
    fontSize: 20,
    color: Colors.gold,
    lineHeight: 30,
    textAlign: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(26, 43, 60, 0.85)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: Colors.cream,
    padding: 24,
    width: "100%",
    gap: 16,
  },
  modalTitle: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 26,
    color: Colors.charcoal,
  },
  modalDivider: { height: 1, backgroundColor: Colors.gold, opacity: 0.4 },
  modalBody: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 14,
    color: "rgba(47, 47, 47, 0.6)",
    lineHeight: 22,
  },
  scoreGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "space-between",
  },
  scoreBtn: {
    width: "18%",
    aspectRatio: 1,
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
    fontSize: 14,
    color: "rgba(180, 154, 103, 0.6)",
  },
  scoreBtnTextActive: { color: Colors.navy },
  modalActions: { flexDirection: "row", gap: 12, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(47, 47, 47, 0.2)",
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelBtnText: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
    color: "rgba(47, 47, 47, 0.5)",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  saveBtn: {
    flex: 1,
    backgroundColor: Colors.gold,
    paddingVertical: 12,
    alignItems: "center",
  },
  saveBtnText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 12,
    color: Colors.navy,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
});
