import { describe, expect, test } from 'vitest';
import {
  alternatives,
  CATALOG,
  type CatalogEntry,
  catalogName,
  findEntry,
  matchCatalog,
  matchFileName,
  normalizeName,
  searchCatalog,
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

describe('File name suggestion', () => {
  test('Scenario: Import with suggestion (word order and extras ignored)', () => {
    expect(matchFileName('0234-Cable-Bayesian-Curl.gif')).toBe('bayesian-cable-curl');
    expect(matchFileName('Cable_Bayesian_Curl_male.mp4')).toBe('bayesian-cable-curl');
  });

  test('the most specific name wins', () => {
    expect(matchFileName('cable-lateral-raise.gif')).toBe('cable-lateral-raise');
    expect(matchFileName('lateral-raise.gif')).toBe('dumbbell-lateral-raise');
  });

  test('random web file names get no suggestion', () => {
    expect(matchFileName('giphy-3.gif')).toBeNull();
    expect(matchFileName('IMG_2041.GIF')).toBeNull();
  });
});

describe('Requirement: Alternatives', () => {
  test('Scenario: Face pull alternatives', () => {
    const facePull = findEntry('face-pull')!;
    const list = alternatives(facePull, []);
    expect(list.length).toBeGreaterThan(0);
    expect(list.length).toBeLessThanOrEqual(5);
    expect(list.every((e) => e.primary_muscle === 'rear_delts')).toBe(true);
    expect(list.map((e) => e.id)).not.toContain('face-pull');
    const firstCable = list.findIndex((e) => e.equipment === 'cable');
    expect(list.slice(firstCable).every((e) => e.equipment === 'cable')).toBe(true);
  });

  test('Scenario: Muscle with few entries', () => {
    const entry = (id: string, primary_muscle: CatalogEntry['primary_muscle']): CatalogEntry => ({
      id, name_en: id, name_de: id, aliases: [], primary_muscle, secondary_muscles: [], equipment: 'machine', mechanic: 'isolation',
    });
    const catalog = [entry('a', 'adductors'), entry('b', 'adductors'), entry('c', 'chest')];
    expect(alternatives(catalog[0]!, [], 5, catalog).map((e) => e.id)).toEqual(['b']);
  });

  test('ranks the same mechanic first, then other equipment, then catalog order', () => {
    const list = alternatives(findEntry('dumbbell-lateral-raise')!, []).map((e) => e.id);
    expect(list).toEqual(['cable-lateral-raise', 'machine-lateral-raise', 'seated-lateral-raise', 'upright-row']);
    expect(alternatives(findEntry('seated-leg-curl')!, []).slice(0, 2).map((e) => e.id)).toEqual(['lying-leg-curl', 'standing-leg-curl']);
  });

  test('excludes exercises already in the workout and caps at 5', () => {
    const bench = findEntry('barbell-bench-press')!;
    const all = alternatives(bench, []);
    expect(all).toHaveLength(5);
    const excluded = alternatives(bench, [all[0]!.id]).map((e) => e.id);
    expect(excluded).not.toContain(all[0]!.id);
    expect(excluded).toHaveLength(5);
  });
});

describe('Names and search', () => {
  test('name in the profile language', () => {
    const e = findEntry('pull-up')!;
    expect([catalogName(e, 'en'), catalogName(e, 'de')]).toEqual(['Pull-up', 'Klimmzüge']);
  });

  test('search finds entries by any name, words in any order', () => {
    expect(searchCatalog('curl kabel').map((e) => e.id)).toContain('cable-curl');
    expect(searchCatalog('face').map((e) => e.id)).toEqual(['face-pull']);
    expect(searchCatalog('')).toEqual([]);
  });
});
