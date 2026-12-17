// Builds src/domain/catalog/catalog.json from the curated list and free-exercise-db (design G1).
// Run by hand: node scripts/make-catalog.mjs [path/to/exercises.json]
// Without a path it downloads the pinned source commit.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const SOURCE_COMMIT = '1970b4a8326c2e2f65d289aca7f9b7420fddf48e';
const SOURCE_URL = `https://raw.githubusercontent.com/yuhonas/free-exercise-db/${SOURCE_COMMIT}/dist/exercises.json`;
const OUT = 'src/domain/catalog/catalog.json';

const MUSCLES = new Set([
  'chest', 'front_delts', 'side_delts', 'rear_delts', 'lats', 'upper_back', 'traps', 'lower_back',
  'biceps', 'triceps', 'forearms', 'quadriceps', 'hamstrings', 'glutes', 'calves', 'abs', 'adductors', 'abductors',
]);
const EQUIPMENT = {
  barbell: 'barbell', dumbbell: 'dumbbell', cable: 'cable', machine: 'machine', 'body only': 'bodyweight',
  'e-z curl bar': 'ez_bar', kettlebells: 'kettlebell', bands: 'band', other: 'other',
};
const EQUIPMENT_VALUES = new Set(Object.values(EQUIPMENT));
const MECHANICS = new Set(['compound', 'isolation']);

const path = process.argv[2];
const source = path ? JSON.parse(readFileSync(path, 'utf8')) : await (await fetch(SOURCE_URL)).json();
const byId = new Map(source.map((e) => [e.id, e]));
const curated = JSON.parse(readFileSync('scripts/catalog-curated.json', 'utf8')).entries;

const errors = [];
const ids = new Set();
const entries = curated.map((c) => {
  const src = c.source_id === null ? null : byId.get(c.source_id);
  if (c.source_id !== null && !src) errors.push(`${c.id}: unknown source_id ${c.source_id}`);
  if (ids.has(c.id)) errors.push(`${c.id}: duplicate id`);
  ids.add(c.id);
  const equipment = c.equipment ?? (src ? EQUIPMENT[src.equipment] : undefined);
  const mechanic = c.mechanic ?? src?.mechanic;
  if (!EQUIPMENT_VALUES.has(equipment)) errors.push(`${c.id}: equipment ${equipment}`);
  if (!MECHANICS.has(mechanic)) errors.push(`${c.id}: mechanic ${mechanic}`);
  for (const m of [c.primary_muscle, ...c.secondary_muscles]) if (!MUSCLES.has(m)) errors.push(`${c.id}: muscle ${m}`);
  if (!c.name_en || !c.name_de) errors.push(`${c.id}: names required`);
  return {
    id: c.id,
    name_en: c.name_en,
    name_de: c.name_de,
    aliases: c.aliases,
    primary_muscle: c.primary_muscle,
    secondary_muscles: c.secondary_muscles,
    equipment,
    mechanic,
  };
});

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const out = {
  source_url: `https://github.com/yuhonas/free-exercise-db/tree/${SOURCE_COMMIT}`,
  source_license: 'Unlicense (exercise data only; images are not used)',
  retrieved_at: '2026-12-17',
  entries,
};
mkdirSync('src/domain/catalog', { recursive: true });
const text = `${JSON.stringify(out, null, 1)}\n`;
writeFileSync(OUT, text);
console.log(`${OUT}: ${entries.length} entries, ${(text.length / 1024).toFixed(1)} KB`);
