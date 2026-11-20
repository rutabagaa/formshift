# Formshift (v0.7 prototype, workflow v0.7.1)

Single-file browser game: `formshift_prototype.html` (open directly; no network, nothing to install to play).

## Workflow (v0.7.1)

The game is built from small files into the one HTML file. Content is **one file per thing**; the build checks it all before writing.

```
src/        registry.js (FS.* registration API), constants.js, engine files (state.js body.js player.js npc.js prose.js swap.js combat.js scenes.js world.js, in that load order), ui.js, dev.js (dev launcher + #dev hooks), boot.js, head.html, tail.html
content/    one file per thing, self-registering (see content/README.md for a template of each kind)
  enemies/<id>.js            an enemy plus its win_/lose_ scenes
  events/<island|common>/<id>.js    one event      sea_events/<id>.js   one voyage event
  kinks/ curses/ items/ bad_ends/   one file each     parts/<species>.js   a species: parts, genitals, form, relief text
  islands/<id>.js            an island, its areas, ambush lists, services       cards/   scenes/   ship.js
scripts/    build.js (the build), lint_content.js (the content lint), watch.sh (rebuild on change), shot.js (headless screenshot)
test/       smoke.js (headless suite), balance.js (bot sanity sim)
docs/       CHEATSHEET.md (hobbyist content guide), STYLE.md, LORE.md, COMBAT_AUDIT.md, RESEARCH.md, screens/
```

- **Add content by hand**: short guide in [docs/CHEATSHEET.md](docs/CHEATSHEET.md).
- `./build.sh` (same as `node scripts/build.js`) runs the **content lint**, then writes `formshift_prototype.html` (about 0.05 s). The lint stops the build with errors that name the file, kind and id: required fields, unknown species or part ids, dangling references (scenes, enemies, items, curses, kinks, forms, islands, areas), missing `win_`/`lose_` scenes, the TF `reason` rule, file name equals id, duplicate ids, and syntax errors with a line number. `--no-lint` skips it.
- **Add an enemy in one file**: drop `content/enemies/<id>.js` (template in `content/README.md`), then add it to an ambush list. Nothing else needs editing.
- **Dev launcher** (Settings > Developer mode, then Debug > *Open dev launcher*, or open the file at `#dev=launcher`): jump to any island or area, start any event or scene, fight any enemy (or force its ambush), apply a whole form or one part, set lust, libido, corruption, mental, HP, coin, stats, day and hour, toggle any kink or curse, give or take items.
- **URL hooks**: `#dev=fight:orc_brute`, `#dev=island:tsuzumi:path`, `#dev=event:t_shrine`, `#dev=scene:lose_fennec`, `#dev=form:otter`, `#dev=part:tail:rat`, `#dev=set:lust=70,libido=40`, `#dev=kink:paws`, `#dev=curse:Rut`, `#dev=item:sea_charm`, `#dev=lookenemy:orc`, `#dev=launcher`. Chain with `&`: `#dev=island:perryn:underbridge&set:lust=60&kink:paws&fight:fennec`. Bad ids are logged in the game log, not thrown. Full list at the top of `src/dev.js`. The older presets (`creation hand ambush combat look lookmeasure lookrecords ship kink lookenemy`) still work.
- **Live preview**: `scripts/watch.sh` rebuilds on every change in `src/` or `content/` (inotifywait if installed, else a node `fs.watch` loop). Keep it running, keep the built file open in a browser at a `#dev=` hook, and refresh. A lint error prints and the last good build stays. It is documented, not started for you.
- **Screenshots**: `node scripts/shot.js "<hook>" out.png [width] [height]` (headless Chrome; `CHROME=/path` overrides the binary), e.g. `node scripts/shot.js fight:orc docs/screens/orc.png`.
- `node test/smoke.js` runs the headless suite (jsdom if installed, else a mock DOM; it also tests the lint and the dev hooks). `node test/balance.js [N]` prints bot win rates per form and enemy (sanity only, not a tuning target).
- `docs/RESEARCH.md` = design and source references.
- `docs/RESEARCH.md` = design/source references.

Hard rules enforced in code + tests: Corruption rises only through `gainCorruption(n, src)` with src `choice` | `loss:<enemy>` | `swap` (body exchange). Lust never touches it; victories never grant it.

