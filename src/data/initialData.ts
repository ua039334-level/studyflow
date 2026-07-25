import { Subject, Task, StudySession, Alarm, Settings, UploadedPdf } from '../types';

export const INITIAL_SUBJECTS: Subject[] = [
  { id: 'subj-1', name: 'General', color: 'bg-emerald-500 text-emerald-50 border-emerald-600' },
  { id: 'subj-2', name: 'Mathematics', color: 'bg-indigo-500 text-indigo-50 border-indigo-600' },
  { id: 'subj-3', name: 'Science', color: 'bg-amber-500 text-amber-50 border-amber-600' },
];

export const INITIAL_TASKS: Task[] = [];

export const INITIAL_SESSIONS: StudySession[] = [];

export const INITIAL_ALARMS: Alarm[] = [];

export const INITIAL_PDFS: UploadedPdf[] = [];

export const MOTIVATIONAL_QUOTES = [
  { quote: "Success isn't always about greatness. It's about consistency. Consistent hard work leads to success.", author: "Dwayne Johnson" },
  { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { quote: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
  { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { quote: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { quote: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
];

export const INITIAL_SETTINGS: Settings = {
  darkMode: false,
  dailyGoalHours: 3.5,
  focusDurationMinutes: 25,
  breakDurationMinutes: 5,
  alarmSoundEnabled: true,
};

