# Formshift (v0.7 prototype)

Single-file browser game: `formshift_prototype.html` (open directly; no network, no build needed to play).

- `src/` holds the same code split for editing (`data1-4.js` = DATA tables, `engine1-2.js` = fixed mechanics, `ui.js`, `head.html`/`tail.html`). `./build.sh` concatenates them into the single file.
- `node test/smoke.js` runs the headless suite (uses jsdom if installed; otherwise a mock DOM). `node test/balance.js [mix|lust|hp]` prints bot win rates per form/enemy (needs jsdom).
- `docs/RESEARCH.md` = design/source references.

Hard rules enforced in code + tests: Corruption rises only through `gainCorruption(n, src)` with src `choice` | `loss:<enemy>` | `swap` (body exchange). Lust never touches it; victories never grant it.

## v0.3 additions
- **Numbers**: height is ft'in"; the body carries numeric endowments (`c.body`: cock length/girth, ball size, breast rating -> cup, vaginal depth/looseness, ass). Prose is generated from the numbers; the Measurements tab of *Look at yourself* shows them. Grow/shrink via the Port Perryn tonic stall or the `grow` fx; limits in `ENDOW_LIMITS`.
- **Masturbate / relieve lust** (out of combat): body-aware text from `RELIEVE` in `src/data4.js`; lowers Lust, never touches Corruption (test-enforced).
- **Cards** are fixed-size portrait cards (cost gem, type band, glyph, rules text, source tag). Hand (6) exceeds energy; keywords Retain / Exhaust; self-damage cards; TF cards scale with parts of their form (+N per part); four or more parts = attuned (double TF pressure) and unlocks a capstone card.
- **Balance**: `node test/balance.js [N]` runs a bot over every form x enemy (fresh character each).
- Enemy Mental drain cannot push you below `COMBAT_MENTAL_FLOOR` during a fight.

## v0.4 additions
- **Proportions**: cock girth, balls, flare/ridge, chest band, waist and hips are *derived* from the driving numbers (`GENITAL_SHAPE`, `BAND_BY_BUILD`), so growth and shrinkage keep sane ratios (girth is measured *across*, CoC-style: a 6" human cock is about 1.4" thick).
- **Lust takeover**: during a fight, every 15 Lust swaps another slice of your hand and draw pile for takeover cards (generic names; the one body-aware card is Weighed Down, for big endowments or a taur body). At Lust 90+ you only draw takeover cards. Focus turns two back. A deep takeover loss shows its own flavor text. It all lives in the combat piles, so it ends with the fight. The old "Heat" curse is now "Needy".
- **Corruption** renders purple through the single `.corr` class (log, sheet, card text, choice tags, appearance).
- **Layout**: the right column carries enemy info and the combat log; six cards fit at 1280px.
- **Style**: `docs/STYLE.md` and `docs/banned_phrases.txt`; a lint test enforces them on the masturbate text, takeover loss text and card flavor, and ratchets the rest. Balance is intentionally not a goal; `test/balance.js` is a sanity sim only.

## v0.5: the island setting (first playable prototype of the new world)
Everything the player reads about the world is **short placeholder prose** (`[placeholder: ...]` or one plain sentence) on purpose: the owner is writing the tone with us, line by line. There is no NPC dialogue except Nuki's canon lines from `docs/LORE.md`; a test enforces both that and `docs/banned_phrases.txt`. Canon is `docs/LORE.md`; style is `docs/STYLE.md`.

