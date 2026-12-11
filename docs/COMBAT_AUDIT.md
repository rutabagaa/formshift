# Combat audit: cards against the card & deck framework

Audit of every card source against the **Card & deck framework (target design)** in [COMBAT.md](COMBAT.md). Report only; nothing here is built. Card data was read from the content files as of this commit. Verdicts and core tags are proposals for Brandy to mark up.

> **Kept below:** the old per-enemy roster table. A smoke test checks that table, and several docs link to it for the loss-TF rule, so it was not deleted. The card audit is everything above "Enemy roster".

## 1. Summary

**240 cards** in total: 231 defined with FS.card, 3 made from item card fields, 6 made by kinks.

| Source | Cards | Placeholder text | Notes |
|---|---|---|---|
| content/cards/base.js | 36 | 0 | baseline Strike/Guard/Flirt/Focus, generic part cards, "<X> Strike" variants, demon/corruption cards |
| content/cards/species.js | 53 | 27 | species sets: "<Species> Strike", "<Species> Surge", "<Species> Tease", pool cards |
| content/cards/sea_tf.js | 12 | 12 | seal, eel, walrus pool cards |
| content/cards/form_tf.js | 13 | 13 | the "TF: ..." pressure cards |
| content/cards/convicts.js | 19 | 0 | decks of the three convict NPCs |
| content/cards/combat_extra.js | 6 | 6 | stuck / next-hand samples |
| content/cards/gear.js | 6 | 0 | pistol, hammer, dagger skills |
| content/cards/grants.js | 5 | 5 | fight-only grants (plus Cold Logic and Intrusive Thought from base.js) |
| content/cards/mutations.js | 4 | 4 | cow, bimbo |
| content/cards/cow.js | 3 | 0 | cow |
| content/cards/lasting.js | 1 | 1 | Parry |
| content/cards/takeover.js | 9 | 0 | lust takeover |
| content/enemies/*.js | 64 | 4 | enemy moves, in 19 enemy files |
| content/curses/rut.js | 1 | 0 | Rutting Shove |
| items (card field) | 3 | 0 | Cooling Tonic, Grog Bottle, Healing Ration |
| kinks | 6 | 0 | Fantasize / Fixate, unplayable |

Other wiring: **DECK_RULES** (src/constants.js) has 86 entries; **content/pools/** has 15 pools; 25 parts/organs list cards; 8 grants; 3 gear items have skill pools.

**Placeholder text:** 72 of 231 FS.card cards. All 13 form TF cards and all 12 sea_tf cards are placeholders.

**Overlapping wiring:**
- **36 cards are wired twice**, in DECK_RULES *and* a pool: Gutter Bite and Swarm Scurry (rat), the stag, corvid, goblin, fennec, gnoll, otter and pig pool cards, all seal, eel and walrus pool cards, Hoof Stamp and Horn Sweep (cow), Lustful Strike and Seduce (demon). Flipper Slap, Coil and Tusk Jab are wired three times (DECK_RULES, pool and a part).
- **Two paths give species cards:** DECK_RULES unlocks "<Species> Strike/Tease/Surge" by part count, while pool mutation turns cards into pool cards by chance. A rat can get both.
- **Parts give generic "<X> Strike" cards** (Quick Strike, Wild Strike, Feint, Heavy Strike...) that only rename Strike. See section 5.
- **Convict cards** (convicts.js) are only used by the three convict NPC decks and their mutPool.
- **Enemy moves are mostly enemy-only.** Few are shared with the player (Seduce, Drain Will, Needle Jibe, Brimstone Kiss). Only the imp and pig pirate list a full deck.

## 2. Verdict per source

| Source | Verdict | Reason |
|---|---|---|
| base.js baseline (Strike, Guard, Flirt, Focus) | KEEP | the default cards a template falls back to |
| base.js "<X> Strike" variants, Kick, Feint, Sidestep... | CONVERT | become shared-pool cards or get cut where they only rename Strike |
| base.js Swipe, Stomp | KEEP | shared-pool cards (clawed, hooved) |
| base.js demon/corruption (Lustful Strike, Seduce, Drain) | CONVERT | taint cards from corruption |
| base.js junk (Throb, Moo, Intrusive Thought), Cold Logic | KEEP | Status cards and a Mental-state grant |
| species.js | CONVERT | species sets fold into templates; drop "<Species> Strike/Surge" names |
| sea_tf.js | CONVERT | pool cards become template pool cards; rewrite placeholders |
| form_tf.js | CUT | form TF cards fold into templates; TF steps change the deck directly |
| pools/* (15) | CONVERT | become the template pools |
| DECK_RULES | CUT | replaced by templates and part gating |
| cow.js, mutations.js | CONVERT | cow and bimbo/lust pool cards become template or taint pool cards |
| convicts.js | KEEP | good flavoured cards; candidates for kits |
| combat_extra.js | KEEP | stuck and next-hand mechanics stay; rename placeholders |
| gear.js, lasting.js | KEEP | gear cards; mark origin as gear |
| grants.js | KEEP | state-driven fight cards still fit (Mental grants re-point to Will) |
| takeover.js | KEEP | Status cards |
| enemies/*.js moves | CONVERT | become shared/template cards; enemy decks generated from template + kit |
| item cards, kink cards, Rutting Shove | KEEP | Item and Status |

## 3. Proposed core tag per card

`*` = ambiguous, decide per case. Counts: Physical 108, Trick 95, Status 21, Item 3, Magical 0, Strategy 0, TF cards 13 undecided.

| Core tag | Cards |
|---|---|
| Physical (108) | Strike, Swipe, Stomp, Light Strike, Quick Strike, Hard Strike, Heavy Strike, Wild Strike, Reckless Strike, Charge, Finisher, Kick, Press On, Guarded Strike, Feint, Lustful Strike, Combo, Placeholder All In, Placeholder Lose Yourself, Hip Bump, Grab and Grind*, Breeding Press*, Gnoll Haymaker, Sit On Them, Meathead, Wild Swing, Rough Shove, Hoof Stamp, Perfect Shot*, Lucky Shot*, Pistol-Whip, Hammer Blow, Crushing Swing, Anvil Stance, Pounce, Maul, Buck, Parry, Flipper Slap, Coil*, Spark Lash, Tusk Jab, Body Slam, Rat Strike, Gutter Bite, Rat Surge, Demon Strike, Stag Strike, Antler Catch, Stag Surge, Corvid Strike, Beak Pick, Wing Buffet*, Corvid Surge, Goblin Strike, Swarm Poke, Goblin Surge, Fennec Strike, Gnoll Strike, Pack Bite, Gnoll Surge, Otter Strike, Otter Surge, Pig Strike, Hog Slam, Pig Surge, Horn Sweep, Seal Strike, Seal Surge, Eel Strike, Eel Surge, Walrus Strike, Walrus Surge, Rutting Shove*, Crab Pinch, Placeholder Net Throw, Placeholder Big Shot, Udder Smother, Hip Check, Big Hug, Cutlass Slash, Lunge, Horn Hook, Trample, Stamp and Snort, Frenzy, Hellfire, Gore, Bull Rush, Pin Down, Needle Bite, Constrict, Heavy Swing, Haymaker, Boarding Axe, Belly Flop, Hog Charge, Belly Bump, Rat Cosh Swing, Rat Lunge, Blubber Bump, Warm Roll, Placeholder Witch's Swat, Greedy Grip, Take a Little More, Tusk Charge, Crushing Roll |
| Trick (95) | Guard*, Flirt, Focus*, Analyze*, Sidestep*, Gamble, Cold Logic*, Drain*, Wink, Tease, Tempt, Charm*, Touch, Show Off, Seduce*, Full Tease, Placeholder Clinging Hex*, Placeholder Plumping Hex*, Placeholder Shake Off, Placeholder Rest, Jiggle, Bratty Pout, Squeal, Paw Tease, Toe Curl, Worship Me!*, Flick of the Tail, Pit Stuff, Brain Rattle*, Belch*, Ball Scratch*, Titty Squeeze, Herd Call*, Placeholder Grind, Placeholder Strain, Udder Sway, Blow a Kiss, Blubber Wall*, Slick Slide, Seal Bark, Slip Through*, Tusk Bellow*, Haul Out*, Rat Tease, Swarm Scurry, Demon Tease, Spade Lash*, Soul Hook*, Demon Surge*, Rut Display, Mocking Call, Dirty Trick, Nasty Flask*, Fox Stare*, Ear Flick, Dust Charm*, Fennec Surge, Hyena Laugh, Carrion Grin, River Twist, Playful Tumble, Otter Slide, Mud Wallow*, Truffle Snuff, Needle Jibe, Drain Will*, Crab Shell Up*, Fresh Milk*, Herd Lullaby*, Hypnotise*, Whisper*, Pocket Watch*, Sand Toss*, Lust Draught, Swelling Draught, Green Tonic, Big Jug, Jeer, Bellow*, Claim, Brimstone Kiss, Fine Print*, Snort, Rut Musk, Shock, Roar*, Brace*, Wink and Grin, Chode Slap, Rum Breath, Rat Dirty Grin, Seal Hug, Siphon, Measure Up*, Bull Bellow* |
| Status (21) | Throb, Moo, Intrusive Thought, Placeholder Heat, Giggle, Airhead, Distracted, Aroused, Weighed Down, Touch Yourself, Beg, Present Yourself, Moan, Drop To Your Knees, Give In, Fantasize: Feet, Fantasize: Footpaws, Fantasize: Musk, Fantasize: Size, Fixate: Opposite Sex, Fixate: Same Sex |
| Item (3) | Cooling Tonic, Grog Bottle, Healing Ration |
| Magical (0) | none clearly. Candidates if "magical" is read widely: Seduce, Drain, Spade Lash, Soul Hook, Demon Surge, Drain Will, Brimstone Kiss, Placeholder Clinging Hex, Placeholder Plumping Hex, Hypnotise, Whisper, Pocket Watch, Fox Stare, Dust Charm, Worship Me!, Charm |
| Strategy (0) | none. No card leaves a persistent in-fight effect today. Analyze's expose (next hit x1.5) is the closest |
| TF cards (13) | TF: Nest Urge ... TF: Herd Deepens: cut with form_tf.js, so no tag needed |

**Ambiguity notes:**
- **Block cards** (Guard, Brace, Blubber Wall, Haul Out, Crab Shell Up, Measure Up...): proposed Trick unless the block is a bodily brace or shell, then Physical. Mark per case.
- **Hex / hypnosis / charm cards:** proposed Trick with sub-tag Hex or Hypnosis. If Magical means "spells", most of these move to Magical. Needs a call.
- **Gear shots** (Perfect Shot, Lucky Shot): Physical with sub-tag Ranged, since gear skills are not used up. Item is for pack cards that are used up.
- **Belch, Ball Scratch:** joke cards from low Wit (dumbAs). Trick, or Status if they count as hurting you.
- **Rutting Shove:** a curse-driven card that still hits. Physical, or Status if curse cards count as Status.

## 4. Template candidates per species

Current cards that could fill each species' pools. "Unique" = cards that only this species uses.

| Species | Candidate pool cards | Unique cards | Gap to 2-3 unique |
|---|---|---|---|
| rat | Gutter Bite, Swarm Scurry, Rat Tease; enemy Rat Cosh Swing, Rat Dirty Grin, Rat Lunge | Gutter Bite, Swarm Scurry | ok, but both placeholders |
| demon | Demon Tease, Spade Lash, Soul Hook, Drain Will, Seduce, Lustful Strike, Drain; imp Brimstone Kiss, Hellfire, Fine Print | Spade Lash, Soul Hook, Drain Will | ok |
| stag | Rut Display, Antler Catch, Reckless Strike, Press On | Rut Display, Antler Catch | tight |
| corvid | Beak Pick, Mocking Call, Wing Buffet, Finisher | Beak Pick, Mocking Call, Wing Buffet | ok |
| goblin | Dirty Trick, Nasty Flask, Swarm Poke, Needle Jibe; goblin moves Cutlass Slash, Lunge, Jeer, Lust Draught... | Dirty Trick, Nasty Flask, Needle Jibe | ok |
| fennec | Fox Stare, Ear Flick, Dust Charm; fennec moves Hypnotise, Whisper, Pocket Watch, Sand Toss; convict Paw Tease, Toe Curl, Worship Me! | Fox Stare, Dust Charm | ok |
| gnoll | Hyena Laugh, Pack Bite, Carrion Grin; convict Gnoll Haymaker, Sit On Them, Pit Stuff... | Hyena Laugh, Pack Bite, Carrion Grin | ok |
| otter | River Twist, Playful Tumble, Otter Slide, Feint; otter moves Boarding Axe, Belly Flop, Wink and Grin | River Twist, Playful Tumble, Otter Slide | ok |
| pig | Mud Wallow, Truffle Snuff, Hog Slam; pig pirate Hog Charge, Belly Bump, Chode Slap, Rum Breath | Mud Wallow, Truffle Snuff, Hog Slam | ok |
| bull / cow | Hoof Stamp, Titty Squeeze, Horn Sweep, Herd Call, Moo, Udder Sway; cowgirl and bull moves | Hoof Stamp, Titty Squeeze, Herd Call | ok |
| seal | Flipper Slap, Blubber Wall, Slick Slide, Seal Bark; seal moves Blubber Bump, Warm Roll, Seal Hug | Flipper Slap, Blubber Wall, Seal Bark | ok |
| eel | Coil, Static Kiss, Spark Lash, Slip Through; moray Needle Bite, Constrict, Shock | Coil, Static Kiss, Slip Through | ok |
| walrus | Tusk Jab, Tusk Bellow, Haul Out, Body Slam; walrus moves Tusk Charge, Crushing Roll, Bull Bellow | Tusk Jab, Tusk Bellow, Haul Out | ok |
| human | Analyze | Analyze | lacks unique cards |
| crab | Crab Pinch, Crab Shell Up | those two | tight |
| horse, dog, cat, fox, ram, lion, monkey, naga, kobold, skunk, panda, ice_bear, tanuki | only generic part cards (Charge, Kick, Pounce, Maul, Buck) or none | none | **lack 2-3 unique cards** |

**Shared-pool candidates:**
- Swipe (clawed), Stomp (hooved), Charge and Kick (taur / stag legs), Pounce / Maul / Buck (feral lower body).
- Body Slam / Hog Slam / Belly Flop / Belly Bump: one Belly Slam for heavy bodies (seal, pig, walrus).
- Quick Strike, Feint, Sidestep: shared "quick" cards for light species.
- Haymaker / Gnoll Haymaker: one Haymaker.
- Bellow / Bull Bellow / Tusk Bellow: one Bellow.
- Boarding Axe, Wink and Grin, Belly Flop: already shared across otter, gnoll and crown patrol.
- Brace / Guard, Hypnotise family for hypnotists.

## 5. Merges and names for Writer

**Near-duplicates to merge:**
- Wild Strike (14, self 4) and Reckless Strike (15, self 5).
- Tease, Tempt, Wink and Flirt: four small lust cards.
- Press On and Guarded Strike (both damage + block).
- Light Strike, Beak Pick, Swarm Poke, Goblin Strike, Corvid Strike: all "small hit + draw".
- Haymaker and Gnoll Haymaker; the three Bellows; the belly-slam group above.
- Parry, Feint, Guarded Strike: block + small damage.

**Draw effects to replace** (framework: no draw): 21 cards, including Light Strike, Sidestep, Gamble, Wink, Tempt, Seduce, Lucky Shot, Slick Slide, Gutter Bite, Swarm Scurry, the corvid and goblin cards, Ear Flick, River Twist, Truffle Snuff, TF: Molting Urge, TF: Green Spread, and Grog Bottle.

**Badly named (for Writer):**
- "<Species> Strike": Rat Strike, Demon Strike, Stag Strike, Corvid Strike, Goblin Strike, Fennec Strike, Gnoll Strike, Otter Strike, Pig Strike, Seal Strike, Eel Strike, Walrus Strike.
- "<Species> Surge": Rat, Demon, Stag, Corvid, Goblin, Fennec, Gnoll, Otter, Pig, Seal, Eel, Walrus Surge.
- "<Species> Tease": Rat Tease, Demon Tease.
- Generic renames: Light, Quick, Hard, Heavy, Wild, Reckless Strike; Guarded Strike.
- Placeholder names: every "Placeholder ..." card and the TF: cards.

## 6. Mental → Will

Cards with a mental effect (24):
- **Erode the target** (mental): Bratty Pout, Toe Curl, Worship Me!, Pit Stuff, Herd Call, TF: Foxfire, Seal Bark, Soul Hook, Mocking Call, Fox Stare, Hyena Laugh, Herd Lullaby, Hypnotise, Whisper, Pocket Watch, Bellow, Fine Print, Rum Breath. These lower the target's Will.
- **Change your own** (selfMental): Focus (+8 back), Cold Logic (+4), Moo (-2), Intrusive Thought (-3), Giggle (-2), Airhead (-3). These change your Will. Focus today only wins back Mental lost in the fight; against Will that rule needs a look.
- **Items:** Cooling Tonic and Grog Bottle restore some Mental; they restore Will.

Engine and data that read the Mental meter:
- Combat copy of Mental (F.mental, mentalStart), the Mental bar (foeMentalBar), eroded status icon, Mental win/loss at 0 (endCombat "mental"), MENTAL_BREAK_COST, COMBAT_MENTAL_FLOOR, deckBreak on a Mental loss.
- The Mental tag bonuses (Wit boost, Will resist, Hypnosis +2 under 30), Analyze's weak-track text, cardType "mental" label and glyph.
- Grants keyed on Mental: Cold Logic (mentalGte 70), Intrusive Thought (mentalLt 30 / 15). Bimbo pool: mentalLt 20. Hand size drops when Mental is under 15; compel when under 15.
- Enemies: every enemy has a mental value (10-40). weak: "mental" on bounty hunter, seal witch, crown patrol, gnoll, pig pirate. goal: "mental" on the fennec.
- Out of fight: c.mental and the hollow bad end at Mental 0; loss scenes subtract Mental. All of it merges into Will.

## 7. Enemy intents

**Now:** the foe picks its best playable card (aiPlan). The intent line shows the card name and its full rules text with numbers, or "winding up <card>, lands NEXT turn (<text>)" for telegraphed cards. So intents are exact, not vague.

**Gaps to the size-word design:**
1. Map each intent to an action word and a size word ("preparing to hit", "a big hit", "a HUGE hit"; same for lust and Will erosion), from one table of number bands.
2. Mixed cards (damage + lust) need a rule for which word shows, or show two.
3. Intents carry no tags today. Add the card's core tag and sub-tags to the intent so counters can read them.
4. Non-damaging intents (block, weaken, skip, stuck, TF) need their own short words.
5. Telegraphed cards (tele) already warn a turn ahead; keep that and show size words there too.
6. Decide whether the card name stays visible next to the size words.

## 8. Build plan (migration sessions)

| # | Step | Size |
|---|---|---|
| 1 | DONE: Core tag field on every card, sub-tag registry, lint for unknown read sub-tags | M |
| 2 | DONE: Mental → Will: combat meter, bar, win/loss, grants, conds, out-of-fight c.mental; save migration | L |
| 3 | DONE: Saved deck origins (body, mind, taint, kit, gear); level picks on the mind; save migration | M |
| 4 | DONE: Template format; generate enemy decks from template + kit at spawn | M |
| 5 | DONE: TF deck steps (swap, shift) beside body steps; part gating and revert; popups and card fade | L |
| 6 | DONE: Convert species sets, pools, form TF cards into templates and shared pools; retire DECK_RULES, pools/, form_tf.js | L |
| 7 | DONE: Replace draw effects; merge near-duplicates | M |
| 8 | DONE: Intents with size words and tags | M |
| 9 | DONE: Exhaustion from turn 10 | S |
| 10 | Writer pass: rename "<Species> Strike/Surge" cards, rewrite placeholders, name new unique cards for species that lack them | M |

Steps 1-3 can be one session; 4-6 are the core deck session; 7-10 can follow in any order.

---

# Enemy roster (kept)

Every enemy in the game today. Names and prose may still be placeholders; the mechanics are current.
This table was written by hand from the data (`content/enemies/<id>.js`, ambush lists in `content/islands/*.js` and `content/ship.js`); it does not update itself. A test cross-checks that each enemy has a row here, that its **reason** and its proposed TF cell match the data, and that kink tags match, so a data edit without a doc edit will fail it.

## The rule for changing you on a loss

A loss may change your body (a TF, a body swap, Corruption) **only if the foe has a reason**. Each enemy has a `reason` field:

- `contagious`: its body, scent or touch spreads. Losing to it may give you a part of it.
- `converter`: changing or taking others is its goal (the imp's deals).
- `none`: it just wants coin, a fight or a good time. A loss costs coin, Mental, Lust and maybe a curse, but never a TF, a swap or Corruption.

A test enforces it: an enemy with `lossTf`, `corruptionOnLoss` or a loss choice must have a reason other than `none`, and a `none` foe's loss scene may not contain a TF or swap effect. Nobody is lust-immune right now (the engine still supports it for later constructs).

**How to mark it up:** change the `TF on loss? (mark here)` column to what you want. To flip one in the game, edit that enemy's `lossTf` in `content/enemies/<id>.js` (`{ form, n }` = how many parts toward which form; `null` = none). A `none` foe needs a reason first.

Every loss, for every enemy: HP is set to 50% of max, Lust drops to 30 at most, the loss scene runs, then the enemy's own rules below apply. Wins never give Corruption and never transform you (a win scene can offer a player choice that does).

Every enemy has a real body in the same part model as yours (species, parts, measurements, sex, tags). You can Look at it in combat or at the ambush card, a TF copies its parts, and a body swap puts you in that exact body.

| Enemy (id) | Species, archetype, sex | Reason | Where it appears | Template mechanic | Lust profile | WIN does | LOSS does now | TF on loss? (proposed) | TF on loss? (mark here) | Kink tags (what a kink can fixate on) |
|---|---|---|---|---|---|---|---|---|---|---|
| **Goblin Pirate (M)** (`goblin_m`) | goblin, cutthroat, male, 3'11" | none | Perryn / Underbridge ambush (not at night, weight 2; escape: Grace 6+); open-sea boarding (weight 2); event "Goblins on the Bridge" | Easily toppled: Cutlass Slash 17, Dodge 6 block, Dirty Trick 8 + 10 lust. HP 52 | Weak to lust (x1.25), lust bar 58. Likes small bodies | Choice: 8 coin or walk away | Lose 8 coin, Mental -3 | **no** | | sweaty, feet |
| **Goblin Pirate (F)** (`goblin_f`) | goblin, breeder, female, 4'1", big chest and ass | none | Perryn / Underbridge ambush (weight 2; escape: Might 6+); open-sea boarding (weight 1) | Pushy: Grab 12 + 6 lust, Rub Up 14 lust (+3 Mental drain), Cutlass Slash 17, Dodge 7 block. HP 74 | Lust bar 85, normal resist. Likes cocks and big bodies | Choice: 8 coin, or "take what she was offering" (Lust -20), or walk away | Lose 6 coin, Mental -4, **Sensitive Spot** curse (50%) | **no** | | musky, feet |
| **Imp** (`imp`) | demon, contract-pusher, male, 2'0"-3'0" (varies), horns, tail, small wings on Smooth only; two variants (see the Imp note below) | converter | Perryn / Underbridge ambush (evening and night only, weight 2; escape: Will 7+); Scalefall / Ash Flats ambush (weight 3) | Bargain demon: Fine Print 10 block, Hellfire Claw 20 / 24, Silken Offer 14 lust (+4 Mental drain). HP 80 | Lust bar 90, resists lust (x0.7) | Choice: 10 coin, **or "Feed on him"**: Corruption +6, demon TF x1, Lust -20 (a player choice), or walk away | Corruption **+22**, Mental -4, then a **choice**: **Suck him off** (demon TF x2, Demon's Brand, Libido +10) or **Sign the Deal** (body swap with the imp's real body; you hunt the imp for yours) | **choice** (demon x2, or a swap) | | none |
| **Minotaur** (`minotaur`) | bull, rutting bull, male, 7'4" | contagious | St. Angus / Back Fields ambush (weight 3), Farmlands ambush (25%); event "A Bull in the Path"; escape: Grace 7+ | Roving charger: Snort 8 block + 6 lust, Gore 16, Charge 26, Pin Down 10 + 12 lust. HP 118 | Lust bar 95, resists a little (x0.9). Likes small and passing bodies | Choice: 8 coin, or "spend time with him" (Lust -20), or walk away | Mental -4, **TF: bull x1** (his musk spreads), **Rut** curse (50%) | **YES: bull x1** | | rutting, huge, big |
| **Otter Pirate** (`otter`) | otter, salty sailor, male, 5'6" | none | Perryn / Underbridge ambush (weight 2; escape: Charm 6+); open-sea boarding (weight 2) | Flirty: Boarding Axe 18, Roll With It 8 block, Wink and Grin 12 lust (+2 Mental drain). HP 76 | Lust bar 75, normal resist. Likes furred bodies | Choice: 8 coin, or "take what he was offering" (Lust -20), or walk away | Lose 8 coin, Mental -3 | **no** | | salty, musky, footpaws, feet |
| **Orc Brute** (`orc`) | orc (human parts), sweaty bruiser, male, 6'9" | none | Tsuzumi / Lantern Path ambush (weight 3; escape: Charm 6+); Scalefall / Ash Flats ambush (weight 1) | Big and plain: Heavy Swing 22, Brace 10 block, Shove 12 (+4 Mental drain). HP 108 | Lust bar 70, resists a little (x0.85). Likes small bodies; dislikes monstrous bodies | Choice: 8 coin or walk away | Lose 10 coin, Mental -2 | **no** | | sweaty, big, feet |
| **Fennec Pirate** (`fennec`) | fennec, scoundrel, female, about 3' (2'10"-3'2") | none | Perryn / Underbridge ambush (weight 2; escape: Wit 6+); Tsuzumi / Lantern Path ambush (weight 1); open-sea boarding (weight 1); event "A Burnt Wreck" (at sea) | Quick: Quick Stab 15, Skip Away 8 block, Playful Nip 6 + 12 lust. HP 70 | Lust bar 72, normal resist. Likes passing bodies; dislikes rat bodies | Choice: 8 coin, or "take what she was offering" (Lust -20), or walk away | Lose 8 coin, Mental -3, then a placeholder hypnosis and pawplay scene that **always** plants the **Paws** kink (the only kink source for now) | **no** | | footpaws, feet |
| **Cowgirl** (`cowgirl`) | bull, doting milkmaid, female, 6'6"-7'0", huge chest and ass | converter | St. Angus / Farmlands ambush (weight 2); event "A Doting Cowgirl" | Feeds you toward a cowgirl: Fresh Milk is one cowgirl step (cow part or female sex, plus growth); Herd Lullaby erodes Mental; Big Hug winds up | max 55, likes small | sets flag `beat_cowgirl` (the Herd Bull turns hostile) | 2 cowgirl steps, Mental -2 | yes (her goal) | | huge, big |
| **Herd Bull** (`herd_bull`) | bull, jealous herd guard, male, 7'7"-8'0" | converter | St. Angus / Farmlands (weight 2) and Back Fields (weight 3) ambush, event "The Herd Bull", all only once `beat_cowgirl` is set; can't be fled | Very hard: Horn Hook, Trample (winds up, pierces), Bellow (Mental), Claim, Frenzy | max 70, resists 25%, likes cow | coin | rolls ONE effect: more cowgirl TF, a lock accessory, a cow name, Bull-Broken, Herd-Bound; with both of the last two, can roll the "herd" bad end | yes (the herd) | | rutting, huge, big |
| **Seal Witch** (`seal_witch`) | seal, cave witch, female | converter | Perryn Cave, event `p_seal_witch` | Plumping Hex (lust, 60% hips / ass / weight +1), Clinging Hex (sticks Heat), Swat 8 | 50, likes fat | purse, a card (All In) or a plump TF drink | two plump steps, +15 lust, -5 coin | plump growth (done) | | fat, wet, magic |
| **Bounty Hunter** (`bounty_hunter`) | random species and sex (variants) | none | event `bounty_hunter`: wanted, remote zones | Net Throw (6 + weaken), Big Shot 18 (next hand Rest); HP +4 per 100 bounty | 50 | +20 coin | prison | no | | uniform |

## Reading the table

- **Orientation:** the lust numbers above are before orientation. Against a sexed enemy, lust dealt and taken is x1.2 if you are attracted to that sex and x0.8 if not (`ORIENT_MULT`). An imposed **Straight** or **Gay** kink doubles that swing (x1.4 / x0.6) and overrides your own orientation. 
- **Curses on loss** (rare on purpose): Goblin Pirate (F) 50% Sensitive Spot, Minotaur 50% Rut, and the imp's first offer always gives Demon's Brand. Enemy attacks do not shuffle curse cards into your deck.
- **Imp variants:** each imp rolls one when it is drawn, keeps it for the fight, Look shows it, and the Deal swaps you into that exact body. *Hooved*: red-furred goat legs with hooves, a short cock (3") and big balls (adds the `musky` tag). *Smooth*: smooth red skin, sharp clawed feet, puny cock and balls (adds `feet`). Both have horns and an imp tail; only Smooth has small wings.
- **Kinks** are imposed conditions (see `content/kinks/*.js`). They add "Fantasize" or "Fixate" blocked cards to your combat deck, more often as Lust climbs, **but only against a foe with a matching tag** (the foe's `kinkTags`; for Straight and Gay, the foe's sex). A foe with nothing that fits raises no kink card at all, and there is no fallback line. Each card's line is chosen by the matching tag, so the same kink reads differently against a sweaty orc and a salty otter. **Pinned:** kinks have no generic loss source. The only one right now is the Fennec Pirate's placeholder hypnosis and pawplay loss scene (Paws). The rest (Musk, Size, Straight, Gay) are implemented and wait for a source; the dev launcher can grant them. A healer can lift one for 25 coin.
- **Records:** there is one record, "Your record", which says what your character understands about themselves now. The original is kept in the backend only. Corruption 80+ rewrites it permanently, wearing another body (the imp's deal) rewrites it until you swap back.
- **Libido** (copied from Corruption of Champions, see the note in `src/constants.js`): Lust builds with the hours that pass outside combat, Libido x 0.04 an hour (20 Libido = 0.8 an hour). It is not a floor and it does not change how hard a foe's lust attacks land. Scene gains can opt in to "base + Libido / 10". Libido goes with the body in a body swap; kinks only if the swap asks for it (the imp's Deal does not).
- **Bad ends:** only two exist: Corruption 100 (`fallen`) and Mental 0 (`hollow`). Only the imp (its loss, its "Feed" choice) and the Perryn demon's-agent event raise Corruption. A body swap brings the other body's Corruption with it.
- **Mid-fight Mental** cannot drop below 10 from enemy drain (`COMBAT_MENTAL_FLOOR`), so Hollow can only be reached by a scene effect after the fight.
- **Removed in v0.7:** Hired Bruiser, Pier Scavenger, Skin-thief, Cinder Fiend, Field Warden and Fog Wraith (the old vague roster; the Skin-thief was scrapped). Cinder Fiend, Field Warden and Fog Wraith were liked; they can come back as named species once their islands have a place for them.

## Summary of the proposed defaults

| TF on loss (proposed) | Enemies |
|---|---|
| Yes (contagious) | Minotaur (bull x1) |
| Choice scene (converter) | Imp (demon x2, or a body swap) |
| No (reason: none) | Goblin Pirate (M), Goblin Pirate (F), Otter Pirate, Orc Brute, Fennec Pirate |
