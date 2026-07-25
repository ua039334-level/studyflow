import React, { useEffect, useRef } from 'react';
import { Alarm } from '../types';
import { soundManager } from '../utils/audio';
import { Bell, BellOff, Clock } from 'lucide-react';

interface AlarmModalProps {
  alarm: Alarm;
  soundEnabled: boolean;
  onDismiss: () => void;
  onSnooze: () => void;
}

export const AlarmModal: React.FC<AlarmModalProps> = ({
  alarm,
  soundEnabled,
  onDismiss,
  onSnooze,
}) => {
  const stopAudioRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (soundEnabled) {
      stopAudioRef.current = soundManager.playAlarmRingtone();
    }
    return () => {
      if (stopAudioRef.current) {
        stopAudioRef.current();
      }
    };
  }, [soundEnabled]);

  const handleDismiss = () => {
    if (stopAudioRef.current) stopAudioRef.current();
    onDismiss();
  };

  const handleSnooze = () => {
    if (stopAudioRef.current) stopAudioRef.current();
    onSnooze();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border-2 border-sky-500/50 rounded-3xl p-6 md:p-8 max-w-md w-full text-center shadow-2xl shadow-sky-500/20 text-slate-100 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-40 h-40 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-16 h-16 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/30 flex items-center justify-center mx-auto mb-4 animate-bounce">
          <Bell className="w-8 h-8" />
        </div>

        <div className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-1 flex items-center justify-center gap-1.5">
          <Clock className="w-3.5 h-3.5" /> Alarm Triggered
        </div>

        <h2 className="text-2xl font-black text-slate-100 mb-2">{alarm.label}</h2>
        <p className="text-4xl font-extrabold text-sky-400 my-3 font-mono tracking-wider">{alarm.time}</p>

        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={handleSnooze}
            className="flex-1 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 transition-all flex items-center justify-center gap-2"
          >
            <Clock className="w-4 h-4 text-amber-400" />
            Snooze 5 Min
          </button>
          <button
            onClick={handleDismiss}
            className="flex-1 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2"
          >
            <BellOff className="w-4 h-4" />
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
