// The horse species: parts, organ types, form preset and relief text. ALL PROSE IS PLACEHOLDER for the Writer (formshift-notes/writer_body_brief.md).
// Data shapes: docs/BODY_SYSTEM.md section 10.

FS.part("head", "horse", { name: "horse head", noun: "muzzle", species: "horse", tags: ["horse", "equine"],
    desc: `(placeholder) Your face is a long horse's face, with a soft nose and big ears.`,
    tf: `(placeholder) Your face lengthens into a horse's muzzle.` });


FS.part("covering", "horse", { name: "short coat", noun: "coat", color: "chestnut", species: "horse", tags: ["horse", "furred"],
    desc: `(placeholder) A short, sleek coat covers you.`,
    tf: `(placeholder) A short coat spreads over your skin.` });

FS.part("arms", "horse", { name: "horse hands", noun: "hands", species: "horse", tags: ["horse"],
    desc: `(placeholder) Your hands are broad and blunt-nailed, hard as hoof.`,
    tf: `(placeholder) Your nails thicken and darken into blunt little hooves.` });

FS.part("lowerBody", "horse", { name: "horse legs", noun: "legs", feet: "hooves", species: "horse", tags: ["horse", "biped", "hooved"],
    desc: `(placeholder) You stand on long, strong legs that end in hooves.`,
    tf: `(placeholder) Your legs lengthen and your feet harden into hooves.` });

FS.part("tail", "horse", { name: "horse tail", noun: "tail", species: "horse", tags: ["horse", "tailed"],
    desc: `(placeholder) A long, full tail swishes behind you.`,
    tf: `(placeholder) A long, full tail sprouts above your rump.` });

// Equine organ types: the horse's own, and the set the Gloryhole's "picky equine" outcome hands out (setGenitals set: "equine").
FS.organ("cock", "equine", { color: "mottled black", name: "equine cock", noun: "cock", species: "horse", tags: ["cock", "male", "horse"], cards: ["Show Off"],
  desc: `[placeholder: an equine cock in a sheath, [cockadj], flaring at the tip[if balls], over heavy balls the size of [ballobj][/if]]`,
  tf: `[placeholder: your cock is an equine one now: sheath and flare]` });
FS.organ("pussy", "equine", { color: "dark", name: "equine pussy", noun: "pussy", species: "horse", tags: ["pussy", "female", "horse"], cards: ["Show Off"],
  desc: `[placeholder: an equine pussy, dark-lipped, [vdepth] and [vloose]]`,
  tf: `[placeholder: your pussy is an equine one now, dark-lipped and wide]` });

FS.species("horse", {
  label: "horse-morph", labelF: "mare",
  endow: {"cockLen":11,"vagDepth":9,"vagLoose":3},
  shape: {"girth":0.2,"ball":0.24,"flare":1.4,"flareName":"flare"},
  tfPriority: ["lowerBody","head","covering","tail","arms","genitals"],
  organs: { cock: "equine", pussy: "equine" },   // the organ types a horse body takes (defined below; also the Gloryhole's equine set)
  form: { name: "Horse-morph", species: "horse", height: 190, build: "stocky",
    parts: { head: "horse", covering: "horse", arms: "horse", lowerBody: "horse", tail: "horse", wings: "none" },
    desc: "(placeholder) Tall, broad and hooved. The stallion crest is a grantable trait (horse_mane), not a sexed head." },
  relieve: {
    cock: [
      "[x]You plant your [feet] and take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], and stroke it in long, heavy pulls.[if cock:equine] It drops from its sheath, and the flare swells broad and dark.[/if][if balls] Your [ballsadj] balls, the size of [ballobj], sway low and heavy.[/if] You snort, and shift your weight.[|]You take the edge off with a few quick strokes.[/x]",
      "[x]You lean on a post and work yourself in slow, powerful strokes; your breath comes in snorts, and your [feet] shuffle and stamp as the pressure builds.[if balls] Your [balls] draw up hard against you.[/if][|]You take the edge off with a few quick strokes.[/x]"
    ],
    pussy: [
      "[x]You lean forward on your [hands], slide your [hand] back, and work your [pussy], [vloose] and [vdepth], in slow, firm circles until you nicker and your legs begin to tremble.[|]You take the edge off with a few quick touches.[/x]",
      "[x]You rock into your own touch with deep, heavy breaths, and your [feet] stamp the ground as you grow wet and warm.[|]You take the edge off with a few quick touches.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound][if cock:equine], the flare swollen wide, and thick ropes arc over the ground[/if], your [feet] stamping.[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You cum with a [sound], clenching around your [hand] in deep, heavy waves, your [feet] stamping.[|]You finish with a long breath out.[/x]"
  }
});

// Horse-taur lower body: a big, bulky, endowed equine half. Plan "taur" (extends the stag-taur plan, same flags).
// Equine anatomy (sheath, flare) is the existing equine cock type; genitals sit at the rear (TAUR_GENITAL_NOTE); balls follow the usual rules.
FS.part("lowerBody", "horse_taur", { name: "horse-taur body", noun: "legs", feet: "hooves", species: "horse", tags: ["horse", "taur", "hooved", "equine"], plan: "taur", heightMod: 12,
    desc: `(placeholder) Below the waist you are a horse: a long, deep barrel, four thick pillars of leg ending in heavy hooves, and a muscled rump. You are big, bulky, and take up a lot of room. Your sex sits under the rear, between the hind legs.`,
    tf: `(placeholder) Your spine lengthens and your hips slide back; you drop onto four heavy horse legs and a deep barrel, hooves striking the ground.`,
    passives: [{ id: "fourfold_horse", text: "Four-footed: +1 block at the start of each turn.", mods: { startBlock: 1 } }],
    cards: ["Charge", "Kick"] });

FS.form("horse_taur", { name: "Horse-taur", species: "horse", height: 220, build: "stocky",
    parts: { head: "horse", covering: "horse", arms: "horse", lowerBody: "horse_taur", tail: "horse", wings: "none" },
    desc: "(placeholder) A tall, bulky horse-taur: equine below, sex slung under the rump." });
