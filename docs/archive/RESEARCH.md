# Formshift Research Reference

Archived design research (13 Nov 2026). Not needed for daily writing. Live queue: [WRITER_MAP.md](../WRITER_MAP.md).

**Compiled:** 13 November 2026 (Europe/London)  
**Scope:** Design and code references for Formshift, an adult, kink-friendly, single-file HTML/JS transformation game. Occult-industrial setting; divide between logical human society and chaotic supernatural forces; part-based bodies including taur; full body-swap/theft; simplified card combat where Corruption and Lust unlock sexual cards; form affects exploration and social play; data-driven, fixed mechanics, no runtime LLM.

This document does **not** change any game files. It is a design and source map for later iteration on `formshift_prototype.html`.

**How to use these sources:** treat them as mechanical and architectural references. Do not copy copyrighted scene prose, art, or assets into Formshift. Fenoxo's games, Flexible Survival content, Lilith's Throne, and the other titles below remain the property of their authors.

**Link policy:** every URL below was requested on 13 November 2026. HTTP 404s were dropped. A short verification appendix lists blocked or down hosts that were mentioned in secondary sources but could not be read from this environment.

---

## 1. Flexible Survival (Nuku Valente; Inform 7)

Flexible Survival (FS) is the closest ancestor for Formshift's part-based infection model, content contribution format, and "your body is the save data" philosophy. It is an adult Inform 7 text game by **Nuku Valente**, actively maintained.

