# Combat design: cards, decks and how TF shapes them

The deck engine is `src/deck.js` (stored decks, pools, mutations) and `src/combat.js` (one card a turn). Card fields and fx: [FORMATS.md](FORMATS.md) section (e). This page is the *design* layer. **Target design comes first; anything marked "current, to migrate" is how it works today and will be replaced.** Principle (Brandy): sustainability first. No new resource, no per-form meters.

## Card & deck framework (target design)

Agreed direction, not built yet. The goal: solid baseline systems, so a lot of varied content can be added cheaply.

### 1. What a card is

There are **no card types or categories**. A card is:

- a **name** and one short **flavour/rules line**,
- a **list of effects** (`fx`): damage, lust, Will erosion, block, heal, setup and hand effects, and so on,
- exactly **one core tag**, plus any number of **sub-tags**.

What a card hits (health, lust, Will) is just which effects it has. A flirt is a card with a `lust` effect (core tag Trick, sub-tag Sexual); a guard card has a `block` effect. A card can do several things, like Slay the Spire skills that block and poison.

**Core tags (final, six, closed).** Exactly one per card, shown on the **card face**. Core tags say what kind of thing the card is.

| Core tag | Meaning |
|---|---|
| Physical | Bodily blows and grapples. |
| Magical | Spells, hexes and charms. |
| Item | From the pack or gear; used up when played. |
| Trick | Anything that is not physical, not magical and not lasting: a Flirt, a skunk spray, a taunt. |
| Strategy | A persistent effect for the rest of the fight (like a Slay the Spire Power). |
| Status | A card forced into your deck or hand that hurts you: stuck cards, curses, debuff cards (like Slay the Spire Status/Curse). |

Physical and Magical can both be sexual, scent-based and so on; that flavour lives in sub-tags.

**Sub-tags (open, freeform).** Flavour labels such as Sexual, Scent, Primal, Hex, Potion, Ranged, Mental, Hypnosis, species names (Rat, Cow, Demon...), and keyword labels (Stuck, Cooldown, Exhaust, Pierce, Telegraph). Shown on **hover**, not on the face. Anyone may add a flavour sub-tag.

**Registry rule:** any sub-tag that a mechanic **reads** (a relic, counter, event cond, intent, template weight) must be listed in **one registry**, so the lint catches typos. A sub-tag nobody reads needs no entry.

### 2. One card a turn

You play one card per turn. **No draw effects**: the hand is your menu of options. Depth comes from:

- **cooldowns** (`cd`),
- **stuck cards** (cap `STUCK_MAX` 6, exists),
- **next-hand shaping** (card field `next`, exists),
- **setup into payoff**: one turn plants a mark, stack or debuff; a later card cashes it in,
- **lasting in-fight effects**,
- **reading the enemy's intent** and answering it with a counter.

Draw effects on existing cards (Seduce, Lucky Shot) get replaced by one of these.

### 3. The deck is saved state

The deck is stored on the character and only changes when something changes it. It is **not** rebuilt from the body each time. (Today the deck is already stored; see "current, to migrate" below for what changes it.)

**Deck size is not fixed.** It is the sum of what the body, mind and kit give. A tailed body can carry more cards than an untailed one. Hand size still limits what you see each turn.

**Species templates** describe what a species wants to be: a **target body** plus **weighted card pools**. A template may also weight tags. A deck's makeup is the play style, not just card names: a lusty goblin template weighted heavily to Sexual cards (a sub-tag) can end up with "1 Strike, 9 flirts". There are no minimums per role; a deck only needs some way to win (health or lust).

**TF steps** (the existing TF-toward-a-form picks, `transformToward` / goals) choose among all valid changes that move you toward the species. That now includes **body changes and deck changes**:

- **Body step:** a part, organ or size change, as today.
- **Swap:** a card becomes a card from the template's pool (Strike becomes Swipe).
- **Shift:** a card is replaced by one with a different tag the template wants more of (a Strike becomes a flirt).

