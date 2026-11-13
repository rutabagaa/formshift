# Combat audit (v0.6)

Every enemy in the game today. All names and prose are placeholders; the mechanics are the old templates.
This table was written by hand from the data (`ENEMIES` in `src/data2.js`, ambush lists in `src/data3.js`); it does not update itself. A test cross-checks that each enemy has a row here and that the proposed TF cell matches the data, so a data edit without a doc edit will fail it.

**How to mark it up:** change the last-but-one column (`TF on loss? (mark here)`) to what you want. The default below is "only clearly thematic losses transform you": the demons and the Skin-thief (which steals the body instead). To flip one in the game, edit that enemy's `lossTf` in `src/data2.js` (`{ form, n }` = how many parts toward which form; `null` = none).

Every loss, for every enemy: HP is set to 50% of max, Lust drops to 30 at most, the loss scene runs, then the enemy's own rules below apply. Wins never give Corruption and never transform you (a win scene can offer a player choice that does).

| Enemy (id) | Where it appears | Template mechanic | Lust profile | WIN does | LOSS does now | TF on loss? (proposed) | TF on loss? (mark here) | Bad-end links |
|---|---|---|---|---|---|---|---|---|
| **Hired Bruiser** (`bruiser`) | Perryn / Underbridge ambush (day, weight 2; escape: Grace 6+, not at night); Tsuzumi / Lantern Path ambush (weight 1; escape: Charm 6+); event "A Bruiser Wants a Word" (Perryn) | Lust-immune brawler: Heavy Swing 23, Brace 10 block, Shove 13 (+4 Mental drain). HP 88. Male | Immune (lust bar never fills; lust cards do nothing). Dislikes monstrous bodies | Choice: take 8 coin or walk away | Lose 10 coin, Mental -2 | **no** | | Hollow only through Mental loss (small) |
| **Pier Scavenger** (`scavenger`) | Perryn / Underbridge ambush (weight 2; escape: Charm 6+) | Cheap, fast: Gnaw 21, Skitter 7 block, Dirty Rush 10 + 14 lust. HP 80. Male | Weak to lust (x1.25), lust bar 58. Likes small and rat bodies | Choice: 6 coin, or "take what he was offering" (Lust -20, Mental +2), or walk away | Lose 8 coin, Mental -3 | **no** (was rat TF x1 in v0.5) | | Hollow only through Mental loss (small) |
| **Contract Imp** (`imp`) | Perryn / Underbridge ambush (evening and night only, weight 2; escape: Will 7+); Scalefall / Ash Flats ambush (weight 1; escape: Will 7+) | Demon, bargain-themed: Fine Print 10 block, Hellfire Claw 22 / 26, Silken Offer 14 lust (+4 Mental drain). HP 94. Female | Lust bar 90, resists lust (x0.7). No likes or dislikes | Choice: 10 coin, **or "Feed on her"**: Corruption +6, demon TF x1, Lust -20 (the only corrupting win, and it is a player choice), or walk away | Corruption **+22**, **Demon's Brand** (100%), Mental -5, **TF: demon x2** | **YES: demon x2** | | **Fallen** (Corruption 100): +22 per loss, +6 from Feed. Hollow: Mental -5 |
| **Cinder Fiend** (`fiend`) | Scalefall / Ash Flats ambush (weight 3; escape: Will 7+); event "Roost at Night" (Scalefall) | Demon, mental drain: Ash Grasp 18, Whisper 7 lust + 6 Mental drain, Choke 25. HP 72. Female | Lust bar 65, resists lust (x0.5). Likes corrupt bodies (x1.25) | Choice: 8 coin (Mental +3 if you walk away) | Corruption **+18**, Sensitive Spot (50% chance), Mental -8, **TF: demon x1** (new in v0.6, so it matches the other demon) | **YES: demon x1** | | **Fallen**: +18 per loss. **Hollow**: Mental -8 plus drain intents (the heaviest Mental pressure with the wraith) |
| **Field Warden** (`warden`) | St. Angus / Back Fields ambush (weight 3; escape: Charm 6+, or a Sea-glass Charm); event "A Warden on the Path" (St. Angus) | Stag-taur charger: Stalk 8 block, Spear Jab 15, Charge 24. HP 90. Female | Lust bar 83, resists a little (x0.85). Likes human and passing bodies; dislikes rat bodies | Choice: 6 coin, or "spend time with her" (Lust -20, Mental +2), or walk away | Rut curse (50% chance), Mental -3. **No TF** (was stag x2 in v0.5) | **no** | | Hollow only through Mental loss (small) |
| **Skin-thief** (`thief`) | St. Angus / Back Fields ambush (weight 1; escape: Wit 7+; never while it already has your body, or with body theft disabled); event "Lights in the Field" (St. Angus, night). Hunt fight on whichever island it is wearing your old body | Body-theft doppel: Slip 22, Mimic 8 block, Wear Your Face 11 (+5 Mental drain). HP 86. Unsexed | Lust bar 60, normal resist. Likes passing bodies | Choice: squeeze it for a rumour (flag: tells you where it went), 10 coin, or walk away. In the hunt: take your body back | **Body swap**: you take its body, purse, Corruption and curses; it wears yours (see "Records" below). With theft disabled in Settings it takes 20 coin and Mental -5 instead. In the hunt it takes 10 coin and Mental -8 | **swap, not a TF** (kept) | | Overwrites the Original record while you wear its body. No ending by itself; its body can carry Corruption (starts at 10) |
| **Fog Wraith** (`wraith`) | Tsuzumi / Lantern Path ambush (weight 3; escape: Will 6+, or a Sea-glass Charm) | Spirit, mental pressure: Cold Grasp 18, Whisper 7 lust + 6 Mental drain, Choke 24. HP 70. Unsexed | Lust bar 65, resists lust (x0.5). No likes or dislikes | Mental +4 | Mental -8 | **no** | | **Hollow**: Mental -8 plus drain intents |

## Reading the table

- **Orientation:** the lust numbers above are before orientation. Against a sexed enemy (Bruiser, Scavenger: male; Imp, Fiend, Warden: female), lust dealt and taken is x1.2 if you are attracted to that sex and x0.8 if not (`ORIENT_MULT`). The thief and the wraith are unsexed, so neutral.
- **Curses on loss** (v0.6, rare on purpose): only Imp (always, Demon's Brand), Fiend (50%, Sensitive Spot) and Warden (50%, Rut). Enemy attacks no longer shuffle curse cards into your deck.
- **Records:** Corruption 80+ overwrites the Original record permanently; wearing the thief's body does too, until you swap back. Neither is an ending.
- **Bad ends:** only two exist: Corruption 100 (`fallen`) and Mental 0 (`hollow`). Only the two demons (and the Imp's "Feed" choice and the Perryn demon's-agent event) raise Corruption.
- **Mid-fight Mental** cannot drop below 10 from enemy drain (`COMBAT_MENTAL_FLOOR`), so Hollow can only be reached by a scene effect after the fight, not during it.

## Summary of the proposed defaults

| TF on loss (proposed) | Enemies |
|---|---|
| Yes | Imp (demon x2), Fiend (demon x1) |
| Body swap (not a TF) | Skin-thief |
| No | Bruiser, Scavenger, Warden, Wraith |

Changed from v0.5 by this proposal: the Scavenger (was rat x1) and the Warden (was stag x2) no longer transform you; the Fiend now does (demon x1). Say the word and any of them flips back.
