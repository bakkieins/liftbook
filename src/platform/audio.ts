// Rest-over beep via Web Audio (design D7). No audio files, no network.
// iOS: 'transient'/'ambient' is muted by the silent switch; 'playback' is audible but interrupts music.
// So the session stays 'transient' while idle and switches to 'playback' only around the beep.

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

const BEEP_TONES = 3;
const TONE_SPACING_S = 0.28;
const RELEASE_AFTER_MS = 1200;

let context: AudioContext | null = null;
let releaseTimer: ReturnType<typeof setTimeout> | null = null;

function setSessionType(type: 'transient' | 'playback'): void {
  const nav = navigator as AudioSessionNavigator;
  if (nav.audioSession) nav.audioSession.type = type;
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
    if (!releaseTimer) setSessionType('transient');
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
    setSessionType('playback');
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
    // Hand the audio back so music may continue (whether iOS resumes it is unverified, see D7).
    if (releaseTimer) clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => {
      releaseTimer = null;
      void ctx.suspend().then(() => setSessionType('transient'));
    }, RELEASE_AFTER_MS);
  } catch (error) {
    console.warn('[liftbook] beep failed', error);
  }
}