**Body parts gate some cards.** Tail Slam needs a tail; losing the part reverts that card to the default for its place. On a body swap the body-derived deck goes with the body.

**Telling the player:** the existing popup text ("Your Strike twists into a Swipe") and the card-fade animation in the corner announce every deck change. Every deck step must produce one.

### 4. Kits, mind cards and taint

- **Kits** are optional short card lists on enemy archetypes: a Gnoll Brute and a Gnoll Wrestler share a gnoll body but have different kits. A kit can be applied **gradually**, or **instantly** as a "forced respec" ("Your species was changed to Gnoll. Class set to Brute."). The instant version is a kink angle.
- **Mind cards** are learned: spells, techniques, Perfect Shot. They live on the character's **mind**, survive TF, follow the mind through a swap, and can be drained or stolen.
- **Body-derived cards** belong to the body and go with it on a swap.
- **Taint cards** come from corruption, lust, curses and kinks, and warp or replace other cards.
- **Mastery** (a card improving with use) is only for specific flavour cases. No mastery carries through swaps. Deferred.

### 5. Enemies

Enemies share the player data model. An enemy's deck is **generated when it spawns** from its species template plus its kit, as if the template were fully applied. Authors never write enemy decks. Only **named or recurring NPCs** and **swapped bodies** keep a saved deck.

On a swap: the player's saved deck goes to the thief with the body; the enemy's generated deck becomes the player's saved deck.

### 6. Shared pools

Cards live in **shared pools** where they fit: seals and pigs both get Belly Slam; every clawed species shares Swipe. Each species still gets **2-3 unique cards** so it has its own flavour. A new species is a template (about 10 lines) plus 2-3 cards.

### 7. Win meters and Mental

There are two win meters: **health** and **lust**. Keep enemy immunities (a lust-proof foe) rare and partial, so a TF deck you didn't choose isn't hard-countered.

**Mental is not its own meter.** Mental erosion **lowers Will**, the stat Hex already uses. A Mental card can:

- hit harder against **low Will**,
- add **lust**,
- force a **defeat or scene** when the target's Will is below a threshold.

Current (v0.26, numbers provisional): a `mental` effect drains the target's Will for the fight (n x `WILL_ERODE`, min 1). Eroded and at `WILL_BREAK` or lower ends the fight through the old "mental" loss path. Out of fights `c.strain` lowers Will (`MENTAL_TO_WILL`); Will 0 is Hollow. Constants in `src/constants.js`. Card texts still say "Mental".

### 8. Scaling

