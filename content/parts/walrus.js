// The walrus species: a walrus bull, huge and tusked. It reuses seal parts for skin, flippers, body and tail (weighted CoC-style odds: lowerBody is usually
// seal legs, sometimes unique walrus bulk). Unique walrus bits are the head, tusks, bulk legs, obese torso and walrus (bull) genitals. The covering / arms / tail
// walrus part defs stay so old saves don't break; new TFs and the form preset use seal. Source: the Walrus Bull (content/enemies/walrus_bull.js).
// Placeholder descs. The tusks sit in the horns slot but are NOT tagged horned (no horn scenes fire). Slow on land ("slow" tag), fat, strong.
FS.part("head", "walrus", { name: "walrus head", noun: "face", species: "walrus", tags: ["walrus", "whiskered"],
    desc: `[placeholder] Your face is broad and heavy, with a bristling whiskered muzzle, small deep-set eyes and a thick, wrinkled brow.`,
    tf: `[placeholder] Your face broadens and your muzzle bristles with thick whiskers, your brow wrinkling heavy over your eyes.` });
FS.part("covering", "walrus", { name: "wrinkled hide", noun: "hide", color: "pink-brown", species: "walrus", tags: ["walrus", "slick", "furred"],
    desc: `[placeholder] Thick, wrinkled, pink-brown hide, sparsely furred, lies over a deep layer of blubber.`,
    tf: `[placeholder] Your skin thickens into a wrinkled pink-brown hide, the fur thinning to a short bristle.` });
FS.part("arms", "walrus", { name: "walrus flippers", noun: "flippers", species: "walrus", tags: ["walrus", "flippered"],
    desc: `[placeholder] Your arms are thick and strong and end in broad, wrinkled flippers.`,
    tf: `[placeholder] Your arms thicken and your hands spread into broad, wrinkled flippers.` });
FS.part("lowerBody", "walrus", { name: "walrus bulk legs", noun: "legs", species: "walrus", tags: ["walrus", "aquatic", "slow", "fat"], heightMod: 0, hpMod: 4,
    desc: `[placeholder] Your legs are massively thick and short, packed with bulk, ending in broad flipper-feet; on land you lumber.`,
    tf: `[placeholder] Your legs thicken into heavy walrus bulk, shortening, your feet spreading into huge flippers.`,
    passives: [{ id: "bulk", text: "Bulk: start every combat with 4 block.", mods: { openBlock: 4 } }] });
FS.part("horns", "walrus", { name: "walrus tusks", noun: "tusks", species: "walrus", tags: ["walrus", "tusked"], cards: ["Tusk Jab"],
    desc: `[placeholder] Two long ivory tusks curve down from your upper lip.`,
    tf: `[placeholder] Two long ivory tusks push down out of your upper lip.` });
FS.part("tail", "walrus", { name: "walrus tail", noun: "tail", species: "walrus", tags: ["walrus", "tailed"],
    desc: `[placeholder] A short, blunt stub of a tail sits over your rump.`,
    tf: `[placeholder] A short, blunt tail stub forms over your rump.` });
FS.genitals("walrus", {
  m: ["walrus cock", "cock", ["cock", "male", "walrus"], `Your walrus cock is [cockadj] and [girthadj], hidden in a deep sheath[if balls], with [ballcount] [ballsadj] balls the size of [ballobj] deep in the blubber[/if].`],
  f: ["walrus pussy", "pussy", ["pussy", "female", "walrus"], `[placeholder] Your walrus pussy is a thick-lipped, slick slit, [vdepth] and [vloose].`],
  cards: ["Charm"]
});
FS.species("walrus", {
  label: "walrus-morph",
  endow: {"cockLen":9,"vagDepth":7,"vagLoose":3},
  shape: {"girth":0.3,"ball":0.35,"flare":1,"flareName":""},
  tfPriority: ["horns","head","covering","arms","lowerBody","tail","wings","genitals"],
  form: { name: "Walrus-morph", species: "walrus", height: 200, build: "obese",
            parts: { head: "walrus", covering: "seal", arms: "seal", lowerBody: "seal", tail: "seal", horns: "walrus", wings: "none" },
            partOdds: { lowerBody: [{ id: "seal", w: 3 }, { id: "walrus", w: 1 }] },
            desc: "Huge, tusked and slow on land. A seal body with walrus tusks, bulk and bull genitals." },
  relieve: {
    cock: [
      "[x]You settle your bulk against a wall and work your [cock] free, [cockadj] and [girthadj], then stroke it slow and heavy with your [hand:adj] [hand].[if balls] Your [ballsadj] balls, the size of [ballobj], hang low.[/if][if fat] Your soft belly rolls with every pull.[/if][|]You settle in and take your time easing the pressure.[/x]",
      "[x]You lean back and stroke in great, unhurried pulls, breath rumbling out of you in grunts.[if tusked] Your tusks tilt as your head falls back.[/if][|]You settle in and take your time.[/x]"
    ],
    pussy: [
      "[x]You work your thick-lipped [pussy], [vloose] and [vdepth], with your [hand] until your belly shakes.[|]You settle in and take your time.[/x]",
      "[x]You sprawl and rub with slow, heavy sweeps, grunting, until your whole body wobbles.[|]You settle in and take your time.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound][if fat], belly rolling[/if].[|]You finish with a deep, long breath.[/x]",
    climaxPussy: "[x]You cum with a [sound][if fat], belly rolling[/if][if tusked], tusks scraping the boards[/if].[|]You finish with a deep, long breath.[/x]"
  }
});
