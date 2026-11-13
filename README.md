# Formshift (v0.3 prototype)

Single-file browser game: `formshift_prototype.html` (open directly; no network, no build needed to play).

- `src/` holds the same code split for editing (`data1-3.js` = DATA tables, `engine1-2.js` = fixed mechanics, `ui.js`, `head.html`/`tail.html`). `./build.sh` concatenates them into the single file.
- `node test/smoke.js` runs the headless suite (uses jsdom if installed; otherwise a mock DOM). `node test/balance.js [mix|lust|hp]` prints bot win rates per form/enemy (needs jsdom).
- `docs/RESEARCH.md` = design/source references.

Hard rules enforced in code + tests: Corruption rises only through `gainCorruption(n, src)` with src `choice` | `loss:<enemy>` | `swap` (body exchange). Lust never touches it; victories never grant it.

## v0.3 additions
- **Numbers**: height is ft'in"; the body carries numeric endowments (`c.body`: cock length/girth, ball size, breast rating -> cup, vaginal depth/looseness, ass). Prose is generated from the numbers; the Measurements block shows them on the sheet and in Appearance. Grow/shrink via Tilly's tonic stall (Seam) or the `grow` fx; limits in `ENDOW_LIMITS`.
- **Masturbate / relieve lust** (out of combat): body-aware text from `RELIEVE` in `src/data4.js`; lowers Lust, never touches Corruption (test-enforced).
- **Cards** are fixed-size portrait cards (cost gem, type band, glyph, rules text, source tag). Hand (6) exceeds energy; keywords Retain / Exhaust; self-damage cards; TF cards scale with parts of their form (+N per part); four or more parts = attuned (double TF pressure) and unlocks a capstone card.
- **Balance**: `node test/balance.js [N]` runs a bot over every form x enemy (fresh character each).
- Enemy Mental drain cannot push you below `COMBAT_MENTAL_FLOOR` during a fight.
