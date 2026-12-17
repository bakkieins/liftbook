// Display language per profile (spec: localization, design L1, L3). Pure.
import type { AppState, Language } from './types';

export type { Language };
export { LANGUAGES } from './types';

export function setLanguage(state: AppState, language: Language): AppState {
  return { ...state, settings: { ...state.settings, language } };
}

/** Language for a profile without saved data: German for a German device, English otherwise (design T4 of add-template-plan). */
export function deviceLanguage(preferred: readonly string[]): Language {
  return preferred[0]?.toLowerCase().startsWith('de') ? 'de' : 'en';
}

/** BCP 47 locale for dates and numbers. */
export const LOCALES: Record<Language, string> = { en: 'en-GB', de: 'de-DE' };

/** Decimal separator of the language. */
export const decimalOf = (language: Language): '.' | ',' => (language === 'de' ? ',' : '.');
