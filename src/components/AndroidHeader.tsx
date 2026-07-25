import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Download, User, LogIn, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../types';

interface AndroidHeaderProps {
  onInstallPwa?: () => void;
  canInstallPwa?: boolean;
  currentUser?: UserProfile;
  onOpenLoginModal?: () => void;
}

export const AndroidHeader: React.FC<AndroidHeaderProps> = ({
  onInstallPwa,
  canInstallPwa,
  currentUser,
  onOpenLoginModal,
}) => {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full bg-slate-950/90 border-b border-slate-800/80 sticky top-0 z-30 backdrop-blur-md">
      {/* Native Android Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 text-[11px] font-mono font-semibold text-slate-400 bg-slate-900/60 border-b border-slate-800/40">
        <span className="text-slate-200">{timeStr || '12:00'}</span>
        <div className="flex items-center gap-2">
          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold uppercase tracking-wider">
            Android OS
          </span>
          <Wifi className="w-3.5 h-3.5 text-slate-300" />
          <Battery className="w-4 h-4 text-emerald-400" />
        </div>
      </div>

      {/* Top App Header Bar */}
      <div className="flex items-center justify-between px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-md shadow-sky-500/20 text-slate-950 font-black text-xs">
            SF
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-slate-100 flex items-center gap-1.5 leading-none">
              StudyFlow
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </h1>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">Mobile Android Edition</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canInstallPwa && onInstallPwa && (
            <button
              onClick={onInstallPwa}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-500/20 border border-sky-500/30 text-sky-300 hover:bg-sky-500/30 font-bold text-xs transition-all active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              App
            </button>
          )}

          {/* User Account / Login Button */}
          <button
            onClick={onOpenLoginModal}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border shadow-sm ${
              currentUser?.isLoggedIn
                ? 'bg-slate-900 border-indigo-500/40 text-indigo-300 hover:bg-slate-800'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 border-emerald-400 shadow-emerald-500/20'
            }`}
          >
            {currentUser?.isLoggedIn ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span className="max-w-[75px] truncate">{currentUser.name}</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

