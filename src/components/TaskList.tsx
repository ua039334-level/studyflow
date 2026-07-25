import React, { useState } from 'react';
import { Task, Subject, Priority } from '../types';
import {
  Plus,
  Search,
  Filter,
  CheckSquare,
  Clock,
  Trash2,
  Edit2,
  Calendar,
  AlertCircle,
  FileText,
  Upload,
  CheckCircle2,
  Flag,
} from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  subjects: Subject[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleTask: (taskId: string) => void;
  onOpenPdfUploader: () => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  subjects,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onToggleTask,
  onOpenPdfUploader,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'priority' | 'subject'>('date');

  // Dates for grouping
  const todayStr = new Date().toISOString().split('T')[0];

  const getEndOfWeekDate = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() + (6 - day);
    d.setDate(diff);
    return d.toISOString().split('T')[0];
  };

  const endOfWeekStr = getEndOfWeekDate();

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subjects
        .find((s) => s.id === task.subjectId)
        ?.name.toLowerCase()
        .includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubject === 'ALL' || task.subjectId === selectedSubject;
    const matchesPriority = selectedPriority === 'ALL' || task.priority === selectedPriority;

    return matchesSearch && matchesSubject && matchesPriority;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'date') {
      return a.dueDate.localeCompare(b.dueDate);
    }
    if (sortBy === 'priority') {
      const priorityMap: Record<Priority, number> = { High: 3, Medium: 2, Low: 1 };
      return priorityMap[b.priority] - priorityMap[a.priority];
    }
    if (sortBy === 'subject') {
      const subA = subjects.find((s) => s.id === a.subjectId)?.name || '';
      const subB = subjects.find((s) => s.id === b.subjectId)?.name || '';
      return subA.localeCompare(subB);
    }
    return 0;
  });

  // Group tasks
  const todayTasks = sortedTasks.filter((t) => !t.completed && t.dueDate === todayStr);
  const thisWeekTasks = sortedTasks.filter(
    (t) => !t.completed && t.dueDate > todayStr && t.dueDate <= endOfWeekStr
  );
  const upcomingTasks = sortedTasks.filter((t) => !t.completed && t.dueDate > endOfWeekStr);
  const completedTasks = sortedTasks.filter((t) => t.completed);

  const renderTaskCard = (task: Task) => {
    const subject = subjects.find((s) => s.id === task.subjectId);
    return (
      <div
        key={task.id}
        className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border transition-all ${
          task.completed
            ? 'bg-slate-900/40 border-slate-800/80 opacity-60'
            : 'bg-slate-900 border-slate-800 hover:border-slate-700 shadow-md'
        }`}
      >
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <button
            onClick={() => onToggleTask(task.id)}
            className="mt-0.5 text-slate-400 hover:text-sky-400 transition-colors shrink-0"
          >
            {task.completed ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400/20" />
            ) : (
              <div className="w-5 h-5 rounded-md border-2 border-slate-600 group-hover:border-sky-400 transition-colors" />
            )}
          </button>

          <div className="space-y-1 flex-1 min-w-0">
            <h3
              className={`text-sm font-bold text-slate-100 truncate ${
                task.completed ? 'line-through text-slate-400' : ''
              }`}
            >
              {task.title}
            </h3>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {subject && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${subject.color}`}>
                  {subject.name}
                </span>
              )}

              <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {task.dueDate === todayStr ? 'Today' : task.dueDate}
                {task.dueTime ? ` @ ${task.dueTime}` : ''}
              </span>

              {(task.estimatedHours > 0 || task.estimatedMinutes > 0) && (
                <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  {task.estimatedHours > 0 ? `${task.estimatedHours}h ` : ''}
                  {task.estimatedMinutes > 0 ? `${task.estimatedMinutes}m` : ''}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
              task.priority === 'High'
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                : task.priority === 'Medium'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Flag className="w-3 h-3" />
            {task.priority}
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onEditTask(task)}
              title="Edit Task"
              className="p-1.5 text-slate-400 hover:text-sky-400 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDeleteTask(task.id)}
              title="Delete Task"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <CheckSquare className="w-7 h-7 text-sky-400" />
            Study Plan & Tasks
          </h1>
          <p className="text-sm text-slate-400">
            Organize assignments, track due dates, and attach study notes or PDFs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenPdfUploader}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 transition-all shadow-sm"
          >
            <Upload className="w-4 h-4 text-sky-400" />
            Upload PDF Note
          </button>
          <button
            onClick={onAddTask}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-md shadow-sky-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-lg">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tasks or subjects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 transition-colors"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold focus:outline-none focus:border-sky-500"
            >
              <option value="ALL">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold focus:outline-none focus:border-sky-500"
            >
              <option value="ALL">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold focus:outline-none focus:border-sky-500"
            >
              <option value="date">Sort by Due Date</option>
              <option value="priority">Sort by Priority</option>
              <option value="subject">Sort by Subject</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Groups */}
      <div className="space-y-8">
        {/* Today Group */}
        {todayTasks.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Due Today ({todayTasks.length})
            </h2>
            <div className="space-y-2.5">{todayTasks.map(renderTaskCard)}</div>
          </div>
        )}

        {/* This Week Group */}
        {thisWeekTasks.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              This Week ({thisWeekTasks.length})
            </h2>
            <div className="space-y-2.5">{thisWeekTasks.map(renderTaskCard)}</div>
          </div>
        )}

        {/* Upcoming Group */}
        {upcomingTasks.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Upcoming ({upcomingTasks.length})
            </h2>
            <div className="space-y-2.5">{upcomingTasks.map(renderTaskCard)}</div>
          </div>
        )}

        {/* Completed Tasks */}
        {completedTasks.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Completed Tasks ({completedTasks.length})
            </h2>
            <div className="space-y-2.5">{completedTasks.map(renderTaskCard)}</div>
          </div>
        )}

        {sortedTasks.length === 0 && (
          <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-3xl space-y-3">
            <AlertCircle className="w-10 h-10 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-200">No tasks found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try adjusting your search query or filters, or add a new study task to keep your momentum going!
            </p>
            <button
              onClick={onAddTask}
              className="mt-2 px-4 py-2 rounded-xl bg-sky-500 text-slate-950 text-xs font-bold shadow-md shadow-sky-500/20"
            >
              + Create New Task
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
