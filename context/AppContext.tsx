import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DAILY_TASKS } from '@/constants/content';

export type WhyReason =
  | 'confident'
  | 'event'
  | 'respected'
  | 'family'
  | 'attract'
  | 'bestself'
  | 'other';

export interface UserProfile {
  name: string;
  whyReasons: WhyReason[];
  customWhy?: string;
  pillarScores: Record<string, number>;
  hasEvent: boolean;
  eventName?: string;
  eventDate?: string;
  startDate: string;
  onboardingComplete: boolean;
}

export interface DailyTaskRecord {
  date: string;
  tasks: Record<string, boolean>;
}

export interface Story {
  id: string;
  type: string;
  situation: string;
  problem: string;
  action: string;
  point: string;
  createdAt: string;
  told: boolean;
}

export interface JournalEntry {
  id: string;
  date: string;
  learned: string;
  didWell: string;
  improve: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  status: 'want-to-read' | 'reading' | 'completed';
  progress: number; // 0-100
  notes?: string;
  dateAdded: string;
  dateCompleted?: string;
}

export interface HabitStreak {
  taskId: string;
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string;
  history: string[]; // Array of completed dates
}

interface AppContextValue {
  profile: UserProfile | null;
  isLoading: boolean;
  currentDay: number;
  daysUntilEvent: number | null;
  todayTasks: Record<string, boolean>;
  stories: Story[];
  journalEntries: JournalEntry[];
  books: Book[];
  habitStreaks: Record<string, HabitStreak>;
  currentQuote: { text: string; author: string };
  saveProfile: (profile: UserProfile) => Promise<void>;
  toggleTask: (taskId: string) => Promise<void>;
  updatePillarScore: (pillar: string, score: number) => Promise<void>;
  saveStory: (story: Story) => Promise<void>;
  markStoryTold: (storyId: string) => Promise<void>;
  deleteStory: (storyId: string) => Promise<void>;
  saveJournalEntry: (entry: JournalEntry) => Promise<void>;
  addBook: (book: Book) => Promise<void>;
  updateBook: (book: Book) => Promise<void>;
  deleteBook: (bookId: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  PROFILE: '@eb_profile',
  TASKS: '@eb_tasks',
  STORIES: '@eb_stories',
  JOURNAL: '@eb_journal',
  BOOKS: '@eb_books',
  STREAKS: '@eb_streaks',
};

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

function getDayNumber(startDate: string): number {
  const start = new Date(startDate);
  const today = new Date();
  const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.min(Math.max(diff + 1, 1), 90);
}

function getDaysUntilEvent(eventDate?: string): number | null {
  if (!eventDate) return null;
  const event = new Date(eventDate);
  const today = new Date();
  const diff = Math.floor((event.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

const QUOTES = [
  { text: 'Waste no more time arguing about what a good man should be. Be one.', author: 'Marcus Aurelius' },
  { text: 'Elegance is not about being noticed, it is about being remembered.', author: 'Giorgio Armani' },
  { text: 'A gentleman is simply a patient wolf.', author: 'Lana Turner' },
  { text: 'The man who does not read has no advantage over the man who cannot read.', author: 'Mark Twain' },
  { text: 'Excellence is never an accident.', author: 'Aristotle' },
  { text: 'He is a gentleman that is gentle.', author: 'Ralph Waldo Emerson' },
  { text: 'The foundation of every state is the education of its youth.', author: 'Diogenes' },
  { text: 'First say to yourself what you would be; and then do what you have to do.', author: 'Epictetus' },
  { text: 'The impediment to action advances action. What stands in the way becomes the way.', author: 'Marcus Aurelius' },
  { text: 'Knowledge is of no value unless you put it into practice.', author: 'Anton Chekhov' },
  { text: 'The reading of all good books is like a conversation with the finest men of past centuries.', author: 'René Descartes' },
  { text: 'The price of anything is the amount of life you exchange for it.', author: 'Henry David Thoreau' },
  { text: 'Excellence is not a destination; it is a continuous journey that never ends.', author: 'Brian Tracy' },
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
];

function getDailyQuote(): { text: string; author: string } {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return QUOTES[dayOfYear % QUOTES.length];
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [todayTasks, setTodayTasks] = useState<Record<string, boolean>>({});
  const [stories, setStories] = useState<Story[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [habitStreaks, setHabitStreaks] = useState<Record<string, HabitStreak>>({});

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [profileRaw, tasksRaw, storiesRaw, journalRaw, booksRaw, streaksRaw] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
        AsyncStorage.getItem(STORAGE_KEYS.TASKS),
        AsyncStorage.getItem(STORAGE_KEYS.STORIES),
        AsyncStorage.getItem(STORAGE_KEYS.JOURNAL),
        AsyncStorage.getItem(STORAGE_KEYS.BOOKS),
        AsyncStorage.getItem(STORAGE_KEYS.STREAKS),
      ]);

      if (profileRaw) setProfile(JSON.parse(profileRaw));

      if (tasksRaw) {
        const allTasks: DailyTaskRecord[] = JSON.parse(tasksRaw);
        const today = getTodayString();
        const todayRecord = allTasks.find(t => t.date === today);
        if (todayRecord) {
          setTodayTasks(todayRecord.tasks);
        } else {
          const emptyTasks: Record<string, boolean> = {};
          DAILY_TASKS.forEach(t => { emptyTasks[t.id] = false; });
          setTodayTasks(emptyTasks);
        }
      } else {
        const emptyTasks: Record<string, boolean> = {};
        DAILY_TASKS.forEach(t => { emptyTasks[t.id] = false; });
        setTodayTasks(emptyTasks);
      }

      if (storiesRaw) setStories(JSON.parse(storiesRaw));
      if (journalRaw) setJournalEntries(JSON.parse(journalRaw));
      if (booksRaw) setBooks(JSON.parse(booksRaw));
      if (streaksRaw) setHabitStreaks(JSON.parse(streaksRaw));
    } catch (e) {
      console.error('Error loading data:', e);
    } finally {
      setIsLoading(false);
    }
  }

  async function saveProfile(newProfile: UserProfile) {
    setProfile(newProfile);
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
  }

  async function toggleTask(taskId: string) {
    const completing = !todayTasks[taskId];
    const newTasks = { ...todayTasks, [taskId]: completing };
    setTodayTasks(newTasks);

    const today = getTodayString();
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
    const allTasks: DailyTaskRecord[] = raw ? JSON.parse(raw) : [];
    const idx = allTasks.findIndex(t => t.date === today);
    if (idx >= 0) {
      allTasks[idx].tasks = newTasks;
    } else {
      allTasks.push({ date: today, tasks: newTasks });
    }
    await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(allTasks));

    // Update habit streaks
    if (completing) {
      const existingStreak = habitStreaks[taskId];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const newStreak: HabitStreak = {
        taskId,
        currentStreak: existingStreak
          ? (existingStreak.lastCompletedDate === yesterdayStr ? existingStreak.currentStreak + 1 : 1)
          : 1,
        bestStreak: existingStreak
          ? Math.max(existingStreak.bestStreak, existingStreak.currentStreak + 1)
          : 1,
        lastCompletedDate: today,
        history: existingStreak ? [...existingStreak.history, today] : [today],
      };

      setHabitStreaks({ ...habitStreaks, [taskId]: newStreak });
      await AsyncStorage.setItem(STORAGE_KEYS.STREAKS, JSON.stringify({ ...habitStreaks, [taskId]: newStreak }));
    }
  }

