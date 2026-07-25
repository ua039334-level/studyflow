import React from 'react';
import { StudySession, Task, Settings, Subject } from '../types';
import { BarChart3, Flame, CheckCircle, Clock, Award, TrendingUp } from 'lucide-react';

interface StatsViewProps {
  sessions: StudySession[];
  tasks: Task[];
  subjects: Subject[];
  settings: Settings;
  streakDays: number;
}

export const StatsView: React.FC<StatsViewProps> = ({
  sessions,
  tasks,
  subjects,
  settings,
  streakDays,
}) => {
  // Calculate Task Completion Rate
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const taskCompletionRate =
    totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  // Calculate Last 7 Days Study Hours for Bar Chart
  const last7Days: { dayLabel: string; dateStr: string; hours: number }[] = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

    const daySessions = sessions.filter((s) => s.timestamp === dateStr && s.type === 'focus');
    const dayMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const hours = parseFloat((dayMinutes / 60).toFixed(1));

    last7Days.push({ dayLabel, dateStr, hours });
  }

  const maxDayHours = Math.max(1, ...last7Days.map((d) => d.hours));

  // Total Study Minutes All-Time
  const totalFocusMinutes = sessions
    .filter((s) => s.type === 'focus')
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalFocusHours = (totalFocusMinutes / 60).toFixed(1);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-sky-400" />
          Productivity & Study Analytics
        </h1>
        <p className="text-sm text-slate-400">
          Track your focus duration history, task completion rate, and study streak statistics.
        </p>
      </div>

      {/* Top Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1: Streak */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Study Streak</span>
            <Flame className="w-5 h-5" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400">{streakDays} Days</div>
          <p className="text-xs text-slate-400">Consecutive days with logged focus sessions</p>
        </div>

        {/* Metric 2: Completion Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Task Completion Rate</span>
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">{taskCompletionRate}%</div>
          <p className="text-xs text-slate-400">
            {completedTasksCount} of {totalTasksCount} tasks completed
          </p>
        </div>

        {/* Metric 3: Total Focus Hours */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-sky-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Hours Logged</span>
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-3xl font-extrabold text-sky-400">{totalFocusHours} Hrs</div>
          <p className="text-xs text-slate-400">Across {sessions.length} study sessions</p>
        </div>
      </div>

      {/* Weekly Study Hours Bar Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-sky-400" />
              Past 7 Days Study Hours
            </h2>
            <p className="text-xs text-slate-400">Daily focus time logged in hours</p>
          </div>
          <span className="text-xs font-bold text-sky-400 bg-sky-500/10 px-3 py-1 rounded-full border border-sky-500/20">
            Daily Target: {settings.dailyGoalHours}h
          </span>
        </div>

        {/* Bar Chart Graphics */}
        <div className="h-48 flex items-end justify-between gap-2 pt-6 px-2">
          {last7Days.map((d) => {
            const barHeightPercent = Math.min(100, Math.round((d.hours / maxDayHours) * 100));
            const hitTarget = d.hours >= settings.dailyGoalHours;

            return (
              <div key={d.dateStr} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[11px] font-extrabold font-mono text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                  {d.hours}h
                </span>

                <div className="w-full bg-slate-800/80 rounded-2xl h-full flex items-end p-1">
                  <div
                    className={`w-full rounded-xl transition-all duration-500 ${
                      hitTarget
                        ? 'bg-gradient-to-t from-emerald-500 to-teal-400 shadow-md shadow-emerald-500/20'
                        : d.hours > 0
                        ? 'bg-gradient-to-t from-sky-500 to-indigo-400'
                        : 'bg-slate-800'
                    }`}
                    style={{ height: `${Math.max(8, barHeightPercent)}%` }}
                  />
                </div>

                <span className="text-xs font-bold text-slate-400">{d.dayLabel}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