The GitHub path `Nuku-Valente/Flexible-Survival` **does not exist** (404). The official repository is [`Nuku/Flexible-Survival`](https://github.com/Nuku/Flexible-Survival). The author's own content lives in a folder named [`Nuku Valente/`](https://github.com/Nuku/Flexible-Survival/tree/master/Nuku%20Valente) inside that repo.

### Official sites and play

- Game and portal: [https://www.flexiblesurvival.com/](https://www.flexiblesurvival.com/)
- In-browser single-player: [https://flexiblesurvival.com/resources/sp/play.html](https://flexiblesurvival.com/resources/sp/play.html)
- Single-player notes: [https://blog.flexiblesurvival.com/p/flexible-survival-singleplayer.html](https://blog.flexiblesurvival.com/p/flexible-survival-singleplayer.html)
- Wiki home: [https://wiki.flexiblesurvival.com/](https://wiki.flexiblesurvival.com/)

### Source and contribution format

- Official source (Inform 7 extensions + story): [https://github.com/Nuku/Flexible-Survival](https://github.com/Nuku/Flexible-Survival)
- Contributor setup (fork, Inform 7, VS Code, PR): [https://github.com/Nuku/Flexible-Survival/blob/master/CONTRIBUTING.md](https://github.com/Nuku/Flexible-Survival/blob/master/CONTRIBUTING.md)
- Writing and data-entry guide (the most useful FS document for Formshift): [https://github.com/Nuku/Flexible-Survival/blob/master/WRITING%20GUIDE.md](https://github.com/Nuku/Flexible-Survival/blob/master/WRITING%20GUIDE.md)
- Wiki: adding infections and scene code: [https://wiki.flexiblesurvival.com/w/Coding_Additions](https://wiki.flexiblesurvival.com/w/Coding_Additions)
- Wiki: Monster Maker, including taur/serpentine description rules: [https://wiki.flexiblesurvival.com/w/Monster_Maker](https://wiki.flexiblesurvival.com/w/Monster_Maker)

Content is data-driven. A new strain is an Inform 7 table row (plus victory/loss scene text) with a fixed field list: combat numbers, face/body/skin/tail/cock *description strings*, gender targets, libido, loot, and flags. The Writing Guide is explicit that `FaceName` / `BodyName` / etc. are for **comparisons**, while `face` / `body` / `skin` / `tail` / `Cock of Player` are the strings that actually appear in prose. Scene authors are warned not to dump raw infection names into narration.

Cross-version character transfer exists as `saveword` / Trixie import, documented under [Overall Gameplay](https://wiki.flexiblesurvival.com/w/Overall_Gameplay). That is FS's answer to "the game updates weekly and saves must survive."

### Infection and body-part system

Primary references:

- [https://wiki.flexiblesurvival.com/w/Infections](https://wiki.flexiblesurvival.com/w/Infections)
- [https://wiki.flexiblesurvival.com/w/Infection_and_You](https://wiki.flexiblesurvival.com/w/Infection_and_You)
- [https://wiki.flexiblesurvival.com/w/Overall_Gameplay](https://wiki.flexiblesurvival.com/w/Overall_Gameplay) (Infection section)
- [https://wiki.flexiblesurvival.com/w/Coding_Additions](https://wiki.flexiblesurvival.com/w/Coding_Additions)

The player has **five independently infected slots**:

1. Face (head)
2. Body
3. Skin
4. Ass / Tail
5. Groin / Genitals (`CockName` in code)

A new infection usually hits one random unconverted slot of the same strain until the form is complete; gender and breast/genital *sizes* can keep shifting after all five slots match. Players can check mix with `+mut`. A "pure" body is all five slots on the same strain. Strains are also grouped into comparison lists (`FelineList`, `CanineList`, `EquineList`, `TaurList`, `knotlist`, `LatexList`, and so on) so scenes can test *kind* rather than a single name.

Each slot stores both a **strain id** and a **description fragment**. The look screen concatenates those fragments. New infection produces a transformation beat, then the stored personal description updates. Feats such as Resistant / Mutable / Microwaved change random-infection odds; scripted infections often ignore those feats.

**Design takeaway for Formshift:** a form is not one enum. It is a bundle of part records. Social checks and deck construction should be able to ask "is the body taur?" or "is the face human?" independently.

### Libido and Humanity

From [Overall Gameplay](https://wiki.flexiblesurvival.com/w/Overall_Gameplay) and the Writing Guide:

- **Libido** is arousal / sexual drive (0–100). High values can force or alter sexual choices. Infection rows have a `libido entry` that slowly *pulls* player libido toward the strain's target (if current libido is below it, it rises by roughly a third of the gap). This is a soft attractor, not an instant set.
- **Humanity** is identity and sanity. At 0 the player succumbs to infection and the run ends. The journal is a limited, inventory-gated way to write and recover humanity.
- These are separate from HP, hunger/thirst, and morale. Losing a fight does not automatically zero humanity; succumbing is a distinct failure track.

Formshift already has Mental, Lust, and Corruption as separate numbers. FS is a strong argument for keeping **identity/sanity (Mental)** out of both Lust and Corruption, and for giving Mental visible sinks and recoveries (journal-like rituals, human-district rest, supernatural exposure).

### Taur, feral, and vore handling

- Taur is a **body-plan flag**, not just a species. Strains can be listed in `TaurList`. [Monster Maker](https://wiki.flexiblesurvival.com/w/Monster_Maker) documents the important description rule: for taur or serpentine forms, the *entire lower torso* is written into the ass/tail slot, and legs are suppressed (`Legless`) when that slot is present. If the player only has the taur ass of a strain, they show a tauric lower body; if they don't, they keep bipedal legs. This is how mixed bodies stay coherent instead of growing a horse butt *and* human legs.
- Feral content is first-class and filterable. See [Ferals](https://wiki.flexiblesurvival.com/w/Ferals) and [Feral Mode](https://wiki.flexiblesurvival.com/w/Feral_Mode) (a mode that also grants a power bonus).
- Vore is opt-in (`Vore Predator` feat) and many strains are excluded. The exclusion lists live in [`Core Mechanics/Alt Vore.i7x`](https://github.com/Nuku/Flexible-Survival/blob/master/Core%20Mechanics/Alt%20Vore.i7x) (`VoreExclusion`, `HardVoreExclusion`, plus non-flesh "hard vore" exclusions such as latex/goo/clockwork). Unique named enemies can also be disqualified via `enemy type entry`.

FS also ships start-of-run **ban/ward flags** (Furry, Guy, Girl, Hermaphrodite, Humorous, Hellspawn, and others). Banning removes large slices of content; warding mainly suppresses random encounters. This is the right shape for Formshift kink filters: applied up front, respected by the encounter table, documented so players know what they are turning off.

---

## 2. Fenoxo games: CoC, CoC2, and TiTS

Fenoxo's games are the standard for (a) a dedicated Appearance screen that turns a part graph into prose, (b) corruption as a moral/hedonic track, and (c) lust as a combat resource. Official site: [https://www.fenoxo.com/](https://www.fenoxo.com/). Forums: [https://forum.fenoxo.com/](https://forum.fenoxo.com/). Useful writing threads: [Writing Style Guide](https://forum.fenoxo.com/threads/writing-style-guide.5318/) and [How to submit (and write!) content](https://forum.fenoxo.com/threads/how-to-submit-and-write-content.94/). Early combat-design discussion: [Lust effects in combat](https://forum.fenoxo.com/threads/lust-effects-in-combat.745/).

### 2.1 Corruption of Champions (CoC 1) — official source

- Official ActionScript source (last official push 2013): [https://github.com/Fenoxo/Source](https://github.com/Fenoxo/Source)
- Appearance screen: [`appearance.as`](https://raw.githubusercontent.com/Fenoxo/Source/master/appearance.as)
- Shared descriptors (size adjectives, genital nouns): [`descriptors.as`](https://raw.githubusercontent.com/Fenoxo/Source/master/descriptors.as)
- Combat, including lust: [`combat.as`](https://raw.githubusercontent.com/Fenoxo/Source/master/combat.as)
- Community wiki: [https://wiki.smutosaur.us/CoC/Main_Page](https://wiki.smutosaur.us/CoC/Main_Page)
- Stats and dual win conditions: [https://wiki.smutosaur.us/CoC/Stats](https://wiki.smutosaur.us/CoC/Stats)
- Combat damage: [https://wiki.smutosaur.us/CoC/Combat_Damage](https://wiki.smutosaur.us/CoC/Combat_Damage)

CoC 1's body model is a `Creature` with scalar ratings (femininity, tone, thickness, tallness, hip/butt/breast ratings) plus typed parts (face, ears, horns, lower body, tail, wings, skin, one or more cocks, vagina, etc.). Race is a **score**, not a single field: many part types add points toward "cat", "demon", "taur", and so on, and the appearance screen opens with height + sex + computed race.

The Appearance button does not print a checklist of integers. As the [Stats wiki](https://wiki.smutosaur.us/CoC/Stats) notes, most values become *phrases*, and the same phrase often covers a range, so the player cannot always reverse-engineer the exact number. That is a feature: the screen should read like a character sheet written by a narrator.

**Lust combat (CoC 1, the model Formshift should steal):** HP and Lust are parallel bars. **0 HP or 100 Lust is defeat.** Tease skill, libido, and sensitivity raise lust damage dealt and received (libido is explicitly a double-edged stat). Some enemies are lust-immune or highly resistant. Defeat usually means a scene, a gem loss, and time skip; *some* defeats are unique or are bad ends, but most are not. That last point matters: if every loss is a game-over TF, players stop taking fights.

Corruption in CoC 1 is a visible 0–100 track that gates encounters, dialogue, and endings. It is dangerous and tempting, not an XP reward.

### 2.2 Open CoC mods and code structure

The official 2013 tree is useful but pre-refactor. Later mods split "a pile of fields on Creature" into real part classes and a text parser. These are the best places to *read code*.

**Kitteh6660 Unofficially Expanded / Revamp** (most readable ActionScript structure, still updated as of 2024):

- Repo: [https://github.com/Kitteh6660/Corruption-of-Champions-Mod](https://github.com/Kitteh6660/Corruption-of-Champions-Mod)
- [`Creature.as`](https://github.com/Kitteh6660/Corruption-of-Champions-Mod/blob/master/classes/classes/Creature.as) — shared player/monster body and combat state
- [`PlayerAppearance.as`](https://github.com/Kitteh6660/Corruption-of-Champions-Mod/blob/master/classes/classes/PlayerAppearance.as) — the Appearance screen (start here)
- [`Appearance.as`](https://github.com/Kitteh6660/Corruption-of-Champions-Mod/blob/master/classes/classes/Appearance.as) — helpers and adjectives
- Body-part classes: [https://github.com/Kitteh6660/Corruption-of-Champions-Mod/tree/master/classes/classes/BodyParts](https://github.com/Kitteh6660/Corruption-of-Champions-Mod/tree/master/classes/classes/BodyParts) (`LowerBody`, `Skin`, `Face`, `Tail`, `Wings`, … plus `BaseBodyPart`)
- Genital objects: `Cock.as`, `Vagina.as`, `Ass.as`, `BreastRow.as`
- Text parser: [https://github.com/Kitteh6660/Corruption-of-Champions-Mod/tree/master/classes/classes/Parser](https://github.com/Kitteh6660/Corruption-of-Champions-Mod/tree/master/classes/classes/Parser) (`Parser.as`, `singleArgLookups.as`, `conditionalConverters.as`)
- Save versioning hooks: [`Saves.as`](https://github.com/Kitteh6660/Corruption-of-Champions-Mod/blob/master/classes/classes/Saves.as), `SaveAwareInterface.as`

`PlayerAppearance.as` is a masterclass in mixed-body prose. It walks the body in a fixed order (race and height, then head, skin, *then a special case for taur lower bodies*, then hips only if the PC is not a taur, then chest, then genitals). Taur is a branch that *replaces* the hip/leg paragraph rather than stacking with it. Conditional sentences use parser tags such as `[tallness]`, `[race]`, `[skinFurScales]`, `[hips]`.

The parser is the other half of the system: scene text is written with placeholders (`[he]`, `[cock]`, part adjectives) so one scene serves many bodies. Formshift should grow a small tag language rather than concatenating `"You have a " + part.name` in every card and scene.

**Endless Journey** (archived, 2019): [https://github.com/Oxdeception/Corruption-of-Champions](https://github.com/Oxdeception/Corruption-of-Champions). Historical CoC fork; not a living reference.

**CoC /hgg/ Edition (HGG):** a large later fork / Haxe port. The community wiki is [https://cochgg.miraheze.org/wiki/Main_Page](https://cochgg.miraheze.org/wiki/Main_Page). That wiki itself lists source as `https://gitgud.io/Oxdeception/cocanon-mod-haxe` (this environment received HTTP 403 from gitgud.io, so the repo was not fetched here) and also warns that the mod and some offsite links may contain **prohibited sexual content involving minors**. Do **not** use HGG as a reference build, and do not pull content or assets from it. Prefer Fenoxo/Source and Kitteh6660 for code structure.

Mod-hub discussion on the official forums: [https://forum.fenoxo.com/threads/coc-mod-hub-server.17078/](https://forum.fenoxo.com/threads/coc-mod-hub-server.17078/).

### 2.3 Corruption of Champions II

CoC2 is closed source. There is no official public game repo. Use the wiki, the official parser playground, and design notes — not unofficial dump sites.

- Appearance overview (type + tags model, top-to-bottom look screen): [https://wiki.smutosaur.us/CoC2/Appearance](https://wiki.smutosaur.us/CoC2/Appearance)
- Body / size ratings: [https://wiki.smutosaur.us/CoC2/Body](https://wiki.smutosaur.us/CoC2/Body)
- Corruption (excellent design document, written in designer voice): [https://wiki.smutosaur.us/CoC2/Corruption](https://wiki.smutosaur.us/CoC2/Corruption)
- Combat and taxonomy: [https://wiki.smutosaur.us/CoC2/Combat_Mechanics](https://wiki.smutosaur.us/CoC2/Combat_Mechanics)
- Stats, including the post-0.5.0 removal of Resolve: [https://wiki.smutosaur.us/CoC2/Stats](https://wiki.smutosaur.us/CoC2/Stats)
- Official in-browser parser tester (tag list and live preview): [https://fenoxo.com/play/CoC2/release/parser.html](https://fenoxo.com/play/CoC2/release/parser.html)

**Body model.** CoC2 cleaned CoC 1's "one type enum per part" into **Type + Tags**. A part has a single type (Equine legs, Demonic tail) and zero or more tags (Furred, Digitigrade, Prehensile, Hipped wings, and so on). Tags compose; types do not. The Appearance screen is six prose paragraphs in a stable order (race/height/gear; face/eyes/hair/tongue/horns; body/wings/arms/hips/butt/tail/legs; chest; genitals; anus). Femininity, tone, and thickness feed adjectives, and the player can override gender presentation instead of leaving it on Auto.

**Corruption.** This is the cleanest published statement of the rule Formshift has already locked in. From the [Corruption page](https://wiki.smutosaur.us/CoC2/Corruption):

- Corruption is 0–100 in brackets: Pure 0–24, Tainted 25–74, Corrupted 75–99, Demonic 100.
- It is **not** HP, **not** libido, and **not** alignment. "Pure is not necessarily good; corrupted is not necessarily evil."
- It rises from specific acts: demonic fluids, coercive sex, being overwhelmed, chosen hedonism. It falls from specific kindness, meditation, and cleansing. Gains are more common than losses; high corruption makes return harder but is not a hard lock (except true demonic bad ends).
- It gates dialogue, items, influence over NPCs, and vulnerability to demons. At 100, *some* scenes with highly corrupt beings can become bad ends.
- Libido still exists as a separate drive/stamina stat; corruption only makes libido *rise faster*.

This is the model to copy: every corruption change should be attributable to a named action or a loss to a corruptive enemy, with a listed magnitude and often a cap.

**Combat difference vs CoC 1.** CoC2 folded the old Resolve/lust-bar defeat into a unified HP pool. Tease / mental attacks still use Sexiness and Temptation versus Focus, but they damage HP. Enemy **taxonomy** (Beast, Demon, Plant, Ethereal, Undead, Construct, Fey, Humanoid) then applies tease/pheromone immunities — undead and constructs are typically unteasable. Formshift can keep CoC 1's clearer dual bar (better for "sex-as-combat" readability) while stealing CoC2's taxonomy and "Sense the enemy" information.

### 2.4 Trials in Tainted Space (TiTS)

TiTS is also closed source as a living product. There is **no official public Fenoxo repo**. Community snapshots of early ActionScript exist and are useful only as historical structure:

- [https://github.com/thetechnodragon/sourceTiTS](https://github.com/thetechnodragon/sourceTiTS) (2013–2014)
- Forks: [Terridan/Trials-in-Tainted-Space](https://github.com/Terridan/Trials-in-Tainted-Space), [Eliria/Trials-in-Tainted-Space](https://github.com/Eliria/Trials-in-Tainted-Space)

Treat those as unofficial, stale, and copyrighted. Prefer the wiki for mechanics.

- Appearance / part catalogue: [https://wiki.smutosaur.us/TiTS/Appearance](https://wiki.smutosaur.us/TiTS/Appearance)
- Ground combat, including lust as a win condition: [https://wiki.smutosaur.us/TiTS/Ground_Combat_Mechanics](https://wiki.smutosaur.us/TiTS/Ground_Combat_Mechanics)

**Body model.** Very granular: height, femininity (−100 to 100), tone, thickness, then typed parts (skin, face, hair, eyes, ears, tongue, horns, antennae, arms, legs *with count*, wings, tails including genitail, multiple independently typed penises, etc.). Leg count is a first-class field: more or less than two legs can lock the player out of many sex scenes and affect fleeing. That is exactly the "form impacts content" lever Formshift wants, including taur.

**Lust combat (TiTS, also steal this).** Two defeat tracks: HP and Lust. Shields and Energy sit beside them. Losing on lust vs a sexual opponent usually means a sex scene; vs a non-sexual opponent it means you are distracted and then beaten. Tease is split by **body region** (Ass, Chest, Crotch, Hips) plus special teases gated by anatomy (milk squirt, venom, and so on). Damage depends on Sexiness, tease skill (trained by use), and the enemy's **likes/dislikes**. Sense reveals those likes. Libido raises both tease output and lust gain. **Taint** is a hidden genetic-corruption stat that raises minimum libido — a cousin of Formshift Corruption, but not identical.

Pitfalls visible in TiTS: tease damage is capped; some enemies ignore teases; "Ice Cold" inverts the libido–tease relationship so low-libido builds are not strictly worse. Formshift should similarly prevent "always tease" from dominating every fight.

---

## 3. Other games, engines, and libraries

### 3.1 Lilith's Throne (open-source Java; strongest modern body/TF system)

- Public repo (default branch `dev`, still active in 2026): [https://github.com/Innoxia/liliths-throne-public](https://github.com/Innoxia/liliths-throne-public)
- Central body aggregate: [`Body.java`](https://github.com/Innoxia/liliths-throne-public/blob/dev/src/com/lilithsthrone/game/character/body/Body.java)
- Part classes under [`.../game/character/body/`](https://github.com/Innoxia/liliths-throne-public/tree/dev/src/com/lilithsthrone/game/character/body) (`Face`, `Torso`, `Arm`, `Leg`, `Wing`, `Tail`, `Penis`, `Vagina`, coverings, orifices, fluids, `LegConfigurationAffinity`, …)
- Race stages (HUMAN → PARTIAL → LESSER → GREATER, etc.): [`RaceStage.java`](https://github.com/Innoxia/liliths-throne-public/blob/dev/src/com/lilithsthrone/game/character/race/RaceStage.java)
- Text parser / UtilText: [`UtilText.java`](https://github.com/Innoxia/liliths-throne-public/blob/dev/src/com/lilithsthrone/game/dialogue/utils/UtilText.java)
- Dev blog: [https://lilithsthrone.blogspot.com/](https://lilithsthrone.blogspot.com/)

The community wiki at `tptiap.co.uk` (Races, Parser Command Reference, Race Modding Guide) was **returning HTTP 500** on 13 November 2026 and should not be relied on until it recovers. Official `lilithsthrone.com` currently shows a placeholder / "wiki down" page. Use the GitHub tree as the source of truth.

**Why it matters.** LT is the most complete open implementation of:

- A `Body` object that *owns* typed parts and `Covering` records (skin, fur, scales, makeup, orifice colours). Parts do not each invent their own colour system.
- **Race as a weighted function of parts.** Torso and face weigh more than ears/tail; genitals often weigh zero for race. Mixed parts produce a lesser morph; a consistent set produces a greater morph. Demons can disguise.
- **Leg configuration** (biped, taur, quadruped, tail-serpent, and affinities) as a body-plan layer on top of species.
- A scene parser with targets (`[npc.her]`, `[pc.cock]`, full-description commands) and bindable conditionals.
- Content/fetish settings that change which kinks spawn and which text is legal to generate.

If Formshift outgrows a five-slot FS model, LT is the next architectural stop: parts + coverings + a derived race label + a parser.

### 3.2 Dormaus Valley

BlueSquirrel's [Dormaus Valley](https://bluesquirrel.itch.io/dormaus-valley) is an 18+ furry HTML5 text adventure (originally a 2017 telnet MUD, later a single-player browser game, now hosted on itch, status "on hold"). It is frequently cited next to Flexible Survival for transformation-heavy, kink-forward exploration. The itch page is the official distribution. `dormausvalley.com` currently resolves to a **domain-for-sale** parking page and is not a game resource.

Dormaus is useful as a *player-experience* reference (species-changing events that rewrite how the world treats you; a community content pipeline) rather than as an open combat engine. There is no maintained official source repo worth depending on; do not treat unofficial GitHub mirrors as canonical.

### 3.3 Degrees of Lewdity (SugarCube)

- Wiki: [https://degreesoflewdity.miraheze.org/wiki/Main_Page](https://degreesoflewdity.miraheze.org/wiki/Main_Page)
- Useful links (official blog, contributor "Lexicon", GitGud repo citation): [https://degreesoflewdity.miraheze.org/wiki/Useful_Links](https://degreesoflewdity.miraheze.org/wiki/Useful_Links)
- Dev blog / builds: [https://vrelnir.blogspot.com/](https://vrelnir.blogspot.com/)

The wiki cites the official source as [https://gitgud.io/Vrelnir/degrees-of-lewdity](https://gitgud.io/Vrelnir/degrees-of-lewdity) (gitgud.io returned 403 to this environment; the URL is included because the verified wiki names it).

DoL is a Twine/SugarCube game with exceptionally thorough **content settings**, named-NPC relationship webs, and a trauma/arousal/beauty/physique stat cluster. Steal the settings UX and the habit of making "what content is on" a first-class save field. Combat is not a card system; do not steal the encounter math.

### 3.4 Free Cities

A text-only slave-management game, relevant for data-driven passages, mermaid/prosthetic/body flags, and a large community fork culture — not for Formshift's combat.

- Historical GitHub org repo [https://github.com/Free-Cities/Free-Cities](https://github.com/Free-Cities/Free-Cities) is **disabled by GitHub Staff** (page loads, but the repository itself is unavailable).
- A public mirror of the original: [https://gitlab.com/picadillojr/Free-Cities](https://gitlab.com/picadillojr/Free-Cities)
- The widely maintained community continuation is hosted on gitgud (`pregmodfan/fc-pregmod`); that host blocked automated fetches here (403). Prefer the GitLab mirror plus the project's own documentation if you need FC structure.

### 3.5 Trap Quest (Inform 7)

- Partially redacted official public source: [https://github.com/aika092/TrapQuest](https://github.com/aika092/TrapQuest)

Trap Quest is an adult roguelike IF about clothing, bondage, and forced TF. Useful for: tight item/body interaction, struggle loops, and how an Inform 7 roguelike stores wearables as mechanics. It is a different fantasy than Formshift (constraint vs exploration/identity) and the public tree is intentionally incomplete.

### 3.6 Card-combat references

Formshift is closer to a *narrative deckbuilder with a short fight* than to a twenty-hour roguelike, but the information-design lessons transfer directly.

**Slay the Spire — readable intents, perfect information**

- Anthony Giovannetti / Ars Technica War Stories (intent UX almost killed the game): [https://arstechnica.com/gaming/2019/05/video-slay-the-spire-is-a-friendly-game-of-death-but-it-was-hard-to-get-it-right/](https://arstechnica.com/gaming/2019/05/video-slay-the-spire-is-a-friendly-game-of-death-but-it-was-hard-to-get-it-right/)
- Accompanying video: [https://www.youtube.com/watch?v=r_BPJzNPF6M](https://www.youtube.com/watch?v=r_BPJzNPF6M)
- Design note on perfect information: [https://jeremiahgames.com/2019/03/04/perfect-information-the-killer-feature-of-slay-the-spire-and-into-the-breach/](https://jeremiahgames.com/2019/03/04/perfect-information-the-killer-feature-of-slay-the-spire-and-into-the-breach/)

StS started with hidden or verbose enemy plans and moved to compact, icon-based **intents that also show numbers**. Players can make a fair block-vs-kill decision. Formshift's early prototype showing a static "Intent: Attack" without telegraphing strength or a lust action is the pre-StS mistake. Put intent next to the enemy, and put **End Turn** next to the hand, not in a far-right column.

**Monster Train — board state and a distinct life resource**

- Dev Q&A on designing units from mechanics first: [https://www.digitallydownloaded.net/2020/02/developer-q-a-monster-train-a-deckbuilding-roguelike-with-a-hellish-theme.html](https://www.digitallydownloaded.net/2020/02/developer-q-a-monster-train-a-deckbuilding-roguelike-with-a-hellish-theme.html)
- Design overview (pyre as the real HP, floors as persistent board): [https://www.pcgamer.com/monster-train-is-a-deckbuilder-that-tries-to-do-it-all-and-actually-pulls-it-off/](https://www.pcgamer.com/monster-train-is-a-deckbuilder-that-tries-to-do-it-all-and-actually-pulls-it-off/)
- GDC postmortem listing: [https://www.gdcvault.com/play/1027281/Independent-Games-Summit-Monster-Train](https://www.gdcvault.com/play/1027281/Independent-Games-Summit-Monster-Train)

Useful idea: a second resource (the pyre; in Formshift, Lust or Mental) that enemies can threaten *around* your block, so "I full-blocked, I should be safe" is not always true.

**Inscryption and general deckbuilding**

- Inscryption's layered rules and readability: [https://www.gamedeveloper.com/marketing/-i-inscryption-s-i-journey-from-game-jam-joint-to-cult-classic](https://www.gamedeveloper.com/marketing/-i-inscryption-s-i-journey-from-game-jam-joint-to-cult-classic)
- Broader deckbuilding pitfalls (inevitable cards, variance, cognitive load): [https://www.gamedeveloper.com/design/designing-for-deck-building-in-video-games](https://www.gamedeveloper.com/design/designing-for-deck-building-in-video-games)

For Formshift: keep the deck small and derived from the current body; avoid a constructed 40-card pile. Every card in hand should be obviously playable or obviously held. Sexual cards should change the *shape* of a fight (lust pressure, discard, stolen turns), not just be "Strike, but pink."

### 3.7 Narrative engines (context, not a rewrite target)

Formshift is committed to a data-driven HTML/JS prototype with no runtime LLM. These engines are references for **conditional text and state**, not a request to port the game.

- Twine: [https://www.twinery.org/](https://www.twinery.org/)
- Twine story formats: [https://twinery.org/cookbook/introduction/story_formats.html](https://twinery.org/cookbook/introduction/story_formats.html)
- SugarCube v2 docs (variables, widgets, save API, `<<if>>`): [https://www.motoslave.net/sugarcube/2/docs/](https://www.motoslave.net/sugarcube/2/docs/)
- ink language: [https://www.inklestudios.com/ink/](https://www.inklestudios.com/ink/) and [https://github.com/inkle/ink](https://github.com/inkle/ink)
- ink JavaScript runtime (canonical, maintained): [https://github.com/y-lohse/inkjs](https://github.com/y-lohse/inkjs)
- Ren'Py: [https://www.renpy.org/](https://www.renpy.org/) and docs [https://www.renpy.org/doc/html/index.html](https://www.renpy.org/doc/html/index.html)

SugarCube and ink both solve "this paragraph changes with body tags" extremely well. For a single-file game, a *tiny* in-house parser (CoC-style substitutions + conditionals) is enough; pulling all of inkjs is optional later if scene text volume explodes.

### 3.8 JS libraries that fit a single-file game

- **Seeded PRNG:** [seedrandom](https://github.com/davidbau/seedrandom) (davidbau). Deterministic encounters, reproducible bug reports, and seeded description rolls. If even that is too heavy, a 15-line Mulberry32 is enough; the important part is *seeding and saving the seed*.
- **Tracery** (grammar-based procedural text): [https://github.com/galaxykate/tracery](https://github.com/galaxykate/tracery). Good for variation *inside* a tightly authored grammar ("#furColor# fur bristles along your #taurOrHuman# back"). Bad as a replacement for a hand-written look screen — unconstrained Tracery will list-dump and contradict itself.
- **Bracery** (Tracery-like, more features): [https://github.com/ihh/bracery](https://github.com/ihh/bracery).
- **inkjs**, above, if you want proper branching sequences stored as compiled JSON.

Keep the prototype dependency-free if possible; vendor a single small PRNG first.

---

## 4. Best-practice design notes and pitfalls

### 4.1 Procedural body description

Lessons from `PlayerAppearance.as`, FS's Writing Guide, CoC2's Type+Tags, and LT's `Body`/`UtilText`:

1. **Write a narrator, not a packing list.** "You are a 6'2\" wolf-taur. A scar crosses your muzzle. Your lower body is a compact grey-furred wolf, paws clicking on the factory grate" beats a bullet list of face=wolf, body=taur, skin=fur, tail=wolf.
2. **Walk the body in a stable order**, and *substitute* paragraphs for incompatible plans. Taur/naga/feral lower bodies replace the hip/leg block; they do not append to it. FS's "lower torso lives in the tail/ass slot, legs go legless" is the same rule.
3. **One noun per part, agreed in data.** Store `name`, `plural`, `adjective`, `determiner`, and a short clause — not just a display string. "Your jackal cock" and "your canine shaft" should come from the same part record, not two authors improvising.
4. **Pronouns and presentation are their own fields.** Do not derive `he/she/they` only from genitals. CoC2 lets the player set gender presentation; femininity then drives adjectives. Support they/them and custom pronouns early; it is cheaper now than after fifty scenes.
5. **Conditionals belong in the grammar, not in ad-hoc JS scattered across cards.** A micro-parser (`[he]`, `[legNoun]`, `[if taur]...[endif]`) keeps scene text readable and testable. Study CoC's `Parser` and LT's `UtilText`, or the official [CoC2 parser playground](https://fenoxo.com/play/CoC2/release/parser.html).
6. **Mixed-body coherence rules are data.** Examples: if `legConfiguration === "taur"`, hide humanoid legs and require a lower-torso description; if skin is scales, do not also narrate a full coat of fur unless a tagged mixed covering exists; if breast count is zero, skip the lactation clause. LT's covering-normalisation helpers exist because authors forget this.
7. **Vary sentence openings, not facts.** Tracery or a "one of" list (FS already uses `[one of]...[or]...[at random]`) can rotate adjectives. Do not randomly omit a limb. Seed the RNG so a saved game does not rewrite the look screen on every open unless you want live fidget (tails twitching) as an explicit feature.
8. **The look screen must be one click away at all times**, including in combat and dialogue. Fenoxo and FS both treat this as non-negotiable; if the player cannot see their body, form has no weight.

### 4.2 Transformation pacing and consent

- Prefer **part-by-part, telegraphed change** (FS infection; CoC TF items that tick one or two parts per use) over instant full-body swaps, except when the swap *is* the fantasy (theft, ritual, bad end).
- Separate **temporary**, **sticky**, and **permanent** TFs. Players forgive a night in a cursed harness more readily than an irreversible unsignposted change.
- **Agency valves:** resist feats, cleansing locations, bargains, and "lean into it" options. Corruption and TF should be things you *do* or *fail to prevent*, not weather.
- **Content filters at new-game and in the pause menu**, stored on the save: kink tags (feral, vore, body theft, non-con, watersports, etc.), intensity, and maybe a "fade to black / full text" toggle. FS ban/ward, DoL settings, and LT fetish settings all do this. Encounter tables and card pools must honour the flags or the toggle is a lie.
- Never use a filter-off tag as a surprise. If a scene needs a kink the player banned, skip or replace it.

### 4.3 Corruption as a choice-driven track

Follow CoC2's published rules, which already match Formshift's locked decisions:

- Corruption rises only from **listed player choices** or **losses to high-corruption enemies** (demons, filthy spirits, dirty rats — not street toughs, not victories, not "you have a lot of lust").
- Publish the sources and sinks. Hidden drip is how players feel cheated.
- Brackets with qualitative names (and social consequences in the industrial city) are more readable than a raw integer.
- Do not couple it to Lust. Lust may *unlock cards and scenes*; it must not increment Corruption.
- Provide sinks that cost something (time, access, pride, a human-district ritual) so staying low is a playstyle, not a default.

### 4.4 Lust combat balance pitfalls

- **Dual win conditions need enemy diversity.** If every enemy can be teased down, physical cards die. If no enemy can, sexual cards are flavour. Use taxonomy: some foes are shameless and fall quickly, some are aroused but won't stop, some (constructs, zealots, mindless beasts) ignore tease entirely.
- **Avoid lust-lock spirals.** If high Lust both adds weak sexual cards *and* makes you gain more Lust *and* delays your real kills, the player is trapped in a deck that cannot win. Mitigations: a reliable "focus / cold shower / grit" card that stays in the deck; diminishing returns on incoming lust; energy or hand-size costs on sexual cards; the option to spend a turn relieving lust at a price.
- **Tease should move Lust, not Corruption.** Region- or form-specific teases (TiTS ass/chest/crotch/hips) make different bodies play differently without needing twenty unique effects.
- **Intents must show the lust threat**, not only HP damage. Players cannot make fair End Turn decisions otherwise (StS lesson).
- **Libido / Sexiness as a double-edged stat** (CoC, TiTS) is healthier than a flat "more lust = more power" curve.
- Victory rewards should be loot, access, information, or relationship — not Corruption.

### 4.5 Bad ends

- Bad ends work when they are **authored, earned, and specific** (this demon, this body-thief, this failed ritual), not a generic "HP hit zero" dump.
- Foreshadow them. CoC2's "demonic danger zone" is fair because the player was told 100 is the cliff.
- Most losses should be *survivable setbacks* (time, loot, a sticky part-TF, a social consequence). If every alley fight can end the run, exploration dies.
- Body theft is a special case: it should feel like a hard but *continuable* crisis (you wake in their body, they walk off in yours) more often than a credits roll — unless the player has no recovery path left.
- Always allow a **scene skip / "continue from last safe room"** after a bad end; never trap the reader in unskippable text. Offer a gallery or journal entry so the writing is not wasted.

### 4.6 Data-driven pipelines and save versioning

- Store forms, parts, cards, enemies, locations, and scenes as data (JSON in the single file is fine). Code should interpret, not hard-code, each new wolf strain.
- Give every data record a stable `id`. Display names can change; ids cannot.
- Put `saveVersion` on the save blob from day one. On load, run a ordered list of migrations (`v1 → v2` add `mental`, `v2 → v3` split `form` into parts). CoC's `Saves.as` / `SaveAwareInterface` and FS's `saveword` exist because this was learned the hard way.
- Default missing fields. Never crash a week-old save because a new part key appeared.
- Seed the PRNG, store the seed and a turn counter, and you can replay a combat for debugging.

### 4.7 Modding friendliness

Even in one HTML file, structure as if a second author will add a form:

- One table for parts, one for forms (bundles + passives + base cards), one for cards, one for encounters.
- Tags (`human`, `industrial`, `taur`, `corruptive`) rather than unique snowflake flags wherever possible.
- Keep scene text out of engine code.
- A tiny content linter (missing pronoun forms, taur without lower-torso text, card effect id that the engine does not implement) will catch the class of bugs already visible in the v0.1 prototype (text that promises Draw or Block the engine never applies).

### 4.8 Accessibility and readability

- Dark industrial palette is fine; keep contrast high (see [WCAG 2.2 Quickref](https://www.w3.org/WAI/WCAG22/quickref/)). Gold-on-charcoal can fail at small sizes.
- User-scalable font size, comfortable line length for the log (60–80 characters), and `prefers-reduced-motion` for card hover animations.
- Full keyboard access: hand, End Turn, look screen, and dialogue choices.
- Do not present critical state only as colour (sexual cards need a label, not just a pink border).
- Content warnings before the first scene, and a always-visible "I need to stop" pause that does not lose the save.
- Screen-reader names on icons (intents, resources). The look screen should be real text, not a canvas doll only.

---

## 5. Recommendations for Formshift

Prioritized for the current prototype and the locked design (Lust/Corruption decoupling, part-based bodies, body theft, form-gated exploration, data-driven, no LLM). Highest leverage first.

1. **Make the body a part graph, and give it a Look screen.** Store face, skin, torso, legs/lower-plan (biped/taur/other), tail, and groins as records with type, tags, and description clauses. A single "Form: Taur" enum is not enough for mixed bodies or theft. The Look action should generate Fenoxo-style prose (stable paragraph order, taur lower body *replacing* legs) and be available from every mode. Study [`PlayerAppearance.as`](https://github.com/Kitteh6660/Corruption-of-Champions-Mod/blob/master/classes/classes/PlayerAppearance.as) and FS's five-slot descriptions.

2. **Implement Look with a tiny tag parser, not string concatenation.** Support pronouns, part nouns, and `[if taur]`. CoC2's [parser playground](https://fenoxo.com/play/CoC2/release/parser.html) and Kitteh's `Parser/` folder are the right scale. This is what makes later scenes and cards affordable.

3. **Keep Lust, Corruption, and Mental as three tracks with published rules.** Lust is the sex-combat resource and the thing Tease raises. Corruption moves only on listed choices or losses to corruptive enemies, with sinks in the human/logical districts. Mental (FS Humanity) is identity under supernatural pressure and should finally *do* something — dialogue failure, involuntary shift risk, journal-like recovery — without being a second lust meter.

4. **Treat lust as a real win/loss condition, with taxonomy.** Dual bars (CoC 1 / TiTS), not "enemy lust is a dead number." Some enemies fall to seduction, some become more dangerous when aroused, some are immune (constructs, certain zealots). Sense or a clear intent tells the player which. Tease cards should be region- or form-aware so an osprey and a wolf-taur do not share one pink Strike.

5. **Kill lust-lock and dominant-strategy traps on paper before adding more sex cards.** Guarantee a non-sexual way to spend a turn productively; cap incoming lust; do not simultaneously flood the deck with weak sex cards and raise lust gain. Libido/sexiness should be double-edged. End Turn sits under the hand; enemy intent (HP and lust) sits with the enemy.

6. **Make body-swap/theft a full bidirectional exchange of the creature record.** Everything: parts, tags, HP, lust, corruption, mental, deck seed, pronouns, name-as-appeared. The thief walks away in the player's body; the player continues in theirs. Offer a continuable "hunt them down" path more often than an instant game over.

7. **Let form gate the map in both directions.** Taur and large bodies fail stairs, crowds, and factory catwalks but open rail yards, wild approaches, and intimidation. Human-coded districts distrust visible supernatural parts; occult spaces distrust a fully "logical" human. This is how the setting's cultural split is *played*, not just described.

8. **Ship content filters and a content-tag pipeline now.** New-game toggles for the heavy kinks you actually intend to write, stored on the save, enforced by the encounter and card tables. Ban/ward (FS) is a proven, cheap model.

9. **Keep all content data-driven, and add save migrations plus a seeded PRNG immediately.** Cards, forms, parts, enemies, and locations as tables. `saveVersion` + defaulting loaders. A seeded RNG (vendored [seedrandom](https://github.com/davidbau/seedrandom) or Mulberry32) for combat and description rolls. This is cheaper to add before the second save format than after.

10. **Author bad ends as specific, foreshadowed, skippable payoffs**, and keep ordinary losses survivable (time, loot, a part-TF, social heat). Corruption from a dirty-rat or demon loss is a good hook; corruption from beating a thug is not.

11. **Write passives and card text only for effects the engine actually runs.** The v0.1 bug cluster (Analyze/Seduce/Trample/Tease not doing what they say; passives as flavour labels) is a pipeline failure. A one-file linter that checks each card's `effect` id against an engine map will save more time than any new strain.

12. **Stay on a structured single-file JS architecture for v0.x.** Do not port to Twine, Ren'Py, or ink unless scene volume forces it. If description variation is needed, use a small authored grammar (Tracery or a "one of" helper), never an LLM, and never a grammar that can invent limbs the part graph does not have.

---

## Appendix A — Link verification (13 November 2026)

Fetched successfully (HTTP 200) unless noted.

**Dropped or unusable**

- `https://github.com/Nuku-Valente/Flexible-Survival` — HTTP 404. Use `Nuku/Flexible-Survival`.
- `https://www.dormausvalley.com/` — HTTP 200, but a domain-for-sale page, not the game. Use the [itch.io page](https://bluesquirrel.itch.io/dormaus-valley).
- Lilith's Throne community wiki (`http://www.tptiap.co.uk/index.php/...`) — HTTP 500 at time of fetch. Do not cite as a live reference until it recovers.
- `https://github.com/Free-Cities/Free-Cities` — repository disabled by GitHub Staff.

**Blocked from this environment (not 404; URLs are those given by verified wikis or well-known official hosts)**

- `gitgud.io` (DoL official repo, HGG source, FC pregmod) — HTTP 403.
- Fandom wikis (Dormaus Valley, others) — HTTP 403.
- `https://www.npmjs.com/package/tracery-grammar` — HTTP 403; the [GitHub Tracery repo](https://github.com/galaxykate/tracery) fetched cleanly and is the better citation.

**Not recommended despite existing in the wild**

- CoC /hgg/ Edition as a gameplay or content reference, because its own wiki warns of prohibited sexual content involving minors. Use Fenoxo/Source and Kitteh6660 for CoC architecture only.
