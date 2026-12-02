# Combat audit (v0.7)

Every enemy in the game today. All names and prose are placeholders; the mechanics are the old templates.
This table was written by hand from the data (`content/enemies/<id>.js`, ambush lists in `content/islands/*.js` and `content/ship.js`); it does not update itself. A test cross-checks that each enemy has a row here, that its **reason** and its proposed TF cell match the data, and that kink tags match, so a data edit without a doc edit will fail it.

## The rule for changing you on a loss (new in v0.7)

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
