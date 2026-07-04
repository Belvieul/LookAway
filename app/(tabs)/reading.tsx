import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp, Book } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

type StatusFilter = "all" | "want-to-read" | "reading" | "completed";

const STATUS_LABELS: Record<string, string> = {
  "want-to-read": "Want to Read",
  reading: "Reading",
  completed: "Completed",
};

function BookCard({ book, onEdit, onDelete }: { book: Book; onEdit: (book: Book) => void; onDelete: (id: string) => void }) {
  const statusColor = {
    "want-to-read": Colors.textMuted,
    reading: Colors.gold,
    completed: "#4ade80",
  }[book.status];

  return (
    <View style={styles.bookCard}>
      <View style={styles.bookCardHeader}>
        <View style={styles.bookIcon}>
          <Feather name="book" size={16} color={Colors.gold} />
        </View>
        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle}>{book.title}</Text>
          <Text style={styles.bookAuthor}>{book.author}</Text>
        </View>
        <View style={styles.bookActions}>
          <Pressable onPress={() => onEdit(book)} style={styles.iconBtn}>
            <Feather name="edit-2" size={14} color={Colors.gold} />
          </Pressable>
          <Pressable onPress={() => onDelete(book.id)} style={styles.iconBtn}>
            <Feather name="trash-2" size={14} color="#6D2E3A" />
          </Pressable>
        </View>
      </View>

      {book.status === "reading" && (
        <View style={styles.progressSection}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${book.progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{book.progress}% complete</Text>
        </View>
      )}

      {book.status === "completed" && book.dateCompleted && (
        <View style={styles.completedBadge}>
          <Feather name="check-circle" size={12} color="#4ade80" />
          <Text style={styles.completedText}>
            Finished {new Date(book.dateCompleted).toLocaleDateString()}
          </Text>
        </View>
      )}

      {book.notes && (
        <View style={styles.notesSection}>
          <Text style={styles.notesLabel}>Notes</Text>
          <Text style={styles.notesText}>{book.notes}</Text>
        </View>
      )}

      <View style={styles.statusBadge}>
        <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        <Text style={styles.statusText}>{STATUS_LABELS[book.status]}</Text>
      </View>
    </View>
  );
}