Cards scale off stats and body values with the existing `scale` mechanism and tag stat bonuses (+1 per 20 of the card's stat). Examples: Belly Slam stronger on a fatter body, Milk Spray stronger with more milk. 
**Levels.** Each level-up is a **stat choice**: one big boost to a single stat, or a smaller spread across two stats. Levels never upgrade or teach cards.

- Level bonuses are stored on the **mind** as an **ordered list of picks**. Each pick records what it raised and by how much, so it can be undone exactly.
- **Level drain** removes the **last** pick and takes its bonus away.
- **Body swap:** you keep your level and picks, added on top of the new body's base stats. Swapping with a higher-level character works the same way: each mind keeps its own picks.
- **Mind-taking swap:** the level goes with the mind.

Current (v0.26, numbers provisional): a level-up adds `levelPending`. The sheet button opens a generated choice: one stat +`LEVEL_PICK_BIG`, or two stats +`LEVEL_PICK_SPREAD` each. Picks go in `c.levelPicks` (on the mind, not swapped). fx `{k:"levelPick", s}` and `{k:"levelDrain", n?}` (drains the newest pick first). NPCs auto-pick.

### 9. Intents

Enemy intents are **vague and bounded**. Show size words, not numbers:

- "preparing to hit" / "a big hit" / "a HUGE hit"
- the same shape for lust ("flirting" / "coming on strong" / "overwhelming you"), Will erosion, and so on.

Each word maps to a **fixed number band** (one table of constants). Intents carry the **same tags as cards**, so counters can read them: Counterspell = "cancel the next Magical intent".

Current, to migrate: the intent line (`planText`, `src/combat.js`) shows the card name and its full rules text with numbers.

### 10. Anti-stall: exhaustion

Players may break the game with infinites if they are clever; there are **no hard anti-infinite rules**. Instead, from about turn 10, **exhaustion** starts: each turn **both sides take increasing chip damage and a small stat drain**.

Tunable constants: the start turn (default 10), the chip damage per exhaustion turn and how fast it grows, and the stat drain per turn.

### 11. Relics and card-aware events

- **Relic:** an item with a passive that reads tags. Example: "Your Scent cards apply +2 lust."
- **Events** can check the deck with a condition: "has a Magical card", "has card X". This is a small addition to the existing cond system.

### 12. Adding a species / adding a card

Built (v0.27). Folder `content/templates/`; engine `src/deck.js` (`genDeck`, entries) and `src/tfrandom.js` (`deckStepToward`).

```js
FS.cardPool("heavy", { cards: ["Body Slam", "Belly Flop"] });   // shared: a pool names it "@heavy"
FS.template("pig", { body: "pig",                    // id = the species; need defaults to 1+ pig part
  pools: { Physical: ["Wallow"], heavy: ["@heavy"], Status: [{ card: "Moo", need: { part: ["head", "bull"] } }] },
  weights: { Physical: 1, heavy: 2, Status: 1 },      // the mix the species wants; a TF deck step fills the pool it is shortest of
  becomes: { Guard: "Wallow" } });                // random mutations: this card turns into that one first
FS.card("Tail Slam", { core: "Physical", needs: { part: ["tail", "rat"] }, fx: [{ k: "dmg", n: 9 }], text: "..." });   // gated: losing the part reverts it
FS.enemy("gnoll_wrestler", { species: "gnoll", moves: ["Headlock", "Throw Down"], /* ... */ });   // moves = the kit; deck = kit + template
```

A new species: a template (a few lines) plus 2-3 unique cards. Taint and generic part cards are templates with a `need` and no body (`templates/taint.js`). Renaming a card: add it to `CARD_RENAME` and a `MIGRATIONS` step that calls `renameCards`.

### 13. Migration plan (for a later build session)

Replaces: **species sets** (`content/cards/species.js` plus `DECK_RULES` in `src/constants.js`), **mutation pools** (`content/pools/`), and **form TF cards** (`content/cards/form_tf.js`). All of them fold into templates.

1. **Tags:** give every card one of the six core tags, and start the sub-tag registry.
2. **Saved deck and save migration:** mark each stored card instance with its origin (body, mind, taint, kit). Add one `MIGRATIONS` step and bump `SAVE_VERSION` (`src/state.js`; rules at the top of the migrations block) so old decks load with origins filled in. The same step can move level into the mind as a list of picks.
3. **Templates:** add the template format and generate enemy decks from template plus kit at spawn.
4. **TF deck steps:** let TF-toward-a-form pick swap and shift steps alongside body steps; add part gating and revert; wire popups and the card fade.
5. **Convert** existing species sets, mutation pools and TF cards into templates and shared pools, then retire them.
6. **Intents** with size words and tags.
7. **Exhaustion** from turn 10.
8. **Mental:** retire the combat Mental bar and Mental win/loss; Mental erosion lowers Will. Merge the out-of-fight Mental stat (`c.mental`) into Will, and update everything that reads it (conds, scenes, grants).
9. Later, separately: kits as forced respecs, relics, card-aware events, mastery flavour cases.

## Current, to migrate

Done in v0.27: a species is a *few* cards, not a deck (a generated foe: 3 template cards, the rest its kit; a TF deck step stops at 4 cards; a body already fully the species gets a small stat nudge per TF step instead, TF_NUDGE); the daily mutation roll is cut; species templates, generated foe decks, TF deck steps, part-gated revert, mind cards stay with the mind on a swap, `CARD_RENAME`; DECK_RULES, `content/pools/`, the TF: cards and the species Strike / Surge cards are gone. Done in v0.26: card `core` (lint-checked, face band; sub-tags on hover), Mental merged into Will, deck origins (`inst.o`: body / mind / taint / item / status, set by `originOf` in `src/deck.js`), level picks.

How decks work today. Kept until the migration above is done.

- **Stored deck** (10 instances, `DECK_SIZE`). Starts from the base cards plus gear and mutates by chance: on gaining a part, on an event roll, at max Lust / a broken will (no daily roll since v0.27). A mutation turns a card into a template or part entry whose `need` cond holds (species part count, a tag, a part, a bust size). Form cards revert when the need fails; lust / bimbo / Corruption cards stay until cleansed. TF steps also move it toward the species template.
- **Pressure** is the TF track (three converts a part); **attuned** (4+ parts of a species) doubles it. It is not a play-style score.
- **Turn:** one card, no energy, a fresh hand (size 1-5 from Wit). `cd`, `exhaust`, `tele`, `unplayable` and end-of-hand `trig` exist.
- **Lust takeover** and **kink cards** swap hand / draw slots for pink cards as Lust climbs (combat piles only).

### Built: fight-only grants (state-driven actions)

`FS.grant(id, { card, cond, over, src })` (`content/cards/grants.js`, table `FIGHT_GRANTS`, applied by `grantIds` in `src/deck.js`). While `cond` holds the card takes the place of an `over` card (id or list) in your hand and deck, else a baseline Strike / Guard. It is **never stored**, ends with the fight, and is re-checked after every card (`syncDeck`), so grants come and go as Will, Lust, curses and parts change. `src` is the card's source label ("Mental", "Lust", "Locked", "Curse").

`cond` is any cond: `willGte` / `willLt`, `lustGte`, `hasCurse`, `part`, `tag`, `blocked: "relieve"`, `allOf` / `anyOf`... The original Mental flips (Cold Logic, Intrusive Thought) are grants now. `Placeholder Grind` (Lust 70+) and `Placeholder Strain` (a blocked relief act) are placeholders: rename, rewrite or delete. Use for **body, mind, arousal and curse** state-driven actions; use ordinary `cond` on events / services for the world side. Do not build a second action system.

### Built: stuck cards, lean, next-hand overwrite (placeholder cards in `content/cards/combat_extra.js`)

- **Stuck** (`src/combat.js`): card field `stuck: true`. It sits in the hand, is never discarded at end of turn (its `trig` `handEnd` still fires), and leaves when played (exhausted) or by `{ k: "unstick", card?, n?, self? }`. `{ k: "stuck", card, n, self? }` puts copies in the target's hand (yours with `self: true`), at most `STUCK_MAX` (6). Draws are `min(handSize, MAX_HAND - stuck)` (`MAX_HAND` 10). The takeover never swaps a stuck card. Keyword tag "Stuck". Clear paths: play it, or a card with `unstick` (Placeholder Shake Off).
- **Lean** (`src/deck.js`, `LEAN`): playing a card from a pool (or a part's species) ticks `state.lean[pool or species]` (+1, max 12). Mutation picks weigh +25% per point. One lean mutation at most per fight (end of fight, 35%, once a key reaches 6). Decays 1 a day; a healer cleanse clears it. No UI line yet. Keys are template ids.
- **Next-hand overwrite**: card field `next: { hand: [ids] }` or `next: { only: <card type>, fallback: <id> }` (types as `cardType`: lust, attack, skill...). The player's or foe's next hand is replaced; generated cards vanish after the turn. Keyword tag "Overwrite". Samples: Placeholder All In (Seal Witch win reward), Placeholder Big Shot (bounty hunter).

## References
Slay the Spire (retain, curses), Monster Train (clan weighting), Inscryption, TiTS / CoC (state-gated moves), Flexible Survival (dedications: a later hard lock, not planned).
