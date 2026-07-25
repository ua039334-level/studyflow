// Web Audio API utility for StudyFlow
// Generates custom synth beeps and alarm patterns without external files

class SoundManager {
  private audioCtx: AudioContext | null = null;

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  // Simple beep sound for timer completion or button feedback
  playBeep(freq = 587.33, duration = 0.2, type: OscillatorType = 'sine') {
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch (err) {
      console.warn('Audio playback error:', err);
    }
  }

  // Pleasant double chime for session completion
  playCompletionChime() {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // Note 1 (E5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0.3, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.3);

      // Note 2 (A5)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.frequency.setValueAtTime(880, now + 0.25);
      gain2.gain.setValueAtTime(0.35, now + 0.25);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.25);
      osc2.stop(now + 0.7);
    } catch (err) {
      console.warn('Audio chime error:', err);
    }
  }

  // Repeating alarm sound pattern
  playAlarmRingtone(): () => void {
    try {
      const ctx = this.getAudioContext();
      let isPlaying = true;

      const triggerBeepSeries = () => {
        if (!isPlaying) return;
        const now = ctx.currentTime;
        [0, 0.15, 0.3, 0.45].forEach((offset, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(idx % 2 === 0 ? 880 : 1046.5, now + offset);
          gain.gain.setValueAtTime(0.4, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.1);
        });
      };

      triggerBeepSeries();
      const intervalId = setInterval(triggerBeepSeries, 1200);

      // Return stop function
      return () => {
        isPlaying = false;
        clearInterval(intervalId);
      };
    } catch (err) {
      console.warn('Alarm audio error:', err);
      return () => {};
    }
  }
}

export const soundManager = new SoundManager();