export default function ReadingScreen() {
  const insets = useSafeAreaInsets();
  const { books, addBook, updateBook, deleteBook } = useApp();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState<Book["status"]>("want-to-read");
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState("");

  const filteredBooks = books.filter((book) => {
    if (statusFilter === "all") return true;
    return book.status === statusFilter;
  });

  const stats = {
    total: books.length,
    reading: books.filter((b) => b.status === "reading").length,
    completed: books.filter((b) => b.status === "completed").length,
  };

  const openNewBookModal = () => {
    setEditingBook(null);
    setTitle("");
    setAuthor("");
    setStatus("want-to-read");
    setProgress(0);
    setNotes("");
    setModalVisible(true);
    Haptics.selectionAsync();
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setTitle(book.title);
    setAuthor(book.author);
    setStatus(book.status);
    setProgress(book.progress);
    setNotes(book.notes || "");
    setModalVisible(true);
    Haptics.selectionAsync();
  };

  const handleSave = async () => {
    if (!title.trim() || !author.trim()) {
      Alert.alert("Missing Info", "Please enter both title and author.");
      return;
    }

    const bookData: Book = {
      id: editingBook?.id || Date.now().toString(),
      title: title.trim(),
      author: author.trim(),
      status,
      progress,
      notes: notes.trim() || undefined,
      dateAdded: editingBook?.dateAdded || new Date().toISOString(),
      dateCompleted: status === "completed" && !editingBook?.dateCompleted
        ? new Date().toISOString()
        : editingBook?.dateCompleted,
    };

    if (editingBook) {
      await updateBook(bookData);
    } else {
      await addBook(bookData);
    }

    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDelete = (bookId: string) => {
    Alert.alert(
      "Delete Book",
      "Are you sure you want to remove this book from your list?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteBook(bookId);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          },
        },
      ]
    );
  };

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
        <Text style={styles.headerLabel}>Intelligence Pillar</Text>
        <Text style={styles.headerTitle}>Reading List</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Books</Text>
          </View>
          <View style={[styles.statCard, styles.statCardActive]}>
            <Text style={styles.statNumber}>{stats.reading}</Text>
            <Text style={styles.statLabel}>Reading</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        <View style={styles.filterBar}>
          {(["all", "want-to-read", "reading", "completed"] as StatusFilter[]).map((filter) => (
            <Pressable
              key={filter}
              style={[
                styles.filterChip,
                statusFilter === filter && styles.filterChipActive,
              ]}
              onPress={() => {
                setStatusFilter(filter);
                Haptics.selectionAsync();
              }}
            >
              <Text
                style={[
                  styles.filterChipText,
                  statusFilter === filter && styles.filterChipTextActive,
                ]}
              >
                {STATUS_LABELS[filter] || "All"}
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
        {filteredBooks.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="library-outline" size={48} color="rgba(180, 154, 103, 0.3)" />
            <Text style={styles.emptyTitle}>
              {statusFilter === "all" ? "No books yet" : `No books ${STATUS_LABELS[statusFilter].toLowerCase()}`}
            </Text>
            <Text style={styles.emptyBody}>
              {statusFilter === "all"
                ? "Start building your library. Every great mind was once an empty bookshelf."
                : "Try changing the filter or add a new book."}
            </Text>
            {statusFilter === "all" && (
              <Pressable style={styles.emptyBtn} onPress={openNewBookModal}>
                <Feather name="plus" size={16} color={Colors.navy} />
                <Text style={styles.emptyBtnText}>Add Your First Book</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <View style={styles.booksList}>
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={openNewBookModal}
      >
        <Feather name="plus" size={24} color={Colors.navy} />
      </Pressable>

      {/* Add/Edit Book Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingBook ? "Edit Book" : "Add New Book"}
              </Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <Feather name="x" size={20} color={Colors.charcoal} />
              </Pressable>
            </View>

            <View style={styles.form}>
              <View style={styles.formField}>
                <Text style={styles.formLabel}>Title *</Text>
                <TextInput
                  style={styles.formInput}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="e.g., Meditations"
                  placeholderTextColor={Colors.textMuted}
                />
              </View>

              <View style={styles.formField}>
                <Text style={styles.formLabel}>Author *</Text>
                <TextInput
                  style={styles.formInput}
                  value={author}
                  onChangeText={setAuthor}
                  placeholder="e.g., Marcus Aurelius"
                  placeholderTextColor={Colors.textMuted}
                />
              </View>

              <View style={styles.formField}>
                <Text style={styles.formLabel}>Status</Text>
                <View style={styles.statusOptions}>
                  {(Object.keys(STATUS_LABELS) as Array<Book["status"]>).map((s) => (
                    <Pressable
                      key={s}
                      style={[
                        styles.statusOption,
                        status === s && styles.statusOptionActive,
                      ]}
                      onPress={() => setStatus(s)}
                    >
                      <Text
                        style={[
                          styles.statusOptionText,
                          status === s && styles.statusOptionTextActive,
                        ]}
                      >
                        {STATUS_LABELS[s]}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {status === "reading" && (
                <View style={styles.formField}>
                  <Text style={styles.formLabel}>Progress: {progress}%</Text>
                  <View style={styles.progressSlider}>
                    <Pressable
                      style={styles.sliderBtn}
                      onPress={() => setProgress(Math.max(0, progress - 5))}
                    >
                      <Feather name="minus" size={16} color={Colors.navy} />
                    </Pressable>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressFillSlider, { width: `${progress}%` }]} />
                    </View>
                    <Pressable
                      style={styles.sliderBtn}
                      onPress={() => setProgress(Math.min(100, progress + 5))}
                    >
                      <Feather name="plus" size={16} color={Colors.navy} />
                    </Pressable>
                  </View>
                </View>
              )}

              <View style={styles.formField}>
                <Text style={styles.formLabel}>Notes (optional)</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextarea]}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Key insights, quotes, reflections..."
                  placeholderTextColor={Colors.textMuted}
                  multiline
                  numberOfLines={4}
                />
              </View>
            </View>

            <Pressable
              style={styles.modalSaveBtn}
              onPress={handleSave}
            >
              <Text style={styles.modalSaveText}>
                {editingBook ? "Save Changes" : "Add Book"}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.cream },
  header: { paddingHorizontal: 24, paddingBottom: 16, gap: 12 },
  headerLabel: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  headerTitle: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 32,
    color: Colors.softWhite,
    lineHeight: 38,
  },

  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(180, 154, 103, 0.1)",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  statCardActive: {
    backgroundColor: Colors.gold,
  },
  statNumber: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 24,
    color: Colors.gold,
  },
  statLabel: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 9,
    color: Colors.gold,
    opacity: 0.8,
    letterSpacing: 0.5,
  },

  filterBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.3)",
    borderRadius: 20,
  },
  filterChipActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  filterChipText: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 11,
    color: "rgba(180, 154, 103, 0.7)",
  },
  filterChipTextActive: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 11,
    color: Colors.navy,
  },

  content: { padding: 20, gap: 12 },

  booksList: { gap: 12 },
  bookCard: {
    backgroundColor: Colors.softWhite,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 16,
    gap: 10,
  },
  bookCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  bookIcon: {
    width: 36,
    height: 36,
    backgroundColor: "rgba(180, 154, 103, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },
  bookInfo: { flex: 1 },
  bookTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 16,
    color: Colors.charcoal,
  },
  bookAuthor: {
    fontFamily: "Lora_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
  bookActions: {
    flexDirection: "row",
    gap: 4,
  },
  iconBtn: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },

  progressSection: { gap: 4 },
  progressBar: {
    height: 4,
    backgroundColor: Colors.creamDark,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.gold,
  },
  progressText: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: "right",
  },

  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(74, 222, 128, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  completedText: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: "#4ade80",
  },

  notesSection: { gap: 4 },
  notesLabel: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 9,
    color: Colors.gold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  notesText: {
    fontFamily: "Lora_400Regular",
    fontSize: 12,
    color: "rgba(47, 47, 47, 0.6)",
    lineHeight: 18,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: Colors.textMuted,
  },

  emptyState: {
    paddingVertical: 60,
    alignItems: "center",
    gap: 12,
  },
  emptyTitle: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 22,
    color: Colors.charcoal,
  },
  emptyBody: {
    fontFamily: "Lora_400Regular_Italic",
    fontSize: 14,
    color: "rgba(47, 47, 47, 0.5)",
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 280,
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.gold,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 8,
  },
  emptyBtnText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 11,
    color: Colors.navy,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  fab: {
    position: "absolute",
    bottom: Platform.OS === "web" ? 34 : 20,
    right: 20,
    width: 56,
    height: 56,
    backgroundColor: Colors.gold,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.cream,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: "CormorantGaramond_700Bold",
    fontSize: 24,
    color: Colors.charcoal,
  },

  form: { gap: 16 },
  formField: { gap: 8 },
  formLabel: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    color: Colors.charcoal,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  formInput: {
    fontFamily: "Lora_400Regular",
    fontSize: 14,
    color: Colors.charcoal,
    backgroundColor: Colors.softWhite,
    borderWidth: 1,
    borderColor: "rgba(180, 154, 103, 0.3)",
    padding: 12,
    borderRadius: 8,
  },
  formTextarea: {
    minHeight: 100,
    textAlignVertical: "top",
  },

  statusOptions: {
    flexDirection: "row",
    gap: 8,
  },
  statusOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(47, 47, 47, 0.2)",
    borderRadius: 8,
  },
  statusOptionActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  statusOptionText: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
    color: Colors.charcoal,
  },
  statusOptionTextActive: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 10,
    color: Colors.navy,
  },

  progressSlider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sliderBtn: {
    width: 32,
    height: 32,
    backgroundColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.creamDark,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFillSlider: {
    height: "100%",
    backgroundColor: Colors.gold,
  },

  modalSaveBtn: {
    backgroundColor: Colors.navy,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 20,
  },
  modalSaveText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 12,
    color: Colors.gold,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
});
