// Rest-over beep via Web Audio (design D7). No audio files, no network.

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

let context: AudioContext | null = null;

/** Call from a user gesture (e.g. the tap that completes a set) so iOS allows playback later. */
export function unlockAudio(): void {
  try {
    const nav = navigator as AudioSessionNavigator;
    if (nav.audioSession) nav.audioSession.type = 'transient';
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') void context.resume();
  } catch (error) {
    console.warn('[liftbook] audio unavailable', error);
  }
}

export function beep(): void {
  if (!context) return;
  const start = context.currentTime;
  for (let i = 0; i < 3; i++) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    const t0 = start + i * 0.28;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.6, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
    osc.connect(gain).connect(context.destination);
    osc.start(t0);
    osc.stop(t0 + 0.22);
  }
}
