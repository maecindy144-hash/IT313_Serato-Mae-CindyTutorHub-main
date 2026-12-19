# TutorHub

A React Native (Expo) and TypeScript mobile application for viewing and managing tutoring sessions, backed by Supabase.

## Features
- Browse scheduled tutoring sessions with live data from Supabase
- Search sessions by subject or tutor and filter by category
- View full session details (`SessionDetailsScreen`), including subject, tutor, student, schedule, status, and notes
- Navigate between screens and tabs via React Navigation

## Tech Stack
- **Framework:** React Native with Expo
- **Language:** TypeScript
- **Navigation:** React Navigation (Native Stack & Bottom Tabs)
- **Backend / Database:** Supabase

## Project Structure
- `src/screens/` — App screens (`SessionsScreen.tsx`, `SessionDetailsScreen.tsx`, `BookSessionScreen.tsx`)
- `src/navigation/` — Stack and tab navigation setup (`RootNavigator.tsx`)
- `src/components/` — Reusable UI components (`SessionCard.tsx`, `FormField.tsx`, etc.)
- `src/supabase.ts` — Supabase client configuration

## Getting Started

### 1. Install dependencies
```bash
npm install