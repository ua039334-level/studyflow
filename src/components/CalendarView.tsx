import React, { useState } from 'react';
import { Task, StudySession, Alarm, Subject } from '../types';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle,
  Clock,
  Bell,
  CheckSquare,
} from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  sessions: StudySession[];
  alarms: Alarm[];
  subjects: Subject[];
  onSelectDateAddTask: (dateStr: string) => void;
  onToggleTask: (taskId: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  sessions,
  alarms,
  subjects,
  onSelectDateAddTask,
  onToggleTask,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(new Date().toISOString().split('T')[0]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDateStr(today.toISOString().split('T')[0]);
  };

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Filter items for selected date
  const selectedDateTasks = tasks.filter((t) => t.dueDate === selectedDateStr);
  const selectedDateSessions = sessions.filter((s) => s.timestamp === selectedDateStr);

  return (
    <div className="space-y-6 animate-in fade-in duration-200 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <CalendarIcon className="w-7 h-7 text-sky-400" />
            Study Calendar
          </h1>
          <p className="text-sm text-slate-400">
            View scheduled assignments, past study sessions, and alarms by date.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-bold text-slate-100 px-3 min-w-[140px] text-center">
            {monthName}
          </span>
          <button
            onClick={handleNextMonth}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={handleToday}
            className="px-3 py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 font-bold text-xs border border-sky-500/30"
          >
            Today
          </button>
        </div>
      </div>

      {/* Main Grid & Selected Day Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          {/* Day Headers */}
          <div className="grid grid-cols-7 text-center text-xs font-bold uppercase text-slate-400 pb-2 border-b border-slate-800">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Date Cells */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {/* Empty Offset Cells */}
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-16 sm:h-20 rounded-2xl bg-slate-950/20 opacity-30" />
            ))}

            {/* Day Cells */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const isSelected = dateStr === selectedDateStr;
              const isToday = dateStr === new Date().toISOString().split('T')[0];

              const dayTasks = tasks.filter((t) => t.dueDate === dateStr);
              const daySessions = sessions.filter((s) => s.timestamp === dateStr);

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDateStr(dateStr)}
                  className={`h-16 sm:h-20 rounded-2xl p-1.5 flex flex-col justify-between text-left transition-all border relative overflow-hidden ${
                    isSelected
                      ? 'bg-sky-500/15 border-sky-400 text-sky-300 ring-2 ring-sky-400/50'
                      : isToday
                      ? 'bg-slate-800/90 border-amber-500/50 text-amber-300'
                      : 'bg-slate-800/40 border-slate-800 hover:border-slate-700 hover:bg-slate-800/80 text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold ${
                        isToday
                          ? 'w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-extrabold text-[10px]'
                          : ''
                      }`}
                    >
                      {dayNum}
                    </span>
                    {dayTasks.some((t) => t.priority === 'High' && !t.completed) && (
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                    )}
                  </div>

                  {/* Indicators */}
                  <div className="flex flex-col gap-0.5 mt-1">
                    {dayTasks.length > 0 && (
                      <span className="text-[10px] font-semibold text-sky-400 truncate">
                        • {dayTasks.length} task{dayTasks.length > 1 ? 's' : ''}
                      </span>
                    )}
                    {daySessions.length > 0 && (
                      <span className="text-[10px] font-semibold text-emerald-400 truncate">
                        • {daySessions.length} session{daySessions.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda Drawer */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-bold text-sky-400 uppercase tracking-widest">Selected Date</span>
                <h3 className="text-lg font-extrabold text-slate-100">{selectedDateStr}</h3>
              </div>
              <button
                onClick={() => onSelectDateAddTask(selectedDateStr)}
                className="p-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold transition-all"
                title="Add task for this date"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Scheduled Tasks */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-sky-400" />
                Tasks ({selectedDateTasks.length})
              </h4>

              {selectedDateTasks.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-2">No tasks due on this date.</p>
              ) : (
                selectedDateTasks.map((t) => {
                  const subject = subjects.find((s) => s.id === t.subjectId);
                  return (
                    <div
                      key={t.id}
                      className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={t.completed}
                          onChange={() => onToggleTask(t.id)}
                          className="w-4 h-4 rounded text-sky-500 accent-sky-500"
                        />
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-bold truncate ${
                              t.completed ? 'line-through text-slate-400' : 'text-slate-100'
                            }`}
                          >
                            {t.title}
                          </p>
                          {subject && (
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${subject.color}`}>
                              {subject.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Logged Sessions */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                Study Sessions ({selectedDateSessions.length})
              </h4>

              {selectedDateSessions.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-2">No study sessions logged on this date.</p>
              ) : (
                selectedDateSessions.map((s) => {
                  const subject = subjects.find((sub) => sub.id === s.subjectId);
                  return (
                    <div
                      key={s.id}
                      className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/40 flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-200 font-semibold">{subject?.name || 'General Study'}</span>
                      <span className="font-mono text-emerald-400 font-bold">{s.durationMinutes} mins</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <button
            onClick={() => onSelectDateAddTask(selectedDateStr)}
            className="w-full py-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 font-bold text-xs border border-sky-500/30 transition-all flex items-center justify-center gap-2 mt-4"
          >
            <Plus className="w-4 h-4" />
            Schedule Task for {selectedDateStr}
          </button>
        </div>
      </div>
    </div>
  );
};
