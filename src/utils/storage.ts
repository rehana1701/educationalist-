import { ExamItem, FocusApp, StudySession } from '../types/study';
import { getOffsetDateStr } from './studyCalculations';

const SESSIONS_KEY = 'studysprint_sessions_v1';
const GOAL_KEY = 'studysprint_weekly_goal_v1';
const EXAMS_KEY = 'studysprint_exams_v1';
const ATMOSPHERE_KEY = 'studysprint_atmosphere_v1';
const FOCUS_APPS_KEY = 'studysprint_focus_apps_v1';

export const DEFAULT_WEEKLY_GOAL_HOURS = 14;

export const DEFAULT_FOCUS_APPS: FocusApp[] = [
  {
    id: 'default-youtube',
    name: 'YouTube',
    url: 'https://www.youtube.com',
    description: 'Video lectures, tutorials, and subject walkthroughs',
    isDefault: true,
  },
  {
    id: 'default-google',
    name: 'Google',
    url: 'https://www.google.com',
    description: 'Quick research, definitions, and academic sources',
    isDefault: true,
  },
];

export function createSampleSessions(): StudySession[] {
  const now = Date.now();
  return [
    {
      id: 'sample-1',
      date: getOffsetDateStr(0),
      subject: 'Computer Science',
      minutes: 120,
      confidence: 5,
      notes: 'Dynamic programming & graph traversal drills',
      createdAt: now - 1000,
    },
    {
      id: 'sample-2',
      date: getOffsetDateStr(-1),
      subject: 'Mathematics',
      minutes: 150,
      confidence: 4,
      notes: 'Integration by parts and differential equations',
      createdAt: now - 2000,
    },
    {
      id: 'sample-3',
      date: getOffsetDateStr(-2),
      subject: 'History',
      minutes: 90,
      confidence: 2,
      notes: 'Industrial Revolution primary source timelines',
      createdAt: now - 3000,
    },
    {
      id: 'sample-4',
      date: getOffsetDateStr(-3),
      subject: 'Science',
      minutes: 60,
      confidence: 3,
      notes: 'Cellular respiration & enzyme kinetics review',
      createdAt: now - 4000,
    },
    {
      id: 'sample-5',
      date: getOffsetDateStr(-8),
      subject: 'Mathematics',
      minutes: 90,
      confidence: 4,
      notes: 'Linear algebra eigenvalues problem set',
      createdAt: now - 5000,
    },
  ];
}

export function createSampleExams(): ExamItem[] {
  return [
    {
      id: 'exam-1',
      subject: 'Science',
      title: 'Biochemistry Midterm',
      examDate: getOffsetDateStr(9),
    },
    {
      id: 'exam-2',
      subject: 'History',
      title: 'Modern World Essay Assessment',
      examDate: getOffsetDateStr(16),
    },
  ];
}

export function loadSessions(): StudySession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (raw === null) {
      const seeded = createSampleSessions();
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return createSampleSessions();
  }
}

export function saveSessions(sessions: StudySession[]): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadWeeklyGoal(): number {
  try {
    const raw = localStorage.getItem(GOAL_KEY);
    if (raw === null) {
      localStorage.setItem(GOAL_KEY, String(DEFAULT_WEEKLY_GOAL_HOURS));
      return DEFAULT_WEEKLY_GOAL_HOURS;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 168) {
      return DEFAULT_WEEKLY_GOAL_HOURS;
    }
    return parsed;
  } catch {
    return DEFAULT_WEEKLY_GOAL_HOURS;
  }
}

export function saveWeeklyGoal(hours: number): void {
  try {
    localStorage.setItem(GOAL_KEY, String(hours));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadExams(): ExamItem[] {
  try {
    const raw = localStorage.getItem(EXAMS_KEY);
    if (raw === null) {
      const seeded = createSampleExams();
      localStorage.setItem(EXAMS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return createSampleExams();
  }
}

export function saveExams(exams: ExamItem[]): void {
  try {
    localStorage.setItem(EXAMS_KEY, JSON.stringify(exams));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadAtmosphereEnabled(): boolean {
  try {
    const raw = localStorage.getItem(ATMOSPHERE_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveAtmosphereEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(ATMOSPHERE_KEY, String(enabled));
  } catch {
    // Ignore
  }
}

export function loadFocusApps(): FocusApp[] {
  try {
    const raw = localStorage.getItem(FOCUS_APPS_KEY);
    if (raw === null) {
      localStorage.setItem(FOCUS_APPS_KEY, JSON.stringify(DEFAULT_FOCUS_APPS));
      return DEFAULT_FOCUS_APPS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_FOCUS_APPS;
    return parsed;
  } catch {
    return DEFAULT_FOCUS_APPS;
  }
}

export function saveFocusApps(apps: FocusApp[]): void {
  try {
    localStorage.setItem(FOCUS_APPS_KEY, JSON.stringify(apps));
  } catch {
    // Ignore
  }
}
