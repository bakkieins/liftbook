import { describe, expect, test } from 'vitest';
import { renameSessionExercise } from './history';
import { dayPreview, exercisesByDay, exerciseProgress, weekSummary, workoutVolumes } from './progress';
import { activeSession, completeSet, dismissSession, finishSession, startSession, updateSet } from './session';
import { updateExercise } from './plan';
import { buildPlan, logWorkout, t, unwrap } from './test-helpers';
import type { AppState } from './types';

const exId = (state: AppState, day: string, name: string) =>
  state.plan.days.find((d) => d.name === day)!.exercises.find((e) => e.name === name)!.id;

describe('Requirement: Heaviest set per workout', () => {
  test('Scenario: Warm-ups do not lower the value', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press' }] });
    state = logWorkout(state, 'Push A', { 'Bench press': [[40, 10, '18:03'], [80, 8, '18:06'], [77.5, 7, '18:09']] }, t('18:00'), t('18:40'));
    expect(exerciseProgress(state, exId(state, 'Push A', 'Bench press')).map((p) => p.heaviest_kg)).toEqual([80]);
  });

  test('Scenario: Open sets are ignored', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 2 }] });
    state = logWorkout(state, 'Push A', { 'Bench press': [[80, 8, '18:03'], [85, 5, null]] }, t('18:00'), t('18:40'));
    expect(exerciseProgress(state, exId(state, 'Push A', 'Bench press'))[0]!.heaviest_kg).toBe(80);
  });

  test('Scenario: Bodyweight exercise', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Dips', start_sets: 2 }] });
    state = logWorkout(state, 'Push A', { Dips: [[null, 12, '18:03'], [null, 10, '18:06']] }, t('18:00'), t('18:40'));
    const points = exerciseProgress(state, exId(state, 'Push A', 'Dips'));
    expect(points).toHaveLength(1);
    expect(points[0]!.heaviest_kg).toBeNull();
    expect(points[0]!.volume_kg).toBe(0);
    expect(points[0]!.sets).toEqual([{ reps: 12, weight_kg: null }, { reps: 10, weight_kg: null }]);
  });

  test('Workouts without a completed set of the exercise are skipped; order is by date', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }, { name: 'Fly', start_sets: 1 }] });
    state = logWorkout(state, 'Push A', { 'Bench press': [[80, 8, '18:03']], Fly: [[15, 12, '18:10']] }, t('18:00', '2026-11-20'), t('18:40', '2026-11-20'), '2026-11-20');
    state = logWorkout(state, 'Push A', { 'Bench press': [[82.5, 8, null]], Fly: [[15, 12, '18:10']] }, t('18:00', '2026-11-23'), t('18:40', '2026-11-23'), '2026-11-23');
    state = logWorkout(state, 'Push A', { 'Bench press': [[82.5, 8, '18:03']], Fly: [[15, 12, '18:10']] }, t('18:00', '2026-11-26'), t('18:40', '2026-11-26'), '2026-11-26');
    const points = exerciseProgress(state, exId(state, 'Push A', 'Bench press'));
    expect(points.map((p) => [p.date.slice(0, 10), p.heaviest_kg])).toEqual([
      ['2026-11-20', 80],
      ['2026-11-26', 82.5],
    ]);
  });
});

describe('Requirement: Exercise volume per workout', () => {
  test('Scenario: Warm-ups count', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 2 }] });
    state = logWorkout(state, 'Push A', { 'Bench press': [[40, 10, '18:03'], [80, 8, '18:06']] }, t('18:00'), t('18:40'));
    expect(exerciseProgress(state, exId(state, 'Push A', 'Bench press'))[0]!.volume_kg).toBe(1040);
  });
});

describe('Requirement: Exercise identity in progress', () => {
  test('Scenario: Renamed for one workout', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] });
    const id = exId(state, 'Push A', 'Bench press');
    state = unwrap(startSession(state, state.plan.days[0]!.id, t('18:00')));
    state = unwrap(renameSessionExercise(state, id, 'Dumbbell bench press'));
    const set = activeSession(state)!.exercises[0]!.sets[0]!;
    state = unwrap(updateSet(state, id, set.id, { weight_kg: 30, reps: 10 }));
    state = unwrap(completeSet(state, id, set.id, t('18:05')));
    state = dismissSession(unwrap(finishSession(state, t('18:20'))));
    expect(exerciseProgress(state, id).map((p) => p.heaviest_kg)).toEqual([30]);
  });

  test('Scenario: Same name on two days', () => {
    let state = buildPlan({ 'Legs A': [{ name: 'Seated leg curl', start_sets: 1 }], 'Legs B': [{ name: 'Seated leg curl', start_sets: 1 }] });
    state = logWorkout(state, 'Legs A', { 'Seated leg curl': [[50, 12, '18:03']] }, t('18:00', '2026-11-20'), t('18:40', '2026-11-20'), '2026-11-20');
    state = logWorkout(state, 'Legs B', { 'Seated leg curl': [[45, 12, '18:03']] }, t('18:00', '2026-11-23'), t('18:40', '2026-11-23'), '2026-11-23');
    expect(exerciseProgress(state, exId(state, 'Legs A', 'Seated leg curl')).map((p) => p.heaviest_kg)).toEqual([50]);
    expect(exerciseProgress(state, exId(state, 'Legs B', 'Seated leg curl')).map((p) => p.heaviest_kg)).toEqual([45]);
  });
});

