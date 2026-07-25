import React, { useState } from 'react';
import { Settings, UserProfile } from '../types';
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Clock,
  Target,
  Smartphone,
  Trash2,
  Download,
  CheckCircle2,
  Globe,
  UploadCloud,
  ExternalLink,
  User,
  LogIn,
  LogOut,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';

interface SettingsViewProps {
  settings: Settings;
  onUpdateSettings: (newSettings: Partial<Settings>) => void;
  onClearAllData?: () => void;
  onInstallPwa?: () => void;
  canInstallPwa?: boolean;
  currentUser?: UserProfile;
  onOpenLoginModal?: () => void;
  onLogout?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onClearAllData,
  onInstallPwa,
  canInstallPwa,
  currentUser,
  onOpenLoginModal,
  onLogout,
}) => {
  const [clearedNotice, setClearedNotice] = useState(false);

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all tasks, study sessions, alarms, and uploaded notes? This cannot be undone.')) {
      onClearAllData?.();
      setClearedNotice(true);
      setTimeout(() => setClearedNotice(false), 4000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
          <SettingsIcon className="w-7 h-7 text-sky-400" />
          App Preferences & Android Settings
        </h1>
        <p className="text-sm text-slate-400">
          Customize StudyFlow timer defaults, daily goals, user account, and manage Android installation.
        </p>
      </div>

      {/* User Student Account Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 border border-sky-400/30 flex items-center justify-center text-white font-black text-lg shadow-lg shrink-0">
              {currentUser?.isLoggedIn ? (
                currentUser.name.charAt(0).toUpperCase()
              ) : (
                <User className="w-6 h-6 text-slate-200" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-100">
                  {currentUser?.isLoggedIn ? currentUser.name : 'Guest Student'}
                </h3>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold border ${
                    currentUser?.isLoggedIn
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {currentUser?.isLoggedIn ? 'Signed In' : 'Guest Mode'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentUser?.isLoggedIn ? currentUser.email : 'Local device storage mode'}
              </p>
            </div>
          </div>

          <div>
            {currentUser?.isLoggedIn ? (
              <button
                onClick={onLogout}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-400 border border-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            ) : (
              <button
                onClick={onOpenLoginModal}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5 shrink-0"
              >
                <LogIn className="w-4 h-4" />
                Sign In / Register
              </button>
            )}
          </div>
        </div>

        {currentUser?.isLoggedIn && (
          <div className="pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Student ID</span>
              <span className="font-semibold text-slate-200">{currentUser.studentId || 'N/A'}</span>
            </div>
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Major / Program</span>
              <span className="font-semibold text-slate-200">{currentUser.gradeLevel || 'General'}</span>
            </div>
          </div>
        )}
      </div>

      {/* Android Mobile APK & PWA Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 shadow-xl space-y-5 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 border border-sky-400/30 text-white flex items-center justify-center shrink-0 shadow-lg">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                Convert Web App into Android APK
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold uppercase">
                  APK Ready
                </span>
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Install StudyFlow natively on Android devices via WebAPK or build a standalone .apk file.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canInstallPwa && onInstallPwa && (
              <button
                onClick={onInstallPwa}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                Install WebAPK Now
              </button>
            )}

            <a
              href="https://www.pwabuilder.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-1.5"
            >
              <Download className="w-4 h-4 text-sky-200" />
              Generate .APK via PWABuilder
            </a>
          </div>
        </div>

        {/* 3 Conversion Options */}
        <div className="grid md:grid-cols-3 gap-3 pt-2">
          {/* Method 1 */}
          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-sky-400 font-extrabold text-xs">
              <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-300 flex items-center justify-center text-[10px]">1</span>
              Instant WebAPK (Recommended)
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Click <strong className="text-slate-200">"Install WebAPK Now"</strong> or tap Chrome's menu &gt; <strong className="text-sky-300">"Add to Home Screen"</strong> on Android. Creates a full native Android app wrapper!
            </p>
          </div>

          {/* Method 2 */}
          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 font-extrabold text-xs">
              <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px]">2</span>
              PWABuilder 1-Click .APK
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Open <strong className="text-indigo-300">pwabuilder.com</strong>, paste this app's URL (<code className="text-[10px] text-sky-200 bg-slate-900 px-1 rounded">ais-pre-...</code>), and download the signed <strong className="text-slate-200">.apk</strong> file instantly.
            </p>
          </div>

          {/* Method 3 */}
          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-xs">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-[10px]">3</span>
              Capacitor Native Android
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Configured with <code className="text-[10px] text-emerald-300 bg-slate-900 px-1 rounded">com.studyflow.app</code>. Run <code className="text-[10px] text-slate-200 font-mono bg-slate-900 px-1 rounded">npm run cap:build</code> to build in Android Studio.
            </p>
          </div>
        </div>

        <div className="bg-slate-950/60 rounded-2xl p-3.5 border border-slate-800/80 text-xs text-slate-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>PWA Manifest & Icons Ready:</strong> <code className="text-slate-400">manifest.json</code>, <code className="text-slate-400">icon-192.png</code>, <code className="text-slate-400">icon-512.png</code>, and Service Worker caching enabled.
            </span>
          </div>
        </div>
      </div>

      {/* Netlify Web Deployment Card */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950/30 to-slate-900 border border-teal-500/30 rounded-3xl p-6 shadow-xl space-y-5 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-cyan-600 border border-teal-400/30 text-white flex items-center justify-center shrink-0 shadow-lg">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                Deploy Web App to Netlify
                <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded-full border border-teal-500/30 font-bold uppercase">
                  Netlify Configured
                </span>
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Automatically pre-configured with <code className="text-teal-300">netlify.toml</code> and SPA rewrite rules in <code className="text-teal-300">_redirects</code>.
              </p>
            </div>
          </div>

          <a
            href="https://app.netlify.com/start"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-teal-500/20 transition-all flex items-center gap-1.5 shrink-0"
          >
            <UploadCloud className="w-4 h-4" />
            Deploy on Netlify <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-teal-400">1. GitHub Import (Auto CI/CD)</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Push your code to GitHub (via AI Studio Export), select the repo in Netlify, and hit <strong>Deploy</strong>. Netlify automatically detects <code className="text-teal-300 bg-slate-900 px-1 rounded">netlify.toml</code>!
            </p>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-sky-400">2. Build Configuration Settings</div>
            <div className="text-[11px] text-slate-300 font-mono space-y-0.5 bg-slate-900 p-2 rounded-xl border border-slate-800">
              <div>Build command: <span className="text-emerald-400">npm run build</span></div>
              <div>Publish directory: <span className="text-sky-300">dist</span></div>
            </div>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-indigo-400">3. Drag & Drop Manual Upload</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Export the app ZIP from the top menu, run <code className="text-indigo-300 bg-slate-900 px-1 rounded">npm run build</code> locally, and drag the <code className="text-slate-200">dist/</code> folder into Netlify Drop!
            </p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6 divide-y divide-slate-800">

        {/* Theme Mode Toggle */}
        <div className="flex items-center justify-between pt-2">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              {settings.darkMode ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
              Appearance Mode
            </h3>
            <p className="text-xs text-slate-400">Switch between dark calm mode and clean light theme.</p>
          </div>

          <button
            onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              settings.darkMode
                ? 'bg-indigo-500/15 border-indigo-500 text-indigo-300'
                : 'bg-amber-500/15 border-amber-500 text-amber-300'
            }`}
          >
            {settings.darkMode ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>
        </div>

        {/* Daily Study Target */}
        <div className="flex items-center justify-between pt-6">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Target className="w-4 h-4 text-sky-400" />
              Daily Study Goal
            </h3>
            <p className="text-xs text-slate-400">Target focus hours per day for weekly goal tracking.</p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0.5"
              max="16"
              step="0.5"
              value={settings.dailyGoalHours}
              onChange={(e) => onUpdateSettings({ dailyGoalHours: parseFloat(e.target.value) || 1 })}
              className="w-20 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 font-bold text-sm text-center focus:outline-none focus:border-sky-500"
            />
            <span className="text-xs font-semibold text-slate-400">Hours</span>
          </div>
        </div>

        {/* Default Pomodoro Focus Duration */}
        <div className="flex items-center justify-between pt-6">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              Default Focus Duration
            </h3>
            <p className="text-xs text-slate-400">Length of each Pomodoro study session in minutes.</p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={settings.focusDurationMinutes}
              onChange={(e) => onUpdateSettings({ focusDurationMinutes: parseInt(e.target.value) || 25 })}
              className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 font-bold text-sm focus:outline-none focus:border-sky-500"
            >
              <option value="15">15 Minutes</option>
              <option value="25">25 Minutes (Standard)</option>
              <option value="30">30 Minutes</option>
              <option value="45">45 Minutes</option>
              <option value="50">50 Minutes (Long)</option>
              <option value="60">60 Minutes</option>
            </select>
          </div>
        </div>

        {/* Default Break Duration */}
        <div className="flex items-center justify-between pt-6">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              Default Break Duration
            </h3>
            <p className="text-xs text-slate-400">Rest break duration after completing a focus session.</p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={settings.breakDurationMinutes}
              onChange={(e) => onUpdateSettings({ breakDurationMinutes: parseInt(e.target.value) || 5 })}
              className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 font-bold text-sm focus:outline-none focus:border-sky-500"
            >
              <option value="3">3 Minutes</option>
              <option value="5">5 Minutes (Standard)</option>
              <option value="10">10 Minutes</option>
              <option value="15">15 Minutes</option>
            </select>
          </div>
        </div>

        {/* Default Alarm Sound Toggle */}
        <div className="flex items-center justify-between pt-6">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              {settings.alarmSoundEnabled ? (
                <Volume2 className="w-4 h-4 text-sky-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
              Web Audio Alert Sound
            </h3>
            <p className="text-xs text-slate-400">Play synth chimes when timers or alarms trigger.</p>
          </div>

          <button
            onClick={() => onUpdateSettings({ alarmSoundEnabled: !settings.alarmSoundEnabled })}
            className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center ${
              settings.alarmSoundEnabled ? 'bg-sky-500 justify-end' : 'bg-slate-800 justify-start border border-slate-700'
            }`}
          >
            <div className="w-4 h-4 rounded-full bg-slate-950 shadow-md" />
          </button>
        </div>

        {/* Data Management & Reset Section */}
        <div className="flex items-center justify-between pt-6">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              Clear Saved Data
            </h3>
            <p className="text-xs text-slate-400">Wipe all local tasks, study history, alarms, and notes to start completely fresh.</p>
          </div>

          <button
            onClick={handleClear}
            className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition-all shrink-0"
          >
            Clear All Data
          </button>
        </div>

        {clearedNotice && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-medium flex items-center gap-2 mt-2">
            <CheckCircle2 className="w-4 h-4" /> All app data cleared successfully!
          </div>
        )}
      </div>
    </div>
  );
};

