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

## Built: stuck cards, lean, next-hand overwrite (placeholder cards in `content/cards/combat_extra.js`)

- **Stuck** (`src/combat.js`): card field `stuck: true`. It sits in the hand, is never discarded at end of turn (its `trig` `handEnd` still fires), and leaves when played (exhausted) or by `{ k: "unstick", card?, n?, self? }`. `{ k: "stuck", card, n, self? }` puts copies in the target's hand (yours with `self: true`), at most `STUCK_MAX` (6). Draws are `min(handSize, MAX_HAND - stuck)` (`MAX_HAND` 10). The takeover never swaps a stuck card. Keyword tag "Stuck". Clear paths: play it, or a card with `unstick` (Placeholder Shake Off).
- **Lean** (`src/deck.js`, `LEAN`): playing a card from a pool (or a part's species) ticks `state.lean[pool or species]` (+1, max 12). Mutation picks weigh +25% per point. One lean mutation at most per fight (end of fight, 35%, once a key reaches 6). Decays 1 a day; a healer cleanse clears it. No UI line yet.
- **Next-hand overwrite**: card field `next: { hand: [ids] }` or `next: { only: <card type>, fallback: <id> }` (types as `cardType`: lust, attack, skill...). The player's or foe's next hand is replaced; generated cards vanish after the turn. Keyword tag "Overwrite". Samples: Placeholder All In (Seal Witch win reward), Placeholder Big Shot (bounty hunter).

## References
Slay the Spire (retain, curses), Monster Train (clan weighting), Inscryption, TiTS / CoC (state-gated moves), Flexible Survival (dedications: a later hard lock, not planned).