- **Setting**: the occult-industrial city is gone. You leave Pencreak as a tribute (intro scene), pass the currents, and arrive at **Port Perryn** (ramshackle hub). Islands: Port Perryn, **St. Angus** (farmland), **Tsuzumi Isle** (Nuki's resort-casino; yokai/spirit content lives here), **Scalefall** (scorched dragon homeland, *locked* until a unique Tsuzumi event or day 10). Sailing costs hours (`SEA_HOURS`). Each island has 2-3 areas; moving between them costs an hour.
- **Character creation** (after the 18+ gate): name, pronouns, who you are attracted to, origin (human / elf / orc: a starting body and stat lean, *soft defaults* you can transform away) and body. **Orientation** nudges lust x1.2 dealt *and* taken against enemies of a sex you are attracted to, x0.8 if not (`ORIENT_MULT`; unsexed enemies are neutral).
- **Time**: day counter and time of day (morning 05-12, afternoon 12-18, evening 18-22, night 22-05). Actions and sailing cost hours; time never penalises you.
- **Records** (in the Look at yourself menu): *Original record* ("You started your journey as an elf. You set off from Pencreak on 4 March.") and *Current record* (the present self; neither is editable by the player, and both live in *Look at yourself*). The original is **overwritten** (flag + struck-through, purple display; no ending yet) when Corruption reaches 80 (permanent) or a Skin-thief takes your body (cleared if you swap back).
- **Six overworld stats** (placeholder names: Might, Grace, Wit, Will, Charm, Luck; range 1-10) are separate from cards. They gate event options and roll event checks (`d10 + stat >= DC`, chance shown on the button); events give +1 on success.
- **Event hand** replaces explore-spam: each area deals ~3 face-up event cards (`EVENTS` in `src/data3.js`), filtered by body, stats, time of day, orientation and flags. Frames by rarity: **Common** (grey, anywhere), **Local** (teal, this island/area), **Timed** (blue, this place and these hours only), **Unique** (gold, once only; leaves forever and sets a flag that changes the island). A *Rest / wait* button advances 2 hours and redraws. Fixed **services** (healer, tonic stall, bunks) sit beside the hand.
- **Ambush**: in certain spots (Perryn's Underbridge, St. Angus' Back Fields, Tsuzumi's Lantern Path, Scalefall's Ash Flats) trouble can find you: the *whole* hand is replaced by ONE red *Fight: <enemy>* card, plus an *Escape* card only if you have the stat or item for it. Nothing else is offered (no services, sailing, resting or masturbating) until it is resolved; the next hand is always safe.
- **Corruption** is CoC-style and demonic only: only demon enemies (`imp`, `fiend`) and demonic choices raise it. Same invariants as before (`gainCorruption(n, src)`; never from lust, victories or relief). Bad ends: Corruption 100 and Mental 0. **No good endings are implemented.**
- **Enemies** are placeholder island enemies on the old templates: `bruiser` (lust-immune), `scavenger` (weak to lust, shuffles Needy), `imp` (demon, corruption + brand on loss), `fiend` (demon, mental drain), `warden` (stag-taur charger), `thief` (the Skin-thief body theft), `wraith` (spirit).
- **Saves**: v0.5 is a clean reset (`SAVE_VERSION 6`, new `SAVE_KEY`). Older saves are ignored or rejected with a message, never loaded. `MIGRATIONS` is empty and ready for the next bump.
- **Dev hook** (screenshots/manual checks only): open `formshift_prototype.html#dev=creation`, `#dev=hand` or `#dev=ambush`. The Debug panel can also force an ambush for any enemy.

## v0.6: audit, generic cards, impactful curses, tidier menus
- **Combat audit**: `docs/COMBAT_AUDIT.md` lists every enemy: where it appears, template, lust profile, what a win and a loss do, and a *TF on loss? (proposed)* column to mark up. TF on loss is now data (`lossTf` in `ENEMIES`): by default only the demons (Imp, Fiend) transform you, plus the Skin-thief's body swap. A test keeps the doc and the data in step.
- **Look at yourself** is a menu with three sub-buttons: *Appearance*, *Measurements*, *Records*. The sidebar no longer shows measurements or records, and the Current record cannot be edited. Girth is measured across.
- **Opening screen** is only "I confirm I am 18+". Content settings (hide explicit, no body theft, no bad ends) are in Settings, which also has the **Developer mode** checkbox. Dev mode (or any `#dev` in the URL) shows the transformation-progress panel and the Debug button; both are hidden otherwise.
- **Combat** flushes the text log when it starts.
- **Generic cards**: the bespoke per-part cards ("Hoof Kick", "Dripping", ...) are gone. The deck is a plain set (Strike, Quick/Hard/Heavy Strike, Defend, Sidestep, Focus, Analyze, Flirt, Tease, Tempt, Charm, Full Tease, ...). Body parts grant generic variants through `cards` lists and the usual passives; TF cards are `<Form> Strike / Tease / Surge`. Takeover cards are generic too (`Distracted`, `Aroused`, `Touch Yourself`, `Beg`, ... plus `Weighed Down`). Bespoke cards come later.
- **Curses** are conditions, not cards (`CURSES` in `src/data2.js`), and there are only four placeholders: *Demon's Brand* (start fights with 10 lust, Will -2), *Needy* (Lust creeps up 1/hour outside combat to 50; lust takeover starts a level early once Lust is 5+), *Sensitive Spot* (+25% lust taken, Grace -1), *Rut* (sexual cards compelled while Lust is 50+; Might +1, Charm +1, Wit -2). They change checks and which events and escapes you get, and curse-only events exist (`p_brand`, `c_curse_itch`). They are rare: only the Imp (always), Fiend and Warden (half the time) can give one on a loss, the Perryn demon's agent offers one, and three demon parts give Needy once. Enemy attacks no longer shuffle curses into your deck. Healers still lift them for a price.
- **Saves**: `SAVE_VERSION 7`. v6 saves migrate (curse ids that no longer exist are dropped); older saves are rejected.
- **Dev hook** also accepts `#dev=look`, `#dev=lookmeasure`, `#dev=lookrecords` and `#dev=combat`.

## v0.7: roster, ship, voyages, libido, kinks
- **Ambush lead-in** is kept: starting a fight clears only older log text, not the event that triggered it.
- **No Lust-immune foes**. TF, theft and corruption on a loss need a per-enemy `reason` (`contagious` or `converter`); see `docs/COMBAT_AUDIT.md`.
- **New roster** (`ENEMIES` in `src/data2.js`, species plus archetype, real bodies): Goblin Pirate (M), Goblin Pirate (F), Imp (loss choice: *Suck him off* or *Sign the Deal*, a body swap), Minotaur (St. Angus farmlands), Otter Pirate, Orc Brute, Fennec Pirate, Skin-thief. Look at a foe from its ambush card or from combat (the foe's body, measurements and kink flags). New species parts: goblin, bull, otter, fennec.
- **Records** are one format. The Original is hidden backend truth; the Records tab shows the in-character present.
- **Libido** (default 20): floor of Lust is (Libido-20)/2, incoming Lust is +0.5% per point over 20. Not swapped with bodies.
- **Ship** is a location. Board it in an island's dock area (`docks`, `landing`, `pier`, `beach`), then sleep, look, sail or disembark. The Sea chart is gone. Placeholder slots for later (cargo, crew, cabin).
- **Voyages**: sailing is a trip with a sea event hand about 85% of the time (`TRAVEL.eventChance`), from a small deck of sea events (`at:"sea"`, some tied to a `route`) plus a 30% boarding ambush.
- **Kinks** (max 3): Musk, Paws/Feet, Size, and imposed Straight or Gay fixation. Each adds unplayable *Fantasize* / *Fixate* cards (+3 Lust at hand end), more often with Lust, with a line picked by the foe's tags (`kinkTags`) or a fallback. Sources: some losses, the Imp, a dock potion. A healer lifts them.
- **Saves**: `SAVE_VERSION 8`. v7 saves migrate.
- **Dev hook** also accepts `#dev=ship`, `#dev=kink`, `#dev=lookenemy`.
