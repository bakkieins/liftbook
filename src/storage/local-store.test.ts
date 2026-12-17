import { SCHEMA_VERSION } from '../domain/types';
import { describe, expect, test } from 'vitest';
import { addDay, addExercise } from '../domain/plan';
import { activeSession, completeSet, runningSession, startSession } from '../domain/session';
import { t, unwrap } from '../domain/test-helpers';
import { emptyState } from '../domain/types';
import sampleBackupV1 from '../../data/sample/sample-backup-v1.json?raw';
import { CORRUPT_KEY_PREFIX, loadState, STATE_KEY, saveState } from './local-store';
import { MemoryStorage } from './test-storage';

describe('Requirement: Immediate persistence', () => {
  test('Scenario: Reload during workout', () => {
    const storage = new MemoryStorage();
    let state = unwrap(addDay(emptyState(), 'Push A', () => 'day-1'));
    state = unwrap(addExercise(state, 'day-1', { name: 'Bench press' }));
    state = unwrap(startSession(state, 'day-1', t('18:00')));
    const ex = activeSession(state)!.exercises[0]!;
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, t('18:03')));
    expect(saveState(storage, state).ok).toBe(true);
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[1]!.id, t('18:06')));
    expect(saveState(storage, state).ok).toBe(true);

    const reloaded = loadState(storage);
    expect(reloaded.status).toBe('loaded');
    const session = runningSession(reloaded.state)!;
    expect(session.started_at).toBe(activeSession(state)!.started_at);
    expect(session.exercises[0]!.sets.filter((s) => s.completed_at !== null)).toHaveLength(2);
  });

  test('Scenario: Storage write fails', () => {
    const storage = new MemoryStorage();
    storage.failWrites = true;
    expect(saveState(storage, emptyState())).toEqual({ ok: false });
  });

  test('size warning near the limit', () => {
    const storage = new MemoryStorage();
    const state = unwrap(addDay(emptyState(), 'x'.repeat(1_600_000)));
    const result = saveState(storage, state);
    expect(result.ok && result.near_limit).toBe(true);
  });

  test('unreadable stored data is preserved, never overwritten', () => {
    const storage = new MemoryStorage();
    storage.setItem(STATE_KEY, '{broken');
    const result = loadState(storage, 123);
    expect(result.status).toBe('corrupt');
    expect(storage.getItem(`${CORRUPT_KEY_PREFIX}123`)).toBe('{broken');
  });

  test('first start is empty', () => {
    expect(loadState(new MemoryStorage()).status).toBe('empty');
  });
});

describe('Requirement: Older data formats are upgraded', () => {
  test('Scenario: Stored data from an earlier version', () => {
    const storage = new MemoryStorage();
    storage.setItem(STATE_KEY, JSON.stringify(JSON.parse(sampleBackupV1).data));
    const loaded = loadState(storage);
    expect(loaded.status).toBe('loaded');
    expect(loaded.state.schema_version).toBe(SCHEMA_VERSION);
    expect(loaded.state.settings.weight_unit).toBe('kg');
    expect(loaded.state.sessions).toHaveLength(1);
    expect(loaded.state.sessions[0]!.exercises[0]!.sets).toHaveLength(4);
    const bench = loaded.state.plan.days[0]!.exercises[0]!;
    expect(bench.name).toBe('Bench press');
    expect([bench.target_reps_min, bench.target_reps_max]).toEqual([8, 8]);
  });
});

describe('Requirement: Initial language follows the device', () => {
  test('an empty document starts in the given language', () => {
    const loaded = loadState(new MemoryStorage(), t('18:00'), STATE_KEY, 'de');
    expect([loaded.status, loaded.state.settings.language]).toEqual(['empty', 'de']);
  });

  test('Scenario: Saved profile keeps its language', () => {
    const storage = new MemoryStorage();
    expect(saveState(storage, emptyState()).ok).toBe(true);
    const loaded = loadState(storage, t('18:00'), STATE_KEY, 'de');
    expect([loaded.status, loaded.state.settings.language]).toEqual(['loaded', 'en']);
  });
});
