// Google Health reminders (spec: health-handoff, design G1, G2). Pure.
import { hasCompletedSet, runningSession } from './session';
import type { AppState, Session } from './types';

export function setHealthReminder(state: AppState, on: boolean): AppState {
  return { ...state, settings: { ...state.settings, health_reminder: on } };
}

/** Start reminder: setting on, the session is running and no set is completed yet. */
export function startReminderVisible(state: AppState, session: Session): boolean {
  return state.settings.health_reminder && runningSession(state)?.id === session.id && !hasCompletedSet(session);
}

/** Stop reminder on the summary of a finished workout. */
export function stopReminderVisible(state: AppState, session: Session): boolean {
  return state.settings.health_reminder && session.ended_at !== null;
}