## v0.3 additions
- **Numbers**: height is ft'in"; the body carries numeric endowments (`c.body`: cock length/girth, ball size, breast rating -> cup, vaginal depth/looseness, ass). Prose is generated from the numbers; the Measurements tab of *Look at yourself* shows them. Grow/shrink via the Port Perryn tonic stall or the `grow` fx; limits in `ENDOW_LIMITS`.
- **Masturbate / relieve lust** (out of combat): body-aware text from `RELIEVE` in `content/parts/<species>.js` and `src/constants.js`; lowers Lust, never touches Corruption (test-enforced).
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
- **Event hand** replaces explore-spam: each area deals ~3 face-up event cards (`EVENTS` in `content/events/`), filtered by body, stats, time of day, orientation and flags. Frames by rarity: **Common** (grey, anywhere), **Local** (teal, this island/area), **Timed** (blue, this place and these hours only), **Unique** (gold, once only; leaves forever and sets a flag that changes the island). A *Rest / wait* button advances 2 hours and redraws. Fixed **services** (healer, tonic stall, bunks) sit beside the hand.
- **Ambush**: in certain spots (Perryn's Underbridge, St. Angus' Back Fields, Tsuzumi's Lantern Path, Scalefall's Ash Flats) trouble can find you: the *whole* hand is replaced by ONE red *Fight: <enemy>* card, plus an *Escape* card only if you have the stat or item for it. Nothing else is offered (no services, sailing, resting or masturbating) until it is resolved; the next hand is always safe.
- **Corruption** is CoC-style and demonic only: only demon enemies (`imp`, `fiend`) and demonic choices raise it. Same invariants as before (`gainCorruption(n, src)`; never from lust, victories or relief). Bad ends: Corruption 100 and Mental 0. **No good endings are implemented.**
- **Enemies** are placeholder island enemies on the old templates: `bruiser` (lust-immune), `scavenger` (weak to lust, shuffles Needy), `imp` (demon, corruption + brand on loss), `fiend` (demon, mental drain), `warden` (stag-taur charger), `thief` (the Skin-thief body theft), `wraith` (spirit).
- **Saves**: v0.5 is a clean reset (`SAVE_VERSION 6`, new `SAVE_KEY`). Older saves are ignored or rejected with a message, never loaded. `MIGRATIONS` is empty and ready for the next bump.
- **Dev hook** (screenshots/manual checks only): open `formshift_prototype.html#dev=creation`, `#dev=hand` or `#dev=ambush`. The Debug panel can also force an ambush for any enemy.

## v0.6: audit, generic cards, impactful curses, tidier menus
- **Combat audit**: `docs/COMBAT_AUDIT.md` lists every enemy: where it appears, template, lust profile, what a win and a loss do, and a *TF on loss? (proposed)* column to mark up. TF on loss is now data (`lossTf` in `ENEMIES`): by default only the demons (Imp, Fiend) transform you, plus the Skin-thief's body swap. A test keeps the doc and the data in step.
- **Look at yourself** is a menu with three sub-buttons: *Appearance*, *Measurements*, *Records*. The sidebar no longer shows measurements or records, and the Current record cannot be edited. Girth is measured across.
- **Opening screen** is only "I confirm I am 18+". Content settings (hide explicit, body swaps off [shown as "no body theft" in v0.6], no bad ends) are in Settings, which also has the **Developer mode** checkbox. Dev mode (or any `#dev` in the URL) shows the transformation-progress panel and the Debug button; both are hidden otherwise.
- **Combat** flushes the text log when it starts.
- **Generic cards**: the bespoke per-part cards ("Hoof Kick", "Dripping", ...) are gone. The deck is a plain set (Strike, Quick/Hard/Heavy Strike, Defend, Sidestep, Focus, Analyze, Flirt, Tease, Tempt, Charm, Full Tease, ...). Body parts grant generic variants through `cards` lists and the usual passives; TF cards are `<Form> Strike / Tease / Surge`. Takeover cards are generic too (`Distracted`, `Aroused`, `Touch Yourself`, `Beg`, ... plus `Weighed Down`). Bespoke cards come later.
- **Curses** are conditions, not cards (`CURSES` in `content/`), and there are only four placeholders: *Demon's Brand* (start fights with 10 lust, Will -2), *Needy* (Lust creeps up 1/hour outside combat to 50; lust takeover starts a level early once Lust is 5+), *Sensitive Spot* (+25% lust taken, Grace -1), *Rut* (sexual cards compelled while Lust is 50+; Might +1, Charm +1, Wit -2). They change checks and which events and escapes you get, and curse-only events exist (`p_brand`, `c_curse_itch`). They are rare: only the Imp (always), Fiend and Warden (half the time) can give one on a loss, the Perryn demon's agent offers one, and three demon parts give Needy once. Enemy attacks no longer shuffle curses into your deck. Healers still lift them for a price.
- **Saves**: `SAVE_VERSION 7`. v6 saves migrate (curse ids that no longer exist are dropped); older saves are rejected.
- **Dev hook** also accepts `#dev=look`, `#dev=lookmeasure`, `#dev=lookrecords` and `#dev=combat`.

