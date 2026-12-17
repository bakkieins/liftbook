import { describe, expect, test } from 'vitest';
import { summaryFormatters } from '../ui/format';
import { createBackup, parseBackup, restoreBackup } from './backup';
import { workoutSummaryText } from './export';
import { finishedSessions } from './history';
import { DEFAULT_SHORTCUT_NAME, setExportShortcut, shortcutHandoff } from './shortcut';
import { buildPlan, expectError, logWorkout, t, unwrap } from './test-helpers';
import { emptyState } from './types';

const pushA = () =>
  logWorkout(buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }] }), 'Push A', { 'Bench press': [[40, 10, '18:04']] }, t('18:00'), t('18:30'));

describe('Requirement: Shortcut export setting', () => {
  test('Scenario: Default', () => {
    expect(emptyState().settings.export_shortcut).toBeNull();
    expect(DEFAULT_SHORTCUT_NAME).toBe('Liftbook Export');
  });

  test('turning on stores the trimmed name; turning off stores null', () => {
    const on = unwrap(setExportShortcut(emptyState(), '  Liftbook Export '));
    expect(on.settings.export_shortcut).toBe('Liftbook Export');
    expect(unwrap(setExportShortcut(on, null)).settings.export_shortcut).toBeNull();
  });

  test('Scenario: Empty name', () => {
    const on = unwrap(setExportShortcut(emptyState(), 'Liftbook Export'));
    expectError(setExportShortcut(on, '   '), 'name_required');
  });

  test('the setting survives a backup', () => {
    const on = unwrap(setExportShortcut(emptyState(), 'My Export'));
    const restored = unwrap(restoreBackup(emptyState(), JSON.stringify(createBackup(on, t('20:00'))), true));
    expect(restored.settings.export_shortcut).toBe('My Export');
  });

  test('old data (schema 7) gets the setting off', () => {
    const backup = createBackup(pushA(), t('20:00')) as unknown as Record<string, any>;
    backup.schema_version = 7;
    backup.data.schema_version = 7;
    delete backup.data.settings.export_shortcut;
    const restored = unwrap(restoreBackup(emptyState(), JSON.stringify(backup), true));
    expect(restored.settings.export_shortcut).toBeNull();
    expect(restored.sessions).toHaveLength(1);
  });

  test('an empty or non-string name in a backup is rejected', () => {
    for (const bad of ['', 42]) {
      const backup = createBackup(emptyState(), t('20:00')) as unknown as Record<string, any>;
      backup.data.settings.export_shortcut = bad;
      expectError(restoreBackup(emptyState(), JSON.stringify(backup), true), 'invalid_backup');
    }
  });
});

describe('Requirement: Export via shortcut on finish', () => {
  test('Scenario: Finish with shortcut export (payload)', () => {
    const state = pushA();
    const session = finishedSessions(state)[0]!;
    const summary = workoutSummaryText(session, 'kg', summaryFormatters());
    const handoff = shortcutHandoff(state, 'Liftbook Export', summary, t('18:30'));
    const url = new URL(handoff.url);
    expect(url.protocol).toBe('shortcuts:');
    expect(url.searchParams.get('name')).toBe('Liftbook Export');
    expect(url.searchParams.get('input')).toBe('text');
    expect(url.searchParams.get('text')!.startsWith('Push A')).toBe(true);
    const restored = unwrap(parseBackup(handoff.clipboard_text));
    expect(restored.sessions.map((s) => s.id)).toEqual([session.id]);
  });

  test('Scenario: Name with special characters', () => {
    const handoff = shortcutHandoff(emptyState(), 'Liftbook & Notes', 'a=b&c #1', t('18:30'));
    expect(handoff.url.startsWith('shortcuts://run-shortcut?name=Liftbook%20%26%20Notes&input=text&text=')).toBe(true);
    const url = new URL(handoff.url);
    expect(url.searchParams.get('name')).toBe('Liftbook & Notes');
    expect(url.searchParams.get('text')).toBe('a=b&c #1');
  });
});
