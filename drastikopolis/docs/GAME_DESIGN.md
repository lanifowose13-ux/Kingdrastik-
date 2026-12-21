# Drastikopolis: game design document

Working title: **Drastikopolis** (the Living World).
Genre: autonomous city-state simulation and political city builder, 3D, runs in a browser.
References: *CityState* (political city builder, laws, classes, mines, approval), *Cities: Skylines 2* (budget, loans, demand, services), and the Memory Brain template (districts, stages, supersession).

## 1. High concept

A world that **grows from your real history with AI**. Every saved chat with an AI becomes a **resident** who is born into the world, lives a life, and improves their district. Every AI is its own island that grows the more you use it. The city governs itself through laws, factions, elections and crises. You can watch, follow any resident, or step in as the founder.

## 2. Design pillars

1. **Nothing is invented.** Every resident, building and island traces back to a real memory.
2. **It runs itself.** The simulation is autonomous. New memories arrive automatically and the world updates without the player.
3. **Memory is governed, not hoarded.** Memories have stages, links, and a supersession chain. Newer facts never silently overwrite older ones.
4. **Land follows life.** Population, buildings and AI usage physically grow the land.
5. **Private by default.** Only a date, a theme, the source AI and a one-line summary are kept. Personal themes show only counts and generic text.

## 3. The player

Phase 1 (built): **observer-founder.** Pick a name, flag, ideology and advisors, then watch. Scrub the timeline, orbit the camera, follow any resident in chase or street view, toggle zoning and service coverage.

Phase 2 (planned): **founder with agency.** Veto or pass issues instead of the autopilot, plan roads and zones, spend the treasury, answer crises, and make diplomatic offers to AI islands.

## 4. The world

- **Main island (ChatGPT).** Fourteen districts arranged in rings, grouped into five wards. Terrain is a procedural island with beaches, forests and hills. The sea rises and falls with the settlement stage.
- **AI isles.** Perplexity, Claude, Claude Code, Gemini, Copilot and OpenCode. Each appears when its first memory arrives. Each is joined by a wooden bridge to the palace.
- **Land growth.** Land is reclaimed around every district, road, service and mine. Island size grows with the square root of the number of memories.
- **Day, night and weather.** A 45-second day, sun and moon, stars, rain.

## 5. Core systems

### 5.1 Memories to residents
Each memory has: date, theme (district), source AI, one-line summary, links, stage. Each becomes a resident with a name, a role, a faction, a class, an age, a household, a home and a workplace.

### 5.2 Memory stages (promotion gates)
- **Stage 1 Seed (hut).** No neighbours.
- **Stage 2 Consolidated (house).** Has a date, a source and at least one linked memory in its district.
- **Stage 3 Core (tower).** Ten or more links in a district of twenty or more memories.
- **Stage 0 Archived (ruin).** Superseded by a newer memory.

### 5.3 Supersession and conflicts
- Two memories in the same district with at least 50% word overlap: the newer one supersedes the older. The older resident retires and later passes away.
- 34 to 49% overlap: an **unresolved conflict**, shown red in the telemetry HUD.
- Ward conflict rules (for a future content-aware version): Engineering, explicit override then latest dated build. Creative design, latest approved pass. Media and gaming, explicit correction over inferred. Active projects, latest dated status. Personal ops, current confirmation over past failure logs.

### 5.4 Residents' lives
Needs (energy, hunger, social), a daily routine (sleep, commute, work, lunch at the plaza, evening stroll), employment and unemployment tied to the economy, wages by class, households of two, illness during outbreaks, retirement, death and graves.

### 5.5 Economy
Budget with income, costs, tax, loans with interest, bankruptcy. Mines found by prospecting (success chance shown, cost lost on failure). Demand bars for residential, commercial and industrial. Wage, rent and price indices and a real-wage figure that feeds approval. Unemployment from jobs against workforce.

### 5.6 Politics
- **Ideology:** liberal democracy, socialist welfare state, dictatorship. **Advisors:** Keynesians or Austrians.
- **Issues:** eighteen policy issues (surveillance, press, healthcare, housing, drugs, guns, justice, foreign policy, environment, conscription, arts, welfare and more). The founder's ideology scores each option. Effects move approval, freedom, civil rights, security, education, health and class approvals.
- **Factions:** Merchants, Scholars, Guardians, Faithful. Laws please some and anger others. Protests, festivals, crackdowns and revolution.
- **Classes:** lower, middle, upper. Strikes, riots and capital flight.
- **Elections** every 180 days under democratic rule. **Scandals** more likely under dictatorship or low civil rights.

### 5.7 Services and incidents
Royal Guard, Fire Station, School, Clinic, Library, each with a coverage radius and upkeep. Fires, burglaries and fevers either get handled by a station in range or cost money and approval.

## 6. Progression and endings

Settlement stages by population: Village, Town, City, Megapolis. The world is endless, with soft failure states: deep debt, revolution (the city flips to a democracy), strikes. There is no "game over", only a changed world.

## 7. Content pipeline

1. Export chats from any AI (ChatGPT/Claude `.zip` or `conversations.json`, Markdown files named `YYYY-MM-DD_title`, SQLite).
2. Drop them in a folder. `ingest.py` appends them to `world.json` (de-duplicated). Only date, theme, source, a one-line summary and a title hash are stored.
3. The page rebuilds the world from `world.json` every load.
4. Optional: a scheduled task runs the ingest daily from a cloud-drive folder.

## 8. Technical architecture

| File | Role |
| --- | --- |
| `index.html` | Layout, panels, founding screen. |
| `src/*.js` | The simulation, split into 13 ordered files (models, config, terrain, world, rules, services, factions, economy, camera, simulation, render2d, ui, main). See `ARCHITECTURE.md`. |
| `schema/world.schema.json` | JSON Schema for `world.json`. |
| `scripts/check.mjs` | Fast checks (syntax, schema, importer). |
| `r3d.js` | The Three.js 3D renderer. Reads simulation globals; terrain, water shader, instanced buildings, roads, people, cars, sky, follow camera. |
| `ingest.py` | Memory importer. |
| `world.json` | Your memories (not committed). `world.sample.json` is a synthetic demo. |
| `vendor/` | three.js r160 and OrbitControls (MIT). |

See `DATA_MODELS.md` for every data model.

The simulation is deterministic: the same `world.json` and settings always produce the same history. All randomness is seeded from the memory index.

## 9. Roadmap

1. **Done:** autonomous simulation, 3D renderer, follow camera, textured buildings, water shader, memory brain, daily import.
2. **Next:** founder agency (decide issues, zone and build), quests from open projects, richer resident events (weddings, births, crime), sound and music.
3. **Then:** AI islands as nations with diplomacy and trade, content-aware memories (real supersession and conflict rules), save and share worlds.
4. **Later:** port to a game engine (Godot or Unity) using this document and the JSON schema as the contract; mobile build; multiplayer visits between friends' worlds.

## 10. Data schema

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

`d` days since `base`, `k` district id, `s` source AI, `t` one-line summary, `h` hash used for de-duplication.

## 11. Open questions

- Should residents ever speak real (sanitised) lines from their chats?
- Should the founder be able to merge, split or delete memories in the world?
- What is the win condition, if any, for a version meant to be shared?
