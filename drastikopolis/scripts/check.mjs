// Fast checks: syntax of every source file, world data against the data model, importer behaviour.
// Usage: node scripts/check.mjs
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = new URL('..', import.meta.url).pathname;
let failed = 0;
const ok = (m) => console.log('ok   ' + m), bad = (m) => { failed++; console.log('FAIL ' + m) };

// 1. classic scripts compile
for (const f of readdirSync(join(root, 'src')).filter((f) => f.endsWith('.js'))) {
  try { new Function(readFileSync(join(root, 'src', f), 'utf8')); ok('syntax src/' + f) } catch (e) { bad('syntax src/' + f + ': ' + e.message) }
}
// 2. the 3D renderer (an ES module) compiles
try { const t = mkdtempSync(join(tmpdir(), 'dk-')); writeFileSync(join(t, 'r3d.mjs'), readFileSync(join(root, 'r3d.js'), 'utf8').replace(/^import .*$/gm, '')); execFileSync('node', ['--check', join(t, 'r3d.mjs')]); ok('syntax r3d.js') } catch (e) { bad('syntax r3d.js: ' + e.message) }
// 3. world data matches the data model
const { validateWorld, DISTRICT_IDS } = require(join(root, 'src/models.js'));
const schema = JSON.parse(readFileSync(join(root, 'schema/world.schema.json'), 'utf8'));
const enumK = schema.$defs.memory.properties.k.enum;
JSON.stringify(enumK) === JSON.stringify(DISTRICT_IDS) ? ok('schema district enum matches models.js') : bad('schema district enum differs from models.js');
const sample = JSON.parse(readFileSync(join(root, 'world.sample.json'), 'utf8'));
const errs = validateWorld(sample);
errs.length ? bad('world.sample.json: ' + errs.join(' | ')) : ok('world.sample.json valid (' + sample.memories.length + ' memories)');
const unknown = [...new Set(sample.memories.map((m) => m.k).filter((k) => k !== 'palace' && !DISTRICT_IDS.includes(k)))];
unknown.length ? bad('unknown district ids in sample: ' + unknown) : ok('all sample districts are known');
validateWorld({ base: 'x', sources: {}, memories: [{ d: -1 }] }).length ? ok('validator rejects bad data') : bad('validator accepted bad data');
// 4. importer: formats, theme, privacy, de-duplication
try {
  const t = mkdtempSync(join(tmpdir(), 'dk-ing-')); const dir = join(t, 'in'); mkdirSync(dir);
  writeFileSync(join(dir, 'claude-export.json'), JSON.stringify([{ name: 'Design a logo for my shop', created_at: '2026-12-10T10:00:00Z' }, { name: 'Love poem for her', created_at: '2026-12-11T10:00:00Z' }]));
  writeFileSync(join(dir, '2026-12-12_gemini-Plan-a-trip-to-Lyon.md'), 'x');
  const w = join(t, 'world.json'); writeFileSync(w, JSON.stringify({ base: '2025-02-04', sources: {}, memories: [], ids: [] }));
  const run = () => execFileSync('python3', [join(root, 'ingest.py'), w, 'auto', dir], { encoding: 'utf8' });
  run(); const a = JSON.parse(readFileSync(w, 'utf8'));
  a.memories.length === 3 ? ok('importer added 3 memories') : bad('importer added ' + a.memories.length);
  a.memories.some((m) => m.s === 'claude' && m.k === 'atelier') ? ok('theme and source detected') : bad('theme or source wrong');
  a.memories.some((m) => m.k === 'letters' && m.t === 'Personal writing') ? ok('private theme gets a generic summary') : bad('private theme leaked a title');
  validateWorld(a).length === 0 ? ok('imported world is valid') : bad('imported world invalid');
  run(); JSON.parse(readFileSync(w, 'utf8')).memories.length === 3 ? ok('re-import is de-duplicated') : bad('re-import duplicated memories');
} catch (e) { bad('importer: ' + e.message) }
console.log(failed ? '\n' + failed + ' check(s) failed' : '\nall checks passed');
process.exit(failed ? 1 : 0);
