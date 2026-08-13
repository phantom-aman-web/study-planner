import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { CircularProgress } from '../ui/Progress';
import { Button } from '../ui/Button';
import { Play, Pause, RotateCcw, RefreshCcw, Timer, Flame, BookOpen } from 'lucide-react';
import { TimerMode } from '../../types';

export const PomodoroTimer: React.FC = () => {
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
    courses,
    selectedCourseId,
    setSelectedCourseId,
    customPomodoroMinutes,
    setCustomPomodoroMinutes,
    settings,
    session,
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
    if (timerPhase === 'completed') return 'Done!';
    return timerMode === 'work' ? 'Ready' : 'Ready';
  })();

  const focusHours = Math.floor(todayFocusMinutes / 60);
  const focusMins = todayFocusMinutes % 60;
  const focusLabel = focusHours > 0 ? `${focusHours}h ${focusMins}m` : `${focusMins}m`;

  return (
    <Card variant="white" className="flex flex-col justify-between h-full relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute -top-10 -right-10 w-36 h-36 bg-pastel-yellowLight rounded-full blur-2xl opacity-60 pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between z-10 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-yellow-100 text-yellow-800">
            <Timer className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-charcoal-900 tracking-tight">Focus Pomodoro</h3>
            <p className="text-xs text-gray-400">Deep study session timer</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
            <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
            <span>{completedSessions} today</span>
          </div>
          {todayFocusMinutes > 0 && (
            <span className="text-[11px] font-semibold text-gray-500">{focusLabel} focused</span>
          )}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-gray-100/80 rounded-2xl z-10 mb-4">
        {(['work', 'shortBreak', 'longBreak', 'custom'] as TimerMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => setTimerMode(mode)}
            disabled={timerPhase === 'running' || timerPhase === 'paused'}
            className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50 ${
              timerMode === mode
                ? 'bg-charcoal-900 text-white shadow-xs'
                : 'text-gray-500 hover:text-charcoal-900'
            }`}
          >
            {mode === 'work' ? `Study ${settings.defaultPomodoroLength ?? 25}m`
              : mode === 'shortBreak' ? 'Break 5m'
              : mode === 'longBreak' ? 'Rest 15m'
              : 'Custom'}
          </button>
        ))}
      </div>

      {/* Custom duration input & presets */}
      {timerMode === 'custom' && (
        <div className="z-10 mb-3 space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {[25, 50, 10, 20].map((mins) => (
              <button
                key={mins}
                type="button"
                disabled={timerPhase === 'running' || timerPhase === 'paused'}
                onClick={() => {
                  setCustomInputVal(String(mins));
                  setCustomPomodoroMinutes(mins);
                  if (timerPhase === 'idle' || timerPhase === 'completed') {
                    setTimerMode('custom');
                  }
                }}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition-all ${
                  customPomodoroMinutes === mins
                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Timer className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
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
                // Reset the timer with new duration if idle/completed
                if (timerPhase === 'idle' || timerPhase === 'completed') {
                  setTimerMode('custom'); // trigger re-init
                }
              }}
              className="w-16 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 disabled:opacity-50"
            />
            <span className="text-xs text-gray-500 font-medium">custom min</span>
          </div>
        </div>
      )}

      {/* Course selector – for Work and Custom sessions */}
      {(timerMode === 'work' || timerMode === 'custom') && session && (
        <div className="z-10 mb-3 flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
          {courses.length === 0 ? (
            <span className="text-xs text-gray-400 italic">No courses yet — general focus session</span>
          ) : (
            <select
              value={selectedCourseId ?? ''}
              onChange={(e) => setSelectedCourseId(e.target.value || null)}
              disabled={timerPhase === 'running' || timerPhase === 'paused'}
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 disabled:opacity-50"
            >
              <option value="">— General focus —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {c.title}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Circular Timer */}
      <div className="flex flex-col items-center justify-center my-1 z-10">
        <CircularProgress
          percentage={percentage}
          size={160}
          strokeWidth={10}
          color={timerPhase === 'paused' ? '#94a3b8' : '#1F2937'}
          trackColor="#FEF08A"
        >
          <div className="flex flex-col items-center">
            <span className="text-3xl font-black tracking-tight text-charcoal-900 font-mono">
              {formatTime(timeRemaining)}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mt-0.5">
              {phaseLabel}
            </span>
          </div>
        </CircularProgress>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 mt-4 z-10">
        {/* Main action button */}
        {timerPhase === 'idle' || timerPhase === 'completed' ? (
          <Button
            variant="pastel-yellow"
            size="md"
            onClick={startTimer}
            className="font-bold text-charcoal-900 min-w-[120px]"
          >
            <Play className="w-4 h-4 fill-charcoal-900 mr-1.5" />
            {timerPhase === 'completed' ? 'Start Again' : 'Start Focus'}
          </Button>
        ) : timerPhase === 'running' ? (
          <Button
            variant="outline"
            size="md"
            onClick={pauseTimer}
            className="font-bold text-charcoal-900 min-w-[120px]"
          >
            <Pause className="w-4 h-4 fill-charcoal-900 mr-1.5" />
            Pause
          </Button>
        ) : (
          // paused
          <Button
            variant="pastel-yellow"
            size="md"
            onClick={resumeTimer}
            className="font-bold text-charcoal-900 min-w-[120px]"
          >
            <RefreshCcw className="w-4 h-4 mr-1.5" />
            Resume
          </Button>
        )}

        <button
          onClick={resetTimer}
          title="Reset Timer"
          className="p-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-charcoal-900 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
      
      {/* Session Summary Footer */}
      <div className="mt-6 pt-4 border-t border-gray-100 w-full flex items-center justify-between z-10">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Today's Progress</span>
        <div className="flex gap-1">
          {Array.from({ length: Math.min(completedSessions, 10) }).map((_, i) => (
            <div key={i} className="w-2 h-2 rounded-full bg-amber-400" />
          ))}
          {completedSessions > 10 && <span className="text-[10px] font-bold text-amber-500">+{completedSessions - 10}</span>}
          {completedSessions === 0 && <span className="text-[10px] text-gray-300 font-semibold italic">No sessions yet</span>}
        </div>
      </div>
    </Card>
  );
};
