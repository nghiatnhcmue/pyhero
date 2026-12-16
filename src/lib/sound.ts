let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, startOffset: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCorrectSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0, 0.12, 'triangle', 0.1);
  playTone(659.25, 0.08, 0.16, 'triangle', 0.1);
}

export function playComboSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0, 0.1, 'triangle', 0.1);
  playTone(659.25, 0.07, 0.1, 'triangle', 0.1);
  playTone(783.99, 0.14, 0.2, 'triangle', 0.11);
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  playTone(220, 0, 0.14, 'sawtooth', 0.05);
  playTone(175, 0.11, 0.18, 'sawtooth', 0.05);
}

export function playVictorySound(enabled: boolean) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => playTone(n, idx * 0.09, 0.22, 'triangle', 0.1));
}
