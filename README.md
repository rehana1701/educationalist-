<p align="center">
  <img src="public/assets/aistudio/image_7fc6f0d6_8b726495.jpg" alt="StudyLab Logo" width="200" />
</p>

# StudyLab — Smart Study Planner

A dark-themed personal study planner built to help students log daily study sessions, monitor progress towards a weekly study-hours goal, spot neglected or low-confidence subjects, and stay focused with smart alerts and a distraction-free Focus Mode.

## Application Overview

StudyLab turns daily study logs into immediate, actionable insights with zero sign-up required:

- **Rolling 7-Day Tracking**: Calculates weekly study hours across today and the 6 days prior, tracking progress against a customizable weekly target.
- **Confidence & Subject Balance**: Visualizes time spent per subject alongside daily study rhythm and automatically flags the weakest subject based on recorded confidence ratings (1–5).
- **Dynamic Smart Alerts**: Surfaces real-time reminders when a subject hasn't been studied for 3+ days, shows the remaining hours needed to hit the weekly target, highlights low-confidence subjects, and warns about upcoming exams.
- **Distraction-Free Tools**: Includes a built-in Focus Timer that logs elapsed minutes directly, an Exam Countdown tracker, and a dedicated Focus Mode containing only YouTube, Google, and user-approved study apps.
- **Works Immediately Without Login**: Opens directly in browser-local Guest Mode (`localStorage`) so data persists across page reloads, with optional Google sign-in when Firebase is configured.

## Screenshots

### Weekly Overview, Smart Alerts & Charts
![StudyLab Dashboard Overview](src/assets/images/dashboard_overview_preview_1796840341119.jpg)

### Saved Session History, Focus Timer, Exam Countdown & Focus Mode
![StudyLab Session History and Focus Tools](src/assets/images/session_history_focus_preview_1796840342841.jpg)

## Features

- **Add Study Session (F1)**: Form with validation for date, subject, positive minutes studied, confidence rating (1–5), and optional topic notes. Rejects blank fields, non-positive or >24h durations, invalid calendar dates, and future dates.
- **Saved History (F2)**: Newest-first session history saved locally in the browser (`localStorage`) so data remains after refreshing or reopening with no account required.
- **Edit & Delete (F3)**: Edit or delete any saved record (with an Undo option) and immediately recalculate dashboard totals, charts, goal progress, and alerts.
- **Filter & Search (F4)**: Filter records by search text, subject category, date range (From / To), or the last 7 days.
- **Goal & Dashboard (F5)**: Editable weekly study-hours target, 7-day study total, weakest subject indicator, progress bar, Study Time per Subject chart, and 7-day Daily Rhythm chart.
- **Smart Alerts (F6)**: Dynamic date- and goal-aware alerts for neglected subjects (3+ days without study), remaining hours towards the weekly target, low confidence subjects, upcoming exams, and active study streaks.
- **Bonus Features**: Built-in Focus Timer, Exam Countdown, Focus Mode (YouTube, Google, and user-added study apps), and optional Student Login with Firebase.

## Deploying to GitHub Pages

1. Push this repository to GitHub (branch `main`). `firebase-applet-config.json` is excluded via `.gitignore` so no API keys or secrets are committed to your public repository; the deployed site runs automatically in browser-local mode (`localStorage`) with no login or backend required.
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions** (the included `.github/workflows/deploy.yml` builds `dist/` and deploys automatically).
   - *Why?* GitHub Pages cannot run uncompiled `.tsx` files directly from the repository root—it must serve the built `dist/` folder produced by `npm run build`.

## AI Tools, App Builders & Libraries Used

- **AI Tool / App Builder**: Google AI Studio (Gemini)
- **Frontend Framework**: React 19, TypeScript
- **Build Tool**: Vite 8 (`@vitejs/plugin-react`)
- **Styling & Typography**: Tailwind CSS v4 (`@tailwindcss/vite`), Google Fonts (`Outfit`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Icons**: Lucide React (`lucide-react`)
- **Browser Persistence**: `localStorage` (default no-login mode)
- **Optional Cloud Auth & Database**: Firebase SDK (`firebase/app`, `firebase/auth`, `firebase/firestore`) — active only when a local `firebase-applet-config.json` is provided
- **CI/CD & Hosting**: GitHub Actions & GitHub Pages

## Running the Application Locally

### Prerequisites
- Node.js 20+ (Node 22 LTS recommended)

### Steps
```bash
# 1. Clone the repository
git clone https://github.com/rehana1701/BUILD---Education.git
cd BUILD---Education

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Start the development server (runs at http://localhost:3000)
npm run dev

# 4. Build for production (outputs to ./dist)
npm run build
```

## Author

- **GitHub**: [@rehana1701](https://github.com/rehana1701)
- **Live Site**: [StudyLab on GitHub Pages](https://rehana1701.github.io/BUILD---Education/)


