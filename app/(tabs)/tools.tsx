import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  TextInput,
  Modal,
  FlatList,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { TONGUE_TWISTERS, ETIQUETTE_CARDS } from "@/constants/content";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

type Tab = "speech" | "story" | "etiquette";

const STORY_TYPES = [
  { id: "funny", label: "Something funny" },
  { id: "lesson", label: "A lesson I learned" },
  { id: "place", label: "A place I visited" },
  { id: "person", label: "A person who influenced me" },
  { id: "unexpected", label: "An unexpected event" },
];

function SpeechLabTab() {
  const [ttIndex, setTtIndex] = useState(0);
  const twister = TONGUE_TWISTERS[ttIndex];

  const nextTwister = () => {
    setTtIndex(prev => (prev + 1) % TONGUE_TWISTERS.length);
    Haptics.selectionAsync();
  };

  return (
    <View style={styles.tabContent}>
      <View style={styles.speechSection}>
        <Text style={styles.sectionTitle}>Daily Vocal Warm-Up</Text>
        <View style={styles.divider} />

        <View style={styles.warmupCard}>
          <View style={styles.warmupStep}>
            <View style={styles.warmupNum}><Text style={styles.warmupNumText}>1</Text></View>
            <View style={styles.warmupText}>
              <Text style={styles.warmupTitle}>Diaphragmatic Breathing</Text>
              <Text style={styles.warmupBody}>
                Place one hand on your chest, one on your belly. Breathe so only the lower hand moves. Five slow breaths.
              </Text>
            </View>
          </View>
          <View style={styles.warmupStep}>
            <View style={styles.warmupNum}><Text style={styles.warmupNumText}>2</Text></View>
            <View style={styles.warmupText}>
              <Text style={styles.warmupTitle}>Lip Trills</Text>
              <Text style={styles.warmupBody}>
                Press lips together and blow air through them to create a motorboat sound. Hold for 5 seconds, three times.
              </Text>
            </View>
          </View>
          <View style={styles.warmupStep}>
            <View style={styles.warmupNum}><Text style={styles.warmupNumText}>3</Text></View>
            <View style={styles.warmupText}>
              <Text style={styles.warmupTitle}>Humming</Text>
              <Text style={styles.warmupBody}>
                Hum at a comfortable pitch. Feel the vibration in your chest and lips. Glide slowly up and down.
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.speechSection}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Tongue Twisters</Text>
          <Text style={styles.sectionCount}>{ttIndex + 1}/{TONGUE_TWISTERS.length}</Text>
        </View>
        <View style={styles.divider} />

        <View style={styles.twisterCard}>
          <Feather name="volume-2" size={20} color={Colors.gold} style={{ marginBottom: 12 }} />
          <Text style={styles.twisterText}>"{twister}"</Text>
          <Text style={styles.twisterInstruction}>
            Say it slowly three times, then at normal speed, then fast. Notice where you stumble.
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.goldButton, pressed && styles.goldButtonPressed]}
          onPress={nextTwister}
        >
          <Text style={styles.goldButtonText}>Next Twister</Text>
          <Feather name="arrow-right" size={14} color={Colors.navy} />
        </Pressable>
      </View>

      <View style={styles.speechSection}>
        <Text style={styles.sectionTitle}>Before Important Conversations</Text>
        <View style={styles.divider} />
        <View style={styles.prepGrid}>
          {[
            { icon: "wind", label: "Yawn widely to relax the throat" },
            { icon: "activity", label: "Hum for 30 seconds" },
            { icon: "mic", label: "Read one paragraph aloud" },
            { icon: "pause-circle", label: "Take three slow breaths" },
          ].map((item, i) => (
            <View key={i} style={styles.prepCard}>
              <Feather name={item.icon as any} size={18} color={Colors.gold} />
              <Text style={styles.prepText}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function StoryCrafterTab() {
  const { saveStory, stories, markStoryTold, deleteStory } = useApp();
  const [view, setView] = useState<"list" | "create">("list");
  const [storyType, setStoryType] = useState("");
  const [situation, setSituation] = useState("");
  const [problem, setProblem] = useState("");
  const [action, setAction] = useState("");
  const [point, setPoint] = useState("");

  const handleSave = async () => {
    if (!storyType || !situation.trim() || !problem.trim() || !action.trim() || !point.trim()) return;
    const id = Date.now().toString();
    await saveStory({
      id,
      type: storyType,
      situation: situation.trim(),
      problem: problem.trim(),
      action: action.trim(),
      point: point.trim(),
      createdAt: new Date().toISOString(),
      told: false,
    });
    setView("list");
    setStoryType("");
    setSituation("");
    setProblem("");
    setAction("");
    setPoint("");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  if (view === "create") {
    return (
      <View style={styles.tabContent}>
        <View style={styles.storyHeader}>
          <Pressable onPress={() => setView("list")} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color={Colors.gold} />
          </Pressable>
          <Text style={styles.sectionTitle}>New Story</Text>
          <Pressable onPress={handleSave} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save</Text>
          </Pressable>
        </View>

        <Text style={styles.storyLabel}>Story Type</Text>
        <View style={styles.typeGrid}>
          {STORY_TYPES.map(t => (
            <Pressable
              key={t.id}
              style={[styles.typeChip, storyType === t.id && styles.typeChipActive]}
              onPress={() => setStoryType(t.id)}
            >
              <Text style={[styles.typeChipText, storyType === t.id && styles.typeChipTextActive]}>
                {t.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.spaContainer}>
          {[
            { key: "situation", letter: "S", title: "Situation", placeholder: "Set the scene. Where were you? What were the stakes?", value: situation, onChange: setSituation },
            { key: "problem", letter: "P", title: "Problem", placeholder: "What went wrong or created tension?", value: problem, onChange: setProblem },
            { key: "action", letter: "A", title: "Action", placeholder: "What did you do?", value: action, onChange: setAction },
            { key: "point", letter: "→", title: "Point", placeholder: "What does this story mean? The insight.", value: point, onChange: setPoint },
          ].map(field => (
            <View key={field.key} style={styles.spaField}>
              <View style={styles.spaLabel}>
                <View style={styles.spaLetter}>
                  <Text style={styles.spaLetterText}>{field.letter}</Text>
                </View>
                <Text style={styles.spaTitle}>{field.title}</Text>
              </View>
              <TextInput
                style={styles.spaInput}
                placeholder={field.placeholder}
                placeholderTextColor={Colors.textMuted}
                value={field.value}
                onChangeText={field.onChange}
                multiline
                numberOfLines={3}
              />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.tabContent}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Your Stories</Text>
        <Pressable
          style={styles.addBtn}
          onPress={() => { setView("create"); Haptics.selectionAsync(); }}
        >
          <Feather name="plus" size={16} color={Colors.navy} />
        </Pressable>
      </View>
      <View style={styles.divider} />

      {stories.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="book-outline" size={36} color="rgba(180, 154, 103, 0.3)" />
          <Text style={styles.emptyTitle}>No stories yet</Text>
          <Text style={styles.emptyBody}>
            Every great conversationalist has three stories ready. Start crafting yours.
          </Text>
          <Pressable
            style={styles.emptyBtn}
            onPress={() => setView("create")}
          >
            <Text style={styles.emptyBtnText}>Craft Your First Story</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.storiesList}>
          {stories.map(story => (
            <View key={story.id} style={styles.storyCard}>
              <View style={styles.storyCardTop}>
                <Text style={styles.storyType}>
                  {STORY_TYPES.find(t => t.id === story.type)?.label || story.type}
                </Text>
                {story.told && (
                  <View style={styles.toldBadge}>
                    <Text style={styles.toldBadgeText}>Told</Text>
                  </View>
                )}
              </View>
              <Text style={styles.storyPoint} numberOfLines={2}>{story.point}</Text>
              <View style={styles.storyActions}>
                {!story.told && (
                  <Pressable
                    style={styles.toldBtn}
                    onPress={() => markStoryTold(story.id)}
                  >
                    <Feather name="check" size={12} color={Colors.gold} />
                    <Text style={styles.toldBtnText}>Mark as told</Text>
                  </Pressable>
                )}
                <Pressable
                  style={styles.deleteBtn}
                  onPress={() => {
                    deleteStory(story.id);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }}
                >
                  <Feather name="trash-2" size={14} color="rgba(109, 46, 58, 0.6)" />
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function EtiquetteTab() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Quick Reference Cards</Text>
      <View style={styles.divider} />
      <Text style={styles.etiquetteIntro}>
        A gentleman does not consult these in the room. He studies them in private, so he never needs to.
      </Text>

      <View style={styles.etiquetteCards}>
        {ETIQUETTE_CARDS.map(card => {
          const isOpen = expanded === card.id;
          return (
            <Pressable
              key={card.id}
              style={[styles.etiquetteCard, isOpen && styles.etiquetteCardOpen]}
              onPress={() => {
                setExpanded(isOpen ? null : card.id);
                Haptics.selectionAsync();
              }}
            >
              <View style={styles.etiquetteCardHeader}>
                <Text style={styles.etiquetteCardTitle}>{card.title}</Text>
                <Feather
                  name={isOpen ? "minus" : "plus"}
                  size={16}
                  color={Colors.gold}
                />
              </View>
              {isOpen && (
                <>
                  <View style={styles.etiquetteDivider} />
                  <Text style={styles.etiquetteContent}>{card.content}</Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function ToolsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>("speech");

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "speech", label: "Speech Lab", icon: "mic" },
    { id: "story", label: "Stories", icon: "book" },
    { id: "etiquette", label: "Etiquette", icon: "award" },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.navy, Colors.navyLight]}
        style={[
          styles.header,
          {
            paddingTop: Platform.OS === "web" ? 67 + 16 : insets.top + 16,
          },
        ]}
      >
        <Text style={styles.headerLabel}>Your Practice</Text>
        <Text style={styles.headerTitle}>The Studio</Text>

        <View style={styles.tabBar}>
          {tabs.map(tab => (
            <Pressable
              key={tab.id}
              style={[styles.tabBtn, activeTab === tab.id && styles.tabBtnActive]}
              onPress={() => {
                setActiveTab(tab.id);
                Haptics.selectionAsync();
              }}
            >
              <Feather
                name={tab.icon as any}
                size={14}
                color={activeTab === tab.id ? Colors.navy : Colors.gold}
              />
              <Text style={[styles.tabBtnText, activeTab === tab.id && styles.tabBtnTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: Platform.OS === "web" ? 34 + 80 : 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "speech" && <SpeechLabTab />}
        {activeTab === "story" && <StoryCrafterTab />}
        {activeTab === "etiquette" && <EtiquetteTab />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.cream },
  header: { paddingHorizontal: 24, paddingBottom: 0, gap: 8 },
  headerLabel: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  headerTitle: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 36,
    color: Colors.softWhite,
    lineHeight: 42,
    marginBottom: 8,
  },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "rgba(180, 154, 103, 0.2)",
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabBtnActive: {
    borderBottomColor: Colors.gold,
    backgroundColor: "rgba(180, 154, 103, 0.1)",
  },
  tabBtnText: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  tabBtnTextActive: { color: Colors.gold },
  content: { padding: 20, gap: 0 },
  tabContent: { gap: 20 },

  speechSection: { gap: 14 },
  sectionTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 22,
    color: Colors.charcoal,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionCount: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    color: Colors.gold,
  },
  divider: { height: 1, backgroundColor: Colors.gold, opacity: 0.3 },

  warmupCard: {
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 16,
    gap: 16,
    backgroundColor: Colors.softWhite,
  },
  warmupStep: { flexDirection: "row", gap: 14, alignItems: "flex-start" },
  warmupNum: {
    width: 26,
    height: 26,
    borderWidth: 1,
    borderColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  warmupNumText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 11,
    color: Colors.gold,
  },
  warmupText: { flex: 1, gap: 4 },
  warmupTitle: {
    fontFamily: "Lora_600SemiBold",
    fontSize: 14,
    color: Colors.charcoal,
  },
  warmupBody: {
    fontFamily: "Lora_400Regular",
    fontSize: 13,
    color: "rgba(47, 47, 47, 0.6)",
    lineHeight: 20,
  },

  twisterCard: {
    backgroundColor: Colors.navy,
    padding: 20,
    gap: 12,
  },
  twisterText: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 20,
    color: Colors.softWhite,
    lineHeight: 28,
  },
  twisterInstruction: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 20,
  },

  goldButton: {
    backgroundColor: Colors.gold,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  goldButtonPressed: { opacity: 0.85 },
  goldButtonText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 12,
    color: Colors.navy,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  prepGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  prepCard: {
    width: "47%",
    backgroundColor: Colors.softWhite,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 14,
    gap: 8,
  },
  prepText: {
    fontFamily: "Lora_400Regular",
    fontSize: 12,
    color: Colors.charcoal,
    lineHeight: 18,
  },

  storyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: { width: 36, height: 36, justifyContent: "center" },
  saveBtn: {
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  saveBtnText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  storyLabel: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  typeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typeChip: {
    borderWidth: 1,
    borderColor: "rgba(47, 47, 47, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  typeChipActive: {
    borderColor: Colors.gold,
    backgroundColor: "rgba(180, 154, 103, 0.1)",
  },
  typeChipText: {
    fontFamily: "Lora_400Regular",
    fontSize: 13,
    color: Colors.charcoal,
  },
  typeChipTextActive: { color: Colors.gold },
  spaContainer: { gap: 14 },
  spaField: { gap: 8 },
  spaLabel: { flexDirection: "row", alignItems: "center", gap: 10 },
  spaLetter: {
    width: 28,
    height: 28,
    backgroundColor: Colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  spaLetterText: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 16,
    color: Colors.gold,
  },
  spaTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 18,
    color: Colors.charcoal,
  },
  spaInput: {
    fontFamily: "Lora_400Regular",
    fontSize: 14,
    color: Colors.charcoal,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.3)",
    padding: 12,
    minHeight: 80,
    textAlignVertical: "top",
    backgroundColor: Colors.softWhite,
  },

  addBtn: {
    width: 28,
    height: 28,
    backgroundColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 20,
    color: Colors.charcoal,
  },
  emptyBody: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 14,
    color: "rgba(47, 47, 47, 0.5)",
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 260,
  },
  emptyBtn: {
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 8,
  },
  emptyBtnText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  storiesList: { gap: 12 },
  storyCard: {
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 16,
    backgroundColor: Colors.softWhite,
    gap: 8,
  },
  storyCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  storyType: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  toldBadge: {
    backgroundColor: "rgba(180, 154, 103, 0.15)",
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  toldBadgeText: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 9,
    color: Colors.gold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  storyPoint: {
    fontFamily: "Lora_400Regular",
    fontSize: 14,
    color: Colors.charcoal,
    lineHeight: 22,
  },
  storyActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: Colors.creamDark,
    paddingTop: 8,
  },
  toldBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  toldBtnText: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 0.5,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  etiquetteIntro: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 14,
    color: "rgba(47, 47, 47, 0.5)",
    lineHeight: 22,
  },
  etiquetteCards: { gap: 8 },
  etiquetteCard: {
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 16,
    backgroundColor: Colors.softWhite,
  },
  etiquetteCardOpen: {
    borderColor: Colors.gold,
    backgroundColor: Colors.cream,
  },
  etiquetteCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  etiquetteCardTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 18,
    color: Colors.charcoal,
  },
  etiquetteDivider: {
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.3,
    marginVertical: 12,
  },
  etiquetteContent: {
    fontFamily: "Lora_400Regular",
    fontSize: 14,
    color: Colors.charcoal,
    lineHeight: 24,
  },
});
