// Bundled exercise catalog: lookup, name matching, alternatives, search (spec: exercise-guide, design G1-G4). Pure.
import data from './catalog.json';
import type { Language } from '../types';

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

export function catalogName(entry: CatalogEntry, language: Language): string {
  return language === 'de' ? entry.name_de : entry.name_en;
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

/** Suggestion for an imported file: the entry with the longest name whose words all occur in the file name. */
export function matchFileName(fileName: string, catalog: readonly CatalogEntry[] = CATALOG): string | null {
  const words = new Set(normalizeName(fileName.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ')).split(' '));
  let best: { id: string; size: number } | null = null;
  for (const e of catalog) {
    for (const n of names(e)) {
      const tokens = normalizeName(n).split(' ').filter(Boolean);
      if (tokens.length && tokens.every((t) => words.has(t)) && tokens.length > (best?.size ?? 0)) best = { id: e.id, size: tokens.length };
    }
  }
  return best?.id ?? null;
}

/** Same primary muscle; same mechanic first, then other equipment, then catalog order (design G4). */
export function alternatives(
  entry: CatalogEntry,
  excludeIds: readonly string[],
  max = 5,
  catalog: readonly CatalogEntry[] = CATALOG,
): CatalogEntry[] {
  const excluded = new Set([entry.id, ...excludeIds]);
  const rank = (e: CatalogEntry) => (e.mechanic === entry.mechanic ? 0 : 2) + (e.equipment === entry.equipment ? 1 : 0);
  return catalog
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => e.primary_muscle === entry.primary_muscle && !excluded.has(e.id))
    .sort((a, b) => rank(a.e) - rank(b.e) || a.i - b.i)
    .slice(0, max)
    .map(({ e }) => e);
}

/** Entries where every query word occurs in one of their names (any order). */
export function searchCatalog(query: string, catalog: readonly CatalogEntry[] = CATALOG): CatalogEntry[] {
  const words = normalizeName(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  return catalog.filter((e) => {
    const text = names(e).map(normalizeName).join(' | ');
    return words.every((w) => text.includes(w));
  });
}
