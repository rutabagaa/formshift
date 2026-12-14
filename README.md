# Formshift

A private, explicit, kink-friendly furry TF HTML/JS browser game. One file to play: `formshift_prototype.html` (open it directly; no network, nothing to install).

## Build

You need [Node.js](https://nodejs.org/). In the project folder:

```
node scripts/build.js
```

(`./build.sh` does the same.) That lints the content, then writes `formshift_prototype.html`. Open that file in a browser. If the check fails, it names the file, the kind and the id.

Live preview: `scripts/watch.sh` rebuilds on every change in `src/` or `content/`. Developer mode (Settings, then Debug) jumps to any island, event, scene or fight. Tests: `node test/smoke.js`, `node test/balance.js`.

Content is one file per thing under `content/`. Engine code is in `src/`.

## Docs

Start here, then open only what the task needs:

- **[docs/CHEATSHEET.md](docs/CHEATSHEET.md)** — how to add a scene, event, NPC, card, part or item; tags, conds, fx; folder layout.
- **[docs/WRITER_MAP.md](docs/WRITER_MAP.md)** — where content lives, the writer queue, and engine-deferred work.

Reference:

- [docs/FORMATS.md](docs/FORMATS.md) — field-by-field formats (NPCs, zones, dialogue, events, cards, places).
- [docs/BODY_SYSTEM.md](docs/BODY_SYSTEM.md) — the body model, tags, plans, goals, and the no-hardcoding rule (paste-ready briefing under section 5).
- [docs/STYLE.md](docs/STYLE.md) — prose voice; banned list is `docs/banned_phrases.txt`.
- [docs/WORLD.md](docs/WORLD.md) — islands, zones, open ocean, bounties.
- [docs/LORE.md](docs/LORE.md) — canon premise, islands, factions.
- [docs/COMBAT.md](docs/COMBAT.md) — decks, grants, stuck cards, lean, next-hand overwrite.
- [docs/COMBAT_AUDIT.md](docs/COMBAT_AUDIT.md) — per-enemy table (a smoke test keeps it in step with the data).
- [docs/DESIGN.md](docs/DESIGN.md) — design north star.
- [docs/ITEMS.md](docs/ITEMS.md) — items, gear, curses and hooks, timed effects, TF sources.
- [docs/PROGRESSION.md](docs/PROGRESSION.md) — rep and factions, affection and stages, flags and counters, notes, contracts as jobs, Standing, income.

Archive (not daily reading): [docs/archive/ROADMAP.md](docs/archive/ROADMAP.md), [docs/archive/RESEARCH.md](docs/archive/RESEARCH.md).
