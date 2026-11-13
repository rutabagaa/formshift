# Formshift (v0.2 prototype)

Single-file browser game: `formshift_prototype.html` (open directly; no network, no build needed to play).

- `src/` holds the same code split for editing (`data1-3.js` = DATA tables, `engine1-2.js` = fixed mechanics, `ui.js`, `head.html`/`tail.html`). `./build.sh` concatenates them into the single file.
- `node test/smoke.js` runs the headless suite (uses jsdom if installed; otherwise a mock DOM). `node test/balance.js [mix|lust|hp]` prints bot win rates per form/enemy (needs jsdom).
- `docs/RESEARCH.md` = design/source references.

Hard rules enforced in code + tests: Corruption rises only through `gainCorruption(n, src)` with src `choice` | `loss:<enemy>` | `swap` (body exchange). Lust never touches it; victories never grant it.
