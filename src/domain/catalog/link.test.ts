import { describe, expect, test } from 'vitest';
import { createBackup, isAppState, restoreBackup } from '../backup';
import { renameSessionExercise } from '../history';
import { addExercise, updateExercise } from '../plan';
import { exerciseProgress } from '../progress';
import { activeSession, startSession } from '../session';
import { swapExercise } from '../swap';
import { addExerciseToWorkout } from '../add-exercise';
import { buildPlan, expectError, logWorkout, sequentialIds, t, unwrap } from '../test-helpers';
import { type AppState, emptyState, SCHEMA_VERSION } from '../types';
import { relinkCatalog, renameToCatalog } from './link';

const plan = () =>
  buildPlan({
    'Pull A': [{ name: 'Latzug' }, { name: 'Face Pulls am Kabel' }, { name: 'Mein Spezialzug' }],
    'Arms': [{ name: 'Bayesian Curls am Kabel' }],
  });
const planned = (state: AppState, name: string) => state.plan.days.flatMap((d) => d.exercises).find((e) => e.name === name)!;
const running = (state: AppState, name: string) => activeSession(state)!.exercises.find((e) => e.name === name)!;
const start = (state: AppState) => unwrap(startSession(state, state.plan.days[0]!.id, t('18:00'), sequentialIds('s')));

describe('Requirement: Catalog link (data)', () => {
  test('Scenario: Automatic link (new plan exercise)', () => {
    let state = unwrap(addExercise(plan(), plan().plan.days[0]!.id, { name: 'Bankdrücken Langhantel' }, sequentialIds('n')));
    expect(planned(state, 'Bankdrücken Langhantel').catalog_id).toBe('barbell-bench-press');
    expect(planned(state, 'Latzug').catalog_id).toBe('lat-pulldown');
  });

  test('Scenario: Unknown name', () => {
    expect(planned(plan(), 'Mein Spezialzug').catalog_id).toBeNull();
  });

  test('a workout copies the link of its plan exercises', () => {
    const state = start(plan());
    expect(running(state, 'Face Pulls am Kabel').catalog_id).toBe('face-pull');
    expect(running(state, 'Mein Spezialzug').catalog_id).toBeNull();
  });

  test('renaming relinks when the new name is known and keeps the link otherwise', () => {
    let state = plan();
    const day = state.plan.days[0]!.id;
    state = unwrap(updateExercise(state, day, planned(state, 'Latzug').id, { name: 'Klimmzüge' }));
    expect(planned(state, 'Klimmzüge').catalog_id).toBe('pull-up');
    state = unwrap(updateExercise(state, day, planned(state, 'Klimmzüge').id, { name: 'Klimmzüge schwer' }));
    expect(planned(state, 'Klimmzüge schwer').catalog_id).toBe('pull-up');

    state = start(state);
    state = unwrap(renameSessionExercise(state, running(state, 'Face Pulls am Kabel').exercise_id, 'Reverse Flys'));
    expect(running(state, 'Reverse Flys').catalog_id).toBe('reverse-pec-deck');
  });

  test('swap and "+ Exercise" link new names', () => {
    let state = start(plan());
    state = unwrap(swapExercise(state, running(state, 'Latzug').exercise_id, { kind: 'new', name: 'Klimmzüge' }, 'today', sequentialIds('w')));
    expect(running(state, 'Klimmzüge').catalog_id).toBe('pull-up');
    state = unwrap(addExerciseToWorkout(state, { kind: 'new', name: 'Hammer Curls' }, 'plan', sequentialIds('a')));
    expect(running(state, 'Hammer Curls').catalog_id).toBe('hammer-curl');
    expect(planned(state, 'Hammer Curls').catalog_id).toBe('hammer-curl');
  });
});

describe('Data format 9', () => {
  test('old data (schema 8) is linked by name, unknown names stay unlinked', () => {
    const old = logWorkout(plan(), 'Pull A', { Latzug: [[60, 10, '18:05']] }, t('18:00'), t('18:40'));
    const backup = createBackup(old, t('20:00')) as unknown as Record<string, any>;
    backup.schema_version = 8;
    backup.data.schema_version = 8;
    for (const day of backup.data.plan.days) for (const e of day.exercises) delete e.catalog_id;
    for (const s of backup.data.sessions) for (const e of s.exercises) delete e.catalog_id;
    const restored = unwrap(restoreBackup(emptyState(), JSON.stringify(backup), true));
    expect(restored.schema_version).toBe(SCHEMA_VERSION);
    expect(SCHEMA_VERSION).toBe(9);
    expect(planned(restored, 'Latzug').catalog_id).toBe('lat-pulldown');
    expect(planned(restored, 'Mein Spezialzug').catalog_id).toBeNull();
    expect(restored.sessions[0]!.exercises.find((e) => e.name === 'Latzug')!.catalog_id).toBe('lat-pulldown');
  });

  test('a catalog_id must be null or a non-empty string', () => {
    for (const bad of ['', 42]) {
      const state = plan() as unknown as Record<string, any>;
      state.plan.days[0].exercises[0].catalog_id = bad;
      expect(isAppState(state)).toBe(false);
    }
    expect(isAppState(plan())).toBe(true);
  });
});

