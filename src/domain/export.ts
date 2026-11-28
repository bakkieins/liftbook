// Notes-ready workout summary (spec: workout-export, design E1). Plain text; formatting is injected. Pure.
import { summarize } from './session';
import { type Session, type WeightUnit, ms } from './types';
import { formatVolume, formatWeight } from './units';

export interface TextFormatters {
  date: (iso: string) => string;
  time: (iso: string) => string;
  duration: (ms: number) => string;
  sets: (count: number) => string;
}

export function workoutSummaryText(session: Session, unit: WeightUnit, fmt: TextFormatters): string {
  const end = session.ended_at ?? session.started_at;
  const summary = summarize(session, ms(end));
  const lines = [
    `${session.day_name} · ${fmt.date(session.started_at)}`,
    [
      `${fmt.time(session.started_at)}–${fmt.time(end)}`,
      fmt.duration(summary.duration_ms),
      fmt.sets(summary.completed_sets),
      formatVolume(summary.volume_kg, unit),
    ].join(' · '),
  ];
  const skipped: string[] = [];
  for (const exercise of session.exercises) {
    const done = exercise.sets.filter((s) => s.completed_at !== null);
    if (done.length === 0) {
      skipped.push(exercise.name);
      continue;
    }
    const sets = done.map((s) => {
      const reps = s.reps === null ? '–' : String(s.reps);
      return s.weight_kg === null ? reps : `${reps} × ${formatWeight(s.weight_kg, unit)} ${unit}`;
    });
    lines.push('', exercise.name, sets.join(', '));
  }
  if (skipped.length) lines.push('', `Skipped: ${skipped.join(', ')}`);
  return lines.join('\n');
}
