// Body traits: things a body simply has, that aren't a part (c.traits, a list of ids). They go with the body in a swap, read as tags ([if stank], { tag: "stank" }),
// and their desc shows in Look at Yourself. Fx { k: "trait", id } / { k: "untrait", id }. Placeholder descs: Writer fills them in.
FS.trait("stank", { name: "stank", desc: `You stink: a thick, sour musk of old sweat and hot fur that hangs about you wherever you go, and no amount of scrubbing will shift it.` });
FS.trait("pithair", { name: "pit hair", desc: `Thick, wiry tufts of hair sprout from your armpits, matted and damp more often than not.` });
FS.trait("butthair", { name: "butt hair", desc: `Coarse, curly hair grows thick between your cheeks and down the backs of your thighs.` });

// Convict bodies' natures (Writer text, batch 1). Rule fields: see docs/FORMATS.md (Body traits).
// Trixie: goblin breeder. A ridiculous libido that never drops below its floor; relief barely helps; she has a lower max Lust; she uses beaten men.
// Only being bred (fx bred, also a lust loss to a male foe) softens the libido, and a lucky one ("it took") resets it for a while.
FS.trait("goblin_breeder", { name: "goblin breeder", stats: { will: -10 },
  desc: `This body wants to be bred, all day and every day, and it isn't shy about saying so; the want sits low in your belly from waking to sleeping, and it only quiets for a while after somebody has finished inside you.`,
  libidoFloor: 90, maxLust: 80,
  relief: { max: 10, zero: 0.3, lock: 0.2, lockHours: 4, zeroText: "You get yourself there, and it doesn't help one bit; the body only wants more, and it wants it from somebody else.", lockText: "You get close, and closer, and the body simply won't let you finish. It has its mind set on something else." },
  bred: { soften: 15, chance: 0.25, resetTo: 35, days: 5, text: "The ache low in your belly settles a little, for now.", tookText: "Something settles deep inside you, warm and sure, and for once the body is quiet." },
  forceWin: { foeSex: "m", foeLustGte: 25, scene: "trixie_use" } });
// Alyssa: a vixen's heat, a few days in every cycle; small paws she wants worshipped.
FS.trait("vixen_heat", { name: "vixen heat", stats: { will: -5 },
  desc: `Every few days this body comes into heat, and for a day or two there is very little room in your head for anything else.`,
  heat: { every: 5, days: 2, lustHourly: 3, libido: 100, startText: "The heat comes on like a fever: your skin goes hot, your thighs press together of their own accord, and every scent on the breeze seems to be about you.", endText: "The heat breaks all at once, and you can think in whole sentences again." },
  forceWin: { cond: { anyOf: [{ inHeat: true }, { lustGte: 50 }] }, scene: "alyssa_paws" } });
FS.trait("small_paws", { name: "small paws", stats: { grace: 5 }, desc: `Your small, soft-padded paws are a constant temptation, mostly to you; you catch yourself wiggling your toes at people, and wanting them looked at, kissed, and properly worshipped.` });
FS.trait("gold_ring", { name: "gold ring", desc: `A small gold ring pierces you between the legs; it catches the light when you're bare, and you feel it with every step when you're not.` });
// Mudge: a slob. Clothes don't stay on him (an hourly chance to shed a worn item).
FS.trait("slob", { name: "slob", stats: { charm: -5 }, desc: `Clothes never stay on this body for long; it runs hot and it itches, and before you know it you've peeled something off and left it somewhere.`,
  strips: { chance: 0.03, text: "Without really thinking about it, you peel off your [item] and stuff it in your pack. It's far too hot for it anyway." } });

// Dimorphic species traits (docs/BODY_SYSTEM.md "Dimorphism is trait-driven"): granted or removed by a goal step, an item or an event
// ({ k: "trait" | "untrait", id }), never auto-picked from presentation. Each carries femMod; Appearance uses desc, the grant line is tf.
FS.trait("lion_mane", { name: "lion's mane", femMod: -45, tags: ["maned", "lion"],
  desc: `A thick, dark mane frames your [face] and spills down your neck and shoulders. It is a heavy, masculine thing, and it leads the reading of you: whatever else is true of this body, you come across as [presentationadj].`,
  tf: `Hair pushes thick and dark along your neck and shoulders, filling out into a full mane.`,
  untf: `The mane thins, comes away in your hands, and is gone, leaving your neck bare.` });
FS.trait("horse_mane", { name: "stallion's crest", femMod: -20, tags: ["maned", "horse"],
  desc: `A thick crest of mane runs down your neck from just above your [face]. It has a stallion's weight to it, and it leans the reading of you toward the masculine; as you are, you come across as [presentationadj].`,
  tf: `Hair thickens along the crest of your neck and falls in a heavy mane.`,
  untf: `The crest of mane thins and falls away, leaving your neck bare.` });