describe('Requirement: Pick an alternative', () => {
  const withHistory = () => logWorkout(plan(), 'Pull A', { Latzug: [[60, 10, '18:05']] }, t('18:00', '2026-11-20'), t('18:40', '2026-11-20'), '2026-11-20');

  test('Scenario: Today only', () => {
    let state = start(withHistory());
    const lat = running(state, 'Latzug');
    state = unwrap(renameToCatalog(state, lat.exercise_id, 'pull-up', 'today', 'de'));
    const renamed = activeSession(state)!.exercises[0]!;
    expect([renamed.name, renamed.catalog_id, renamed.exercise_id]).toEqual(['Klimmzüge', 'pull-up', lat.exercise_id]);
    expect(renamed.sets).toEqual(lat.sets);
    expect([planned(state, 'Latzug').name, planned(state, 'Latzug').catalog_id]).toEqual(['Latzug', 'lat-pulldown']);
  });

  test('Scenario: Also in plan', () => {
    let state = start(withHistory());
    const id = running(state, 'Latzug').exercise_id;
    state = unwrap(renameToCatalog(state, id, 'pull-up', 'plan', 'de'));
    expect([planned(state, 'Klimmzüge').id, planned(state, 'Klimmzüge').catalog_id]).toEqual([id, 'pull-up']);
    expect(exerciseProgress(state, id).length).toBeGreaterThan(0);
  });

  test('English profile uses the English name', () => {
    let state = start(plan());
    state = unwrap(renameToCatalog(state, running(state, 'Latzug').exercise_id, 'pull-up', 'today', 'en'));
    expect(activeSession(state)!.exercises[0]!.name).toBe('Pull-up');
  });

  test('needs a running workout, a known entry and, for the plan, a plan exercise', () => {
    const idle = plan();
    expectError(renameToCatalog(idle, planned(idle, 'Latzug').id, 'pull-up', 'today', 'de'), 'no_running_session');
    let state = start(plan());
    expectError(renameToCatalog(state, running(state, 'Latzug').exercise_id, 'nope', 'today', 'de'), 'not_found');
    state = unwrap(addExerciseToWorkout(state, { kind: 'new', name: 'Dips' }, 'today', sequentialIds('a')));
    expectError(renameToCatalog(state, running(state, 'Dips').exercise_id, 'triceps-dips', 'plan', 'de'), 'not_in_plan');
  });
});

describe('Requirement: Catalog link (change the link)', () => {
  test('Scenario: Change the link', () => {
    let state = buildPlan({ Arms: [{ name: 'Bayesian Curls am Kabel' }] });
    const day = state.plan.days[0]!.id;
    const id = state.plan.days[0]!.exercises[0]!.id;
    // Simulate an older wrong link.
    state = { ...state, plan: { days: state.plan.days.map((d) => ({ ...d, exercises: d.exercises.map((e) => ({ ...e, catalog_id: 'cable-curl' })) })) } };
    state = unwrap(startSession(state, day, t('18:00'), sequentialIds('s')));
    state = unwrap(relinkCatalog(state, id, 'bayesian-cable-curl', 'plan'));
    expect(activeSession(state)!.exercises[0]!.catalog_id).toBe('bayesian-cable-curl');
    expect(state.plan.days[0]!.exercises[0]!.catalog_id).toBe('bayesian-cable-curl');
    expect(activeSession(state)!.exercises[0]!.name).toBe('Bayesian Curls am Kabel');
  });

  test('today only leaves the plan, and null removes the link', () => {
    let state = start(plan());
    const id = running(state, 'Latzug').exercise_id;
    state = unwrap(relinkCatalog(state, id, null, 'today'));
    expect(running(state, 'Latzug').catalog_id).toBeNull();
    expect(planned(state, 'Latzug').catalog_id).toBe('lat-pulldown');
    expectError(relinkCatalog(state, id, 'nope', 'today'), 'not_found');
  });
});
