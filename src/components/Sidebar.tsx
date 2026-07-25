import React from 'react';
import { NavTab, UserProfile } from '../types';
import {
  Home,
  CheckSquare,
  Timer,
  Bell,
  BookOpen,
  Sparkles,
  Calendar,
  BarChart3,
  Settings as SettingsIcon,
  GraduationCap,
  Flame,
  LogIn,
  User,
  ShieldCheck,
} from 'lucide-react';

interface SidebarProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  todayTaskCount: number;
  streakDays: number;
  currentUser?: UserProfile;
  onOpenLoginModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  todayTaskCount,
  streakDays,
  currentUser,
  onOpenLoginModal,
}) => {
  const navItems: { tab: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { tab: 'dashboard', label: 'Dashboard', icon: <Home className="w-5 h-5" /> },
    { tab: 'tasks', label: 'Tasks & Notes', icon: <CheckSquare className="w-5 h-5" />, badge: todayTaskCount },
    { tab: 'timer', label: 'Study Timer', icon: <Timer className="w-5 h-5" /> },
    { tab: 'alarms', label: 'Alarms', icon: <Bell className="w-5 h-5" /> },
    { tab: 'subjects', label: 'Subjects', icon: <BookOpen className="w-5 h-5" /> },
    { tab: 'ai-tutor', label: 'AI Tutor', icon: <Sparkles className="w-5 h-5" /> },
    { tab: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
    { tab: 'stats', label: 'Statistics', icon: <BarChart3 className="w-5 h-5" /> },
    { tab: 'settings', label: 'Settings', icon: <SettingsIcon className="w-5 h-5" /> },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-slate-900 dark:bg-slate-950 text-slate-100 min-h-screen border-r border-slate-800 p-4 transition-colors">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-3 py-4 mb-3 border-b border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-sky-300 via-indigo-200 to-white bg-clip-text text-transparent">
            StudyFlow
          </h1>
          <p className="text-xs text-slate-400 font-medium">Smart Productivity</p>
        </div>
      </div>

      {/* User Account Card */}
      <div className="mx-1 mb-4 p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0 font-bold text-xs">
            {currentUser?.isLoggedIn ? (
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            ) : (
              <User className="w-5 h-5 text-slate-400" />
            )}
          </div>
          <div className="truncate">
            <div className="text-xs font-extrabold text-slate-100 truncate">
              {currentUser?.isLoggedIn ? currentUser.name : 'Guest Student'}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {currentUser?.isLoggedIn ? currentUser.email : 'Not signed in'}
            </div>
          </div>
        </div>

        <button
          onClick={onOpenLoginModal}
          className="p-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/20 text-xs font-bold transition-all shrink-0 ml-1"
          title={currentUser?.isLoggedIn ? 'Account Details' : 'Sign In'}
        >
          {currentUser?.isLoggedIn ? <SettingsIcon className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
        </button>
      </div>

      {/* Streak Banner */}
      <div className="mx-1 mb-4 p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Flame className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Study Streak</div>
            <div className="text-sm font-bold text-slate-100">{streakDays} Days Strong</div>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const isActive = currentTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => onTabChange(item.tab)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                isActive
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30 font-semibold shadow-sm shadow-sky-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? 'text-sky-400' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    isActive ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer info */}
      <div className="pt-4 border-t border-slate-800 text-xs text-slate-500 text-center">
        StudyFlow v1.0 • Academic Hub
      </div>
    </aside>
  );
};

