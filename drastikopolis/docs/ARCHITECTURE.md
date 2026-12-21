# Architecture and refactor notes

## Before and after

The first version was one 400-line `app.js` that mixed constants, terrain, simulation, politics and UI. It is now split into 12 ordered source files plus `models.js`. The split is mechanical: the code was cut at its section boundaries and kept in the same order, so behaviour is identical.

| Order | File | Responsibility |
| --- | --- | --- |
| 1 | `src/models.js` | Data model types, id lists, `validateWorld()`. |
| 2 | `src/config.js` | World size, district table, stages, small helpers. |
| 3 | `src/terrain.js` | Noise, heights, land growth and reclamation, 2D terrain canvas. |
| 4 | `src/world.js` | World state, wards, AI isles, lot grid, `prep()`. |
| 5 | `src/rules.js` | Rules as data: ideologies, issues, classes, factions, services. |
| 6 | `src/services.js` | Service coverage and incidents. |
| 7 | `src/factions.js` | Faction approval, protests, crackdowns, revolution, elections. |
| 8 | `src/economy.js` | Mines, issues, budget, prices, unrest, scandals, national indices. |
| 9 | `src/camera.js` | 2D camera, picking, resident card. |
| 10 | `src/simulation.js` | Per-frame life: needs, jobs, illness, retirement, councils. |
| 11 | `src/render2d.js` | 2D renderer (fallback). |
| 12 | `src/ui.js` | Panels and the Memory Brain telemetry. |
| 13 | `src/main.js` | Frame loop, controls, founding screen, boot. |
| after | `r3d.js` | 3D renderer (ES module). Reads simulation globals. |

Scripts share one global scope, so file order matters. A file may use anything defined in an earlier file at load time, and anything at all at call time.

## What changed besides the split

- `validateWorld()` runs on load. Bad data stops the game with a readable message instead of a blank screen.
- `world.sample.json` is used when `world.json` is missing, so a fresh checkout runs.
- `schema/world.schema.json` documents the file for other tools.
- `scripts/check.mjs` checks syntax, the schema against `models.js`, the sample world, and the importer (formats, theme detection, privacy, de-duplication). Run it before every commit.
- `ingest.py` stores a one-line summary and a de-duplication hash, with a generic summary for private themes.

## Dependency map

```
models  config  terrain ─┐
                         ├─ world ─ rules ─ services ─ factions ─ economy ─ camera ─ simulation ─ render2d ─ ui ─ main
config ──────────────────┘                                                                     r3d.js (reads all of the above)
```

## Next refactors (not done yet)

1. **Separate state from systems.** The simulation mutates a dozen globals (`E`, `IDX`, `MS`, `RES`, ...). Wrap them in one `WorldState` object and pass it to each system. This is what makes headless tests and an engine port easy.
2. **Make systems pure.** `services()`, `incidents()`, `mines()`, `issuesPlan()`, `econ()`, `nation()`, `unrest()`, `politics()` already compute from `EV` and the config. Turn each into `(state) => state` and test them in Node.
3. **Remove the DOM from the simulation.** `simulation.js` and `economy.js` touch `$()` for banners and cards. Return events instead and let `ui.js` display them.
4. **Replace the 2D renderer.** `render2d.js` is a fallback. Once WebGL fallback is tested on real devices it can be deleted, and `r3d.js` split into `terrain3d.js`, `buildings3d.js`, `people3d.js`, `water.js`.
5. **Data-driven rules.** Move `ISSUES`, `LAWFX` and `SVC` out of `rules.js` into JSON so designers can edit them without touching code.
6. **Engine port.** With 1 to 3 done, the simulation can be ported function for function to GDScript or C#, using `DATA_MODELS.md` and `schema/` as the contract.
