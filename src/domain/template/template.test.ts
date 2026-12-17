import { describe, expect, test } from 'vitest';
import { matchCatalog } from '../catalog/catalog';
import { updateExercise } from '../plan';
import { activeSession, startSession, suggestedDayId } from '../session';
import { buildPlan, expectError, sequentialIds, t, unwrap } from '../test-helpers';
import { type AppState, emptyState, type Language } from '../types';
import { applyTemplate, TEMPLATE } from './template';

const fresh = (language: Language): AppState => ({ ...emptyState(), settings: { ...emptyState().settings, language } });
const all = (state: AppState) => state.plan.days.flatMap((d) => d.exercises);

describe('Template data', () => {
  test('6 days, 34 exercises, every German name links to the catalog', () => {
    expect(TEMPLATE.days).toHaveLength(6);
    expect(TEMPLATE.days.flatMap((d) => d.exercises)).toHaveLength(34);
    for (const e of TEMPLATE.days.flatMap((d) => d.exercises)) {
      expect(matchCatalog(e.name_de), e.name_de).not.toBeNull();
      expect(e.name_en.trim()).not.toBe('');
    }
  });
});

describe('Requirement: Template content', () => {
  test('Scenario: Empty app gets the template', () => {
    const state = unwrap(applyTemplate(fresh('de'), sequentialIds('t')));
    expect(state.plan.days.map((d) => d.name)).toEqual([
      'Push A – Brust',
      'Pull A – Latbreite',
      'Beine A – Quadrizeps',
      'Push B – Schultern und Trizeps',
      'Pull B – Rudern und Rückenmitte',
      'Beine B – Beinbeuger und Gesäß',
    ]);
    expect(all(state)).toHaveLength(34);
    const bench = all(state).find((e) => e.name === 'Bankdrücken Langhantel')!;
    expect([bench.rest_s, bench.start_sets, bench.target_reps_min, bench.target_reps_max]).toEqual([180, 3, 6, 8]);
    expect(all(state).every((e) => e.start_weight_kg === null && e.weight_unit === null)).toBe(true);
    expect(state.sessions).toEqual([]);
    expect(suggestedDayId(state)).toBe(state.plan.days[0]!.id);
  });

  test('Scenario: English profile', () => {
    const state = unwrap(applyTemplate(fresh('en'), sequentialIds('t')));
    expect(state.plan.days[0]!.name).toBe('Push A – Chest');
    expect(state.plan.days[0]!.exercises[0]!.name).toBe('Barbell bench press');
    // Links come from the German names, so they match the German profile.
    const de = unwrap(applyTemplate(fresh('de'), sequentialIds('t')));
    expect(all(state).map((e) => e.catalog_id)).toEqual(all(de).map((e) => e.catalog_id));
    expect(state.settings.language).toBe('en');
  });

  test('Scenario: Applied template is an ordinary plan', () => {
    let state = unwrap(applyTemplate(fresh('de'), sequentialIds('t')));
    const pullA = state.plan.days[1]!;
    const hammer = pullA.exercises.find((e) => e.name === 'Hammer Curls')!;
    state = unwrap(updateExercise(state, pullA.id, hammer.id, { name: 'Hammer Curls am Kabel' }));
    state = unwrap(startSession(state, pullA.id, t('18:00'), sequentialIds('s')));
    expect(all(state).some((e) => e.name === 'Hammer Curls am Kabel')).toBe(true);
    expect(activeSession(state)!.exercises).toHaveLength(6);
    expect(all(state).find((e) => e.name === 'Face Pulls am Kabel')!.catalog_id).toBe('face-pull');
  });

  test('Scenario: Each use gets its own ids', () => {
    const ids = (s: AppState) => [...s.plan.days.map((d) => d.id), ...all(s).map((e) => e.id)];
    const a = ids(unwrap(applyTemplate(fresh('de'))));
    const b = ids(unwrap(applyTemplate(fresh('de'))));
    expect(new Set(a).size).toBe(a.length);
    expect(a.filter((id) => b.includes(id))).toEqual([]);
  });
});

describe('Requirement: Template offer for an empty plan', () => {
  test('Scenario: Plan with days', () => {
    const state = buildPlan({ 'Push A': [{ name: 'Bench press' }] });
    expectError(applyTemplate(state), 'plan_not_empty');
    expect(state.plan.days.map((d) => d.name)).toEqual(['Push A']);
  });
});
