import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

export default function JournalEntryScreen() {
  const insets = useSafeAreaInsets();
  const { saveJournalEntry, currentDay } = useApp();
  const [learned, setLearned] = useState("");
  const [didWell, setDidWell] = useState("");
  const [improve, setImprove] = useState("");

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handleSave = async () => {
    if (!learned.trim() && !didWell.trim() && !improve.trim()) return;

    await saveJournalEntry({
      id: Date.now().toString(),
      date: today,
      learned: learned.trim(),
      didWell: didWell.trim(),
      improve: improve.trim(),
    });

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <LinearGradient colors={[Colors.cream, Colors.creamDark]} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Platform.OS === "web" ? 67 + 20 : insets.top + 20,
              paddingBottom: Platform.OS === "web" ? 34 + 40 : 80,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <Pressable style={styles.closeBtn} onPress={() => router.back()}>
                <Feather name="x" size={18} color={Colors.gold} />
              </Pressable>
              <Pressable
                style={[
                  styles.saveBtn,
                  (!learned.trim() && !didWell.trim() && !improve.trim()) && styles.saveBtnDisabled,
                ]}
                onPress={handleSave}
                disabled={!learned.trim() && !didWell.trim() && !improve.trim()}
              >
                <Text style={styles.saveBtnText}>Save Entry</Text>
              </Pressable>
            </View>

            <View style={styles.dateRow}>
              <Text style={styles.dayLabel}>Day {currentDay}</Text>
              <View style={styles.dateDot} />
              <Text style={styles.dateText}>{today}</Text>
            </View>

            <Text style={styles.title}>Evening Reflection</Text>
            <View style={styles.divider} />
            <Text style={styles.subtitle}>
              The gentleman who examines his day in the evening grows faster than the one who does not.
            </Text>
          </View>

          {/* Questions */}
          <View style={styles.fields}>
            <View style={styles.field}>
              <View style={styles.fieldLabel}>
                <View style={styles.fieldIcon}>
                  <Feather name="book-open" size={14} color={Colors.gold} />
                </View>
                <Text style={styles.fieldTitle}>What did I learn today?</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="A new fact, a new perspective, a new observation..."
                placeholderTextColor={Colors.textMuted}
                value={learned}
                onChangeText={setLearned}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.field}>
              <View style={styles.fieldLabel}>
                <View style={styles.fieldIcon}>
                  <Feather name="check" size={14} color={Colors.gold} />
                </View>
                <Text style={styles.fieldTitle}>What did I do well?</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="A moment of grace, a habit kept, a conversation handled well..."
                placeholderTextColor={Colors.textMuted}
                value={didWell}
                onChangeText={setDidWell}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.field}>
              <View style={styles.fieldLabel}>
                <View style={styles.fieldIcon}>
                  <Feather name="arrow-up" size={14} color={Colors.gold} />
                </View>
                <Text style={styles.fieldTitle}>What will I improve tomorrow?</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="One thing, specifically. Not a list — one thing."
                placeholderTextColor={Colors.textMuted}
                value={improve}
                onChangeText={setImprove}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Quote */}
          <View style={styles.quoteContainer}>
            <View style={styles.quoteLine} />
            <Text style={styles.quoteText}>
              "A gentleman reviews his day not to judge himself, but to learn from himself."
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 24,
    gap: 28,
  },

  header: { gap: 12 },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtn: {
    backgroundColor: Colors.navy,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveBtnDisabled: {
    backgroundColor: Colors.creamDark,
  },
  saveBtnText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  dayLabel: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  dateDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.gold,
    opacity: 0.5,
  },
  dateText: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: "rgba(47, 47, 47, 0.5)",
    letterSpacing: 0.5,
  },
  title: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 36,
    color: Colors.charcoal,
    lineHeight: 42,
  },
  divider: { height: 1, backgroundColor: Colors.gold, opacity: 0.4 },
  subtitle: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 14,
    color: "rgba(47, 47, 47, 0.5)",
    lineHeight: 22,
  },

  fields: { gap: 20 },
  field: { gap: 10 },
  fieldLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  fieldIcon: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.navy,
  },
  fieldTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 18,
    color: Colors.charcoal,
  },
  input: {
    fontFamily: "Lora_400Regular",
    fontSize: 14,
    color: Colors.charcoal,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.35)",
    padding: 14,
    minHeight: 100,
    backgroundColor: Colors.softWhite,
    lineHeight: 22,
  },

  quoteContainer: {
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderLeftColor: Colors.gold,
    opacity: 0.7,
  },
  quoteLine: { marginBottom: 8 },
  quoteText: {
    fontFamily: "CormorantGaramond_400Regular_Italic",
    fontSize: 16,
    color: Colors.charcoal,
    lineHeight: 24,
  },
});
