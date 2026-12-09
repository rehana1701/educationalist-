# StudySprint — Smart Study Planner

A dark-themed personal study planner built to help students log daily study sessions, monitor progress towards a weekly study-hours goal, spot neglected or low-confidence subjects, and stay focused with smart alerts and a distraction-free Focus Mode.

## Features

- **Add Study Session (F1)**: Form with validation for date, subject, positive minutes studied, confidence rating (1–5), and optional topic notes. Rejects blank fields, non-positive or >24h durations, invalid calendar dates, and future dates.
- **Saved History (F2)**: Newest-first session history saved locally in the browser (`localStorage`) so data remains after refreshing or reopening with no account required.
- **Edit & Delete (F3)**: Edit or delete any saved record (with an Undo option) and immediately recalculate dashboard totals, charts, goal progress, and alerts.
- **Filter & Search (F4)**: Filter records by search text, subject category, date range (From / To), or the last 7 days.
- **Goal & Dashboard (F5)**: Editable weekly study-hours target, 7-day study total, weakest subject indicator, progress bar, Study Time per Subject chart, and 7-day Daily Rhythm chart.
- **Smart Alerts (F6)**: Dynamic date- and goal-aware alerts for neglected subjects (3+ days without study), remaining hours towards the weekly target, low confidence subjects, upcoming exams, and active study streaks.
- **Bonus Features**: Built-in Focus Timer, Exam Countdown, Focus Mode (YouTube, Google, and user-added study apps), and optional Student Login with Firebase.

## Deploying to GitHub Pages

1. Push this repository to GitHub (branch `main`).
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions** (the included `.github/workflows/deploy.yml` builds `dist/` and deploys automatically).
   - *Why?* GitHub Pages cannot run uncompiled `.tsx` files directly from the repository root—it must serve the built `dist/` folder produced by `npm run build`.

## Tools & Libraries Used

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Lucide React icons
- Firebase (Authentication & Cloud Firestore for optional student accounts)
- Built with Google AI Studio
