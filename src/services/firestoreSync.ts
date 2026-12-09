import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db as firestoreDb, handleFirestoreError, OperationType } from '../firebase';
import { ConfidenceRating, ExamItem, FocusApp, StudySession } from '../types/study';
import {
  createSampleExams,
  createSampleSessions,
  DEFAULT_FOCUS_APPS,
  DEFAULT_WEEKLY_GOAL_HOURS,
} from '../utils/storage';

export interface StudentCloudData {
  weeklyGoalHours: number;
  sessions: StudySession[];
  exams: ExamItem[];
  focusApps: FocusApp[];
}

function timestampToMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number') return value;
  return Date.now();
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function requireDb(): Firestore {
  if (!firestoreDb) {
    throw new Error('Firebase Firestore is not configured.');
  }
  return firestoreDb;
}

export async function ensureStudentProfileAndLoad(user: User): Promise<StudentCloudData> {
  const db = requireDb();
  const uid = user.uid;
  const profilePath = `users/${uid}`;
  const profileRef = doc(db, 'users', uid);

  let weeklyGoalHours = DEFAULT_WEEKLY_GOAL_HOURS;
  let isNewAccount = false;

  try {
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      isNewAccount = true;
      const safeName = clampString(user.displayName || user.email?.split('@')[0] || 'Student', 80);
      const safeEmail = clampString(user.email || `${uid}@student.local`, 160);
      await setDoc(profileRef, {
        uid,
        displayName: safeName,
        email: safeEmail,
        weeklyGoalHours: DEFAULT_WEEKLY_GOAL_HOURS,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      if (typeof data.weeklyGoalHours === 'number' && data.weeklyGoalHours > 0) {
        weeklyGoalHours = data.weeklyGoalHours;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }

  if (isNewAccount) {
    const batch = writeBatch(db);
    const seedSessions = createSampleSessions();
    const seedExams = createSampleExams();

    for (const s of seedSessions) {
      const ref = doc(db, 'users', uid, 'sessions', s.id);
      batch.set(ref, {
        ownerId: uid,
        date: s.date,
        subject: clampString(s.subject, 50),
        minutes: s.minutes,
        confidence: s.confidence,
        ...(s.notes ? { notes: clampString(s.notes, 120) } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const ex of seedExams) {
      const ref = doc(db, 'users', uid, 'exams', ex.id);
      batch.set(ref, {
        ownerId: uid,
        subject: clampString(ex.subject, 50),
        title: clampString(ex.title, 60),
        examDate: ex.examDate,
        createdAt: serverTimestamp(),
      });
    }

    for (const appItem of DEFAULT_FOCUS_APPS) {
      const ref = doc(db, 'users', uid, 'focusApps', appItem.id);
      batch.set(ref, {
        ownerId: uid,
        name: clampString(appItem.name, 40),
        url: clampString(appItem.url, 300),
        ...(appItem.description ? { description: clampString(appItem.description, 80) } : {}),
        isDefault: Boolean(appItem.isDefault),
        createdAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/seed`);
    }

    return {
      weeklyGoalHours,
      sessions: seedSessions,
      exams: seedExams,
      focusApps: DEFAULT_FOCUS_APPS,
    };
  }

  // Load existing collections with scoped ownerId queries
  let sessions: StudySession[] = [];
  let exams: ExamItem[] = [];
  let focusApps: FocusApp[] = [];

  const sessionsPath = `users/${uid}/sessions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'sessions'),
      where('ownerId', '==', uid),
      limit(200)
    );
    const snap = await getDocs(q);
    sessions = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        date: String(data.date),
        subject: String(data.subject),
        minutes: Number(data.minutes),
        confidence: Number(data.confidence) as ConfidenceRating,
        notes: typeof data.notes === 'string' && data.notes.length > 0 ? data.notes : undefined,
        createdAt: timestampToMillis(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, sessionsPath);
  }

  const examsPath = `users/${uid}/exams`;
  try {
    const q = query(
      collection(db, 'users', uid, 'exams'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    exams = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        subject: String(data.subject),
        title: String(data.title),
        examDate: String(data.examDate),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, examsPath);
  }

  const focusAppsPath = `users/${uid}/focusApps`;
  try {
    const q = query(
      collection(db, 'users', uid, 'focusApps'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    focusApps = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name),
        url: String(data.url),
        description:
          typeof data.description === 'string' && data.description.length > 0
            ? data.description
            : undefined,
        isDefault: Boolean(data.isDefault),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, focusAppsPath);
  }

  if (focusApps.length === 0) {
    focusApps = DEFAULT_FOCUS_APPS;
  }

  return {
    weeklyGoalHours,
    sessions,
    exams,
    focusApps,
  };
}

export async function createSessionInCloud(uid: string, session: StudySession): Promise<void> {
  const db = requireDb();
  const path = `users/${uid}/sessions/${session.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'sessions', session.id), {
      ownerId: uid,
      date: session.date,
      subject: clampString(session.subject, 50),
      minutes: session.minutes,
      confidence: session.confidence,
      ...(session.notes ? { notes: clampString(session.notes, 120) } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSessionInCloud(
  uid: string,
  session: StudySession
): Promise<void> {
  const db = requireDb();
  const path = `users/${uid}/sessions/${session.id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'sessions', session.id), {
      date: session.date,
      subject: clampString(session.subject, 50),
      minutes: session.minutes,
      confidence: session.confidence,
      notes: session.notes ? clampString(session.notes, 120) : '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSessionInCloud(uid: string, sessionId: string): Promise<void> {
  const db = requireDb();
  const path = `users/${uid}/sessions/${sessionId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'sessions', sessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateGoalInCloud(uid: string, weeklyGoalHours: number): Promise<void> {
  const db = requireDb();
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      weeklyGoalHours,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createExamInCloud(uid: string, exam: ExamItem): Promise<void> {
  const db = requireDb();
  const path = `users/${uid}/exams/${exam.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'exams', exam.id), {
      ownerId: uid,
      subject: clampString(exam.subject, 50),
      title: clampString(exam.title, 60),
      examDate: exam.examDate,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteExamInCloud(uid: string, examId: string): Promise<void> {
  const db = requireDb();
  const path = `users/${uid}/exams/${examId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'exams', examId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createFocusAppInCloud(uid: string, appItem: FocusApp): Promise<void> {
  const db = requireDb();
  const path = `users/${uid}/focusApps/${appItem.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'focusApps', appItem.id), {
      ownerId: uid,
      name: clampString(appItem.name, 40),
      url: clampString(appItem.url, 300),
      ...(appItem.description ? { description: clampString(appItem.description, 80) } : {}),
      isDefault: Boolean(appItem.isDefault),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFocusAppInCloud(uid: string, appId: string): Promise<void> {
  const db = requireDb();
  const path = `users/${uid}/focusApps/${appId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'focusApps', appId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
