# The Expensive Book: 90-Day Gentleman's Transformation

A premium mobile app guiding young men through a 90-day transformation across five core pillars.

## Architecture

- **Frontend**: Expo Router (React Native) on port 8081
- **Backend**: Express.js on port 5000 (API + landing page)
- **Storage**: AsyncStorage (local persistence, no database needed)
- **State**: React Context (AppContext) + React Query

## Design System

- **Primary**: Deep Navy (#1A2B3C)
- **Accent**: Antique Gold (#B49A67)
- **Surface**: Cream (#F5F0E8)
- **Text**: Charcoal (#2F2F2F)
- **Secondary**: Burgundy (#6D2E3A)
- **Fonts**: Cormorant Garamond (headers), Lora (body), Montserrat (UI)

## App Structure

```
app/
  _layout.tsx              # Root layout with fonts and providers
  index.tsx                # Entry - redirects to onboarding or tabs
  onboarding/
    _layout.tsx
    welcome.tsx            # Welcome screen with animated entrance
    name.tsx               # Name input
    why.tsx                # Reason selection (multi-select)
    assessment.tsx         # 1-10 scoring for all 5 pillars
    timeline.tsx           # Event setup (optional deadline)
  (tabs)/
    _layout.tsx            # NativeTabs (liquid glass iOS 26+)
    index.tsx              # Dashboard: greeting, tasks, progress, quotes
    pillars.tsx            # Five pillars overview with progress bars
    tools.tsx              # Speech Lab + Story Crafter + Etiquette
    calendar.tsx           # 90-day phased calendar
    profile.tsx            # Profile, achievements, journal
  pillar/
    _layout.tsx
    [id].tsx               # Pillar detail with sections and score update
  journal/
    _layout.tsx
    entry.tsx              # Daily journal: learned, did well, improve
```

## Key Components

- **AppContext**: User profile, tasks, stories, journal — all in AsyncStorage
- **Five Pillars**: Attractiveness, Luxurious, Gentleman-Like, Charisma, Intelligence
- **Daily Tasks**: 5 non-negotiables tracked per day
- **Story Crafter**: SPA framework (Situation, Problem, Action, Point)
- **Speech Lab**: Vocal warm-ups + tongue twister library
- **Etiquette Cards**: Expandable reference cards for manners
- **90-Day Calendar**: 3 phases, 13 weeks, weekly task breakdowns
- **Achievements**: 6 badge milestones earned by day number

## Dependencies

- expo-router, @expo/vector-icons, @tanstack/react-query
- react-native-reanimated, expo-linear-gradient, expo-haptics
- @expo-google-fonts/cormorant-garamond, @expo-google-fonts/lora, @expo-google-fonts/montserrat
- @react-native-async-storage/async-storage
- expo-av (installed, available for voice recording in future)
