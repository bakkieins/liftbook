import { describe, expect, test } from 'vitest';
import { addDay, addExercise } from '../domain/plan';
import { activeSession, completeSet, runningSession, startSession } from '../domain/session';
import { t, unwrap } from '../domain/test-helpers';
import { emptyState } from '../domain/types';
import { CORRUPT_KEY_PREFIX, type KeyValueStorage, loadState, STATE_KEY, saveState } from './local-store';

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  failWrites = false;
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.failWrites) throw new Error('QuotaExceededError');
    this.data.set(key, value);
  }
}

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
