import React, { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged, signOut as fbSignOut } from 'firebase/auth';
import {
  NavTab,
  Task,
  Subject,
  StudySession,
  Alarm,
  UploadedPdf,
  Settings,
  UserProfile,
} from './types';
import {
  INITIAL_SUBJECTS,
  INITIAL_TASKS,
  INITIAL_SESSIONS,
  INITIAL_ALARMS,
  INITIAL_PDFS,
  INITIAL_SETTINGS,
} from './data/initialData';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { Dashboard } from './components/Dashboard';
import { TaskList } from './components/TaskList';
import { TaskFormModal } from './components/TaskFormModal';
import { Timer } from './components/Timer';
import { AlarmManager } from './components/AlarmManager';
import { AlarmModal } from './components/AlarmModal';
import { SubjectManager } from './components/SubjectManager';
import { CalendarView } from './components/CalendarView';
import { AITutor } from './components/AITutor';
import { PdfUploaderModal } from './components/PdfUploaderModal';
import { StatsView } from './components/StatsView';
import { SettingsView } from './components/SettingsView';
import { AndroidHeader } from './components/AndroidHeader';
import { LoginModal } from './components/LoginModal';

const STORAGE_KEYS = {
  SUBJECTS: 'studyflow_android_v1_subjects',
  TASKS: 'studyflow_android_v1_tasks',
  SESSIONS: 'studyflow_android_v1_sessions',
  ALARMS: 'studyflow_android_v1_alarms',
  PDFS: 'studyflow_android_v1_pdfs',
  SETTINGS: 'studyflow_android_v1_settings',
  USER: 'studyflow_android_v1_user',
};

