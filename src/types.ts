export type Priority = 'Low' | 'Medium' | 'High';

export interface Subject {
  id: string;
  name: string;
  color: string; // Tailwind hex or class name
}

export interface Task {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: Priority;
  estimatedHours: number;
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: string; // ISO date string
}

export interface StudySession {
  id: string;
  subjectId: string;
  taskId?: string;
  durationMinutes: number;
  timestamp: string; // ISO string or YYYY-MM-DD
  type: 'focus' | 'break';
}

export interface Alarm {
  id: string;
  label: string;
  time: string; // HH:mm (24hr format)
  repeat: 'Once' | 'Daily' | 'Weekdays';
  enabled: boolean;
  lastTriggeredDate?: string; // YYYY-MM-DD to avoid re-triggering same minute
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export interface UploadedPdf {
  id: string;
  fileName: string;
  extractedText: string;
  uploadDate: string;
  pageCount: number;
}

export interface Settings {
  darkMode: boolean;
  dailyGoalHours: number; // e.g. 3
  focusDurationMinutes: number; // e.g. 25
  breakDurationMinutes: number; // e.g. 5
  alarmSoundEnabled: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  gradeLevel?: string;
  avatarUrl?: string;
  isLoggedIn: boolean;
}

export type NavTab =
  | 'dashboard'
  | 'tasks'
  | 'timer'
  | 'alarms'
  | 'subjects'
  | 'ai-tutor'
  | 'calendar'
  | 'stats'
  | 'settings';

