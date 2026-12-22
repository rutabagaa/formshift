# Combat: how it works

How the card fight and the deck work **as built** (v0.28), and why. Code: `src/combat.js` (the fight), `src/deck.js` (stored decks, templates, foe decks, mutations), `src/tfrandom.js` (TF deck steps, nudges). Numbers live in `src/constants.js`. Card fields and fx: [FORMATS.md](FORMATS.md) section (e). To add cards: [CHEATSHEET.md](CHEATSHEET.md), Card section. Rule of thumb (Brandy): sustainability first. No new resources, no per-form meters.

## 1. A turn

You play **one card a turn**. There is no energy, and you get a fresh hand every turn (1-5 cards from Wit; `MAX_HAND` 10 counting stuck cards). Passing gives a little block (`PASS_BLOCK`). The foe does the same from its own hand. **No card draws extra cards.** Depth comes from cooldowns (`cd`), stuck cards, next-hand shaping (`next`), setup then payoff, and reading the foe's intent.
*Why:* one card and a fresh hand keep every turn a simple choice from a menu. Draw effects made turns long and favoured big combo hands.

## 2. Cards

A card is a name, one rules line, a list of effects (`fx`: damage, lust, Will erosion, block, heal, buffs, drains...), **one core tag**, and any number of sub-tags. What a card hits is just which effects it has.

| Core tag | Meaning |
|---|---|
| Physical | Bodily blows and grapples. |
| Magical | Spells, hexes and charms. |
| Item | From the pack or gear; used up when played. |
| Trick | Not physical, not magical, not lasting: a flirt, a taunt, a dirty trick. |
| Strategy | Lasts the rest of the fight (Study Prey, CAW!). |
| Status | Forced on you and bad for you: stuck cards, curses, debuffs. |

The core tag is on the card face, and the lint checks it. **Sub-tags** (Sexual, Hex, Potion, Hunter, Cow...) are free labels shown on hover. If a mechanic reads one, list it in the tag registry so the lint catches typos. Keywords: `cd` (cooldown), `tele` (a foe winds it up a turn ahead; a player plays it at once), `exhaust`, `stuck`, `next` (`hand` / `only` replace your next hand; `add` / `addItems` add to it).
**Origin** (`inst.o`, set by `originOf`): body, mind, taint, item or status. It decides what a card does on a swap and whether it can be cleansed.
*Why:* one core tag gives counters, relics and templates one clear thing to read. Sub-tags carry the flavour without becoming rules.

