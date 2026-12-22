// Bundled exercise catalog: lookup and name matching (spec: exercise-catalog, design G1-G3). Pure.
import data from './catalog.json';

export type Muscle =
  | 'chest' | 'front_delts' | 'side_delts' | 'rear_delts' | 'lats' | 'upper_back' | 'traps' | 'lower_back'
  | 'biceps' | 'triceps' | 'forearms' | 'quadriceps' | 'hamstrings' | 'glutes' | 'calves' | 'abs' | 'adductors' | 'abductors';

export type Equipment = 'barbell' | 'dumbbell' | 'cable' | 'machine' | 'bodyweight' | 'ez_bar' | 'kettlebell' | 'band' | 'other';

export interface CatalogEntry {
  id: string;
  name_en: string;
  name_de: string;
  aliases: string[];
  primary_muscle: Muscle;
  secondary_muscles: Muscle[];
  equipment: Equipment;
  mechanic: 'compound' | 'isolation';
}

export const CATALOG: readonly CatalogEntry[] = data.entries as CatalogEntry[];

const byId = new Map(CATALOG.map((e) => [e.id, e]));

export function findEntry(id: string | null | undefined): CatalogEntry | null {
  return (id && byId.get(id)) || null;
}

/** Lower case, umlauts and ß folded, brackets, hyphens and punctuation as spaces (design G3). */
export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const names = (e: CatalogEntry): string[] => [e.name_en, e.name_de, ...e.aliases];

const exactIndex = new Map<string, string>();
for (const e of CATALOG) for (const n of names(e)) if (!exactIndex.has(normalizeName(n))) exactIndex.set(normalizeName(n), e.id);

const withoutBrackets = (name: string): string => name.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ');

/** Catalog id whose name or alias equals `name` after normalization, first with, then without the text in brackets; no fuzzy matching. */
export function matchCatalog(name: string): string | null {
  for (const key of [normalizeName(name), normalizeName(withoutBrackets(name))]) {
    const id = key ? exactIndex.get(key) : undefined;
    if (id) return id;
  }
  return null;
}
