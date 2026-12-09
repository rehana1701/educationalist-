# StudySprint — Smart Study Planner

A dark-themed personal study planner built to help students log daily study sessions, monitor progress towards a weekly study-hours goal, spot neglected or low-confidence subjects, and stay focused with smart alerts and a distraction-free Focus Mode.

## Screenshots

### Weekly Overview, Smart Alerts & Charts
![StudySprint Dashboard Overview](src/assets/images/dashboard_overview_preview_1796840341119.jpg)

### Saved Session History, Focus Timer, Exam Countdown & Focus Mode
![StudySprint Session History and Focus Tools](src/assets/images/session_history_focus_preview_1796840342841.jpg)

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