**Multi-hit cards** list the fx once per hit (Peck: three `dmg` 3). Uniform per-hit scaling: the stat bonus (+1 per `STAT_CARD_DIV` = 20 points of the card's stat; halved for Will erosion) and tag bonuses (`cardBonus_<Tag>`, tag riders) apply to **every** non-conditional hit (fx without `if` / `vs`). Conditional `+n` riders (`if` / `vs`) do not double-dip. Hovering any card shows all active scaling formulas and their current values (`cardTip`). Block soaks each hit in turn.

**Card text rules** are in [STYLE.md](STYLE.md): rules only, real numbers, fixed verbs. **Calibration** (one card a turn, no energy): Strike 9 damage; Guard 8 block; Kick 10; Overhead 16 with Cooldown 2; Sidestep 9 block; Flirt 7 lust; Touch 10 lust (+3 own); Snap Kick 7 damage + 3 block; Jab 7 damage + draw attacks.

## 3. Win meters and Will

You win or lose on **HP to 0**, **Lust full**, or **Will worn down**. Will erosion (`mental` fx) lowers Will for the fight by its number n. At `WILL_BREAK` or lower the fight ends. Below `WILL_LOW` sexual cards are compelled. Out of fights, strain lowers Will, and Will 0 is Hollow. Card texts still say "Mental" in places.
*Why:* Will is a stat that already existed, so mind attacks and hexes share one number instead of adding a third bar.

## 4. The saved deck

Each character stores its deck (10 cards, `DECK_SIZE`). It is **not** rebuilt from the body. It changes only when something changes it: a TF deck step, a mutation, a kit, gear, a curse, a cleanse. Every change makes a popup line and the card fade in the corner.
*Why:* a stored deck lets TF and swaps feel like they happened to *you*, and saves stay stable.

## 5. Species templates (small)

A template (`content/templates/species.js`) lists the few cards a species gives, in named pools with weights. A pool can name a shared list as "@heavy" (`content/templates/shared.js`). A foe of the species gets **3** of these cards (`TPL_FOE_CARDS`). A TF toward the species puts **up to 4** into your deck (`TPL_PLAYER_MAX`). `becomes` says which card a random mutation turns into first. Taint templates (corruption, lust, bimbo, milky) have a `need` and no body.
*Why:* a species is flavour, not a whole play style. A few signature cards keep it recognisable without wiping out your deck.

## 6. Archetype kits (large)

A kit is an enemy's `moves` list (`content/enemies/<id>.js`): the alchemist goblin's potions, the fennec hypnotist, the hunter's Study Prey and Exploit Weakness. Two foes of the same species can have very different kits. fx `{ k: "applyKit", id, instant }` works a kit into the player's deck: a bit at a time, or all at once.
*Why:* the role (brute, hunter, alchemist) is what makes a fight play differently, so it gets most of the cards.

## 7. Generated foe decks

A generic foe's deck is built when it spawns (`genDeck`):
1. 3 template cards, preferring cards the kit lacks.
2. Each kit card once, then the repeatable ones (no cooldown, wind-up, next-hand or exhaust) again.
3. No card more than **3 times** (`FOE_COPIES`). Open slots come from the template's pools, then a shared pool: the enemy's `fill`, else `FOE_FILL` picked by the kit's most common core tag.
4. Baseline cards if anything is still open.

Named or recurring foes (the imp, Grunt, Mudge) list a fixed `deck` (lint: max 3 copies). A swapped body keeps its deck.
*Why:* authors write a kit, not a deck. The cap and the fill stop a short kit from turning into ten copies of one card.

## 8. TF and the deck

- **TF deck steps:** each step of a TF toward a species has a 20% chance (`TF_DECK_SHARE`) to be a deck step instead of a body step, while the body still has steps left. A deck step swaps a card for one the template wants (up to 3 copies, `TF_DECK_COPIES`). It stops at 4 template cards.
- **Stat nudge:** once the body is fully that species, a TF step instead adds +1 to a stat the species is good at (`SPECIES_STATS`, `TF_NUDGE`), up to 4 times per species. The nudge is on the body, so it swaps with the body.
- **Mutations** are chance rolls per card: on gaining a part, on an event's `deckRoll`, and at max Lust or a broken Will (the **break mutation**, `MUT_BREAK`: an unlucky break can rewrite most of a deck). There is no daily roll.
- **Part gates:** a card with `needs` (a cond, e.g. `{ tag: "tailed" }`, or Titty Squeeze's bovine/sheep + lactating + enormous chest) turns back when the need fails. Lust, bimbo and Corruption cards are sticky and stay until a healer cleanses them.
*Why:* TF should show up in play, but slowly and by chance, so it feels like drift and not a menu. The nudge keeps a finished TF meaningful without changing more cards.

## 8a. Where deck cards come from

- **Species templates:** a species with no template gets no template cards: cat, dog, fox, horse, ice_bear, kobold, lion, monkey, naga, panda, ram, skunk, tanuki. Stag's template is empty on purpose.
- **Part cards:** a part may list `cards: [ids]` (content/parts/*.js). Each becomes a mutation entry that needs that part (`need: { part: [slot, id] }`), so a mutation roll can turn a deck card into it while you have the part, and it reverts when the part is gone.
- **Named decks:** an enemy or NPC with `deck: [ids]` keeps it (convicts, imp, pig pirate); `mutPool` lists the cards mutations prefer.
- **NPC bodies and swaps:** `npcBodyRec` (src/swap.js) uses the NPC's `deck` if it has one, else its `enemy`'s deck, else `foeDeck({}, rec)`, which has no species and so no template: baseline cards only. An NPC with no `deck` and no `enemy` (Rhess) brings none of its species' cards into a swap.
- **Learned cards:** fx `{ k: "learn", card }` writes a card into your deck for good.
- **Curse and gear cards:** `cards` on a curse; `pool` / `skill` on a weapon (docs/ITEMS.md).

## 9. Swaps, levels

On a body swap, body cards go with the body. Mind cards (learned, `o: "mind"`) and `keepOnSwap` cards stay with the mind and trade places with a baseline or body card. Levels are a stat choice (one stat +`LEVEL_PICK_BIG`, or two stats +`LEVEL_PICK_SPREAD`), stored on the mind as an ordered list (`c.levelPicks`). A level drain removes the newest pick. Levels never teach cards.
*Why:* "who you are" (mind, levels, learned cards) and "what you are" (body, species cards) stay separate, so swaps and drains are exact and undoable.

## 10. Intents

The foe's next move shows as **size words, not numbers**: "preparing to hit / a big hit / a HUGE hit", and the same for lust and Will erosion. Each word is a fixed band (`INTENT_BANDS`: big at the first number, HUGE at the second). Up to two words show, biggest first. Moves without damage, lust or erosion get one word: bracing, recovering, building up, trying to throw you off, something strange. Wind-ups add "it lands NEXT turn". The plan also carries the card's core tag and sub-tags (`plan.core`, `plan.tags`) so counters can read them later. Debug view adds the card name and text. Words: `UI_STRINGS.intent`.
*Why:* vague but honest warnings make you read the fight without doing sums.

## 11. Fatigue (exhaustion)

From turn 10 (`FATIGUE_TURN`), at the start of each round both sides lose `FATIGUE_DMG` HP, +`FATIGUE_STEP` more each turn after, and `FATIGUE_DRAIN` Might and Grace for the fight.
*Why:* no hard anti-infinite rules. Clever loops are allowed, but every fight still ends.

## 12. Other built pieces

- **Fight-only grants** (`FS.grant(id, { card, cond, over, src })`, `content/cards/grants.js`: Cold Logic at Will 18+, Intrusive Thought below Will 8 / 4, the feral set, Lust and locked placeholders): while a cond holds, a card stands in for an `over` card in hand and deck (else a baseline Strike / Guard). It is never stored and is re-checked after every card. Use these for body, mind, arousal and curse state actions. Do not build a second action system.
- **Stuck cards:** `stuck: true` cards stay in hand until played or removed with `unstick`. `{ k: "stuck", card, n, self? }` adds them, up to `STUCK_MAX` (6).
- **Lean** (`LEAN`): playing a template's cards ticks `state.lean`, which weights mutation picks. It decays daily.
- **Lust takeover and kink cards:** as Lust climbs, hand and draw slots turn into pink cards (combat piles only).
- **Renames:** add old to new in `CARD_RENAME`, plus a `MIGRATIONS` step that calls `renameCards`. The lint checks both sides.

## 12a. Luck and critical hits

- **Who:** only YOUR damage hits and lust hits can crit (both, the same way). Foes never crit. A hit that lands for 0 cannot crit.
- **Chance:** critChance(luck) = min(CRIT_CAP, CRIT_SCALE * ln(1 + max(0, Luck) / CRIT_DIV)), with CRIT_SCALE 0.135, CRIT_DIV 20, CRIT_CAP 0.48 (src/constants.js).
- **Crit:** the hit is multiplied by CRIT_MULT (1.5), rounded. On a damage hit the crit applies before block soaks it. The combat log adds " CRITICAL!" to the hit.
- **Tooltip:** any card of yours that deals damage or lust shows your Luck and crit chance. A Luck buff shows the crit chance before and after.

| Luck | Crit chance |
|---|---|
| 0 | 0% |
| 20 | 9.4% |
| 60 | 18.7% |
| 100 | 24.2% |
| 150 | 28.9% |
| 300 | 37.4% |
| cap | 48% |

- **Percent HP cost:** { k: "selfDmg", pct: 0.1 } costs that share of max HP (at least 1), and never drops you below 1 HP. Flat selfDmg is unchanged. Belly Drum uses it: 10% max HP, Luck +40 for the fight. It does not Exhaust, so it can be played again in the same fight (the HP cost is the limit).

- **Stat caps:** in a fight stats have no upper cap, so fight buffs (Belly Drum, CAW!) stack past 100. Out of combat the cap shifts with the main species stat modifier (`SPECIES_STATS`). See BODY_SYSTEM.md on `statOf`.
- **Foe drops:** a beaten foe drops its species vial (`vial_<species>`, chance `FOE_DROP_CHANCE` 0.25) unless the enemy sets `drops` (a list of `{ id, chance, n }`, each rolled on its own; `drops: false` = none). Setting `drops` replaces the default vial, so list the vial too if it should stay. Horse-man drops `stud_tonic`; imps drop `vial_demon` and `imp_tonic`.

## Not built yet

- **Pinned (brandy, 2026-12-21):** Counterspell (if the foe next move is Magic or Debuff, avoid it) and Parry (if it is Physical / damage, avoid it). Not built yet.

Counters that read intent tags, relics that read sub-tags, card-aware event conds, mastery (only for flavour cases).

## References
Slay the Spire (powers, statuses, intents), Monster Train (clan weighting), Inscryption, TiTS / CoC (state-gated moves), Flexible Survival.
