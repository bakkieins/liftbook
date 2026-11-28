import { describe, expect, test } from 'vitest';
import { formatDate, formatDuration, formatTime } from '../ui/format';
import { workoutSummaryText } from './export';
import { finishedSessions } from './history';
import { buildPlan, logWorkout, t } from './test-helpers';
import { iso } from './types';

// Test times are UTC; the summary shows local time.
const local = (hhmm: string) => formatTime(iso(t(hhmm, '2026-11-24')));
const fmt = { date: formatDate, time: formatTime, duration: formatDuration, sets: (n: number) => `${n} sets` };

describe('Requirement: Notes-ready summary', () => {
  const setup = () => {
    const state = buildPlan({ 'Push A': [{ name: 'Bench press', start_sets: 2 }, { name: 'Fly', start_sets: 1 }] });
    return logWorkout(state, 'Push A', { 'Bench press': [[40, 10, '18:04'], [60, 8, '18:08']], Fly: [[15, 12, '18:12']] }, t('18:00', '2026-11-24'), t('18:52', '2026-11-24'), '2026-11-24');
  };

  test('Scenario: Summary text', () => {
    const text = workoutSummaryText(finishedSessions(setup())[0]!, 'kg', fmt);
    expect(text).toBe(
      [
        'Push A · Tue, 24 Nov 2026',
        `${local('18:00')}–${local('18:52')} · 52 min · 3 sets · 1,060 kg`,
        '',
        'Bench press',
        '10 × 40 kg, 8 × 60 kg',
        '',
        'Fly',
        '12 × 15 kg',
      ].join('\n'),
    );
  });

  test('Scenario: Pounds', () => {
    const text = workoutSummaryText(finishedSessions(setup())[0]!, 'lb', fmt);
    expect(text).toContain('10 × 88.18 lb, 8 × 132.28 lb');
    expect(text.split('\n')[1]).toContain('2,337 lb');
  });
});

describe('Requirement: Incomplete data in the summary', () => {
  test('Scenario: Bodyweight and skipped', () => {
    let state = buildPlan({ 'Push A': [{ name: 'Dips', start_sets: 3 }, { name: 'Fly', start_sets: 2 }] });
    state = logWorkout(state, 'Push A', { Dips: [[null, 12, '18:04'], [null, 10, '18:08'], [null, 8, null]], Fly: [[15, 12, null]] }, t('18:00'), t('18:30'));
    const lines = workoutSummaryText(finishedSessions(state)[0]!, 'kg', fmt).split('\n');
    expect(lines.slice(2)).toEqual(['', 'Dips', '12, 10', '', 'Skipped: Fly']);
  });
});
