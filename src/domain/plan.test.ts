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
    expect(exercise.target_reps).toBeNull();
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
});