const DEFAULT_GUEST_USER: UserProfile = {
  id: 'usr-guest',
  name: 'Guest Student',
  email: 'guest@studyflow.app',
  isLoggedIn: false,
};

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');

  // Load persistent user state
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    return saved ? JSON.parse(saved) : DEFAULT_GUEST_USER;
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Firebase Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser({
          id: user.uid,
          name: user.displayName || user.email?.split('@')[0].toUpperCase() || 'Student',
          email: user.email || 'student@university.edu',
          studentId: 'STU-FIREBASE',
          gradeLevel: 'Computer Science',
          isLoggedIn: true,
          avatarUrl: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}`,
        });
      }
    });
    return () => unsubscribe();
  }, []);

  // Load persistent state from LocalStorage or fall back to clean empty initial data
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
    return saved ? JSON.parse(saved) : INITIAL_SUBJECTS;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [sessions, setSessions] = useState<StudySession[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    return saved ? JSON.parse(saved) : INITIAL_SESSIONS;
  });

  const [alarms, setAlarms] = useState<Alarm[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ALARMS);
    return saved ? JSON.parse(saved) : INITIAL_ALARMS;
  });

  const [uploadedPdfs, setUploadedPdfs] = useState<UploadedPdf[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PDFS);
    return saved ? JSON.parse(saved) : INITIAL_PDFS;
  });

  const [activePdfId, setActivePdfId] = useState<string | null>(() => {
    return uploadedPdfs[0]?.id || null;
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  // PWA Deferred Prompt State for Android
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredInstallPrompt(null);
    }
  };

  // User auth handlers
  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  };

  const handleLogout = async () => {
    try {
      await fbSignOut(auth);
    } catch (e) {
      console.warn('Signout error:', e);
    }
    setCurrentUser(DEFAULT_GUEST_USER);
    localStorage.removeItem(STORAGE_KEYS.USER);
  };

  // Modals & Triggered Alarm State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskModalInitialDate, setTaskModalInitialDate] = useState<string | undefined>(undefined);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [activeTriggeredAlarm, setActiveTriggeredAlarm] = useState<Alarm | null>(null);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ALARMS, JSON.stringify(alarms));
  }, [alarms]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PDFS, JSON.stringify(uploadedPdfs));
  }, [uploadedPdfs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Android Back Button / Navigation Listener
  useEffect(() => {
    const handlePopState = () => {
      if (isLoginModalOpen) {
        setIsLoginModalOpen(false);
      } else if (isTaskModalOpen) {
        setIsTaskModalOpen(false);
      } else if (isPdfModalOpen) {
        setIsPdfModalOpen(false);
      } else if (activeTriggeredAlarm) {
        setActiveTriggeredAlarm(null);
      } else if (currentTab !== 'dashboard') {
        setCurrentTab('dashboard');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isLoginModalOpen, isTaskModalOpen, isPdfModalOpen, activeTriggeredAlarm, currentTab]);


  // Active Alarm Monitor Loop (checks current time HH:mm every second)
  useEffect(() => {
    const alarmCheckInterval = setInterval(() => {
      const now = new Date();
      const currentHHmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const todayStr = now.toISOString().split('T')[0];
      const dayOfWeek = now.getDay(); // 0 = Sun, 6 = Sat

      alarms.forEach((alarm) => {
        if (!alarm.enabled) return;
        if (alarm.lastTriggeredDate === `${todayStr}-${currentHHmm}`) return;

        if (alarm.time === currentHHmm) {
          // Check repeat condition
          let shouldTrigger = false;
          if (alarm.repeat === 'Once') shouldTrigger = true;
          else if (alarm.repeat === 'Daily') shouldTrigger = true;
          else if (alarm.repeat === 'Weekdays' && dayOfWeek >= 1 && dayOfWeek <= 5) shouldTrigger = true;

          if (shouldTrigger && !activeTriggeredAlarm) {
            setActiveTriggeredAlarm(alarm);
            // Trigger Android haptic vibration if available
            if ('vibrate' in navigator) {
              navigator.vibrate([200, 100, 200, 100, 300]);
            }
            // Mark last triggered
            setAlarms((prev) =>
              prev.map((a) =>
                a.id === alarm.id ? { ...a, lastTriggeredDate: `${todayStr}-${currentHHmm}` } : a
              )
            );
          }
        }
      });
    }, 1000);

    return () => clearInterval(alarmCheckInterval);
  }, [alarms, activeTriggeredAlarm]);

  // Calculate Study Streak Days
  const calculateStreakDays = () => {
    let streak = 0;
    const now = new Date();

    for (let i = 0; i < 365; i++) {
      const checkDate = new Date();
      checkDate.setDate(now.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];

      const hasSession = sessions.some((s) => s.timestamp === dateStr && s.type === 'focus');
      if (hasSession) {
        streak++;
      } else if (i === 0) {
        // Today hasn't had a session yet, continue checking yesterday
        continue;
      } else {
        break;
      }
    }
    return streak;
  };

  const streakDays = calculateStreakDays();
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTaskCount = tasks.filter((t) => t.dueDate === todayStr && !t.completed).length;

  // Task Handlers
  const handleSaveTask = (taskData: Omit<Task, 'id' | 'completed'> & { id?: string }) => {
    if (taskData.id) {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskData.id ? { ...t, ...taskData } : t))
      );
    } else {
      const newTask: Task = {
        ...taskData,
        id: `task-${Date.now()}`,
        completed: false,
      };
      setTasks((prev) => [newTask, ...prev]);
    }
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleToggleTask = (taskId: string) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(30);
    }
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : undefined,
            }
          : t
      )
    );
  };

  // Log Study Session Handler
  const handleLogSession = (newSessionData: Omit<StudySession, 'id'>) => {
    const newSession: StudySession = {
      ...newSessionData,
      id: `session-${Date.now()}`,
    };
    setSessions((prev) => [newSession, ...prev]);
  };

  // Alarm Handlers
  const handleAddAlarm = (alarmData: Omit<Alarm, 'id' | 'enabled'>) => {
    const newAlarm: Alarm = {
      ...alarmData,
      id: `alarm-${Date.now()}`,
      enabled: true,
    };
    setAlarms((prev) => [...prev, newAlarm]);
  };

  const handleToggleAlarm = (alarmId: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === alarmId ? { ...a, enabled: !a.enabled } : a))
    );
  };

  const handleDeleteAlarm = (alarmId: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== alarmId));
  };

  const handleSnoozeAlarm = () => {
    if (!activeTriggeredAlarm) return;
    const now = new Date();
    now.setMinutes(now.getMinutes() + 5);
    const snoozedHHmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const snoozedAlarm: Alarm = {
      id: `snooze-${Date.now()}`,
      label: `[Snoozed] ${activeTriggeredAlarm.label}`,
      time: snoozedHHmm,
      repeat: 'Once',
      enabled: true,
    };

    setAlarms((prev) => [...prev, snoozedAlarm]);
    setActiveTriggeredAlarm(null);
  };

  // Subject Handlers
  const handleAddSubject = (subjectData: Omit<Subject, 'id'>) => {
    const newSubject: Subject = {
      ...subjectData,
      id: `subj-${Date.now()}`,
    };
    setSubjects((prev) => [...prev, newSubject]);
  };

  const handleDeleteSubject = (subjectId: string) => {
    if (subjects.length <= 1) return;
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
  };

  // PDF Handler
  const handlePdfUploaded = (newPdf: UploadedPdf) => {
    setUploadedPdfs((prev) => [newPdf, ...prev]);
    setActivePdfId(newPdf.id);
  };

  // Clear All Data
  const handleClearAllData = () => {
    setTasks([]);
    setSessions([]);
    setAlarms([]);
    setUploadedPdfs([]);
    setActivePdfId(null);
    localStorage.removeItem(STORAGE_KEYS.TASKS);
    localStorage.removeItem(STORAGE_KEYS.SESSIONS);
    localStorage.removeItem(STORAGE_KEYS.ALARMS);
    localStorage.removeItem(STORAGE_KEYS.PDFS);
  };

  return (
    <div
      className={`min-h-screen font-sans antialiased transition-colors duration-200 ${
        settings.darkMode
          ? 'bg-slate-950 text-slate-100 dark'
          : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* Mobile Android Header */}
      <div className="md:hidden">
        <AndroidHeader
          onInstallPwa={handleInstallPwa}
          canInstallPwa={Boolean(deferredInstallPrompt)}
          currentUser={currentUser}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
        />
      </div>

      <div className="flex min-h-screen">
        {/* Desktop Navigation Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          todayTaskCount={todayTaskCount}
          streakDays={streakDays}
          currentUser={currentUser}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
        />

        {/* Main Content View Container */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto overflow-y-auto mb-16 md:mb-0">
          {currentTab === 'dashboard' && (
            <Dashboard
              tasks={tasks}
              sessions={sessions}
              subjects={subjects}
              settings={settings}
              streakDays={streakDays}
              onNavigate={setCurrentTab}
              onOpenAddTask={() => {
                setEditingTask(null);
                setTaskModalInitialDate(undefined);
                setIsTaskModalOpen(true);
              }}
              onToggleTask={handleToggleTask}
            />
          )}

          {currentTab === 'tasks' && (
            <TaskList
              tasks={tasks}
              subjects={subjects}
              onAddTask={() => {
                setEditingTask(null);
                setTaskModalInitialDate(undefined);
                setIsTaskModalOpen(true);
              }}
              onEditTask={(task) => {
                setEditingTask(task);
                setIsTaskModalOpen(true);
              }}
              onDeleteTask={handleDeleteTask}
              onToggleTask={handleToggleTask}
              onOpenPdfUploader={() => setIsPdfModalOpen(true)}
            />
          )}

          {currentTab === 'timer' && (
            <Timer
              subjects={subjects}
              tasks={tasks}
              settings={settings}
              onLogSession={handleLogSession}
            />
          )}

          {currentTab === 'alarms' && (
            <AlarmManager
              alarms={alarms}
              onAddAlarm={handleAddAlarm}
              onToggleAlarm={handleToggleAlarm}
              onDeleteAlarm={handleDeleteAlarm}
            />
          )}

          {currentTab === 'subjects' && (
            <SubjectManager
              subjects={subjects}
              sessions={sessions}
              onAddSubject={handleAddSubject}
              onDeleteSubject={handleDeleteSubject}
            />
          )}

          {currentTab === 'calendar' && (
            <CalendarView
              tasks={tasks}
              sessions={sessions}
              alarms={alarms}
              subjects={subjects}
              onSelectDateAddTask={(dateStr) => {
                setEditingTask(null);
                setTaskModalInitialDate(dateStr);
                setIsTaskModalOpen(true);
              }}
              onToggleTask={handleToggleTask}
            />
          )}

          {currentTab === 'ai-tutor' && (
            <AITutor
              uploadedPdfs={uploadedPdfs}
              activePdfId={activePdfId}
              onSelectActivePdf={setActivePdfId}
              onOpenPdfUploader={() => setIsPdfModalOpen(true)}
            />
          )}

          {currentTab === 'stats' && (
            <StatsView
              sessions={sessions}
              tasks={tasks}
              subjects={subjects}
              settings={settings}
              streakDays={streakDays}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={(newSettings) => setSettings((prev) => ({ ...prev, ...newSettings }))}
              onClearAllData={handleClearAllData}
              onInstallPwa={handleInstallPwa}
              canInstallPwa={Boolean(deferredInstallPrompt)}
              currentUser={currentUser}
              onOpenLoginModal={() => setIsLoginModalOpen(true)}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        todayTaskCount={todayTaskCount}
      />

      {/* Modals & Overlays */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
      />


      {/* Modals & Overlays */}
      <TaskFormModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        subjects={subjects}
        initialTask={editingTask}
        initialDate={taskModalInitialDate}
      />

      <PdfUploaderModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        onPdfUploaded={handlePdfUploaded}
      />

      {activeTriggeredAlarm && (
        <AlarmModal
          alarm={activeTriggeredAlarm}
          soundEnabled={settings.alarmSoundEnabled}
          onDismiss={() => setActiveTriggeredAlarm(null)}
          onSnooze={handleSnoozeAlarm}
        />
      )}
    </div>
  );
}

