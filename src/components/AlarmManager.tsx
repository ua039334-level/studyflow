import React, { useState } from 'react';
import { Alarm } from '../types';
import { Bell, Plus, Trash2, Clock, Check, X } from 'lucide-react';

interface AlarmManagerProps {
  alarms: Alarm[];
  onAddAlarm: (alarm: Omit<Alarm, 'id' | 'enabled'>) => void;
  onToggleAlarm: (alarmId: string) => void;
  onDeleteAlarm: (alarmId: string) => void;
}

export const AlarmManager: React.FC<AlarmManagerProps> = ({
  alarms,
  onAddAlarm,
  onToggleAlarm,
  onDeleteAlarm,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState('');
  const [time, setTime] = useState('08:00');
  const [repeat, setRepeat] = useState<'Once' | 'Daily' | 'Weekdays'>('Daily');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !time) return;

    onAddAlarm({
      label: label.trim(),
      time,
      repeat,
    });

    setLabel('');
    setTime('08:00');
    setRepeat('Daily');
    setShowAddForm(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <Bell className="w-7 h-7 text-sky-400" />
            Alarms & Study Reminders
          </h1>
          <p className="text-sm text-slate-400">
            Set custom study alarms that notify you with audio alerts while using StudyFlow.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm((prev) => !prev)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-md shadow-sky-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Close Form' : 'Add New Alarm'}
        </button>
      </div>

      {/* Add Alarm Form Modal / Card */}
      {showAddForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 animate-in slide-in-from-top duration-200">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-sky-400" />
            Create Study Alarm
          </h3>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Alarm Label *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Morning Focus Session"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Alarm Time (24h) *
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Repeat Option
              </label>
              <div className="flex items-center gap-2">
                {(['Once', 'Daily', 'Weekdays'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRepeat(r)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${
                      repeat === r
                        ? 'bg-sky-500/15 border-sky-500 text-sky-400'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-end justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs shadow-md shadow-sky-500/20 hover:bg-sky-400 transition-all"
              >
                Save Alarm
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Alarms List */}
      <div className="space-y-3">
        {alarms.length === 0 ? (
          <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400">
            <Bell className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <p className="text-sm font-semibold">No active alarms set</p>
            <p className="text-xs text-slate-500 mt-1">Add a study reminder to stay on schedule!</p>
          </div>
        ) : (
          alarms.map((alarm) => (
            <div
              key={alarm.id}
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                alarm.enabled
                  ? 'bg-slate-900 border-slate-800 shadow-md'
                  : 'bg-slate-900/40 border-slate-800/60 opacity-60'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center font-mono font-black text-lg ${
                    alarm.enabled
                      ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                  }`}
                >
                  {alarm.time}
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-100">{alarm.label}</h3>
                  <p className="text-xs text-slate-400 font-medium">
                    Repeat: <span className="text-sky-300 font-semibold">{alarm.repeat}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Custom Toggle Switch */}
                <button
                  onClick={() => onToggleAlarm(alarm.id)}
                  className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center relative ${
                    alarm.enabled ? 'bg-sky-500 justify-end' : 'bg-slate-800 justify-start border border-slate-700'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-slate-950 shadow-md" />
                </button>

                <button
                  onClick={() => onDeleteAlarm(alarm.id)}
                  title="Delete Alarm"
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
