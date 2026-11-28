// Notes-ready workout summary (spec: workout-export, design E1). Plain text; formatting is injected. Pure.
import { summarize } from './session';
import { type Session, type WeightUnit, ms } from './types';
import { exerciseUnit } from './units';

/** Language-dependent formatting, injected by the UI (design L4 of add-profile-language). */
export interface TextFormatters {
  date: (iso: string) => string;
  time: (iso: string) => string;
  duration: (ms: number) => string;
  sets: (count: number) => string;
  /** Weight number without unit label. */
  weight: (kg: number, unit: WeightUnit) => string;
  /** Volume with unit label. */
  volume: (kg: number, unit: WeightUnit) => string;
  /** "Skipped: a, b" line. */
  skipped: (names: string) => string;
}

/** `unit` is the app unit (totals); each exercise's sets use its own unit (add-exercise-weight-unit). */
export function workoutSummaryText(session: Session, unit: WeightUnit, fmt: TextFormatters): string {
  const end = session.ended_at ?? session.started_at;
  const summary = summarize(session, ms(end));
  const lines = [
    `${session.day_name} · ${fmt.date(session.started_at)}`,
    [
      `${fmt.time(session.started_at)}–${fmt.time(end)}`,
      fmt.duration(summary.duration_ms),
      fmt.sets(summary.completed_sets),
      fmt.volume(summary.volume_kg, unit),
    ].join(' · '),
  ];
  const skipped: string[] = [];
  for (const exercise of session.exercises) {
    const done = exercise.sets.filter((s) => s.completed_at !== null);
    if (done.length === 0) {
      skipped.push(exercise.name);
      continue;
    }
    const own = exerciseUnit(exercise.weight_unit, { weight_unit: unit });
    const sets = done.map((s) => {
      const reps = s.reps === null ? '–' : String(s.reps);
      return s.weight_kg === null ? reps : `${reps} × ${fmt.weight(s.weight_kg, own)} ${own}`;
    });
    lines.push('', exercise.name, sets.join(', '));
  }
  if (skipped.length) lines.push('', fmt.skipped(skipped.join(', ')));
  return lines.join('\n');
}
