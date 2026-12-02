# Player body tags

## The rule

Every detail about the player's current body must come from a tag or sit inside an `[if ...]` check. Do not hardcode colour, species, paws or hands, hooves or feet, fur, scales or feathers, breasts, genitals, a tail, claws, horns, wings, or size words: they go wrong the moment the body has changed.

Exception: a forced-form scene (the player is locked in a named body, such as Trixie's goblin) may hardcode only the traits that form always has. Anything the form can still vary — sex, cup, height, clothes — still uses a tag or `[if]`.

Before you show a new scene, run `node scripts/lint_body.js`. It scans scene and event prose and prints `file:line: word` for hardcoded player-body words outside a tag or `[if]`. A trailing `// lint-ok` on the source line suppresses every hit on that line; `// lint-ok: cock, green` suppresses only those words.

The full tag language is in [FORMATS.md](FORMATS.md) and [content/README.md](../content/README.md). This page is the body subset. The body model behind these tags (organs, multiple cocks / breast rows, variants, goals, the NPC versions) is [BODY_SYSTEM.md](BODY_SYSTEM.md).

## Substitutions (the player's body)

Identity: `[name]` `[truename]` `[he]` `[him]` `[his]` `[hers]` `[himself]` (capitalise: `[He]`).

Form: `[height]` (a size WORD: tiny to giant) `[size]` `[npcsize]` (the scene NPC's category) `[race]` `[build]`.

**Prose never shows a body number.** No inches, no cup-band, no "6 foot". Use the words below; numbers live on the character sheet only. `[cocklen]` `[cockgirth]` `[flare]` `[balls]` are old names that now print words too.

Chest, rear, belly: `[cup]` `[bustadj]` `[assadj]` `[bellyadj]` `[hipsadj]`.

Cock (the primary one): `[cock]` (its type name) `[cocks]` (all of them: "two equine cocks") `[cockcount]` `[cockadj]` (length word) `[girthadj]` (thickness word) `[ballsadj]` `[ballobj]` `[cockcolor]`. Pussy: `[pussy]` (its type name). `[gender]` (male / female / herm / neuter). `[rowcount]` (breast rows). `[balls]` ("heavy balls", empty if none) `[ballcount]`. Presentation: `[presentation]` (masculine / androgynous / feminine) `[presentationadj]` (seven words, strongly masculine .. strongly feminine), from the femininity score -100..+100.

**Balls rule: balls are always mentioned when they exist.** Wrap any ball mention in `[if balls]...[/if]` (`describeBody` adds its own balls line when your cock text has none).

Holes: `[vdepth]` (depth word) `[vloose]` (pussy looseness) `[aloose]` (rear looseness) `[mouthadj]` (mouth capacity word).

Colours: `[skincolor]` `[furcolor]` `[haircolor]` `[eyecolor]` `[cockcolor]` (fx `color`, conds `color`/`notColor`; see docs/BODY_SYSTEM.md).

Part nouns (whatever part is equipped): `[face]` `[covering]` `[hands]` `[legs]` `[feet]` `[tail]` `[wings]` `[horns]` `[sex]` (primary genital noun) `[chest]` `[ass]`; singular `[hand]` `[foot]` (`[feet]` is the part's `feet` field, else from its flags: paws, hooves, talons, default "feet"). Variety: any part noun + `:adj` or `:word` (`[covering:adj]` `[covering:word]` `[face:adj]` `[face:word]` `[hand:adj]`): a flag-driven adjective or short phrase, never empty, locked per render; use sparingly and keep `[covering]` where a sentence needs the plain noun. `[sound]`: a climax noise from your dominant species. Details: [BODY_SYSTEM.md](BODY_SYSTEM.md) section 15.

The scene NPC: the same words with `npc` in front read THEIR body: `[npccock]` `[npccockadj]` `[npccup]` `[npcbuild]` `[npcgender]` ...; `[if npctag:cock]` / `[if npctag:<npc>:herm]`.

## Conditions

`[if cond]...[/if]`, with optional `[else]` and `[if !cond]`. Any part or body tag works as `cond`. The usual body ones:

- Sex and genitals: `[if cock]` `[if pussy]` `[if balls]` `[if male]` (cock only) `[if female]` (pussy only) `[if herm]` `[if neuter]` `[if masc]` `[if femme]` `[if andro]` (what the body reads as) `[if fem:gte:25]` `[if fem:lt:-20]` (the score) `[if swelling]` (ball swell running) `[if multicock]` `[if multirow]` `[if breasts]` `[if flat]`
- Appendages: `[if tailed]` `[if winged]` `[if horns]` / `[if horned]` `[if clawed]` `[if hooved]`
- Covering: `[if furred]` `[if scaled]` `[if feathered]`
- Size category: `[if size:large]` (exact) `[if sizegte:large]` `[if sizelte:small]` (yours); `[if npcsize:small]`; `[if bigger_than_npc]` `[if smaller_than_npc]` `[if same_size_npc]` `[if much_bigger_than_npc]` `[if much_smaller_than_npc]` (also `:<npc>`). Categories: tiny small average large huge giant.
- Capacity (holes: `vag` `ass` `mouth`): `[if fits:ass]` (the scene NPC's insertion fits you) `[if fitsstretch:ass]` (fits if stretched) `[if toobig:ass]` (blocked unless the scene stretches) and `npcfits:` `npcfitsstretch:` `npctoobig:` for YOUR insertion into THEIR hole; name the NPC as `[if fits:rughar:ass]`. `[if gaped:ass]` `[if gaped:vag]`: visibly stretched out right now.
- Sea forms (Phase C): `[if seal]` `[if eel]` `[if walrus]` (species tags), `[if aquatic]`, `[if slow]` (seal and walrus legs: heavy on land), `[if fat]`, `[if slick]`, `[if tusked]`, `[if flippered]`, `[if whiskered]`, `[if thicktail]`.
- Size and shape: `[if tiny] `[if small]` `[if large]` `[if taur]` `[if slow]` `[if fat]` `[if bigcock]` `[if tinycock]` `[if bigbust]` `[if bigass]`
- Species: `[if species:goblin]` (the species most of the body is) or `[if goblin]` (any goblin part). Ids: `human`, `goblin`, `fennec`, `gnoll`, `otter`, `rat`, `pig`, `stag`, `bull`, `corvid`, `demon`.
- Clothes: `[if naked]` `[if topless]` `[if bare_below]`
- Lasting effects and worn gear (tags only while they apply): `[if musky]` `[if honest]` `[if sensitive]` `[if drained]` `[if lactating]` `[if swollen]` `[if brooding]` `[if branded]` `[if crown_owned]` `[if chaste]` `[if collared]` `[if earringed]`; `[if blocked:relieve]` / `[if blocked:cock]` / `[if blocked:pussy]` (a chastity device or curse shuts that act off). A scene with sex should offer a branch or fallback when `blocked:cock` / `blocked:pussy`.
- Derived and traits: `[if passing]` `[if mixed]` `[if monstrous]` `[if supernatural]` `[if corrupt]` `[if stank]` `[if inheat]` `[if bred]`

Write `[if pussy]...[else]...[/if]`, not a bare "your pussy". A tag in the same phrase is not a substitute for the check: `[cup] cup tits` still needs `[if breasts]` if the body might be flat.

## Paste this to a drafting model

```
You are writing second-person scene prose for Formshift, a transformation game. The player's body can change at any time.

Rule: every detail about the player's body must come from a tag or sit inside an [if] check. Do not hardcode colour, species, paws or hands, hooves, fur, scales, feathers, breasts, genitals, a tail, claws, horns, wings, or size words. Do not invent tags.

Forced-form exception: if the scene is locked to one named body, you may hardcode only traits that form always has. Anything that form can still vary (sex, cup, height, clothes) still uses a tag or [if].

Substitutions (words only, NEVER numbers or inches): [name] [truename] [he] [him] [his] [hers] [himself] (capitalise: [He]); [height] and [size] (a size word), [npcsize], [race] [build]; [cup] [bustadj] [assadj] [bellyadj] [hipsadj]; [cockadj] [girthadj] [ballsadj] [ballobj] [cockcolor]; [vdepth] [vloose] [aloose] [mouthadj]; [skincolor] [furcolor]; part nouns [face] [covering] [hands] [hand] [foot] [feet] [legs] [tail] [wings] [horns] [sex] [chest] [ass], with optional :adj / :word for variety ([covering:adj] [face:word]); [sound] (a climax noise).

Conditions, as [if cond]...[/if] with optional [else] and [if !cond]: [if cock] [if pussy] [if male] [if female] [if breasts] [if flat]; [if tailed] [if winged] [if horns] [if horned] [if clawed] [if hooved]; [if furred] [if scaled] [if feathered]; [if size:large] [if sizegte:large] [if sizelte:small] [if bigger_than_npc] [if smaller_than_npc] [if fits:ass] [if toobig:ass] [if fitsstretch:ass] [if npcfits:vag] [if npctoobig:ass] [if gaped:ass] [if tiny] [if small] [if large] [if taur] [if slow] [if fat] [if bigcock] [if tinycock] [if bigbust] [if bigass]; [if species:goblin] or [if goblin] (ids: human goblin fennec gnoll otter rat pig stag bull corvid demon); [if naked] [if topless] [if bare_below]; lasting-effect tags [if musky] [if honest] [if sensitive] [if lactating] [if swollen] [if brooding] [if branded] [if crown_owned] [if chaste] [if collared]; [if blocked:relieve] [if blocked:cock] [if blocked:pussy]; [if passing] [if mixed] [if monstrous] [if supernatural] [if corrupt] [if stank] [if inheat] [if bred].

Variety: [pick]one[|]or the other[/pick]. Capacity: a scene where something goes in the player (or the player goes in someone) must check `fits` / `toobig` and give a fallback; use stretch only where the scene is meant to stretch. Do not name the player "Trixie" or any other body's name; use [name]. Do not assume clothes, a huge cock, or pants on a foe.
```
