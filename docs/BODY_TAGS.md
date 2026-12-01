# Player body tags

## The rule

Every detail about the player's current body must come from a tag or sit inside an `[if ...]` check. Do not hardcode colour, species, paws or hands, hooves or feet, fur, scales or feathers, breasts, genitals, a tail, claws, horns, wings, or size words: they go wrong the moment the body has changed.

Exception: a forced-form scene (the player is locked in a named body, such as Trixie's goblin) may hardcode only the traits that form always has. Anything the form can still vary — sex, cup, height, clothes — still uses a tag or `[if]`.

Before you show a new scene, run `node scripts/lint_body.js`. It scans scene and event prose and prints `file:line: word` for hardcoded player-body words outside a tag or `[if]`. A trailing `// lint-ok` on the source line suppresses every hit on that line; `// lint-ok: cock, green` suppresses only those words.

The full tag language is in [FORMATS.md](FORMATS.md) and [content/README.md](../content/README.md). This page is the body subset.

## Substitutions (the player's body)

Identity: `[name]` `[truename]` `[he]` `[him]` `[his]` `[hers]` `[himself]` (capitalise: `[He]`).

Form: `[height]` `[race]` `[build]`.

Chest and rear: `[cup]` `[bustadj]` `[assadj]`.

Cock: `[cocklen]` `[cockadj]` `[cockgirth]` `[flare]` `[balls]` `[ballsadj]` `[ballobj]` `[cockcolor]`.

Pussy: `[vdepth]` `[vloose]`.

Covering: `[skincolor]` `[furcolor]`.

Part nouns (whatever part is equipped): `[face]` `[covering]` `[hands]` `[legs]` `[tail]` `[wings]` `[horns]` `[sex]` `[chest]` `[ass]`.

## Conditions

`[if cond]...[/if]`, with optional `[else]` and `[if !cond]`. Any part or body tag works as `cond`. The usual body ones:

- Sex and genitals: `[if cock]` `[if pussy]` `[if male]` `[if female]` `[if breasts]` `[if flat]`
- Appendages: `[if tailed]` `[if winged]` `[if horns]` / `[if horned]` `[if clawed]` `[if hooved]`
- Covering: `[if furred]` `[if scaled]` `[if feathered]`
- Size and shape: `[if tiny]` `[if small]` `[if large]` `[if taur]` `[if slow]` `[if fat]` `[if bigcock]` `[if tinycock]` `[if bigbust]` `[if bigass]`
- Species: `[if species:goblin]` (the species most of the body is) or `[if goblin]` (any goblin part). Ids: `human`, `goblin`, `fennec`, `gnoll`, `otter`, `rat`, `pig`, `stag`, `bull`, `corvid`, `demon`.
- Clothes: `[if naked]` `[if topless]` `[if bare_below]`
- Derived and traits: `[if passing]` `[if mixed]` `[if monstrous]` `[if supernatural]` `[if corrupt]` `[if stank]` `[if inheat]` `[if bred]`

Write `[if pussy]...[else]...[/if]`, not a bare "your pussy". A tag in the same phrase is not a substitute for the check: `[cup] cup tits` still needs `[if breasts]` if the body might be flat.

## Paste this to a drafting model

```
You are writing second-person scene prose for Formshift, a transformation game. The player's body can change at any time.

Rule: every detail about the player's body must come from a tag or sit inside an [if] check. Do not hardcode colour, species, paws or hands, hooves, fur, scales, feathers, breasts, genitals, a tail, claws, horns, wings, or size words. Do not invent tags.

Forced-form exception: if the scene is locked to one named body, you may hardcode only traits that form always has. Anything that form can still vary (sex, cup, height, clothes) still uses a tag or [if].

Substitutions: [name] [truename] [he] [him] [his] [hers] [himself] (capitalise: [He]); [height] [race] [build]; [cup] [bustadj] [assadj]; [cocklen] [cockadj] [cockgirth] [flare] [balls] [ballsadj] [ballobj] [cockcolor]; [vdepth] [vloose]; [skincolor] [furcolor]; part nouns [face] [covering] [hands] [legs] [tail] [wings] [horns] [sex] [chest] [ass].

Conditions, as [if cond]...[/if] with optional [else] and [if !cond]: [if cock] [if pussy] [if male] [if female] [if breasts] [if flat]; [if tailed] [if winged] [if horns] [if horned] [if clawed] [if hooved]; [if furred] [if scaled] [if feathered]; [if tiny] [if small] [if large] [if taur] [if slow] [if fat] [if bigcock] [if tinycock] [if bigbust] [if bigass]; [if species:goblin] or [if goblin] (ids: human goblin fennec gnoll otter rat pig stag bull corvid demon); [if naked] [if topless] [if bare_below]; [if passing] [if mixed] [if monstrous] [if supernatural] [if corrupt] [if stank] [if inheat] [if bred].

Variety: [pick]one[|]or the other[/pick]. Do not name the player "Trixie" or any other body's name; use [name]. Do not assume clothes, a huge cock, or pants on a foe.
```
