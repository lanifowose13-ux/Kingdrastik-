# Drastikopolis

A living, self-running 3D city-state built from your history with AI. Each saved chat becomes a resident. Each AI is an island. The land grows with life.

## Run it

```bash
cd drastikopolis
python3 -m http.server 8000
# open http://localhost:8000
```

No build step. It loads `world.json` if present, otherwise the synthetic `world.sample.json`.

## Use your own chats

```bash
cp world.sample.json world.json                      # start from an empty-ish world, or write your own
python3 ingest.py world.json auto path/to/exports/   # folder of exports; file names containing chatgpt, claude, gemini, copilot, opencode or perplexity pick the source
```

Supported: `.zip` exports, `conversations.json` (ChatGPT and Claude), JSON lists of `{date,title}`, Markdown files named `YYYY-MM-DD_title`, and SQLite `conversations(date,title)`.

Only a date, a theme, the source AI and a one-line summary are stored. Personal themes (letters, faith and health) get a generic summary. `world.json` is git-ignored here so your own history is not committed.

## Docs

- `docs/GAME_DESIGN.md`: the game design document.
- `docs/LORE.md`: the world's background and story.
- `docs/DATA_MODELS.md`: every data model, the stage state machine and the Memory Brain mapping.
- `docs/ARCHITECTURE.md`: the module map, what the refactor changed, and the next refactors.

## Checks

```bash
node scripts/check.mjs
```

Checks syntax of every source file, the data model against `schema/world.schema.json`, the sample world, and the importer (formats, themes, privacy, de-duplication).

## Controls

Drag to orbit, right-drag to pan, scroll to zoom, click a resident to read their life. "Follow a resident" cycles chase view, street view and off. Use the timeline to scrub through history.

Third-party: three.js r160 and its OrbitControls (MIT licence), in `vendor/`.
