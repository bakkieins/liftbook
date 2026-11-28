import { afterEach, describe, expect, test } from 'vitest';
import { workoutSummaryText } from '../domain/export';
import { finishedSessions } from '../domain/history';
import { buildPlan, logWorkout, t } from '../domain/test-helpers';
import { formatDate, summaryFormatters, volumeText, weightText } from './format';
import { applyLanguage, currentLanguage, strings } from './strings';
import { de } from './strings.de';

const D = strings.data; // module constant, as components use it

afterEach(() => applyLanguage('en'));

/** Leaf paths whose value differs between the tables are compared after switching. */
function leaves(tree: object, prefix = ''): Array<[string, unknown]> {
  return Object.entries(tree).flatMap(([k, v]) =>
    v !== null && typeof v === 'object' ? leaves(v, `${prefix}${k}.`) : [[`${prefix}${k}`, v] as [string, unknown]],
  );
}

describe('Requirement: Language per profile', () => {
  test('Scenario: Switch to German', () => {
    applyLanguage('de');
    expect(currentLanguage()).toBe('de');
    expect(Object.values(strings.tabs)).toEqual(['Training', 'Plan', 'Verlauf', 'Daten']);
    expect(D.settingsTitle).toBe('Einstellungen');
    expect(leaves(strings)).toEqual(leaves(de));
  });

  test('Scenario: Language follows the profile (switching back)', () => {
    applyLanguage('de');
    applyLanguage('en');
    expect(strings.tabs.history).toBe('History');
    expect(strings.workout.target(3, 6, 10)).toBe('3 × 6–10 reps');
  });
});

describe('Requirement: Localized dates and numbers', () => {
  test('Scenario: German weights', () => {
    applyLanguage('de');
    expect(weightText(62.5, 'kg')).toBe('62,5');
    expect(volumeText(2205, 'kg')).toBe('2.205 kg');
    expect(formatDate('2026-11-24T12:00:00Z')).toContain('Nov.');
  });
});

describe('Requirement: Summary in the profile language', () => {
  test('Scenario: German summary with a skipped exercise', () => {
    applyLanguage('de');
    let state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 1 }, { name: 'Fly', start_sets: 1 }] });
    state = logWorkout(state, 'Push A', { 'Bench press': [[62.5, 8, '18:04']], Fly: [[15, 12, null]] }, t('18:00'), t('18:30'));
    const lines = workoutSummaryText(finishedSessions(state)[0]!, 'kg', summaryFormatters()).split('\n');
    expect(lines[1]).toContain('1 Satz');
    expect(lines.slice(2)).toEqual(['', 'Bench press', '8 × 62,5 kg', '', 'Ausgelassen: Fly']);
  });
});
