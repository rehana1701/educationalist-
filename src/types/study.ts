export type ConfidenceRating = 1 | 2 | 3 | 4 | 5;

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD (local calendar date)
  subject: string;
  minutes: number;
  confidence: ConfidenceRating;
  notes?: string;
  createdAt: number;
}

export interface ExamItem {
  id: string;
  subject: string;
  title: string;
  examDate: string; // YYYY-MM-DD
}

export interface SubjectStat {
  subject: string;
  totalMinutes: number;
  weeklyMinutes: number;
  sessionCount: number;
  avgConfidence: number;
  lowestConfidence: ConfidenceRating;
  lastStudiedDate: string;
  daysSinceLastStudied: number;
}

export interface DailyActivity {
  date: string;
  dayLabel: string;
  minutes: number;
}

export interface SmartAlert {
  id: string;
  severity: 'warning' | 'info' | 'success' | 'danger';
  category: 'inactivity' | 'goal' | 'confidence' | 'streak' | 'exam';
  message: string;
  detail: string;
}

export interface FilterState {
  searchQuery: string;
  subject: string; // 'ALL' or subject name
  dateFrom: string;
  dateTo: string;
  windowScope: 'all' | 'week';
}

export interface ValidationResult {
  valid: boolean;
  errors: {
    date?: string;
    subject?: string;
    minutes?: string;
    confidence?: string;
  };
}

export interface FocusApp {
  id: string;
  name: string;
  url: string;
  description?: string;
  isDefault?: boolean;
}