  async function updatePillarScore(pillar: string, score: number) {
    if (!profile) return;
    const updated = { ...profile, pillarScores: { ...profile.pillarScores, [pillar]: score } };
    await saveProfile(updated);
  }

  async function saveStory(story: Story) {
    const updated = [story, ...stories.filter(s => s.id !== story.id)];
    setStories(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.STORIES, JSON.stringify(updated));
  }

  async function markStoryTold(storyId: string) {
    const updated = stories.map(s => s.id === storyId ? { ...s, told: true } : s);
    setStories(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.STORIES, JSON.stringify(updated));
  }

  async function deleteStory(storyId: string) {
    const updated = stories.filter(s => s.id !== storyId);
    setStories(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.STORIES, JSON.stringify(updated));
  }

  async function saveJournalEntry(entry: JournalEntry) {
    const updated = [entry, ...journalEntries.filter(e => e.id !== entry.id)];
    setJournalEntries(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(updated));
  }

  async function addBook(book: Book) {
    const updated = [book, ...books];
    setBooks(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(updated));
  }

  async function updateBook(book: Book) {
    const updated = books.map(b => b.id === book.id ? book : b);
    setBooks(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(updated));
  }

  async function deleteBook(bookId: string) {
    const updated = books.filter(b => b.id !== bookId);
    setBooks(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(updated));
  }

  async function clearAll() {
    await Promise.all(Object.values(STORAGE_KEYS).map(k => AsyncStorage.removeItem(k)));
    setProfile(null);
    setTodayTasks({});
    setStories([]);
    setJournalEntries([]);
  }

  const currentDay = profile ? getDayNumber(profile.startDate) : 1;
  const daysUntilEvent = profile?.hasEvent ? getDaysUntilEvent(profile.eventDate) : null;
  const currentQuote = useMemo(() => getDailyQuote(), []);

  const value = useMemo(() => ({
    profile,
    isLoading,
    currentDay,
    daysUntilEvent,
    todayTasks,
    stories,
    journalEntries,
    books,
    habitStreaks,
    currentQuote,
    saveProfile,
    toggleTask,
    updatePillarScore,
    saveStory,
    markStoryTold,
    deleteStory,
    saveJournalEntry,
    addBook,
    updateBook,
    deleteBook,
    clearAll,
  }), [profile, isLoading, currentDay, daysUntilEvent, todayTasks, stories, journalEntries, books, habitStreaks, currentQuote]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
