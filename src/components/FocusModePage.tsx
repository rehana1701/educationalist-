import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Globe,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Youtube,
} from 'lucide-react';
import { FocusApp } from '../types/study';
import { PRESET_SUBJECTS } from '../utils/studyCalculations';

interface FocusModePageProps {
  apps: FocusApp[];
  existingSubjects: string[];
  onAddApp: (app: Omit<FocusApp, 'id'>) => void;
  onDeleteApp: (id: string) => void;
  onExitFocusMode: () => void;
  onLogFocusSession: (subject: string, minutes: number) => void;
}

function normalizeAndValidateUrl(rawUrl: string): { valid: boolean; normalized: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Enter a website URL.' };
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, normalized: '', error: 'URL must start with https:// or http://.' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, normalized: '', error: 'Enter a valid domain (e.g. khanacademy.org).' };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '', error: 'Enter a valid website URL.' };
  }
}

function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  // Direct 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname.includes('youtube.com')) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
      const embedMatch = url.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
      if (embedMatch) return embedMatch[1];
    }
  } catch {
    return null;
  }
  return null;
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function FocusModePage({
  apps,
  existingSubjects,
  onAddApp,
  onDeleteApp,
  onExitFocusMode,
  onLogFocusSession,
}: FocusModePageProps) {
  const subjectOptions = Array.from(new Set([...existingSubjects, ...PRESET_SUBJECTS]));
  const [activeSubject, setActiveSubject] = useState(subjectOptions[0] || 'Science');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  // Add custom app form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [appName, setAppName] = useState('');
  const [appUrl, setAppUrl] = useState('');
  const [appDescription, setAppDescription] = useState('');
  const [formErrors, setFormErrors] = useState<{ name?: string; url?: string }>({});

  // Quick study launch tools inside Focus Mode
  const [googleQuery, setGoogleQuery] = useState('');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [embeddedVideoId, setEmbeddedVideoId] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(elapsedSeconds % 60).padStart(2, '0');
  const loggableMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

  const handleAddAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { name?: string; url?: string } = {};

    const trimmedName = appName.trim();
    if (!trimmedName) {
      errors.name = 'App name is required.';
    } else if (trimmedName.length > 40) {
      errors.name = 'App name must be 40 characters or fewer.';
    }

    const urlCheck = normalizeAndValidateUrl(appUrl);
    if (!urlCheck.valid) {
      errors.url = urlCheck.error;
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    onAddApp({
      name: trimmedName,
      url: urlCheck.normalized,
      description: appDescription.trim() || undefined,
      isDefault: false,
    });

    setAppName('');
    setAppUrl('');
    setAppDescription('');
    setFormErrors({});
    setShowAddForm(false);
  };

  const handleYouTubeAction = (e: React.FormEvent) => {
    e.preventDefault();
    const videoId = extractYouTubeVideoId(youtubeInput);
    if (videoId) {
      setEmbeddedVideoId(videoId);
    }
  };

  const youtubeSearchUrl = youtubeInput.trim()
    ? `https://www.youtube.com/results?search_query=${encodeURIComponent(youtubeInput.trim())}`
    : 'https://www.youtube.com';

  const googleSearchUrl = googleQuery.trim()
    ? `https://www.google.com/search?q=${encodeURIComponent(googleQuery.trim())}`
    : 'https://www.google.com';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Clean Distraction-Free Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090E1A]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitFocusMode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-700 hover:text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit Focus Mode</span>
            </button>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs sm:text-sm tabular-nums">
            <span className="text-slate-400 hidden sm:inline">Focus time</span>
            <span className="rounded-md border border-slate-800 bg-slate-950/80 px-2.5 py-1 font-semibold text-sky-300">
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((prev) => !prev)}
              aria-label={timerRunning ? 'Pause focus timer' : 'Resume focus timer'}
              className="rounded-md border border-slate-800 bg-slate-900/80 p-1.5 text-slate-300 hover:text-sky-300 cursor-pointer"
            >
              {timerRunning ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setElapsedSeconds(0)}
              aria-label="Reset focus timer"
              className="rounded-md border border-slate-800 bg-slate-900/80 p-1.5 text-slate-300 hover:text-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {elapsedSeconds >= 60 ? (
            <button
              type="button"
              onClick={() => onLogFocusSession(activeSubject, loggableMinutes)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Log {loggableMinutes}m</span>
            </button>
          ) : (
            <span className="font-display text-sm font-semibold text-slate-300 whitespace-nowrap shrink-0 hidden sm:inline">
              Focus Mode
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        {/* Heading & Active Subject */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
              Focus Mode
            </h1>
            <p className="mt-1.5 text-sm text-slate-400 max-w-xl">
              Distraction-free study space. Only YouTube, Google, and your approved study apps are available here.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="focus-mode-subject" className="text-xs text-slate-400 whitespace-nowrap">
              Studying:
            </label>
            <select
              id="focus-mode-subject"
              value={activeSubject}
              onChange={(e) => setActiveSubject(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs sm:text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              {subjectOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Approved Study Apps List */}
        <section aria-labelledby="allowed-apps-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="allowed-apps-heading" className="font-display text-lg font-semibold text-slate-100">
                Allowed Study Apps
              </h2>
              <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                {apps.length} {apps.length === 1 ? 'app' : 'apps'} enabled for this study workspace
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowAddForm((prev) => !prev);
                setFormErrors({});
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showAddForm ? 'Cancel' : 'Add App'}</span>
            </button>
          </div>

          {/* Add App Form */}
          {showAddForm && (
            <form
              onSubmit={handleAddAppSubmit}
              noValidate
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 backdrop-blur-sm"
            >
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-100">
                  Add an App to Focus Mode
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Add trusted study tools like Khan Academy, Quizlet, Wikipedia, or Desmos.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="focus-app-name" className="block text-xs font-medium text-slate-300">
                    App Name
                  </label>
                  <input
                    id="focus-app-name"
                    type="text"
                    maxLength={40}
                    placeholder="e.g. Khan Academy"
                    value={appName}
                    onChange={(e) => {
                      setAppName(e.target.value);
                      if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-xs text-rose-400" role="alert">
                      {formErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="focus-app-url" className="block text-xs font-medium text-slate-300">
                    Website URL
                  </label>
                  <input
                    id="focus-app-url"
                    type="url"
                    placeholder="e.g. https://www.khanacademy.org"
                    value={appUrl}
                    onChange={(e) => {
                      setAppUrl(e.target.value);
                      if (formErrors.url) setFormErrors((prev) => ({ ...prev, url: undefined }));
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                  />
                  {formErrors.url && (
                    <p className="mt-1 text-xs text-rose-400" role="alert">
                      {formErrors.url}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="focus-app-desc" className="block text-xs font-medium text-slate-300">
                  Study purpose <span className="text-slate-500">(optional)</span>
                </label>
                <input
                  id="focus-app-desc"
                  type="text"
                  maxLength={80}
                  placeholder="e.g. Practice exercises and step-by-step hints"
                  value={appDescription}
                  onChange={(e) => setAppDescription(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-lg border border-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer"
                >
                  Add to Focus List
                </button>
              </div>
            </form>
          )}

          {/* Apps Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {apps.map((app) => {
              const isYouTube = app.id === 'default-youtube' || getHostname(app.url).includes('youtube.com');
              const isGoogle = app.id === 'default-google' || getHostname(app.url).includes('google.com');

              return (
                <div
                  key={app.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-slate-900/75 p-5 backdrop-blur-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-sky-300 shrink-0">
                          {isYouTube ? (
                            <Youtube className="h-5 w-5 text-rose-400" aria-hidden="true" />
                          ) : isGoogle ? (
                            <Search className="h-5 w-5 text-sky-300" aria-hidden="true" />
                          ) : (
                            <Globe className="h-5 w-5 text-sky-300" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-semibold text-slate-100 truncate">
                            {app.name}
                          </h3>
                          <p className="font-mono text-xs text-slate-400 truncate">
                            {getHostname(app.url)}
                          </p>
                        </div>
                      </div>

                      {!app.isDefault && (
                        <button
                          type="button"
                          onClick={() => onDeleteApp(app.id)}
                          aria-label={`Remove ${app.name} from focus mode`}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {app.description && (
                      <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                        {app.description}
                      </p>
                    )}

                    {/* Built-in study launch inputs for YouTube and Google */}
                    {isYouTube && (
                      <form onSubmit={handleYouTubeAction} className="mt-4 space-y-2">
                        <label htmlFor="yt-study-input" className="sr-only">
                          Search YouTube or paste lecture video URL
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="yt-study-input"
                            type="text"
                            placeholder="Paste video URL or search topic..."
                            value={youtubeInput}
                            onChange={(e) => setYoutubeInput(e.target.value)}
                            className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                          />
                          {extractYouTubeVideoId(youtubeInput) ? (
                            <button
                              type="submit"
                              className="rounded-lg border border-sky-400/50 bg-sky-400/15 px-3 py-2 text-xs font-medium text-sky-300 hover:bg-sky-400/25 cursor-pointer whitespace-nowrap"
                            >
                              Watch Here
                            </button>
                          ) : (
                            <a
                              href={youtubeSearchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-sky-300 whitespace-nowrap"
                            >
                              <span>Search</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </form>
                    )}

                    {isGoogle && (
                      <div className="mt-4 flex gap-2">
                        <label htmlFor="google-study-input" className="sr-only">
                          Search Google for study topic
                        </label>
                        <input
                          id="google-study-input"
                          type="text"
                          placeholder="Search study topic on Google..."
                          value={googleQuery}
                          onChange={(e) => setGoogleQuery(e.target.value)}
                          className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                        />
                        <a
                          href={googleSearchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-sky-300 whitespace-nowrap"
                        >
                          <span>Search</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 border-t border-slate-800/70 pt-3.5 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      {app.isDefault ? 'Default study app' : 'Custom added app'}
                    </span>
                    <a
                      href={app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/90 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:bg-sky-400 hover:text-slate-950 whitespace-nowrap"
                    >
                      <span>Open {app.name}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Distraction-free Embedded YouTube Lecture Player when user pastes a video link */}
        {embeddedVideoId && (
          <section
            aria-labelledby="embedded-lecture-heading"
            className="rounded-xl border border-slate-800/90 bg-slate-900/75 p-5 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 id="embedded-lecture-heading" className="font-display text-base font-semibold text-slate-100">
                Study Video Player
              </h2>
              <button
                type="button"
                onClick={() => setEmbeddedVideoId(null)}
                className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Close player
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-800 bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${embeddedVideoId}?rel=0`}
                title="Study lecture video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
