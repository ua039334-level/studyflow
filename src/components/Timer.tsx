import React, { useState, useEffect, useRef } from 'react';
import { Subject, Task, StudySession, Settings } from '../types';
import { soundManager } from '../utils/audio';
import {
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Brain,
  CheckCircle,
  BookOpen,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface TimerProps {
  subjects: Subject[];
  tasks: Task[];
  settings: Settings;
  onLogSession: (session: Omit<StudySession, 'id'>) => void;
}

export const Timer: React.FC<TimerProps> = ({
  subjects,
  tasks,
  settings,
  onLogSession,
}) => {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  
  const focusTimeSeconds = settings.focusDurationMinutes * 60;
  const breakTimeSeconds = settings.breakDurationMinutes * 60;

  const [timeLeft, setTimeLeft] = useState(focusTimeSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(settings.alarmSoundEnabled);
  const [completedSessionsCount, setCompletedSessionsCount] = useState(0);

  const intervalRef = useRef<any>(null);

  // Sync settings when mode or default durations change
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(mode === 'focus' ? settings.focusDurationMinutes * 60 : settings.breakDurationMinutes * 60);
    }
  }, [settings.focusDurationMinutes, settings.breakDurationMinutes, mode]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, mode, selectedSubjectId, selectedTaskId, soundEnabled]);

  const handleSessionComplete = () => {
    setIsRunning(false);

    if (soundEnabled) {
      soundManager.playCompletionChime();
    }

    if (mode === 'focus') {
      // Log focus session
      onLogSession({
        subjectId: selectedSubjectId || subjects[0]?.id || 'general',
        taskId: selectedTaskId || undefined,
        durationMinutes: settings.focusDurationMinutes,
        timestamp: new Date().toISOString().split('T')[0],
        type: 'focus',
      });

      setCompletedSessionsCount((prev) => prev + 1);
      // Auto-switch to break
      setMode('break');
      setTimeLeft(settings.breakDurationMinutes * 60);
    } else {
      // Auto-switch to focus
      setMode('focus');
      setTimeLeft(settings.focusDurationMinutes * 60);
    }
  };

  const toggleStartPause = () => {
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(mode === 'focus' ? settings.focusDurationMinutes * 60 : settings.breakDurationMinutes * 60);
  };

  const handleModeChange = (newMode: 'focus' | 'break') => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(newMode === 'focus' ? settings.focusDurationMinutes * 60 : settings.breakDurationMinutes * 60);
  };

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Calculate percentage
  const totalSeconds = mode === 'focus' ? settings.focusDurationMinutes * 60 : settings.breakDurationMinutes * 60;
  const progressPercent = Math.round(((totalSeconds - timeLeft) / totalSeconds) * 100);

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);
  const activeTask = tasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      {/* Timer Header */}
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-black text-slate-100 flex items-center justify-center gap-2">
          <Brain className="w-7 h-7 text-sky-400" />
          Pomodoro Study Timer
        </h1>
        <p className="text-sm text-slate-400">
          Boost focus with regular intervals and track every study session.
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl max-w-sm mx-auto shadow-inner">
        <button
          onClick={() => handleModeChange('focus')}
          className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            mode === 'focus'
              ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Brain className="w-4 h-4" />
          Focus Session ({settings.focusDurationMinutes}m)
        </button>
        <button
          onClick={() => handleModeChange('break')}
          className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            mode === 'break'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Coffee className="w-4 h-4" />
          Rest Break ({settings.breakDurationMinutes}m)
        </button>
      </div>

      {/* Main Countdown Display Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden text-center space-y-6">
        {/* Subtle Background Glow */}
        <div
          className={`absolute inset-0 opacity-15 pointer-events-none blur-3xl transition-all duration-700 ${
            mode === 'focus' ? 'bg-sky-500' : 'bg-emerald-500'
          }`}
        />

        {/* Sound Toggle Button */}
        <button
          onClick={() => setSoundEnabled((prev) => !prev)}
          className="absolute top-6 right-6 p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700/60"
          title={soundEnabled ? 'Mute audio' : 'Unmute audio'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
        </button>

        {/* Subject & Task Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto text-left relative z-10">
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-sky-400" /> Active Subject
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs font-semibold focus:outline-none focus:border-sky-500"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Linked Task (Optional)
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs font-semibold focus:outline-none focus:border-sky-500"
            >
              <option value="">-- General Study --</option>
              {tasks
                .filter((t) => !t.completed && (selectedSubjectId ? t.subjectId === selectedSubjectId : true))
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Huge Digital Clock Timer Display */}
        <div className="relative py-4 my-2">
          <div
            className={`text-6xl md:text-8xl font-black font-mono tracking-wider transition-all duration-300 ${
              mode === 'focus' ? 'text-sky-400 drop-shadow-[0_0_25px_rgba(56,189,248,0.3)]' : 'text-emerald-400'
            }`}
          >
            {formatTime(timeLeft)}
          </div>

          <p className="text-xs font-semibold text-slate-400 mt-2 uppercase tracking-widest">
            {mode === 'focus' ? 'Focus Mode' : 'Relaxation Break'} • {progressPercent}% Progress
          </p>
        </div>

        {/* Progress Line */}
        <div className="w-full max-w-md mx-auto bg-slate-800 rounded-full h-2.5 overflow-hidden p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              mode === 'focus' ? 'bg-sky-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Timer Control Buttons */}
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            onClick={toggleStartPause}
            className={`px-8 py-3.5 rounded-2xl font-black text-base shadow-xl transition-all duration-150 flex items-center gap-2 hover:scale-105 active:scale-95 ${
              isRunning
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                : mode === 'focus'
                ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-sky-500/25'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/25'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5 fill-current" /> Pause
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current ml-0.5" /> Start Timer
              </>
            )}
          </button>

          <button
            onClick={handleReset}
            className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold border border-slate-700 transition-all hover:rotate-180 duration-300"
            title="Reset Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

        {/* Session Stats Counter */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-around text-xs text-slate-400 font-semibold">
          <div>
            Completed Sessions Today: <span className="text-sky-400 font-extrabold">{completedSessionsCount}</span>
          </div>
          <div>
            Active Subject:{' '}
            <span className="text-slate-200 font-bold">{activeSubject?.name || 'General'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
