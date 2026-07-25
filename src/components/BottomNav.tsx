import React from 'react';
import { NavTab } from '../types';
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
} from 'lucide-react';

interface BottomNavProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  todayTaskCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onTabChange, todayTaskCount }) => {
  const navItems: { tab: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { tab: 'dashboard', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { tab: 'tasks', label: 'Tasks', icon: <CheckSquare className="w-5 h-5" />, badge: todayTaskCount },
    { tab: 'timer', label: 'Timer', icon: <Timer className="w-5 h-5" /> },
    { tab: 'alarms', label: 'Alarms', icon: <Bell className="w-5 h-5" /> },
    { tab: 'ai-tutor', label: 'AI Tutor', icon: <Sparkles className="w-5 h-5" /> },
    { tab: 'subjects', label: 'Subjects', icon: <BookOpen className="w-5 h-5" /> },
    { tab: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
    { tab: 'stats', label: 'Stats', icon: <BarChart3 className="w-5 h-5" /> },
    { tab: 'settings', label: 'Settings', icon: <SettingsIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-slate-300 px-1 py-1.5 shadow-2xl">
      <div className="flex items-center justify-around overflow-x-auto scrollbar-none py-1 gap-1">
        {navItems.map((item) => {
          const isActive = currentTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => onTabChange(item.tab)}
              className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-1.5 rounded-xl transition-all ${
                isActive ? 'text-sky-400 bg-sky-500/10 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-sky-500 text-slate-950 text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5 whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