describe('Requirement: Set list per exercise', () => {
  test('Scenario: Set list', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press' }] });
    state = logWorkout(state, 'Push A', { 'Bench press': [[80, 8, '18:03'], [80, 8, '18:06'], [77.5, 7, '18:09']] }, t('18:00', '2026-11-26'), t('18:40', '2026-11-26'), '2026-11-26');
    const [point] = exerciseProgress(state, exId(state, 'Push A', 'Bench press'));
    expect(point!.sets).toEqual([
      { reps: 8, weight_kg: 80 },
      { reps: 8, weight_kg: 80 },
      { reps: 7, weight_kg: 77.5 },
    ]);
  });
});

describe('Requirement: Workout volume over time', () => {
  test('Scenario: Volume per workout', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }], 'Pull A': [{ name: 'Row', start_sets: 1 }] });
    state = logWorkout(state, 'Pull A', { Row: [[100, 35, '18:03']] }, t('18:00', '2026-11-27'), t('18:40', '2026-11-27'), '2026-11-27');
    state = logWorkout(state, 'Push A', { 'Bench press': [[100, 40, '18:03']] }, t('18:00', '2026-11-26'), t('18:40', '2026-11-26'), '2026-11-26');
    expect(workoutVolumes(state).map((w) => [w.day_name, w.volume_kg])).toEqual([
      ['Push A', 4000],
      ['Pull A', 3500],
    ]);
  });

  test('Only the most recent workouts are included', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] });
    for (let i = 1; i <= 5; i++) {
      const date = `2026-11-0${i}`;
      state = logWorkout(state, 'Push A', { 'Bench press': [[i, 1, '18:03']] }, t('18:00', date), t('18:40', date), date);
    }
    expect(workoutVolumes(state, 3).map((w) => w.volume_kg)).toEqual([3, 4, 5]);
  });

  test('Scenario: No finished workout', () => {
    expect(workoutVolumes(buildPlan({ 'Push A': [{ name: 'Bench press' }] }))).toEqual([]);
  });
});

describe('Requirement: Opening progress', () => {
  test('Exercises are listed by training day in plan order', () => {
    const state = buildPlan({ 'Push A': [{ name: 'Bench press' }, { name: 'Fly' }], 'Pull A': [{ name: 'Row' }] });
    expect(exercisesByDay(state).map((d) => [d.day_name, d.exercises.map((e) => e.name)])).toEqual([
      ['Push A', ['Bench press', 'Fly']],
      ['Pull A', ['Row']],
    ]);
  });
});

describe('Requirement: Day preview on the start screen', () => {
  const setup = () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 3 }, { name: 'Dips', start_sets: 4 }], 'Pull A': [{ name: 'Row' }] });
    const push = state.plan.days[0]!;
    state = unwrap(updateExercise(state, push.id, push.exercises[0]!.id, { target_reps_min: '6' }));
    state = unwrap(updateExercise(state, push.id, push.exercises[0]!.id, { target_reps_max: '10' }));
    return state;
  };

  test('Scenario: Preview with last values', () => {
    let state = setup();
    state = logWorkout(state, 'Push A', { 'Bench press': [[40, 10, '18:03'], [80, 8, '18:06'], [80, 6, null]] }, t('18:00'), t('18:40'));
    const [bench] = dayPreview(state, state.plan.days[0]!.id);
    expect(bench).toMatchObject({ name: 'Bench press', target_sets: 3, target_reps_min: 6, target_reps_max: 10, last: { reps: 8, weight_kg: 80 } });
  });

  test('The most recent workout with the exercise counts; ties take the later set', () => {
    let state = setup();
    state = logWorkout(state, 'Push A', { 'Bench press': [[70, 8, '18:03']] }, t('18:00', '2026-11-20'), t('18:40', '2026-11-20'), '2026-11-20');
    state = logWorkout(state, 'Push A', { 'Bench press': [[75, 8, '18:03'], [75, 7, '18:06']] }, t('18:00', '2026-11-23'), t('18:40', '2026-11-23'), '2026-11-23');
    expect(dayPreview(state, state.plan.days[0]!.id)[0]!.last).toEqual({ reps: 7, weight_kg: 75 });
  });

  test('Scenario: Never logged', () => {
    const state = setup();
    const dips = dayPreview(state, state.plan.days[0]!.id)[1]!;
    expect([dips.name, dips.target_sets, dips.last]).toEqual(['Dips', 4, null]);
  });

  test('Scenario: Selecting another day', () => {
    const state = setup();
    expect(dayPreview(state, state.plan.days[1]!.id).map((e) => e.name)).toEqual(['Row']);
    expect(dayPreview(state, 'missing')).toEqual([]);
  });
});

describe('Requirement: Week and last workout on the start screen', () => {
  test('Scenario: This week', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] });
    const day = (date: string, volume: number) => {
      state = logWorkout(state, 'Push A', { 'Bench press': [[volume / 10, 10, '18:03']] }, t('18:00', date), t('18:40', date), date);
    };
    day('2026-11-22', 3000); // Sunday before
    day('2026-11-23', 4000); // Monday
    day('2026-11-25', 3500); // Wednesday
    expect(weekSummary(state, t('12:00', '2026-11-26'))).toEqual({ workouts: 2, volume_kg: 7500 });
  });

  test('Scenario: First use', () => {
    expect(weekSummary(buildPlan({ 'Push A': [{ name: 'Bench press' }] }), t('12:00', '2026-11-26'))).toEqual({ workouts: 0, volume_kg: 0 });
  });
});
