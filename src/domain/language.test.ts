import { describe, expect, test } from 'vitest';
import { createBackup, restoreBackup } from './backup';
import { deviceLanguage, setLanguage } from './language';
import { buildPlan, expectError, t, unwrap } from './test-helpers';
import { emptyState } from './types';
import { formatVolume, formatWeight } from './units';

describe('Requirement: Language per profile', () => {
  test('Scenario: Old data', () => {
    const backup = createBackup(buildPlan({ 'Push A': [{ name: 'Bench press' }] }), t('20:00')) as unknown as Record<string, any>;
    backup.schema_version = 6;
    backup.data.schema_version = 6;
    delete backup.data.settings.language;
    const restored = unwrap(restoreBackup(emptyState(), JSON.stringify(backup), true));
    expect(restored.settings.language).toBe('en');
    expect(restored.plan.days[0]!.exercises[0]!.name).toBe('Bench press');
  });

  test('Scenario: Invalid language in a backup', () => {
    const backup = createBackup(emptyState(), t('20:00')) as unknown as Record<string, any>;
    backup.data.settings.language = 'fr';
    expectError(restoreBackup(emptyState(), JSON.stringify(backup), true), 'invalid_backup');
  });

  test('the language survives a backup and defaults to English', () => {
    expect(emptyState().settings.language).toBe('en');
    const state = setLanguage(emptyState(), 'de');
    expect(unwrap(restoreBackup(emptyState(), JSON.stringify(createBackup(state, t('20:00'))), true)).settings.language).toBe('de');
  });
});

describe('Requirement: Localized dates and numbers', () => {
  test('decimal style and thousands separator', () => {
    expect(formatWeight(62.5, 'kg', ',')).toBe('62,5');
    expect(formatWeight(62.5, 'kg')).toBe('62.5');
    expect(formatVolume(2205, 'kg', 'de-DE')).toBe('2.205 kg');
    expect(formatVolume(2205, 'kg')).toBe('2,205 kg');
  });
});

describe('Requirement: Initial language follows the device', () => {
  test('Scenario: Fresh app on a German iPhone', () => {
    expect(deviceLanguage(['de-DE', 'en-US'])).toBe('de');
    expect(deviceLanguage(['de'])).toBe('de');
    expect(deviceLanguage(['DE-AT'])).toBe('de');
  });

  test('Scenario: Other device language', () => {
    expect(deviceLanguage(['fr-FR', 'de-DE'])).toBe('en');
    expect(deviceLanguage(['en-GB'])).toBe('en');
    expect(deviceLanguage([])).toBe('en');
  });
});
