// Platform detection for texts only (design A1, A3); features are always feature-detected. Pure, unit-tested.

export type Platform = 'ios' | 'android' | 'other';

export function detectPlatform(env: { userAgent: string; maxTouchPoints: number }): Platform {
  const ua = env.userAgent;
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  // iPadOS reports a Mac user agent; Macs have no touch points.
  if (/macintosh/i.test(ua) && env.maxTouchPoints > 1) return 'ios';
  return 'other';
}

export type InstallNotice = 'ios' | 'android_prompt' | 'android_menu' | 'other';

/** Which install guidance the browser-tab warning shows. */
export function installNotice(platform: Platform, canPrompt: boolean): InstallNotice {
  if (platform === 'ios') return 'ios';
  if (platform === 'android') return canPrompt ? 'android_prompt' : 'android_menu';
  return 'other';
}

export function currentPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'other';
  return detectPlatform({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints ?? 0 });
}
