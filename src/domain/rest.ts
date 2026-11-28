// Rest countdown (spec: rest-timer). Derived from timestamps, never from ticks.
import { type AppState, iso, ms, type RestState } from './types';

export interface RestView {
  remaining_s: number;
  over: boolean;
  overrun_s: number;
}

export function restView(rest: RestState, now: number): RestView {
  const elapsed_s = (now - ms(rest.started_at)) / 1000;
  const remaining = rest.duration_s - elapsed_s;
  return {
    remaining_s: Math.max(0, Math.ceil(remaining)),
    over: remaining <= 0,
    overrun_s: remaining < 0 ? Math.floor(-remaining) : 0,
  };
}

export function startRest(state: AppState, startedAtMs: number, duration_s: number): AppState {
  return { ...state, rest: { started_at: iso(startedAtMs), duration_s } };
}

/** +/- seconds on the running countdown; remaining never drops below zero. */
export function adjustRest(state: AppState, delta_s: number, now: number): AppState {
  if (!state.rest) return state;
  const elapsed_s = (now - ms(state.rest.started_at)) / 1000;
  const remaining = Math.max(0, state.rest.duration_s - elapsed_s);
  const nextRemaining = Math.max(0, remaining + delta_s);
  return { ...state, rest: { ...state.rest, duration_s: elapsed_s + nextRemaining } };
}

export function skipRest(state: AppState): AppState {
  return state.rest ? { ...state, rest: null } : state;
}
