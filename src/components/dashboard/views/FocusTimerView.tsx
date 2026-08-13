import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Card } from '../../ui/Card';
import { CircularProgress } from '../../ui/Progress';
import { Button } from '../../ui/Button';
import {
  Play, Pause, RotateCcw, RefreshCcw,
  Flame, Award, Clock, BookOpen, Sparkles, Loader2, Timer
} from 'lucide-react';
import { TimerMode } from '../../../types';

export const FocusTimerView: React.FC = () => {
  const {
    timerMode,
    timerPhase,
    setTimerMode,
    timeRemaining,
    isTimerRunning,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    completedSessions,
    todayFocusMinutes,
    todaySessionCount,
    focusStatsLoading,
    courses,
    selectedCourseId,
    setSelectedCourseId,
    settings,
    session,
    customPomodoroMinutes,
    setCustomPomodoroMinutes,
  } = useApp();

  const [customInputVal, setCustomInputVal] = useState(String(customPomodoroMinutes));

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getTotalTime = () => {
    if (timerMode === 'work') return (settings.defaultPomodoroLength ?? 25) * 60;
    if (timerMode === 'shortBreak') return 5 * 60;
    if (timerMode === 'custom') return Math.max(1, customPomodoroMinutes) * 60;
    return 15 * 60;
  };

  const total = getTotalTime();
  const elapsed = total - timeRemaining;
  const percentage = total > 0 ? Math.round((elapsed / total) * 100) : 0;

  const phaseLabel = (() => {
    if (timerPhase === 'running') return 'Focusing…';
    if (timerPhase === 'paused') return 'Paused';
    if (timerPhase === 'completed') return 'Session Complete!';
    return timerMode === 'work' || timerMode === 'custom' ? 'Ready to Focus' : 'Ready for Break';
  })();

  const focusHours = Math.floor(todayFocusMinutes / 60);
  const focusMins = todayFocusMinutes % 60;
  const focusLabel =
    todayFocusMinutes === 0
      ? '0m'
      : focusHours > 0
      ? `${focusHours}h ${focusMins}m`
      : `${focusMins}m`;

  const weeklyMinutes = todayFocusMinutes; // Would extend to weekly via getWeeklyStudySessions

  return (
    <div className="space-y-6 max-w-4xl mx-auto">

      {/* Top Banner */}
      <div className="text-center p-8 rounded-3xl bg-gradient-to-b from-pastel-yellowLight via-white to-gray-50 border border-yellow-200/60 shadow-soft">

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-100 border border-yellow-300 text-charcoal-900 text-xs font-bold mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Deep Focus Study Mode</span>
        </div>

        <h2 className="text-3xl font-extrabold text-charcoal-900 tracking-tight">Focus Pomodoro Environment</h2>
        <p className="text-sm font-medium text-gray-500 mt-2 max-w-md mx-auto">
          Eliminate distractions. Study in focused sprints with automatic break reminders.
        </p>

        {/* Mode Selector */}
        <div className="flex items-center justify-center gap-2 mt-6 max-w-md mx-auto p-1.5 bg-gray-100/80 rounded-full border border-gray-200/50">
          {(['work', 'shortBreak', 'longBreak', 'custom'] as TimerMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setTimerMode(mode)}
              disabled={timerPhase === 'running' || timerPhase === 'paused'}
              className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition-all disabled:opacity-50 capitalize ${
                timerMode === mode
                  ? 'bg-charcoal-900 text-white shadow-sm'
                  : 'text-gray-600 hover:text-charcoal-900'
              }`}
            >
              {mode === 'work' ? `Work ${settings.defaultPomodoroLength ?? 25}m`
                : mode === 'shortBreak' ? 'Break 5m'
                : mode === 'longBreak' ? 'Rest 15m'
                : 'Custom'}
            </button>
          ))}
        </div>

        {/* Quick presets and Custom duration input */}
        {timerMode === 'custom' && (
          <div className="mt-4 flex flex-col items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500">Quick Presets:</span>
              {[
                { label: 'Work 25m', val: 25 },
                { label: 'Deep Work 50m', val: 50 },
                { label: 'Break 10m', val: 10 },
                { label: 'Long Rest 20m', val: 20 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  type="button"
                  disabled={timerPhase === 'running' || timerPhase === 'paused'}
                  onClick={() => {
                    setCustomInputVal(String(preset.val));
                    setCustomPomodoroMinutes(preset.val);
                    if (timerPhase === 'idle' || timerPhase === 'completed') {
                      setTimerMode('custom');
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                    customPomodoroMinutes === preset.val
                      ? 'bg-amber-100 border-amber-300 text-amber-900'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center gap-2">
              <Timer className="w-4 h-4 text-gray-400" />
              <input
                type="number"
                min={1}
                max={240}
                value={customInputVal}
                disabled={timerPhase === 'running' || timerPhase === 'paused'}
                onChange={(e) => setCustomInputVal(e.target.value)}
                onBlur={() => {
                  const val = Math.max(1, Math.min(240, parseInt(customInputVal) || 30));
                  setCustomInputVal(String(val));
                  setCustomPomodoroMinutes(val);
                  if (timerPhase === 'idle' || timerPhase === 'completed') {
                    setTimerMode('custom');
                  }
                }}
                className="w-24 bg-white border border-gray-200 rounded-2xl px-3 py-2 text-sm font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 shadow-2xs disabled:opacity-50 text-center"
              />
              <span className="text-sm text-gray-500 font-medium">minutes</span>
            </div>
          </div>
        )}

        {/* Course selector for Work / Custom sessions */}
        {(timerMode === 'work' || timerMode === 'custom') && session && (
          <div className="mt-4 flex items-center justify-center gap-3 max-w-xs mx-auto">
            <BookOpen className="w-4 h-4 text-gray-400 flex-shrink-0" />
            {courses.length === 0 ? (
              <span className="text-xs text-gray-400 italic">
                No courses yet — you can still start a general focus session.
              </span>
            ) : (
              <select
                value={selectedCourseId ?? ''}
                onChange={(e) => setSelectedCourseId(e.target.value || null)}
                disabled={timerPhase === 'running' || timerPhase === 'paused'}
                className="flex-1 bg-white border border-gray-200 rounded-2xl px-4 py-2 text-sm font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 shadow-2xs disabled:opacity-50"
              >
                <option value="">— Focus on: General —</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.title}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {/* Big Circular Timer */}
        <div className="my-10 flex flex-col items-center justify-center">
          <CircularProgress
            percentage={percentage}
            size={220}
            strokeWidth={12}
            color={timerPhase === 'paused' ? '#94a3b8' : '#1F2937'}
            trackColor="#FEF08A"
          >
            <div className="flex flex-col items-center">
              <span className="text-5xl font-black tracking-tight text-charcoal-900 font-mono">
                {formatTime(timeRemaining)}
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400 mt-2">
                {phaseLabel}
              </span>
            </div>
          </CircularProgress>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          {timerPhase === 'idle' || timerPhase === 'completed' ? (
            <Button
              variant="pastel-yellow"
              size="lg"
              onClick={startTimer}
              className="font-bold text-charcoal-900 min-w-[180px] shadow-pastel hover:scale-105"
            >
              <Play className="w-5 h-5 fill-charcoal-900 mr-2" />
              {timerPhase === 'completed' ? 'Start New Session' : 'Start Focus Session'}
            </Button>
          ) : timerPhase === 'running' ? (
            <Button
              variant="outline"
              size="lg"
              onClick={pauseTimer}
              className="font-bold text-charcoal-900 min-w-[180px]"
            >
              <Pause className="w-5 h-5 fill-charcoal-900 mr-2" />
              Pause Timer
            </Button>
          ) : (
            <Button
              variant="pastel-yellow"
              size="lg"
              onClick={resumeTimer}
              className="font-bold text-charcoal-900 min-w-[180px] shadow-pastel hover:scale-105"
            >
              <RefreshCcw className="w-5 h-5 mr-2" />
              Resume Session
            </Button>
          )}

          <button
            onClick={resetTimer}
            className="p-3.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-charcoal-900 transition-colors shadow-2xs"
            title="Reset Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

      </div>

      {/* Focus Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

        <Card variant="pastel-yellow" className="p-5 text-center">
          <Flame className="w-6 h-6 text-amber-600 mx-auto mb-2" />
          {focusStatsLoading ? (
            <Loader2 className="w-6 h-6 text-amber-500 animate-spin mx-auto" />
          ) : (
            <div className="text-3xl font-extrabold text-charcoal-900">{todaySessionCount}</div>
          )}
          <div className="text-xs font-bold text-gray-700 mt-0.5">Sessions Today</div>
        </Card>

        <Card variant="pastel-pink" className="p-5 text-center">
          <Clock className="w-6 h-6 text-pink-600 mx-auto mb-2" />
          {focusStatsLoading ? (
            <Loader2 className="w-6 h-6 text-pink-500 animate-spin mx-auto" />
          ) : (
            <div className="text-3xl font-extrabold text-charcoal-900">{focusLabel}</div>
          )}
          <div className="text-xs font-bold text-gray-700 mt-0.5">Focus Today</div>
        </Card>

        <Card variant="pastel-lavender" className="p-5 text-center">
          <Award className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          {focusStatsLoading ? (
            <Loader2 className="w-6 h-6 text-purple-500 animate-spin mx-auto" />
          ) : (
            <div className="text-3xl font-extrabold text-charcoal-900">
              {completedSessions >= 4 ? '🔥' : completedSessions >= 2 ? '⚡' : completedSessions >= 1 ? '✓' : '—'}
            </div>
          )}
          <div className="text-xs font-bold text-gray-700 mt-0.5">
            {completedSessions >= 4
              ? 'On Fire!'
              : completedSessions >= 2
              ? 'Great Focus'
              : completedSessions === 1
              ? 'Getting Started'
              : 'No sessions yet'}
          </div>
        </Card>

      </div>
    </div>
  );
};
