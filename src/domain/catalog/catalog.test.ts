import { describe, expect, test } from 'vitest';
import {
  CATALOG,
  type CatalogEntry,
  findEntry,
  matchCatalog,
  normalizeName,
} from './catalog';

describe('Catalog data', () => {
  test('ids are unique and every entry has both names', () => {
    expect(new Set(CATALOG.map((e) => e.id)).size).toBe(CATALOG.length);
    for (const e of CATALOG) expect(e.name_en && e.name_de).toBeTruthy();
  });

  test('no normalized name or alias belongs to two entries', () => {
    const owner = new Map<string, string>();
    const clashes: string[] = [];
    for (const e of CATALOG) {
      for (const name of new Set([e.name_en, e.name_de, ...e.aliases].map(normalizeName))) {
        const other = owner.get(name);
        if (other && other !== e.id) clashes.push(`${name}: ${other} / ${e.id}`);
        owner.set(name, e.id);
      }
    }
    expect(clashes).toEqual([]);
  });

  test('every name and alias links to its own entry', () => {
    for (const e of CATALOG) for (const name of [e.name_en, e.name_de, ...e.aliases]) expect(matchCatalog(name)).toBe(e.id);
  });
});

describe('Requirement: Catalog link (matching)', () => {
  test('Scenario: Automatic link', () => {
    expect(matchCatalog('Bankdrücken Langhantel')).toBe('barbell-bench-press');
  });

  test('Scenario: Unknown name', () => {
    expect(matchCatalog('Mein Spezialzug')).toBeNull();
    expect(matchCatalog('   ')).toBeNull();
  });

  test('ignores case, text in brackets, umlauts, hyphens and punctuation', () => {
    expect(matchCatalog('SCHRÄGBANKDRÜCKEN KURZHANTEL (30°)')).toBe('incline-dumbbell-press');
    expect(matchCatalog('Schragbankdrucken  Kurzhantel')).toBe('incline-dumbbell-press');
    expect(matchCatalog('Kabelrudern sitzend, enger Griff')).toBe('seated-cable-row');
    expect(matchCatalog('Kabel-Pullover (gestreckte Arme)')).toBe('straight-arm-pulldown');
    expect(matchCatalog('Bayesian Curls am Kabel (Kabel hinter dir)')).toBe('bayesian-cable-curl');
    expect(matchCatalog('Face Pulls am Kabel')).toBe('face-pull');
  });

  test('no fuzzy matching: a partial name does not link', () => {
    expect(matchCatalog('Bankdrücken mit Pause')).toBeNull();
  });
});
