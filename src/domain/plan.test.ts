import { describe, expect, test } from 'vitest';
import {
  addDay,
  addExercise,
  canStartWorkout,
  deleteExercise,
  moveDay,
  moveExercise,
  renameDay,
  updateExercise,
} from './plan';
import { dayNames, expectError, sequentialIds, unwrap } from './test-helpers';
import { type AppState, emptyState } from './types';

function withDays(names: string[]): AppState {
  const newId = sequentialIds('day');
  return names.reduce((s, name) => unwrap(addDay(s, name, newId)), emptyState());
}

describe('Requirement: Training days in rotation order', () => {
  test('Scenario: Six-day split', () => {
    const state = withDays(['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B']);
    expect(dayNames(state)).toEqual(['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B']);
  });

  test('Scenario: Reorder days', () => {
    const state = unwrap(moveDay(withDays(['Push A', 'Pull A', 'Legs A']), 2, 0));
    expect(dayNames(state)).toEqual(['Legs A', 'Push A', 'Pull A']);
  });

  test('Scenario: Empty plan cannot start a workout', () => {
    expect(canStartWorkout(emptyState())).toBe(false);
    expect(canStartWorkout(withDays(['Push A']))).toBe(true);
  });

  test('rename and empty day name', () => {
    const state = withDays(['Push A']);
    expect(dayNames(unwrap(renameDay(state, 'day-1', ' Push 1 ')))).toEqual(['Push 1']);
    expectError(renameDay(state, 'day-1', '  '), 'name_required');
  });
});

describe('Requirement: Exercises per training day', () => {
  test('Scenario: Add exercises in order', () => {
    let state = withDays(['Push A']);
    state = unwrap(addExercise(state, 'day-1', { name: 'Bench press' }));
    state = unwrap(addExercise(state, 'day-1', { name: 'Incline dumbbell press' }));
    expect(state.plan.days[0]!.exercises.map((e) => e.name)).toEqual(['Bench press', 'Incline dumbbell press']);
  });

  test('Scenario: Empty name rejected', () => {
    const state = withDays(['Push A']);
    expectError(addExercise(state, 'day-1', { name: '' }), 'name_required');
    expectError(addExercise(state, 'day-1', { name: '   ' }), 'name_required');
  });

  test('reorder and delete exercises', () => {
    const newId = sequentialIds('ex');
    let state = withDays(['Push A']);
    for (const name of ['A', 'B', 'C']) state = unwrap(addExercise(state, 'day-1', { name }, newId));
    state = unwrap(moveExercise(state, 'day-1', 2, 0));
    expect(state.plan.days[0]!.exercises.map((e) => e.name)).toEqual(['C', 'A', 'B']);
    state = unwrap(deleteExercise(state, 'day-1', 'ex-1'));
    expect(state.plan.days[0]!.exercises.map((e) => e.name)).toEqual(['C', 'B']);
  });
});

describe('Requirement: Exercise rest time and starting sets', () => {
  test('Scenario: Individual rest times', () => {
    const newId = sequentialIds('ex');
    let state = withDays(['Push A']);
    state = unwrap(addExercise(state, 'day-1', { name: 'Bench press', rest_s: 180 }, newId));
    state = unwrap(addExercise(state, 'day-1', { name: 'Incline dumbbell press', rest_s: '90' }, newId));
    expect(state.plan.days[0]!.exercises.map((e) => e.rest_s)).toEqual([180, 90]);
  });

  test('Scenario: Defaults for a new exercise', () => {
    const state = unwrap(addExercise(withDays(['Push A']), 'day-1', { name: 'Dips' }));
    const exercise = state.plan.days[0]!.exercises[0]!;
    expect(exercise.rest_s).toBe(90);
    expect(exercise.start_sets).toBe(3);
    expect([exercise.target_reps_min, exercise.target_reps_max]).toEqual([null, null]);
    expect(exercise.start_weight_kg).toBeNull();
  });

  test('Scenario: Invalid rest time rejected', () => {
    const newId = sequentialIds('ex');
    const state = unwrap(addExercise(withDays(['Push A']), 'day-1', { name: 'Dips', rest_s: 120 }, newId));
    for (const bad of [-5, 12.5, '1,5', 'abc', '']) {
      expectError(updateExercise(state, 'day-1', 'ex-1', { rest_s: bad }), 'invalid_rest');
    }
    expect(state.plan.days[0]!.exercises[0]!.rest_s).toBe(120);
  });

  const reps = (state: AppState) => {
    const e = state.plan.days[0]!.exercises[0]!;
    return [e.target_reps_min, e.target_reps_max];
  };
  const withRange = (min: string, max: string) => {
    let state = unwrap(addExercise(withDays(['Push A']), 'day-1', { name: 'Overhead press' }, () => 'ex-1'));
    state = unwrap(updateExercise(state, 'day-1', 'ex-1', { target_reps_min: min }));
    return unwrap(updateExercise(state, 'day-1', 'ex-1', { target_reps_max: max }));
  };

  test('Scenario: Rep range', () => {
    expect(reps(withRange('6', '10'))).toEqual([6, 10]);
  });

  test('Scenario: Single rep target', () => {
    expect(reps(withRange('8', ''))).toEqual([8, 8]);
    // "to" without "from" is a single target as well
    const state = unwrap(addExercise(withDays(['Push A']), 'day-1', { name: 'Dips' }, () => 'ex-1'));
    expect(reps(unwrap(updateExercise(state, 'day-1', 'ex-1', { target_reps_max: '12' })))).toEqual([12, 12]);
  });

  test('Scenario: Upper bound below lower bound rejected', () => {
    const state = withRange('6', '10');
    expectError(updateExercise(state, 'day-1', 'ex-1', { target_reps_max: '4' }), 'invalid_reps');
    expectError(updateExercise(state, 'day-1', 'ex-1', { target_reps_max: 'x' }), 'invalid_reps');
    expect(reps(state)).toEqual([6, 10]);
  });

  test('Scenario: Lower bound raised above upper bound', () => {
    expect(reps(unwrap(updateExercise(withRange('6', '10'), 'day-1', 'ex-1', { target_reps_min: '12' })))).toEqual([12, 12]);
  });

  test('Scenario: Target reps cleared', () => {
    expect(reps(unwrap(updateExercise(withRange('6', '10'), 'day-1', 'ex-1', { target_reps_min: '' })))).toEqual([null, null]);
  });
});
