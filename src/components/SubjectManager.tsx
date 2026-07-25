import React, { useState } from 'react';
import { Subject, StudySession } from '../types';
import { BookOpen, Plus, Clock, BarChart2, Palette, Trash2 } from 'lucide-react';

interface SubjectManagerProps {
  subjects: Subject[];
  sessions: StudySession[];
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onDeleteSubject: (subjectId: string) => void;
}

const COLOR_OPTIONS = [
  { label: 'Emerald', value: 'bg-emerald-500 text-emerald-50 border-emerald-600' },
  { label: 'Indigo', value: 'bg-indigo-500 text-indigo-50 border-indigo-600' },
  { label: 'Amber', value: 'bg-amber-500 text-amber-50 border-amber-600' },
  { label: 'Rose', value: 'bg-rose-500 text-rose-50 border-rose-600' },
  { label: 'Purple', value: 'bg-purple-500 text-purple-50 border-purple-600' },
  { label: 'Sky Blue', value: 'bg-sky-500 text-sky-50 border-sky-600' },
  { label: 'Teal', value: 'bg-teal-500 text-teal-50 border-teal-600' },
];

export const SubjectManager: React.FC<SubjectManagerProps> = ({
  subjects,
  sessions,
  onAddSubject,
  onDeleteSubject,
}) => {
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0].value);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddSubject({
      name: name.trim(),
      color: selectedColor,
    });

    setName('');
    setShowAddForm(false);
  };

  // Calculate total hours per subject
  const getSubjectStats = (subjectId: string) => {
    const subjectSessions = sessions.filter((s) => s.subjectId === subjectId && s.type === 'focus');
    const totalMinutes = subjectSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    return (totalMinutes / 60).toFixed(1);
  };

  // Find max hours for bar chart scaling
  const maxHours = Math.max(
    1,
    ...subjects.map((s) => parseFloat(getSubjectStats(s.id)))
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-sky-400" />
            Subjects & Courses
          </h1>
          <p className="text-sm text-slate-400">
            Manage your courses, customize color tags, and analyze total time invested.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm((prev) => !prev)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-md shadow-sky-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Close Form' : 'Add Subject'}
        </button>
      </div>

      {/* Add Subject Card */}
      {showAddForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 animate-in slide-in-from-top duration-200">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Palette className="w-4 h-4 text-sky-400" />
            New Subject Details
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Subject / Course Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Linear Algebra, Molecular Biology"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Color Badge Tag
              </label>
              <div className="flex flex-wrap gap-2">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setSelectedColor(c.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${c.value} ${
                      selectedColor === c.value ? 'ring-2 ring-sky-400 scale-105' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs shadow-md shadow-sky-500/20 hover:bg-sky-400"
              >
                Save Subject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bar Chart: Hours Studied per Subject */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-sky-400" />
            Study Hours per Subject
          </h2>
          <span className="text-xs text-slate-400 font-semibold">Total Sessions Logged</span>
        </div>

        <div className="space-y-4 pt-2">
          {subjects.map((subject) => {
            const hours = parseFloat(getSubjectStats(subject.id));
            const barWidthPercent = Math.min(100, Math.round((hours / maxHours) * 100));

            return (
              <div key={subject.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className={`px-2 py-0.5 rounded-md ${subject.color}`}>{subject.name}</span>
                  <span className="text-slate-200 font-mono">{hours} hrs</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-3 p-0.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-sky-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${barWidthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subject List Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((subject) => {
          const hours = getSubjectStats(subject.id);
          return (
            <div
              key={subject.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${subject.color}`}>
                  {subject.name}
                </span>

                {subjects.length > 1 && (
                  <button
                    onClick={() => onDeleteSubject(subject.id)}
                    title="Delete Subject"
                    className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-slate-300 pt-2 border-t border-slate-800">
                <Clock className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-medium text-slate-400">Total Spent:</span>
                <span className="text-sm font-extrabold text-slate-100 font-mono">{hours} Hours</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
