import { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw } from 'lucide-react';
import { PRESET_SUBJECTS } from '../utils/studyCalculations';

interface FocusTimerProps {
  existingSubjects: string[];
  onLogCompletedTimer: (subject: string, minutes: number) => void;
}

const TIMER_PRESETS = [25, 45, 60];

export function FocusTimer({ existingSubjects, onLogCompletedTimer }: FocusTimerProps) {
  const subjectOptions = Array.from(new Set([...existingSubjects, ...PRESET_SUBJECTS]));
  const [selectedSubject, setSelectedSubject] = useState(subjectOptions[0] || 'Science');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const totalSeconds = durationMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsRemaining);
  const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
  const progressPct = totalSeconds > 0 ? Math.round((elapsedSeconds / totalSeconds) * 100) : 0;

  const minsDisplay = String(Math.floor(secondsRemaining / 60)).padStart(2, '0');
  const secsDisplay = String(secondsRemaining % 60).padStart(2, '0');

  const handleSelectPreset = (mins: number) => {
    setIsRunning(false);
    setDurationMinutes(mins);
    setSecondsRemaining(mins * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsRemaining(durationMinutes * 60);
  };

  const handleLogTimer = () => {
    const minsToLog = secondsRemaining === 0 ? durationMinutes : elapsedMinutes;
    setIsRunning(false);
    onLogCompletedTimer(selectedSubject, minsToLog);
    setSecondsRemaining(durationMinutes * 60);
  };

  return (
    <section
      id="timer"
      aria-labelledby="timer-heading"
      className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-slate-900/70 p-5 sm:p-6 backdrop-blur-sm"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold text-slate-100">
              Focus Timer
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Run a timed study sprint and save elapsed minutes straight to your log.
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5">
            {TIMER_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`rounded-md px-2.5 py-1 text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                  durationMinutes === preset
                    ? 'bg-sky-400/15 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset}m
              </button>
            ))}
          </div>
        </div>

        {/* Subject select */}
        <div className="mt-5">
          <label htmlFor="timer-subject" className="block text-xs font-medium text-slate-400">
            Active subject
          </label>
          <select
            id="timer-subject"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
          >
            {subjectOptions.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>

        {/* Clock Readout */}
        <div className="my-6 flex flex-col items-center justify-center rounded-xl border border-slate-800/80 bg-slate-950/60 py-7">
          <span className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight text-slate-50 tabular-nums">
            {minsDisplay}:{secsDisplay}
          </span>
          <span className="mt-2 text-xs text-slate-400 tabular-nums">
            {secondsRemaining === 0
              ? 'Sprint complete — ready to log'
              : isRunning
                ? `Studying ${selectedSubject}`
                : elapsedSeconds > 0
                  ? `${Math.floor(elapsedSeconds / 60)}m ${elapsedSeconds % 60}s elapsed`
                  : 'Ready to start'}
          </span>

          <div className="mt-4 h-1.5 w-48 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-sky-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            if (secondsRemaining === 0) {
              setSecondsRemaining(durationMinutes * 60);
            }
            setIsRunning((prev) => !prev);
          }}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-sky-400 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 cursor-pointer whitespace-nowrap"
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{secondsRemaining === 0 ? 'Restart' : elapsedSeconds > 0 ? 'Resume' : 'Start Sprint'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset timer"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset</span>
        </button>

        {elapsedSeconds >= 60 && (
          <button
            type="button"
            onClick={handleLogTimer}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20 cursor-pointer whitespace-nowrap"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Log {secondsRemaining === 0 ? durationMinutes : elapsedMinutes}m</span>
          </button>
        )}
      </div>
    </section>
  );
}