## v0.7: roster, ship, voyages, libido, kinks
- **Ambush lead-in** is kept: starting a fight clears only older log text, not the event that triggered it.
- **No Lust-immune foes**. TF, swaps and corruption on a loss need a per-enemy `reason` (`contagious` or `converter`); see `docs/COMBAT_AUDIT.md`.
- **New roster** (`ENEMIES` in `content/`, species plus archetype, real bodies): Goblin Pirate (M), Goblin Pirate (F), Imp (loss choice: *Suck him off* or *Sign the Deal*, a body swap), Minotaur (St. Angus farmlands), Otter Pirate, Orc Brute, Fennec Pirate. Look at a foe from its ambush card or from combat (the foe's body, measurements and kink flags). New species parts: goblin, bull, otter, fennec.
- **Records** are one format. The Original is hidden backend truth; the Records tab shows the in-character present.
- **Libido** (default 20) sets how fast Lust builds with time out of combat: Libido x 0.04 an hour, copied from Corruption of Champions (`PlayerEvents.as` hourlyCheck; citation in `src/constants.js`). No floor, no effect on fight damage. Scene gains can opt in to `base + Libido/10`. It goes with the body in a swap.
- **Ship** is a location. Board it in an island's dock area (`docks`, `landing`, `pier`, `beach`), then sleep, look, sail or disembark. The Sea chart is gone. Placeholder slots for later (cargo, crew, cabin).
- **Voyages**: sailing is a trip with a sea event hand about 85% of the time (`TRAVEL.eventChance`), from a small deck of sea events (`at:"sea"`, some tied to a `route`) plus a 30% boarding ambush.
- **Kinks** (max 3): Musk, Paws, Feet, Size, and imposed Straight or Gay fixation. Each adds unplayable *Fantasize* / *Fixate* cards (+3 Lust at hand end), more often with Lust, **only against a foe with a matching tag** (`kinkTags`; no match, no card, no fallback). **Pinned:** kinks have no general source yet. The only one is a placeholder hypnosis and pawplay loss to the Fennec Pirate (Paws). The rest are implemented and wait for a source; the dev launcher grants them. A healer lifts them. A body swap (the Imp's Deal) swaps kinks only if the swap asks for it; the Deal does not.
- **Saves**: `SAVE_VERSION 8`. v7 saves migrate.
- **Dev hook** also accepts `#dev=ship`, `#dev=kink`, `#dev=lookenemy`.

## v0.7.1: restructure and steering changes (no label bump)
- Workflow above: one file per thing, build lint, dev launcher and hooks, watcher, screenshot helper.
- The **Skin-thief is gone**. The only body swap is the Imp's Deal (`state.thief` keeps its old name internally for "whoever wears your old body"). The "disable body swaps" setting hides the Deal.
- **Libido** swaps with the body and is no longer a Lust floor (see v0.7 notes). **Kinks** only fire against a matching foe; swapping them in a body swap is a per-swap flag (default off).
- **Loss to kink grants are removed**, and so is the dock potion. Fennec Pirate loss is a placeholder hypnosis and pawplay scene that plants Paws (always). Other kinks have no source yet.
- A new game's 30-hour crossing no longer counts as libido time (Lust starts at 0).
- Balance sim note: non-human forms losing to the Orc is not a bug. The human head's *Cogent* passive (+1 energy) is worth a lot; give any form a human head and the Orc matchup moves from 0% to 13-88%. Nothing was tuned.

## v0.7.2
- **Paws and Feet are two kinks** (`content/kinks/paws.js`, `feet.js`), each with its own tag. Fennec: paws, feet. Otter: paws, feet. Orc, Goblin Pirate (M) and (F): feet. The Fennec loss grants Paws.
- **Imp** is a small devil, 2'0" to 3'0" (rolled per imp), with horns, an imp tail and a small-eared, sharp-grinned devil face (no feline features); small wings on Smooth only. Each imp rolls a **variant** (`variants` in `content/enemies/imp.js`): *Hooved* (red-furred goat legs, short cock, big balls) or *Smooth* (smooth red skin, sharp clawed feet, puny cock and balls). The variant is stored on the body, shown by Look, and the Deal swaps you into that exact body. Hooks: `#dev=lookenemy:imp:hooved`, `#dev=fight:imp:smooth`.
- **Fennec Pirate** is about 3' (2'10" to 3'2"), via the new `heightRange` enemy field.

- **v0.7.4:** demons have humanlike cocks (no sheath, no barbs, no ridge). The Hooved imp has a 3" cock with 3.6" balls.
