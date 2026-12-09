import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Compass, RotateCcw, Snowflake } from 'lucide-react';
import { DashboardOverview } from './components/DashboardOverview';
import { ExamCountdown } from './components/ExamCountdown';
import { FocusModePage } from './components/FocusModePage';
import { FocusTimer } from './components/FocusTimer';
import { Header } from './components/Header';
import { SessionFormModal } from './components/SessionFormModal';
import { SessionHistory } from './components/SessionHistory';
import { StudentLoginPage } from './components/StudentLoginPage';
import { WinterAtmosphere } from './components/WinterAtmosphere';
import { auth } from './firebase';
import {
  createExamInCloud,
  createFocusAppInCloud,
  createSessionInCloud,
  deleteExamInCloud,
  deleteFocusAppInCloud,
  deleteSessionInCloud,
  ensureStudentProfileAndLoad,
  updateGoalInCloud,
  updateSessionInCloud,
} from './services/firestoreSync';
import { ConfidenceRating, ExamItem, FilterState, FocusApp, StudySession } from './types/study';
import {
  createSampleExams,
  createSampleSessions,
  DEFAULT_WEEKLY_GOAL_HOURS,
  loadAtmosphereEnabled,
  loadExams,
  loadFocusApps,
  loadSessions,
  loadWeeklyGoal,
  saveAtmosphereEnabled,
  saveExams,
  saveFocusApps,
  saveSessions,
  saveWeeklyGoal,
} from './utils/storage';
import {
  computeDailyActivityLast7Days,
  computeStudyStreak,
  computeSubjectStats,
  generateSmartAlerts,
  isInLast7Days,
} from './utils/studyCalculations';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cloudLoading, setCloudLoading] = useState<boolean>(false);
  const [showLoginPage, setShowLoginPage] = useState<boolean>(false);

  const [sessions, setSessions] = useState<StudySession[]>(() => loadSessions());
  const [weeklyGoalHours, setWeeklyGoalHours] = useState<number>(() => loadWeeklyGoal());
  const [exams, setExams] = useState<ExamItem[]>(() => loadExams());
  const [atmosphereEnabled, setAtmosphereEnabled] = useState<boolean>(() =>
    loadAtmosphereEnabled()
  );
  const [focusApps, setFocusApps] = useState<FocusApp[]>(() => loadFocusApps());
  const [isFocusMode, setIsFocusMode] = useState(false);

  const [activeSection, setActiveSection] = useState<
    'overview' | 'history' | 'timer' | 'exams'
  >('overview');

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    subject: 'ALL',
    dateFrom: '',
    dateTo: '',
    windowScope: 'all',
  });

  // Modal state for Add / Edit session
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [prefillSubject, setPrefillSubject] = useState<string | undefined>(undefined);
  const [prefillMinutes, setPrefillMinutes] = useState<number | undefined>(undefined);

  // Undo delete toast
  const [deletedBackup, setDeletedBackup] = useState<StudySession | null>(null);

  // Subscribe to Firebase Auth state (gates Firestore access vs Guest Mode localStorage)
  useEffect(() => {
    if (!auth) return;
    let cancelled = false;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (cancelled) return;
      setCurrentUser(user);

      if (user) {
        setCloudLoading(true);
        try {
          const cloudData = await ensureStudentProfileAndLoad(user);
          if (!cancelled) {
            setSessions(cloudData.sessions);
            setWeeklyGoalHours(cloudData.weeklyGoalHours);
            setExams(cloudData.exams);
            setFocusApps(cloudData.focusApps);
            setDeletedBackup(null);
          }
        } finally {
          if (!cancelled) setCloudLoading(false);
        }
      } else {
        // Guest mode: restore browser localStorage state cleanly
        setSessions(loadSessions());
        setWeeklyGoalHours(loadWeeklyGoal());
        setExams(loadExams());
        setFocusApps(loadFocusApps());
        setDeletedBackup(null);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Persist to localStorage ONLY when in Guest Mode (unauthenticated)
  useEffect(() => {
    if (!currentUser) saveSessions(sessions);
  }, [sessions, currentUser]);

  useEffect(() => {
    if (!currentUser) saveWeeklyGoal(weeklyGoalHours);
  }, [weeklyGoalHours, currentUser]);

  useEffect(() => {
    if (!currentUser) saveExams(exams);
  }, [exams, currentUser]);

  useEffect(() => {
    if (!currentUser) saveFocusApps(focusApps);
  }, [focusApps, currentUser]);

  useEffect(() => {
    saveAtmosphereEnabled(atmosphereEnabled);
  }, [atmosphereEnabled]);

  useEffect(() => {
    if (!deletedBackup) return;
    const timer = window.setTimeout(() => setDeletedBackup(null), 6000);
    return () => window.clearTimeout(timer);
  }, [deletedBackup]);

  // Derived analytics (recalculated immediately on any add/edit/delete/goal change)
  const subjectStats = useMemo(() => computeSubjectStats(sessions), [sessions]);
  const dailyActivity = useMemo(
    () => computeDailyActivityLast7Days(sessions),
    [sessions]
  );
  const streak = useMemo(() => computeStudyStreak(sessions), [sessions]);
  const weeklyMinutes = useMemo(
    () =>
      sessions
        .filter((s) => isInLast7Days(s.date))
        .reduce((acc, s) => acc + s.minutes, 0),
    [sessions]
  );
  const alerts = useMemo(
    () =>
      generateSmartAlerts({
        sessions,
        subjectStats,
        weeklyMinutes,
        weeklyGoalHours,
        streak,
        exams,
      }),
    [sessions, subjectStats, weeklyMinutes, weeklyGoalHours, streak, exams]
  );

  const existingSubjects = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of sessions) {
      const key = s.subject.trim().toLowerCase();
      if (!map.has(key)) map.set(key, s.subject.trim());
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [sessions]);

  const studentLabel = currentUser
    ? currentUser.displayName?.split(' ')[0] || 'Account'
    : 'Student Login';

  const handleNavigate = (section: 'overview' | 'history' | 'timer' | 'exams') => {
    setActiveSection(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenNewSession = (subject?: string, minutes?: number) => {
    setEditingSession(null);
    setPrefillSubject(subject);
    setPrefillMinutes(minutes);
    setModalOpen(true);
  };

  const handleEditSession = (session: StudySession) => {
    setEditingSession(session);
    setPrefillSubject(undefined);
    setPrefillMinutes(undefined);
    setModalOpen(true);
  };

  const handleSaveSession = (data: {
    id?: string;
    date: string;
    subject: string;
    minutes: number;
    confidence: ConfidenceRating;
    notes?: string;
  }) => {
    if (data.id) {
      const updatedSession: StudySession = {
        id: data.id,
        date: data.date,
        subject: data.subject,
        minutes: data.minutes,
        confidence: data.confidence,
        notes: data.notes,
        createdAt: sessions.find((s) => s.id === data.id)?.createdAt ?? Date.now(),
      };
      setSessions((prev) =>
        prev.map((item) => (item.id === data.id ? updatedSession : item))
      );
      if (currentUser) {
        void updateSessionInCloud(currentUser.uid, updatedSession);
      }
    } else {
      const newEntry: StudySession = {
        id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: data.date,
        subject: data.subject,
        minutes: data.minutes,
        confidence: data.confidence,
        notes: data.notes,
        createdAt: Date.now(),
      };
      setSessions((prev) => [newEntry, ...prev]);
      if (currentUser) {
        void createSessionInCloud(currentUser.uid, newEntry);
      }
    }
  };

  const handleDeleteSession = (id: string) => {
    const target = sessions.find((s) => s.id === id);
    if (target) {
      setDeletedBackup(target);
    }
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (currentUser) {
      void deleteSessionInCloud(currentUser.uid, id);
    }
  };

  const handleUndoDelete = () => {
    if (!deletedBackup) return;
    const restored = deletedBackup;
    setSessions((prev) => [restored, ...prev]);
    setDeletedBackup(null);
    if (currentUser) {
      void createSessionInCloud(currentUser.uid, restored);
    }
  };

  const handleUpdateWeeklyGoal = (hours: number) => {
    setWeeklyGoalHours(hours);
    if (currentUser) {
      void updateGoalInCloud(currentUser.uid, hours);
    }
  };

  const handleSelectSubjectFilter = (subject: string) => {
    setFilters((prev) => ({
      ...prev,
      subject: prev.subject.toLowerCase() === subject.toLowerCase() ? 'ALL' : subject,
    }));
    handleNavigate('history');
  };

  const handleAddExam = (exam: Omit<ExamItem, 'id'>) => {
    const newExam: ExamItem = {
      ...exam,
      id: `exam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setExams((prev) => [...prev, newExam]);
    if (currentUser) {
      void createExamInCloud(currentUser.uid, newExam);
    }
  };

  const handleDeleteExam = (id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
    if (currentUser) {
      void deleteExamInCloud(currentUser.uid, id);
    }
  };

  const handleAddFocusApp = (app: Omit<FocusApp, 'id'>) => {
    const newApp: FocusApp = {
      ...app,
      id: `focus-app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setFocusApps((prev) => [...prev, newApp]);
    if (currentUser) {
      void createFocusAppInCloud(currentUser.uid, newApp);
    }
  };

  const handleDeleteFocusApp = (id: string) => {
    setFocusApps((prev) => prev.filter((app) => app.id !== id));
    if (currentUser) {
      void deleteFocusAppInCloud(currentUser.uid, id);
    }
  };

  const handleEnterFocusMode = () => {
    setIsFocusMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitFocusMode = () => {
    setIsFocusMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetSampleData = () => {
    const sampleSessions = createSampleSessions();
    const sampleExams = createSampleExams();

    if (currentUser) {
      for (const existingSession of sessions) {
        void deleteSessionInCloud(currentUser.uid, existingSession.id);
      }
      for (const existingExam of exams) {
        void deleteExamInCloud(currentUser.uid, existingExam.id);
      }
      for (const s of sampleSessions) {
        void createSessionInCloud(currentUser.uid, s);
      }
      for (const ex of sampleExams) {
        void createExamInCloud(currentUser.uid, ex);
      }
      void updateGoalInCloud(currentUser.uid, DEFAULT_WEEKLY_GOAL_HOURS);
    }

    setSessions(sampleSessions);
    setExams(sampleExams);
    setWeeklyGoalHours(DEFAULT_WEEKLY_GOAL_HOURS);
    setFilters({
      searchQuery: '',
      subject: 'ALL',
      dateFrom: '',
      dateTo: '',
      windowScope: 'all',
    });
    setDeletedBackup(null);
  };

  return (
    <div className="relative min-h-screen bg-[#090E1A] text-slate-100">
      {/* Subtle deep atmospheric backdrop gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(56, 189, 248, 0.10), transparent 65%), radial-gradient(ellipse 60% 45% at 85% 90%, rgba(99, 102, 241, 0.07), transparent 60%)',
        }}
      />

      {/* Glowing cursor & falling light snowflakes */}
      <WinterAtmosphere enabled={atmosphereEnabled} />

      <div className="relative z-20 flex min-h-screen flex-col">
        {showLoginPage ? (
          <StudentLoginPage
            currentUser={currentUser}
            onContinueWithoutLogin={() => {
              setShowLoginPage(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAuthSuccess={() => {
              setShowLoginPage(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isFocusMode ? (
          <FocusModePage
            apps={focusApps}
            existingSubjects={existingSubjects}
            onAddApp={handleAddFocusApp}
            onDeleteApp={handleDeleteFocusApp}
            onExitFocusMode={handleExitFocusMode}
            onLogFocusSession={(subj, mins) => handleOpenNewSession(subj, mins)}
          />
        ) : (
          <>
            <Header
              activeSection={activeSection}
              studentLabel={studentLabel}
              onNavigate={handleNavigate}
              onOpenNewSession={() => handleOpenNewSession()}
              onOpenLogin={() => {
                setShowLoginPage(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Mobile quick navigation strip (non-sticky so viewport stays clean on phones) */}
            <nav
              aria-label="Mobile sections"
              className="flex items-center gap-2 overflow-x-auto border-b border-slate-800/70 bg-slate-950/50 px-4 py-2.5 md:hidden"
            >
              {(
                [
                  ['overview', 'Overview'],
                  ['history', 'Session Log'],
                  ['timer', 'Focus Timer'],
                  ['exams', 'Exams'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavigate(id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    activeSection === id
                      ? 'bg-sky-400/15 text-sky-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setShowLoginPage(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="rounded-md px-3 py-1.5 text-xs font-medium text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {studentLabel}
              </button>
            </nav>

            <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-6 sm:px-6 sm:py-8">
              {/* Quiet account mode notice */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-3 text-xs text-slate-400">
                <span>
                  {cloudLoading
                    ? 'Loading your student account...'
                    : currentUser
                      ? `Signed in as ${currentUser.displayName || currentUser.email} · Synced to your student profile`
                      : 'Guest Mode · Saved locally in this browser (no login required)'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowLoginPage(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-medium text-sky-300 hover:text-sky-200 hover:underline cursor-pointer whitespace-nowrap"
                >
                  {currentUser ? 'Switch student / Sign out' : 'Sign in as a student'}
                </button>
              </div>

              <DashboardOverview
                sessions={sessions}
                subjectStats={subjectStats}
                dailyActivity={dailyActivity}
                weeklyGoalHours={weeklyGoalHours}
                streak={streak}
                alerts={alerts}
                onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
                onQuickLogSubject={(subj) => handleOpenNewSession(subj)}
                onSelectSubjectFilter={handleSelectSubjectFilter}
              />

              <SessionHistory
                sessions={sessions}
                subjects={existingSubjects}
                filters={filters}
                onChangeFilters={setFilters}
                onEditSession={handleEditSession}
                onDeleteSession={handleDeleteSession}
                onOpenNewSession={() => handleOpenNewSession()}
                onResetSampleData={handleResetSampleData}
              />

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
                <FocusTimer
                  existingSubjects={existingSubjects}
                  onLogCompletedTimer={(subj, mins) => handleOpenNewSession(subj, mins)}
                />
                <ExamCountdown
                  exams={exams}
                  existingSubjects={existingSubjects}
                  onAddExam={handleAddExam}
                  onDeleteExam={handleDeleteExam}
                  onQuickLogSubject={(subj) => handleOpenNewSession(subj)}
                />
              </div>

              {/* Focus Mode Launcher at the end of the page */}
              <section
                aria-labelledby="focus-mode-cta-heading"
                className="flex flex-col gap-4 rounded-xl border border-slate-800/90 bg-slate-900/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 backdrop-blur-sm"
              >
                <div>
                  <h2
                    id="focus-mode-cta-heading"
                    className="font-display text-lg font-semibold text-slate-100"
                  >
                    Need a distraction-free environment?
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-400">
                    Switch to Focus Mode where only YouTube, Google, and your approved study apps are available.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleEnterFocusMode}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm shadow-sky-500/20 transition-colors hover:bg-sky-300 active:bg-sky-500 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Focus Mode</span>
                </button>
              </section>
            </main>

            <footer className="border-t border-slate-800/80 bg-[#090E1A]/80">
              <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p>
                  {currentUser
                    ? 'StudySprint · Study logs, targets, and exams synced to your student account.'
                    : 'StudySprint · All study logs, targets, and exam dates are saved locally in your browser.'}
                </p>
                <button
                  type="button"
                  onClick={() => setAtmosphereEnabled((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-md border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-700 hover:text-sky-300 cursor-pointer whitespace-nowrap"
                >
                  <Snowflake className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  <span>Snow &amp; Cursor Glow: {atmosphereEnabled ? 'On' : 'Off'}</span>
                </button>
              </div>
            </footer>
          </>
        )}
      </div>

      {/* Add / Edit Study Session Modal */}
      <SessionFormModal
        isOpen={modalOpen}
        editingSession={editingSession}
        prefillSubject={prefillSubject}
        prefillMinutes={prefillMinutes}
        existingSubjects={existingSubjects}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveSession}
      />

      {/* Undo Delete Toast */}
      {deletedBackup && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-xs text-slate-200 shadow-xl"
        >
          <span>
            Removed {deletedBackup.subject} ({deletedBackup.minutes}m)
          </span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
        </div>
      )}
    </div>
  );
}
