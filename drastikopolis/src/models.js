'use strict';
/* Data models for Drastikopolis. This file is the single source of truth for the shapes the
   simulation reads (world.json) and the entities it builds at run time. The JSON Schema in
   schema/world.schema.json mirrors it for tools outside the browser.

   @typedef {Object} Memory            one saved AI chat (stored in world.json)
   @property {number} d                days since World.base
   @property {string} k                district id (see DISTRICT_IDS)
   @property {string} s                source AI id (see SOURCE_IDS)
   @property {string} [t]              one-line summary; generic for private themes
   @property {string} [h]              title hash used to de-duplicate re-imports

   @typedef {Object} World             the file world.json
   @property {string} base             ISO date of day 0
   @property {Object<string,string>} sources   source id -> display name
   @property {Memory[]} memories
   @property {string[]} [ids]          import ids already seen

   @typedef {Object} MemoryNode        a Memory after prep(): a node of the Memory Brain
   @property {number} i                stable index (the "id")
   @property {string} name             generated resident name
   @property {string} role             role from the district
   @property {0|1|2|3} stage           0 archived, 1 seed, 2 consolidated, 3 core
   @property {number} links            links to other nodes in the same district
   @property {number|null} supersededBy index of the newer memory, or null
   @property {number|null} supersedes   index of the older memory, or null

   @typedef {Object} Resident          the living person built from a MemoryNode
   @property {MemoryNode} e
   @property {number} age0
   @property {number} energy @property {number} hunger @property {number} social   needs, 0 to 100
   @property {'L'|'M'|'U'} cls         class
   @property {'M'|'S'|'G'|'F'} fac     faction
   @property {boolean} jobless @property {boolean} sick @property {boolean} retired @property {boolean} dead

   @typedef {Object} EconomyDay        one entry of the E[] series
   @property {number} tre @property {number} loan @property {number} net
   @property {number} inc @property {number} exp @property {number} tax
   @property {number} pop @property {number} unemp @property {number} jobs @property {number} work
   @property {number} wage @property {number} rent @property {number} cpi @property {number} col @property {number} real

   @typedef {Object} NationDay         one entry of the IDX[] series (indices 0 to 100)
   @property {number} appr @property {number} free @property {number} civ @property {number} sec
   @property {number} edu @property {number} health @property {number} L @property {number} M @property {number} U

   @typedef {Object} Milestone         one line of the town crier (MS[])
   @property {number} d @property {string} t
   @property {string} [law] @property {string} [issue] @property {string} [unrest] @property {string} [protest]
*/
const DISTRICT_IDS = ['market', 'workshop', 'colosseum', 'academy', 'sanctuary', 'commons', 'arcade', 'stadium', 'atelier', 'letters', 'tower', 'harbour'];
const SOURCE_IDS = ['chatgpt', 'perplexity', 'claude', 'claude-code', 'gemini', 'copilot', 'opencode'];

/** Validate a parsed world.json. Returns a list of human-readable problems (empty when valid). */
function validateWorld(w) {
  const errs = [];
  if (!w || typeof w !== 'object') return ['world.json is not an object'];
  if (typeof w.base !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(w.base)) errs.push('"base" must be an ISO date like 2025-02-04');
  if (!w.sources || typeof w.sources !== 'object') errs.push('"sources" must be an object of id to name');
  if (!Array.isArray(w.memories)) { errs.push('"memories" must be an array'); return errs }
  let bad = 0;
  w.memories.forEach((m, i) => {
    const p = [];
    if (!m || typeof m !== 'object') p.push('not an object');
    else {
      if (!Number.isInteger(m.d) || m.d < 0) p.push('d must be a non-negative integer');
      if (typeof m.k !== 'string') p.push('k (district) must be a string');
      if (typeof m.s !== 'string') p.push('s (source) must be a string');
      if (m.t !== undefined && (typeof m.t !== 'string' || m.t.length > 120)) p.push('t must be a string up to 120 characters');
      if (m.h !== undefined && typeof m.h !== 'string') p.push('h must be a string');
    }
    if (p.length && bad++ < 5) errs.push('memories[' + i + ']: ' + p.join('; '));
  });
  if (bad > 5) errs.push('...and ' + (bad - 5) + ' more invalid memories');
  return errs;
}
if (typeof module !== 'undefined') module.exports = { DISTRICT_IDS, SOURCE_IDS, validateWorld };
