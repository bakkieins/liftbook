// Display language per profile (spec: localization, design L1, L3). Pure.
import type { AppState, Language } from './types';

export type { Language };
export { LANGUAGES } from './types';

export function setLanguage(state: AppState, language: Language): AppState {
  return { ...state, settings: { ...state.settings, language } };
}

/** BCP 47 locale for dates and numbers. */
export const LOCALES: Record<Language, string> = { en: 'en-GB', de: 'de-DE' };

/** Decimal separator of the language. */
export const decimalOf = (language: Language): '.' | ',' => (language === 'de' ? ',' : '.');
