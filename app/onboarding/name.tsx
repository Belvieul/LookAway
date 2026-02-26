import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { Feather } from "@expo/vector-icons";

export default function NameScreen() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");

  const handleContinue = () => {
    if (name.trim().length < 1) return;
    router.push({ pathname: "/onboarding/why", params: { name: name.trim() } });
  };

  return (
    <LinearGradient colors={[Colors.navy, Colors.navyMid]} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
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

          <View style={styles.content}>
            <View style={styles.stepIndicator}>
              <View style={[styles.stepDot, styles.stepDotActive]} />
              <View style={styles.stepDot} />
              <View style={styles.stepDot} />
              <View style={styles.stepDot} />
            </View>

            <Text style={styles.label}>Your Name</Text>
            <Text style={styles.title}>How shall{"\n"}we address you?</Text>

            <View style={styles.divider} />

            <Text style={styles.body}>
              A gentleman knows who he is. Begin by stating your name with quiet authority.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Your name"
              placeholderTextColor={Colors.textMuted}
              value={name}
              onChangeText={setName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleContinue}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.footer}>
            <View style={styles.divider} />
            <Pressable
              style={({ pressed }) => [
                styles.button,
                (!name.trim() || name.trim().length < 1) && styles.buttonDisabled,
                pressed && name.trim() && styles.buttonPressed,
              ]}
              onPress={handleContinue}
              disabled={!name.trim()}
            >
              <Text style={[styles.buttonText, !name.trim() && styles.buttonTextDisabled]}>
                Continue
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 40 },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    marginBottom: 20,
  },
  content: { flex: 1, justifyContent: "center", gap: 20 },
  stepIndicator: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  stepDot: {
    width: 24,
    height: 2,
    backgroundColor: "rgba(180, 154, 103, 0.3)",
  },
  stepDotActive: {
    backgroundColor: Colors.gold,
  },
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
  divider: {
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.4,
  },
  body: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 15,
    color: Colors.textMuted,
    lineHeight: 24,
  },
  input: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 28,
    color: Colors.softWhite,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gold,
    paddingVertical: 12,
    letterSpacing: 0.5,
  },
  footer: { gap: 24, paddingBottom: 8 },
  button: {
    borderWidth: 1,
    borderColor: Colors.gold,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonDisabled: {
    borderColor: "rgba(180, 154, 103, 0.3)",
  },
  buttonPressed: {
    backgroundColor: "rgba(180, 154, 103, 0.15)",
  },
  buttonText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 13,
    color: Colors.gold,
    letterSpacing: 4,
    textTransform: "uppercase",
  },
  buttonTextDisabled: {
    color: "rgba(180, 154, 103, 0.4)",
  },
});
