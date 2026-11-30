// Rest-over beep via Web Audio (spec: rest-timer "Signal at the end of rest"; design F3 of
// fix-startup-and-rest-sound, superseding D7 of add-workout-mvp). No audio files, no network.
// iOS: the session type stays "transient" (Ambient category), so the beep plays over music without
// pausing it. Trade-off accepted by the user: the silent switch mutes it. "playback" is never used:
// it interrupts other audio, and WebKit deactivates without notifying others, so music never resumes.

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

const BEEP_TONES = 3;
const TONE_SPACING_S = 0.28;

let context: AudioContext | null = null;

function useMixingSession(): void {
  const nav = navigator as AudioSessionNavigator;
  if (nav.audioSession && nav.audioSession.type !== 'transient') nav.audioSession.type = 'transient';
}

/** iOS home-screen apps can leave the context 'interrupted' or silently stuck; recreate it if it is not usable. */
function ensureContext(): AudioContext {
  const state = context?.state as string | undefined;
  if (!context || state === 'closed' || state === 'interrupted') {
    void context?.close().catch(() => undefined);
    context = new AudioContext();
  }
  return context;
}

/** Call from a user gesture (e.g. the tap that completes a set) so iOS allows playback later. */
export function unlockAudio(): void {
  try {
    useMixingSession();
    const ctx = ensureContext();
    if (ctx.state !== 'running') void ctx.resume();
  } catch (error) {
    console.warn('[liftbook] audio unavailable', error);
  }
}

// Returning to the app: known WebKit bug leaves the context "running" but silent; a suspend/resume cycle revives it.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !context) return;
    void context
      .suspend()
      .then(() => context?.resume())
      .catch(() => undefined);
  });
}

export function beep(): void {
  if (!context) return;
  try {
    useMixingSession();
    const ctx = ensureContext();
    void ctx.resume();
    const start = ctx.currentTime + 0.05;
    for (let i = 0; i < BEEP_TONES; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      const t0 = start + i * TONE_SPACING_S;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.6, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.22);
    }
  } catch (error) {
    console.warn('[liftbook] beep failed', error);
  }
}
