# Data models

The shapes the game reads, builds and shows. Code lives in `src/models.js`; the machine-readable schema is `schema/world.schema.json`. Run `node scripts/check.mjs` to check both against the sample world.

## 1. Stored data: `world.json`

Only this file is user data. Everything else is derived from it, deterministically.

```json
{
  "base": "2025-02-04",
  "sources": { "chatgpt": "ChatGPT", "claude": "Claude" },
  "memories": [
    { "d": 417, "k": "workshop", "s": "chatgpt", "t": "Fix the wifi router", "h": "1a3757a04a" }
  ],
  "ids": ["..."]
}
```

| Field | Type | Meaning |
| --- | --- | --- |
| `base` | ISO date | Day 0 of the timeline. |
| `sources` | map | Source AI id to display name. |
| `memories[].d` | integer ≥ 0 | Days since `base`. |
| `memories[].k` | district id | One of `market, workshop, colosseum, academy, sanctuary, commons, arcade, stadium, atelier, letters, tower, harbour`. |
| `memories[].s` | source id | For example `chatgpt, perplexity, claude, claude-code, gemini, copilot, opencode`. A source that has an isle gets its own island. |
| `memories[].t` | string ≤ 120 | One-line summary. Generic for private themes (`letters`, `sanctuary`). |
| `memories[].h` | string | Hash of source and normalised title. Used to skip re-imports of the same chat (same hash within two days). |
| `ids` | string[] | Exact import ids already seen. |

Privacy rule: bodies of chats are never stored. Private themes never store a real title.

## 2. The Memory Brain mapping

The template's memory node, and where each field lives in this game.

| Template field | Here |
| --- | --- |
| `id` | Index `i` of the memory (stable while the file is only appended to). |
| `district` | `k` (district) and its **ward** via `WARD[k]` (`engineering, creative_design, media_gaming, projects_active, personal_ops`). |
| `stage` | Computed: 0 archived, 1 seed, 2 consolidated, 3 core (see 3.1). |
| `title` / `content` | `t` (one line). There is no `content`: chat bodies are deliberately not stored. |
| `source` | `s` (the AI). The template's `user_explicit / tool_output / inferred` is not tracked yet. |
| `confidence` | Not tracked yet. |
| `created_at` / `updated_at` | `d` (days since `base`). |
| `supersedes` | Computed from title similarity (see 3.2). |
| `links` | Computed: number of related memories (see 3.1). |

## 3. Derived models (built by `prep()`)

### 3.1 MemoryNode and stage

```
MemoryNode { i, d, k, s, t, name, role, links, stage, supersedes, supersededBy, supD }
```

Stage state machine, evaluated once per world load:

| Stage | Name | Condition |
| --- | --- | --- |
| 0 | archived | `supersededBy` is set. |
| 3 | core | `links ≥ 10` and the district has `≥ 20` memories. |
| 2 | consolidated | `links ≥ 1`. |
| 1 | seed | otherwise. |

`links` counts memories in the same district that are within 14 days, plus memories with title similarity ≥ 0.25.

### 3.2 Supersession and conflict

Jaccard similarity of title words (length > 2, stop words removed), within one district. Private districts are skipped.

- `≥ 0.50`: the newer memory **supersedes** the older. The older resident retires on the newer date and dies 60 days later.
- `0.34 to 0.49`: an **unresolved conflict** (pair), counted in the telemetry HUD.

### 3.3 Resident

```
Resident { e: MemoryNode, age0, energy, hunger, social, cls: L|M|U, fac: M|S|G|F,
           home, work, jobless, sick, retired, dead, x, y, tx, ty, act, bubble }
```

Lifecycle: born on `e.d` → daily routine driven by needs, job market, illness and politics → retires on `e.supD` → dies on `e.supD + 60`.

### 3.4 Time series (one entry per day, index = day)

| Series | Entry |
| --- | --- |
| `E[]` EconomyDay | `tre, loan, net, inc, exp, tax, pop, unemp, jobs, work, wage, rent, cpi, col, real, mines` |
| `IDX[]` NationDay | `appr, free, civ, sec, edu, health, L, M, U` |
| `FA[]` | faction approval `{M, S, G, F}` |
| `MS[]` Milestone | `{d, t, law?, issue?, unrest?, protest?, crack?, rev?, election?, scandal?, death?, svc?, mine?, loan?, border?, gen?}` |

Pass order in `prep()`: services, incidents, mines, issues, economy, nation, unrest, economy again, nation again, politics. Economy runs twice because unrest costs money and money feeds unrest. Entries the economy creates are tagged `gen` and cleared before the second pass.

### 3.5 Reference data (`src/rules.js`, `src/config.js`)

`DIST` (14 districts), `PROVS` (AI isles), `WARDS`, `FAC` and `FOF` (district to faction), `CLS` (class shares), `ISSUES` (18 policy issues, each with three options and an effects map), `LAWFX` (law to faction effects), `SVC` (public services), `STAGES` (settlement stages by population).

An issue option effect is a map over: `appr, free, civ, sec, edu, health` (national indices), `L, M, U` (class approval), `rev` (daily income).

## 4. Things that are not modelled yet

Real content of chats; `confidence`; `source` trust levels; per-resident relationships beyond a shared home; multi-user worlds; saving player choices (there are none yet).
