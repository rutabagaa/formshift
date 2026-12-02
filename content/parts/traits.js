// Body traits: things a body simply has, that aren't a part (c.traits, a list of ids). They go with the body in a swap, read as tags ([if stank], { tag: "stank" }),
// and their desc shows in Look at Yourself. Fx { k: "trait", id } / { k: "untrait", id }. Placeholder descs: Writer fills them in.
FS.trait("stank", { name: "stank", desc: `You stink: a thick, sour musk of old sweat and hot fur that hangs about you wherever you go, and no amount of scrubbing will shift it.` });
FS.trait("pithair", { name: "pit hair", desc: `Thick, wiry tufts of hair sprout from your armpits, matted and damp more often than not.` });
FS.trait("butthair", { name: "butt hair", desc: `Coarse, curly hair grows thick between your cheeks and down the backs of your thighs.` });

// Convict bodies' natures (placeholder descs and lines: Writer fills them in). Rule fields: see docs/FORMATS.md (Body traits).
// Trixie: goblin breeder. A ridiculous libido that never drops below its floor; relief barely helps; she has a lower max Lust; she uses beaten men.
// Only being bred (fx bred, also a lust loss to a male foe) softens the libido, and a lucky one ("it took") resets it for a while.
FS.trait("goblin_breeder", { name: "goblin breeder", stats: { will: -10 },
  desc: `(placeholder) Your body wants one thing, all the time, and it isn't shy about it.`,
  libidoFloor: 90, maxLust: 80,
  relief: { max: 10, zero: 0.3, lock: 0.2, lockHours: 4, zeroText: "(placeholder) Your goblin body just wants more. It doesn't help.", lockText: "(placeholder) You get close, and closer, and your body simply won't let you finish." },
  bred: { soften: 15, chance: 0.25, resetTo: 35, days: 5, text: "(placeholder) Your body settles a little, for now.", tookText: "(placeholder) Something settles deep inside you. For once, your body is quiet." },
  forceWin: { foeSex: "m", foeLustGte: 25, scene: "trixie_use" } });
// Alyssa: a vixen's heat, a few days in every cycle; small paws she wants worshipped.
FS.trait("vixen_heat", { name: "vixen heat", stats: { will: -5 },
  desc: `(placeholder) Every few days your body goes into heat, and for a while there's nothing else.`,
  heat: { every: 5, days: 2, lustHourly: 3, libido: 100, startText: "(placeholder) Heat comes over you like a fever. Your body wants, badly.", endText: "(placeholder) The heat breaks. You can think again." },
  forceWin: { cond: { anyOf: [{ inHeat: true }, { lustGte: 50 }] }, scene: "alyssa_paws" } });
FS.trait("small_paws", { name: "small paws", stats: { grace: 5 }, desc: `(placeholder) Your small, soft-padded paws are a constant temptation, mostly to you: you want them worshipped.` });
FS.trait("gold_ring", { name: "gold ring", desc: `(placeholder) A small gold ring pierces your sex and catches the light.` });
// Mudge: a slob. Clothes don't stay on him (an hourly chance to shed a worn item).
FS.trait("slob", { name: "slob", stats: { charm: -5 }, desc: `(placeholder) Clothes never stay on this body for long.`,
  strips: { chance: 0.03, text: "(placeholder) You absently peel off your [item] and leave it in your pack. It's too hot for it anyway." } });
