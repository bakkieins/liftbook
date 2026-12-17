import { describe, expect, test } from 'vitest';
import { createBackup, restoreBackup } from './backup';
import { setHealthReminder, startReminderVisible, stopReminderVisible } from './health';
import { activeSession, completeSet, finishSession, startSession } from './session';
import { buildPlan, t, unwrap } from './test-helpers';
import { emptyState } from './types';

const running = (on: boolean) => {
  const state = setHealthReminder(buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 2 }] }), on);
  return unwrap(startSession(state, state.plan.days[0]!.id, t('18:00')));
};

describe('Requirement: Reminder setting', () => {
  test('Scenario: Default off', () => {
    const state = running(false);
    expect(emptyState().settings.health_reminder).toBe(false);
    expect(startReminderVisible(state, activeSession(state)!)).toBe(false);
  });

  test('Scenario: Older data', () => {
    const backup = createBackup(buildPlan({ 'Push A': [{ name: 'Bench press' }] }), t('20:00')) as unknown as Record<string, any>;
    backup.schema_version = 4;
    backup.data.schema_version = 4;
    backup.data.settings = { weight_unit: 'lb' };
    const restored = unwrap(restoreBackup(emptyState(), JSON.stringify(backup), true));
    expect(restored.settings).toEqual({ weight_unit: 'lb', health_reminder: false, language: 'en', export_shortcut: null });
  });

  test('the setting survives a backup', () => {
    const state = setHealthReminder(emptyState(), true);
    expect(unwrap(restoreBackup(emptyState(), JSON.stringify(createBackup(state, t('20:00'))), true)).settings.health_reminder).toBe(true);
  });
});

describe('Requirement: Start reminder', () => {
  test('Scenario: Reminder at start', () => {
    const state = running(true);
    expect(startReminderVisible(state, activeSession(state)!)).toBe(true);
  });

  test('Scenario: First set completed', () => {
    let state = running(true);
    const ex = activeSession(state)!.exercises[0]!;
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, t('18:03')));
    expect(startReminderVisible(state, activeSession(state)!)).toBe(false);
  });
});

describe('Requirement: Stop reminder', () => {
  test('Scenario: Reminder at the end', () => {
    let state = running(true);
    expect(stopReminderVisible(state, activeSession(state)!)).toBe(false);
    const ex = activeSession(state)!.exercises[0]!;
    state = unwrap(completeSet(state, ex.exercise_id, ex.sets[0]!.id, t('18:03')));
    state = unwrap(finishSession(state, t('18:30')));
    expect(stopReminderVisible(state, activeSession(state)!)).toBe(true);
    expect(startReminderVisible(state, activeSession(state)!)).toBe(false);
    expect(stopReminderVisible(setHealthReminder(state, false), activeSession(state)!)).toBe(false);
  });
});
