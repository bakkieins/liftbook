import { SCHEMA_VERSION } from './types';
import { describe, expect, test } from 'vitest';
import { backupFileName, createBackup, parseBackup, restoreBackup, serializeBackup } from './backup';
import { addDay, addExercise } from './plan';
import { activeSession, completeSet, dismissSession, finishSession, startSession } from './session';
import { expectError, sequentialIds, t, unwrap } from './test-helpers';
import { type AppState, emptyState } from './types';
import sampleBackup from '../../data/sample/sample-backup.json?raw';
import sampleBackupV1 from '../../data/sample/sample-backup-v1.json?raw';

function sixDaysTenSessions(): AppState {
  const dayId = sequentialIds('day');
  const exId = sequentialIds('ex');
  let state = emptyState();
  for (const name of ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B']) {
    state = unwrap(addDay(state, name, dayId));
    const id = state.plan.days.at(-1)!.id;
    state = unwrap(addExercise(state, id, { name: `${name} main lift`, rest_s: 150 }, exId));
  }
  for (let i = 0; i < 10; i++) {
    const start = t('18:00', `2026-11-${String(i + 1).padStart(2, '0')}`);
    state = unwrap(startSession(state, state.plan.days[i % 6]!.id, start));
    const ex = activeSession(state)!.exercises[0]!;
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, start + 60_000));
    state = dismissSession(unwrap(finishSession(state, start + 3_600_000)));
  }
  return state;
}

describe('Requirement: Backup export', () => {
  test('Scenario: Backup content', () => {
    const original = sixDaysTenSessions();
    const text = serializeBackup(createBackup(original, t('20:00')));
    const restored = unwrap(restoreBackup(emptyState(), text, true));
    expect(restored).toEqual(original);
    expect(restored.plan.days).toHaveLength(6);
    expect(restored.sessions).toHaveLength(10);
  });

  test('file name carries the current date', () => {
    expect(backupFileName(new Date(2026, 10, 28, 19, 30).getTime())).toBe('liftbook-backup-2026-11-28.json');
  });
});

describe('Requirement: Restore from backup', () => {
  const current = unwrap(addDay(emptyState(), 'Current day'));
  const backupText = serializeBackup(createBackup(sixDaysTenSessions(), t('20:00')));

  test('Scenario: Restore confirmed', () => {
    const restored = unwrap(restoreBackup(current, backupText, true));
    expect(restored.plan.days.map((d) => d.name)).toContain('Push A');
    expect(restored.plan.days.map((d) => d.name)).not.toContain('Current day');
  });

  test('Scenario: Invalid file', () => {
    const broken = JSON.parse(backupText);
    broken.data.sessions[0].exercises[0].sets[0].reps = -3;
    for (const text of ['not json', '{}', JSON.stringify({ format: 'other' }), JSON.stringify(broken)]) {
      expectError(restoreBackup(current, text, true), 'invalid_backup');
    }
  });

  test('Scenario: Restore cancelled', () => {
    expect(unwrap(restoreBackup(current, backupText, false))).toBe(current);
  });
});

describe('Sample data', () => {
  test('data/sample/sample-backup.json is a valid backup', () => {
    expect(parseBackup(sampleBackup).ok).toBe(true);
  });
});

describe('Requirement: Older data formats are upgraded', () => {
  test('Scenario: Backup from an earlier version', () => {
    const current = unwrap(addDay(emptyState(), 'Current day'));
    const restored = unwrap(restoreBackup(current, sampleBackupV1, true));
    expect(restored.schema_version).toBe(SCHEMA_VERSION);
    expect(restored.plan.days.map((d) => d.name)).toEqual(['Push A', 'Pull A']);
    const bench = restored.plan.days[0]!.exercises[0]!;
    expect([bench.target_reps_min, bench.target_reps_max]).toEqual([8, 8]);
    expect('target_reps' in bench).toBe(false);
    const logged = restored.sessions[0]!.exercises[0]!;
    expect(logged.sets.map((s) => [s.weight_kg, s.reps])).toEqual([[40, 10], [60, 8], [60, 8], [57.5, 7]]);
    expect([logged.target_reps_min, logged.target_reps_max]).toEqual([null, null]);
    expect(logged.target_sets).toBeNull();
  });

  test('Backup in schema 2 (rep ranges, no target sets)', () => {
    const v2 = JSON.parse(sampleBackup);
    v2.schema_version = 2;
    v2.data.schema_version = 2;
    for (const e of v2.data.sessions[0].exercises) delete e.target_sets;
    delete v2.data.settings;
    const restored = unwrap(restoreBackup(emptyState(), JSON.stringify(v2), true));
    expect(restored.schema_version).toBe(SCHEMA_VERSION);
    expect(restored.settings).toEqual({ weight_unit: 'kg', health_reminder: false, language: 'en', export_shortcut: null });
    expect(restored.plan.days[0]!.exercises[0]!.target_reps_max).toBe(10);
    expect(restored.sessions[0]!.exercises.map((e) => e.target_sets)).toEqual([null, null]);
  });

  test('New backups are written in the current format', () => {
    expect(createBackup(emptyState(), t('20:00')).schema_version).toBe(SCHEMA_VERSION);
  });
});
