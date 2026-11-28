// Progress queries over finished workouts (spec: progress, design P1). Pure functions.
import { finishedSessions } from './history';
import { summarize } from './session';
import { type AppState, type Id, ms } from './types';

export interface ProgressSet {
  reps: number | null;
  weight_kg: number | null;
}

export interface ExercisePoint {
  session_id: Id;
  /** Start of the workout (ISO). */
  date: string;
  /** Highest weight among completed sets with a weight; null if none had a weight. */
  heaviest_kg: number | null;
  /** Sum of weight × reps over completed sets (no weight counts as 0). */
  volume_kg: number;
  /** Completed sets in logged order. */
  sets: ProgressSet[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** One point per finished workout with at least one completed set of the exercise, oldest first. */
export function exerciseProgress(state: AppState, exerciseId: Id): ExercisePoint[] {
  const points: ExercisePoint[] = [];
  for (const session of finishedSessions(state).slice().reverse()) {
    const exercise = session.exercises.find((e) => e.exercise_id === exerciseId);
    const done = exercise?.sets.filter((s) => s.completed_at !== null) ?? [];
    if (done.length === 0) continue;
    const weights = done.flatMap((s) => (s.weight_kg === null ? [] : [s.weight_kg]));
    points.push({
      session_id: session.id,
      date: session.started_at,
      heaviest_kg: weights.length ? Math.max(...weights) : null,
      volume_kg: round2(done.reduce((sum, s) => sum + (s.weight_kg ?? 0) * (s.reps ?? 0), 0)),
      sets: done.map((s) => ({ reps: s.reps, weight_kg: s.weight_kg })),
    });
  }
  return points.sort((a, b) => ms(a.date) - ms(b.date));
}

export interface WorkoutVolume {
  session_id: Id;
  date: string;
  day_id: Id;
  day_name: string;
  volume_kg: number;
}

/** Total volume of the most recent `limit` finished workouts, oldest first. */
export function workoutVolumes(state: AppState, limit = 30): WorkoutVolume[] {
  return finishedSessions(state)
    .slice(0, limit)
    .reverse()
    .map((session) => ({
      session_id: session.id,
      date: session.started_at,
      day_id: session.day_id,
      day_name: session.day_name,
      volume_kg: summarize(session, ms(session.ended_at ?? session.started_at)).volume_kg,
    }));
}

export interface DayExercises {
  day_id: Id;
  day_name: string;
  exercises: Array<{ id: Id; name: string }>;
}

/** Planned exercises grouped by training day, in plan order. */
export function exercisesByDay(state: AppState): DayExercises[] {
  return state.plan.days.map((day) => ({
    day_id: day.id,
    day_name: day.name,
    exercises: day.exercises.map((e) => ({ id: e.id, name: e.name })),
  }));
}
