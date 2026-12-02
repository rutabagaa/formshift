// Species-neutral body parts: tailless / wingless, and the three DISPLAY slots the engine derives (never stored on a body; docs/BODY_SYSTEM.md):
//   torso = the build word from weight + tone (BUILD_RULES in src/constants.js), chest = from the biggest breast row (CHEST_RULES), ass = biped, taur, naga or feral rump (from the lower-body plan).
// Their tags / stats / hpMod / desc apply like any part. Stats and hpMod on the six new builds are first-pass numbers for brandy to tune.

FS.part("tail", "none", { name: "no tail", noun: "tail", species: null, tags: [], desc: ``, tf: `Your tail withdraws, shrinking until the last of it is gone. Your butt feels strangely underdressed.`, passives: [], cards: [] });

FS.part("wings", "none", { name: "no wings", noun: "wings", species: null, tags: [], desc: ``, tf: `Your wings fold in on themselves and wither away, leaving two itchy spots you can't reach.`, passives: [], cards: [] });

// Horns and antlers: their own slot, separate from the head (like wings and tail), so they can be gained and lost on their own. "none" is the default.
FS.part("horns", "none", { name: "no horns", noun: "horns", species: null, tags: [], desc: ``, tf: `Your horns shrink back into your skull and are gone, leaving two sore, smooth patches.` });

FS.part("torso", "lean", { stats: { grace: 5, wit: 5 }, name: "lean build",   noun: "build", species: null, tags: [], hpMod: 0, desc: `Your build is lean and long-muscled, built for walking all day and being underestimated by anyone who doesn't.` });

FS.part("torso", "stocky", { stats: { might: 10, grace: -5 }, name: "stocky build", noun: "build", species: null, tags: [], hpMod: 8, desc: `Your build is broad and stocky, with a thick neck, thick wrists, and a centre of gravity lower than most people's.` });

FS.part("torso", "soft", { stats: { charm: 10, might: -5 }, name: "soft build",   noun: "build", species: null, tags: ["soft"], hpMod: 2, desc: `Your build is soft and rounded, comfortable in the middle and gentle at the edges.` });

FS.part("torso", "obese", { stats: { might: 15, grace: -20, will: 5 }, name: "obese build", noun: "build", species: null, tags: ["fat", "obese"], hpMod: 10, desc: `You are fat: a huge, heavy gut that sags down over your lap, thick rolls at your sides, and big thighs that rub together when you walk.` });
FS.part("torso", "wiry", { stats: { grace: 10, might: -5 }, name: "wiry build",   noun: "build", species: null, tags: [], hpMod: 3, desc: `Your build is wiry and tight, all tendon and sharp angles and a metabolism that treats dinner as a suggestion.` });

FS.part("torso", "lithe", { stats: { grace: 10, charm: 5, might: -10 }, name: "lithe build", noun: "build", species: null, tags: ["lithe"], hpMod: 0, desc: `(placeholder) Your build is lithe: slight, light and quick.` });
FS.part("torso", "average", { stats: {}, name: "average build", noun: "build", species: null, tags: [], hpMod: 2, desc: `(placeholder) Your build is unremarkable: not thin, not heavy, not especially strong.` });
FS.part("torso", "muscular", { stats: { might: 10, will: 5 }, name: "muscular build", noun: "build", species: null, tags: ["muscular"], hpMod: 6, desc: `(placeholder) Your build is muscular: hard, defined and strong.` });
FS.part("torso", "chubby", { stats: { charm: 5, will: 5, grace: -5 }, name: "chubby build", noun: "build", species: null, tags: ["soft"], hpMod: 5, desc: `(placeholder) Your build is chubby: soft and padded all over.` });
FS.part("torso", "fat", { stats: { might: 10, grace: -10, will: 5 }, name: "fat build", noun: "build", species: null, tags: ["fat"], hpMod: 8, desc: `(placeholder) Your build is fat: a round gut and thick everywhere.` });
FS.part("torso", "morbid", { stats: { might: 15, grace: -30, will: 10 }, name: "morbidly obese build", noun: "build", species: null, tags: ["fat", "obese"], hpMod: 14, desc: `(placeholder) You are enormously fat, so heavy that every movement is an effort.` });

FS.part("chest", "flat", { name: "flat chest", noun: "chest", species: null, tags: ["flat"],
      desc: `Your chest is broad and flat, with small dark nipples [if furred]peeking out of the [covering][else]set in smooth [covering][/if] that tighten at the slightest breeze. It's a good chest. It just isn't a shelf.` });

FS.part("chest", "modest", { name: "modest breasts", noun: "chest", species: null, tags: ["breasts"],
      desc: `You carry a pair of [bustadj] [cup]-cup breasts, [if furred]hidden in a downy drift of [covering] around dark, sensitive nipples[else]topped with small, tight nipples[/if] that stiffen in any cold air and, frankly, most warm air too.` });

FS.part("chest", "full", { name: "full breasts", noun: "chest", species: null, tags: ["breasts"],
      desc: `Your [bustadj] [cup]-cup breasts ride high and sway when you move, [if furred]the [covering] thinning to bare, flushing skin around big, swollen nipples[else]crowned with broad, dark nipples[/if] that tighten at a breath. They have their own weather system.` });

FS.part("ass", "biped", { name: "ass", noun: "ass", species: null, tags: [],
      desc: `Behind you, your [assadj] ass is [if female]round and soft, a handful in anyone's grip and a topic of conversation in several taverns[else]firm and tight, a solid, spankable handful[/if].` });

FS.part("ass", "taur", { name: "taur rump", noun: "rump", species: null, tags: [],
      desc: `Behind your barrel, your rump is [assadj], broad and muscled, rounded by stag-haunch; your human hips are gone, replaced by a deer's sleek rear, and you carry it with the unselfconscious pride of an animal that has never needed a chair.` });

FS.part("ass", "naga", { name: "serpentine rear", noun: "coils", species: null, tags: [],
      desc: `(placeholder) Where hips and legs would be, your body thickens into [assadj] coils, heavy and smooth, with no feet at all.` });
FS.part("ass", "feral", { name: "feral rump", noun: "rump", species: null, tags: [],
      desc: `(placeholder) You have a four-legged animal's rump, [assadj], with no human hips left.` });
