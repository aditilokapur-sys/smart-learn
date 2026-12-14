# SMART LEARN – Adaptive Learning Platform

A calm, pastel-themed, accessible educational platform built for children with intellectual and developmental disabilities (IDD) and diverse learning styles.

## Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, Framer Motion, Lucide React (Vite)
- **Backend**: Node.js, Express.js, TypeScript
- **Database**: Built-in SQLite (`node:sqlite`, zero external setup) + production PostgreSQL migration schema in `server/src/db/schema.postgres.sql`

## Features
- **Parent Authentication & Child Onboarding Questionnaire**: Collects all 15 child learning profile preferences without sensitive medical data, plus 4-digit Parent PIN protection.
- **4 Subject Modules (Levels 1–5 per topic)**:
  - **Maths**: Counting (1–100), Visual Addition, Visual Subtraction, Equal Groups Multiplication, Shapes/Size/Sorting, Patterns & Everyday Maths.
  - **English**: Animated A–Z Alphabet & Phonics Cards, Uppercase/Lowercase matching, Vowels & Consonants, Spelling, Vocabulary, Simple Sentences & Reading.
  - **General Knowledge (GK)**: Animals & Sounds, Birds, Weather & Seasons, Transport, Home Objects, Community Helpers, Safety & Habits.
  - **Environmental Studies (EVS)**: Interactive Plant Parts (clickable roots/stem/leaves/flower), Water Story, Wet vs Dry Waste Sorting, Road Safety Traffic Signals, Hygiene Step-by-Step, Habitats, Day & Night, Five Senses.
- **RL-Inspired Adaptive Engine**: `server/src/services/adaptiveEngine.ts` uses temporal-difference Q-value updates and spaced repetition (`nextReviewAt`) to scaffold difficulty, switch modalities, and schedule calm reviews.
- **Positive Reinforcement**: Stars, points, collectible stickers, badges, mascot companions (Pip, Coco, Bubu, Sunny), and printable certificates—zero penalties or timers.
- **Accessibility**: Slow/Calm/Normal TTS voice speed, captions, dyslexia-friendly font & spacing, high contrast, reduced motion, tap-to-place drag fallback, and multilingual UI (EN, HI, ES, FR).

## Running Locally
```bash
npm install
npm --prefix server install
npm --prefix client install
npm run dev
```
Demo account: `demo@smartlearn.edu` / `SmartLearn123!` (Parent PIN: `1234`).
