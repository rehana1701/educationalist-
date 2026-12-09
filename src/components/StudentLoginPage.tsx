import { useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import { ArrowLeft, BookOpen, CheckCircle2, LogIn, LogOut, ShieldCheck, UserCircle2 } from 'lucide-react';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';

interface StudentLoginPageProps {
  currentUser: User | null;
  onContinueWithoutLogin: () => void;
  onAuthSuccess: () => void;
}

export function StudentLoginPage({
  currentUser,
  onContinueWithoutLogin,
  onAuthSuccess,
}: StudentLoginPageProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setError(
        'Cloud login is not configured in this deployment. Click "Continue without Login" below to use StudySprint in Guest Mode.'
      );
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onAuthSuccess();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing login.');
      } else if (code === 'auth/popup-blocked') {
        setError('Popup was blocked by your browser. Please allow popups and try again.');
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          'This domain is not yet authorized in Firebase Authentication settings. Add your GitHub Pages domain in Firebase Console, or use Guest Mode below.'
        );
      } else {
        setError('Unable to sign in right now. You can try again or continue without login.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    setLoading(true);
    setError(null);
    try {
      await signOut(auth);
    } catch {
      setError('Unable to sign out right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-800/80 bg-[#090E1A]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
          <span className="font-display text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
            StudySprint
          </span>

          <button
            type="button"
            onClick={onContinueWithoutLogin}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-700 hover:text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Planner</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-10">
        <div className="w-full rounded-xl border border-slate-800/90 bg-slate-900/80 p-6 sm:p-7 backdrop-blur-md shadow-2xl">
          {currentUser ? (
            <div className="space-y-6">
              <div className="flex items-center gap-3.5">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName || 'Student avatar'}
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-full border border-slate-700 object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-sky-300">
                    <UserCircle2 className="h-7 w-7" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <h1 className="font-display text-xl font-semibold text-slate-50 truncate">
                    {currentUser.displayName || 'Student Account'}
                  </h1>
                  <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                </div>
              </div>

              <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/[0.06] p-3.5 flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
                <p className="text-xs text-slate-300 leading-relaxed">
                  Your study sessions, weekly targets, exam countdowns, and Focus Mode apps are privately synced to your student account.
                </p>
              </div>

              {error && (
                <p className="text-xs text-rose-400" role="alert">
                  {error}
                </p>
              )}

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onContinueWithoutLogin}
                  className="w-full rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 cursor-pointer"
                >
                  Open My Study Dashboard
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSignOut}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{loading ? 'Signing out...' : 'Sign Out / Switch Student'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
                  Student Login
                </h1>
                <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
                  Sign in with your Google account so each student keeps private study logs, targets, and exam dates—or jump straight in without logging in.
                </p>
              </div>

              <div className="space-y-2.5 border-y border-slate-800/80 py-4 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
                  <span>Private per-student workspace isolated by your account</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <BookOpen className="mt-0.5 h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
                  <span>Guest Mode also works offline in your browser with zero setup</span>
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-rose-400/25 bg-rose-500/10 p-3 text-xs text-rose-300" role="alert">
                  {error}
                </p>
              )}

              <div className="space-y-3">
                {isFirebaseConfigured ? (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogleSignIn}
                    className="inline-flex w-full items-center justify-center gap-2.5 rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm shadow-sky-500/20 transition-colors hover:bg-sky-300 disabled:opacity-60 cursor-pointer"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>{loading ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
                  </button>
                ) : (
                  <p className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-300 leading-relaxed">
                    This public deployment runs in browser-only Guest Mode with no API keys or login required. All study logs stay saved in your browser.
                  </p>
                )}

                <button
                  type="button"
                  onClick={onContinueWithoutLogin}
                  className={`w-full rounded-lg px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    isFirebaseConfigured
                      ? 'border border-slate-700 bg-slate-950/70 text-slate-200 hover:border-slate-600 hover:bg-slate-800/80'
                      : 'bg-sky-400 font-semibold text-slate-950 hover:bg-sky-300'
                  }`}
                >
                  Continue without Login (Guest Mode)
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
