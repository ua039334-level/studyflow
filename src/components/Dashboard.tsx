import React, { useState } from 'react';
import { Task, StudySession, Subject, Settings, NavTab } from '../types';
import { MOTIVATIONAL_QUOTES } from '../data/initialData';
import {
  CheckSquare,
  Timer,
  Sparkles,
  Plus,
  Flame,
  Clock,
  Award,
  ArrowRight,
  TrendingUp,
  Quote,
  RefreshCw,
} from 'lucide-react';

interface DashboardProps {
  tasks: Task[];
  sessions: StudySession[];
  subjects: Subject[];
  settings: Settings;
  streakDays: number;
  onNavigate: (tab: NavTab) => void;
  onOpenAddTask: () => void;
  onToggleTask: (taskId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  tasks,
  sessions,
  subjects,
  settings,
  streakDays,
  onNavigate,
  onOpenAddTask,
  onToggleTask,
}) => {
  const [quoteIndex, setQuoteIndex] = useState(0);

  const todayStr = new Date().toISOString().split('T')[0];

  // Tasks due today
  const todayTasks = tasks.filter((t) => t.dueDate === todayStr);
  const completedTodayTasks = todayTasks.filter((t) => t.completed).length;

  // Total study hours this week (last 7 days)
  const now = new Date();
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const weeklySessions = sessions.filter((s) => {
    const sessionDate = new Date(s.timestamp);
    return sessionDate >= sevenDaysAgo && s.type === 'focus';
  });

  const weeklyMinutes = weeklySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const weeklyHours = (weeklyMinutes / 60).toFixed(1);

  // Weekly Goal calculation
  const weeklyGoalHours = settings.dailyGoalHours * 7;
  const progressPercent = Math.min(100, Math.round((parseFloat(weeklyHours) / weeklyGoalHours) * 100));

  const currentQuote = MOTIVATIONAL_QUOTES[quoteIndex % MOTIVATIONAL_QUOTES.length];

  const handleNextQuote = () => {
    setQuoteIndex((prev) => prev + 1);
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200 pb-12">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border border-slate-800 p-6 rounded-3xl shadow-xl relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1 relative z-10">
          <p className="text-xs font-semibold text-sky-400 uppercase tracking-widest">{formattedDate}</p>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
            Welcome back, Student! 👋
          </h1>
          <p className="text-sm text-slate-400">
            You have <span className="font-semibold text-sky-300">{todayTasks.filter((t) => !t.completed).length} tasks</span> due today. Stay focused and reach your study goals!
          </p>
        </div>

        {/* Quick Access Actions */}
        <div className="flex flex-wrap items-center gap-2.5 relative z-10">
          <button
            onClick={onOpenAddTask}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-lg shadow-sky-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
          <button
            onClick={() => onNavigate('timer')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 transition-all"
          >
            <Timer className="w-4 h-4 text-emerald-400" />
            Timer
          </button>
          <button
            onClick={() => onNavigate('ai-tutor')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 font-semibold text-sm border border-indigo-500/30 transition-all"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            AI Tutor
          </button>
        </div>
      </div>

      {/* Motivational Quote Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-start justify-between gap-4 relative">
        <div className="flex gap-3">
          <Quote className="w-6 h-6 text-sky-400 shrink-0 mt-1" />
          <div>
            <p className="text-sm italic text-slate-200 font-medium">"{currentQuote.quote}"</p>
            <p className="text-xs text-sky-400 font-semibold mt-1">— {currentQuote.author}</p>
          </div>
        </div>
        <button
          onClick={handleNextQuote}
          title="New quote"
          className="p-2 text-slate-400 hover:text-sky-300 hover:bg-slate-800 rounded-lg transition-colors shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Today Tasks */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tasks Due Today</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-100">{todayTasks.length}</span>
              <span className="text-xs text-emerald-400 font-semibold">
                ({completedTodayTasks} done)
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {todayTasks.length === 0
                ? 'No tasks due today. Enjoy your study flow!'
                : `${todayTasks.length - completedTodayTasks} remaining`}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Study Streak */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Study Streak</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-amber-400">{streakDays}</span>
              <span className="text-xs text-slate-300 font-medium">Days</span>
            </div>
            <p className="text-xs text-slate-400">
              {streakDays > 0 ? 'Consecutive days with focus sessions!' : 'Complete a study session today to start your streak!'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Total Hours Studied This Week */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all sm:col-span-2 lg:col-span-1">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Weekly Focus Time</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-emerald-400">{weeklyHours}</span>
              <span className="text-xs text-slate-300 font-medium">/ {weeklyGoalHours} hrs goal</span>
            </div>
            <p className="text-xs text-slate-400">
              {progressPercent >= 100 ? '🎉 Weekly goal achieved!' : `${progressPercent}% of your weekly target`}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Weekly Progress Bar Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-slate-100">Weekly Goal Progress</h2>
          </div>
          <span className="text-sm font-extrabold text-sky-400 bg-sky-500/10 px-3 py-1 rounded-full border border-sky-500/20">
            {progressPercent}% Complete
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 rounded-full h-4 p-0.5 overflow-hidden relative">
          <div
            className="bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500 shadow-sm"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>{weeklyHours} Hours Logged</span>
          <span>Target: {weeklyGoalHours} Hours / Week</span>
        </div>
      </div>

      {/* Today's Tasks Preview Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-sky-400" />
            Today's Schedule & Tasks
          </h2>
          <button
            onClick={() => onNavigate('tasks')}
            className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 transition-colors"
          >
            View All Tasks
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {todayTasks.length === 0 ? (
          <div className="text-center py-8 text-slate-400 border border-dashed border-slate-800 rounded-xl">
            <p className="text-sm font-medium">No tasks scheduled for today!</p>
            <button
              onClick={onOpenAddTask}
              className="mt-2 text-xs font-bold text-sky-400 hover:underline"
            >
              + Add a new task for today
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {todayTasks.map((task) => {
              const subject = subjects.find((s) => s.id === task.subjectId);
              return (
                <div
                  key={task.id}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                    task.completed
                      ? 'bg-slate-900/50 border-slate-800/60 opacity-60'
                      : 'bg-slate-800/60 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      className="w-5 h-5 rounded-md text-sky-500 accent-sky-500 cursor-pointer"
                    />
                    <div>
                      <h4
                        className={`text-sm font-semibold ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        {subject && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${subject.color}`}>
                            {subject.name}
                          </span>
                        )}
                        {task.dueTime && (
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" />
                            {task.dueTime}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${
                      task.priority === 'High'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        : task.priority === 'Medium'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {task.priority} Priority
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
