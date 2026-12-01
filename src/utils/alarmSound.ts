import { AlarmTone } from '../types';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function unlockAudioContext(): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return true;
}

export function playAlarmTone(tone: AlarmTone, volume: number = 0.7): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const gainLevel = Math.max(0.05, Math.min(1, volume)) * 0.4;
  const now = ctx.currentTime;

  const playNote = (
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);

    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (tone === 'chime') {
    // Pleasant rising triad chime (C5 -> E5 -> G5 -> C6)
    playNote(523.25, 0.0, 0.35, 'sine');
    playNote(659.25, 0.18, 0.35, 'sine');
    playNote(783.99, 0.36, 0.4, 'sine');
    playNote(1046.5, 0.54, 0.65, 'triangle');
  } else if (tone === 'bell') {
    // Classic alarm bell double-ring pattern
    playNote(880, 0.0, 0.25, 'triangle');
    playNote(1174.66, 0.0, 0.25, 'sine');
    playNote(880, 0.3, 0.25, 'triangle');
    playNote(1174.66, 0.3, 0.25, 'sine');
    playNote(880, 0.75, 0.25, 'triangle');
    playNote(1174.66, 0.75, 0.25, 'sine');
  } else {
    // Urgent rhythmic pulse for strict duty/caffeine cutoffs
    playNote(987.77, 0.0, 0.14, 'square');
    playNote(987.77, 0.2, 0.14, 'square');
    playNote(1318.51, 0.4, 0.22, 'square');
  }
}

export function startLoopingAlarm(
  tone: AlarmTone,
  volume: number,
  maxLoops: number = 6
): () => void {
  let count = 0;
  playAlarmTone(tone, volume);
  count += 1;

  const intervalId = window.setInterval(() => {
    if (count >= maxLoops) {
      window.clearInterval(intervalId);
      return;
    }
    playAlarmTone(tone, volume);
    count += 1;
  }, 2200);

  return () => {
    window.clearInterval(intervalId);
  };
}

export function speakReminder(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.98;
    utter.pitch = 1.0;
    utter.volume = 0.9;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on unsupported environments
  }
}

export function sendBrowserNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, { body });
    } catch {
      // Ignore notification construction errors on restricted mobile contexts
    }
  }
}
