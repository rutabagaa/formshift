# Combat design: how decks, grants, stuck cards and lean fit together

The deck engine is `src/deck.js` (stored decks, pools, mutations) and `src/combat.js` (one card a turn). Card fields and fx: [FORMATS.md](FORMATS.md) section (e). This page is the *design* layer: what exists, what is decided, what is built and what is next. Principle (Brandy): sustainability first. Extend the pool / cond / fx machinery we have; no new resource, no deck rebuild, no per-form meters.

## What exists

- **Stored deck** (10 instances). Starts from the base cards plus gear and mutates by chance: on gaining a part, daily, on an event roll, at max Lust / 0 Mental. A mutation turns a card into a **pool** entry whose `need` cond holds (species part count, a tag, a part, a bust size). Form cards revert when the need fails; lust / bimbo / Corruption cards stay until cleansed.
- **Pressure** is the TF track (three converts a part); **attuned** (4+ parts of a species) doubles it. It is not a play-style score.
- **Turn:** one card, no energy, a fresh hand (size 1-5 from Wit). `cd`, `exhaust`, `tele`, `unplayable` and end-of-hand `trig` exist.
- **Lust takeover** and **kink cards** swap hand / draw slots for pink cards as Lust climbs (combat piles only).

## Built: fight-only grants (state-driven actions)

`FS.grant(id, { card, cond, over, src })` (`content/cards/grants.js`, table `FIGHT_GRANTS`, applied by `grantIds` in `src/deck.js`). While `cond` holds the card takes the place of an `over` card (id or list) in your hand and deck, else a baseline Strike / Guard. It is **never stored**, ends with the fight, and is re-checked after every card (`syncDeck`), so grants come and go as Mental, Lust, curses and parts change. `src` is the card's source label ("Mental", "Lust", "Locked", "Curse").

`cond` is any cond: `mentalGte` / `mentalLt`, `lustGte`, `hasCurse`, `part`, `tag`, `blocked: "relieve"`, `allOf` / `anyOf`... The original Mental flips (Cold Logic, Intrusive Thought) are grants now. `Placeholder Grind` (Lust 70+) and `Placeholder Strain` (a blocked relief act) are placeholders: rename, rewrite or delete. Use for **body, mind, arousal and curse** state-driven actions; use ordinary `cond` on events / services for the world side. Do not build a second action system.

## Decided, not built yet

### Stuck cards (step 4)
Generated cards that stay in hand (Heat, Burn, a curse card) sit **outside the normal draw**.
- **`MAX_HAND = 10`** (constant). Normal draws are `handSize` (1-5). Stuck cards fill on top until draws + stuck reaches 10. Past that, **each extra stuck card eats a normal draw**, and they can eat the whole hand.
- They persist until removed: played (if playable), a cleanse, or an effect. They may carry end-of-turn effects (`trig` `handEnd`, e.g. +1 lust; kink cards already work this way).
- Spec to build: a card flag `stuck: true`; `F.stuck` list in the fight sheet (not in `hand` / `draw`); end-of-turn it is not discarded; `drawCards` draws `min(handSize, MAX_HAND - stuck)`; a fx `{ k: "stuck", card, n }` adds copies, `{ k: "unstick" }` / cleanse removes. Pitfalls: **hand clog** (a Heat spiral with no way out: always ship a clear path, and keep the generators costly or rare), **UI clarity** (stuck cards drawn in their own row, with a count), runaway loops.

### Lean (step 5): playing a pool's cards shapes the deck
- Playing a card that belongs to a pool ticks that pool's **lean** (`state.lean[poolId]`, small steps, per card played, any fight).
- Mutation rolls are **weighted toward leaned pools**, so what you play becomes what you draw. At most **one lean-triggered mutation per fight.** Lean **decays slowly per day** and is **cleared by a cleanse**. No power comes from the lean number itself.
- **Forms within a species are extra pools** with existing conds (goal, tag, trait, bust, fem, part): cowgirl vs bull, gnoll himbo vs raider, a maned lion. No new "form" type.
- Feel: playing Big Gnoll Kick a lot makes Belch and Pit Stuff turn up in the core deck. The cards that start or advance a lean must be worth playing for themselves.
- Spec to build: `lean` ticks in `playCard`; a weight multiplier in the entry choice (`deck.js` mutation roll); `leanTick(days)` in `advance`; clear in the cleanse path; at most one `cb.leanMut`. Show at most one line on the deck sheet ("leaning: gnoll"), or none.
- Pitfalls: **runaway loops** (cap the weight, one per fight, decay), **prose budget** (a form pool is a Writer bill: add pools where a form earns them), **UI clarity**.

### Next-hand overwrite (later)
Cards that replace your next hand instead of a cooldown (Hyper Beam rest, "only lust cards next turn"): `next: { hand: [...] }` or `next: { only: "lust", fallback: "Rest" }`. Always ship a fallback; a card that does this should already be a blowout. Not scheduled.

## References
Slay the Spire (retain, curses), Monster Train (clan weighting), Inscryption, TiTS / CoC (state-gated moves), Flexible Survival (dedications: a later hard lock, not planned).
