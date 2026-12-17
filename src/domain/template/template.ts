// Push/pull/legs template for an empty plan (spec: training-plan, design T1-T2 of add-template-plan). Pure.
import { matchCatalog } from '../catalog/catalog';
import { type AppState, defaultNewId, fail, type NewId, ok, type Result, type TrainingDay } from '../types';
import data from './push-pull-legs.json';

export interface TemplateExercise {
  name_de: string;
  name_en: string;
  rest_s: number;
  start_sets: number;
  target_reps_min: number | null;
  target_reps_max: number | null;
}

export interface Template {
  id: string;
  days: Array<{ name_de: string; name_en: string; exercises: TemplateExercise[] }>;
}

export const TEMPLATE: Template = data;

/** Creates the template's days in the profile language; only for a plan without days. */
export function applyTemplate(state: AppState, newId: NewId = defaultNewId, template: Template = TEMPLATE): Result {
  if (state.plan.days.length > 0) return fail('plan_not_empty');
  const de = state.settings.language === 'de';
  const days: TrainingDay[] = template.days.map((day) => ({
    id: newId(),
    name: de ? day.name_de : day.name_en,
    exercises: day.exercises.map((e) => ({
      id: newId(),
      name: de ? e.name_de : e.name_en,
      rest_s: e.rest_s,
      start_sets: e.start_sets,
      target_reps_min: e.target_reps_min,
      target_reps_max: e.target_reps_max,
      start_weight_kg: null,
      weight_unit: null,
      // German names are the checked catalog aliases, so both languages get the same links (design T2).
      catalog_id: matchCatalog(e.name_de),
    })),
  }));
  return ok({ ...state, plan: { ...state.plan, days } });
}
