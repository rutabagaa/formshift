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

## v0.4 additions
- **Proportions**: cock girth, balls, flare/ridge, chest band, waist and hips are *derived* from the driving numbers (`GENITAL_SHAPE`, `BAND_BY_BUILD`), so growth and shrinkage keep sane ratios (6" human cock = 4.5" around).
- **Lust takeover**: during a fight, every 15 Lust swaps another slice of your hand and draw pile for takeover cards (body-aware: taur, tail, cock, pussy, breasts, big endowments). At Lust 90+ you only draw takeover cards. Focus turns two back. A deep takeover loss shows its own flavor text. It all lives in the combat piles, so it ends with the fight. The old "Heat" curse is now "Needy".
- **Corruption** renders purple through the single `.corr` class (log, sheet, card text, choice tags, appearance).
- **Layout**: the right column carries enemy info and the combat log; six cards fit at 1280px.
- **Style**: `docs/STYLE.md` and `docs/banned_phrases.txt`; a lint test enforces them on the masturbate text, takeover loss text and card flavor, and ratchets the rest. Balance is intentionally not a goal; `test/balance.js` is a sanity sim only.
