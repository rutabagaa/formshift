// The seal species (Phase C): a chonky seal-morph. Fat, blubbery, slick-skinned, with a thick heavy tail, paw-flippers and a big belly. Good in water, slow on land
// (the lowerBody carries the "slow" tag, like a heavy taur: local moves take time). Source: the Seal Matron at sea (content/enemies/seal_matron.js).
// All descs are placeholders: Writer fills them in. Use body tags ([if fat], [if slow], [if bigbust]...) for variety.
FS.part("head", "seal", { name: "seal head", noun: "face", species: "seal", tags: ["seal", "whiskered"],
    desc: `[placeholder] Your face is a round, whiskered seal's face, with big dark eyes, a damp black nose and no ears to speak of, [if fat]set in a soft double chin[else]just a little jowly[/if].`,
    tf: `[placeholder] Your face rounds out, your nose goes black and wet, and your ears close up into two small slits.` });
FS.part("covering", "seal", { name: "slick seal skin", noun: "skin", color: "grey", species: "seal", tags: ["seal", "slick", "furred"],
    desc: `[placeholder] Short, dense, silvery-grey fur lies flat over a thick layer of blubber, [pick]always faintly slick[|]smooth as wet stone[/pick].`,
    tf: `[placeholder] Short silver-grey fur sleeks over you, and a layer of blubber settles in under it.` });
FS.part("arms", "seal", { name: "paw-flippers", noun: "flippers", species: "seal", tags: ["seal", "flippered"], cards: ["Flipper Slap"],
    desc: `[placeholder] Your arms end in broad paw-flippers: webbed, dark-padded, with short blunt claws.`,
    tf: `[placeholder] Your hands broaden and web into paw-flippers, the fingers fusing into thick, dark-padded paddles.` });
FS.part("lowerBody", "seal", { name: "seal legs", noun: "legs", species: "seal", tags: ["seal", "aquatic", "slow", "fat"], heightMod: -10,
    desc: `[placeholder] Your legs are short, thick and padded, ending in broad flipper-feet. They carry you across dry land at a waddle, [if slow]slowly[/if]; in water you would be a different animal.`,
    tf: `[placeholder] Your legs thicken and shorten, your feet spread into broad flippers, and your hips go heavy and soft.`,
    passives: [{ id: "blubber", text: "Blubber: start every combat with 3 block.", mods: { openBlock: 3 } }] });
FS.part("tail", "seal", { name: "thick seal tail", noun: "tail", species: "seal", tags: ["seal", "tailed", "thicktail"],
    desc: `[placeholder] A thick, heavy, blunt tail trails behind you, [if fat]wide as your thigh[else]strong and muscular[/if].`,
    tf: `[placeholder] A thick, heavy tail swells out above your rump, blunt and strong.` });
FS.genitals("seal", {
  m: ["seal cock", "cock", ["cock", "male", "seal"], `Your seal cock lives in a slit in your blubber and slides out slick when you are excited, [cockadj] and [girthadj][if balls], while your [ballcount] [ballsadj] balls, the size of [ballobj], stay tucked away inside[/if].`],
  f: ["seal pussy", "pussy", ["pussy", "female", "seal"], `[placeholder] Your seal pussy is a plump, slick slit, [vdepth] and [vloose], hidden in soft folds.`],
  cards: ["Charm"]
});
FS.species("seal", {
  label: "seal-morph",
  endow: {"cockLen":5,"vagDepth":6,"vagLoose":2},
  shape: {"girth":0.25,"ball":0.2,"flare":1,"flareName":""},
  tfPriority: ["covering","tail","arms","lowerBody","head","wings","horns","genitals"],
  form: { name: "Seal-morph", species: "seal", height: 160, build: "obese",
            parts: { head: "seal", covering: "seal", arms: "seal", lowerBody: "seal", tail: "seal", wings: "none" },
            desc: "Round, slick and slow on land." },
  relieve: {
    cock: [
      "[x]You flop onto your belly and slide your [cock] from its slit, [cockadj] and [girthadj], and work it slowly with your [hand:adj] [hand].[if balls] Your [ballsadj] balls, the size of [ballobj], sit warm beneath it.[/if] Your sleek body ripples with every pull.[|]You settle in and take your time easing the pressure.[/x]",
      "[x]You rock gently against the ground and stroke in slow, sleepy pulls, eyes half closed, until a heavy warmth gathers in your belly.[if balls] Your [balls] draw up snug.[/if][|]You settle in and take your time.[/x]"
    ],
    pussy: [
      "[x]You part the soft folds of your [pussy], [vloose] and [vdepth], and rub with your [hand] until you are slick and shaking.[|]You settle in and take your time.[/x]",
      "[x]You roll onto your side and work yourself lazily, your belly quivering, until a low bark gathers in your throat.[|]You settle in and take your time.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound], belly quivering.[|]You finish with a long, sleepy breath.[/x]",
    climaxPussy: "[x]You cum with a [sound], belly quivering and your [hand] kneading the ground.[|]You finish with a long, sleepy breath.[/x]"
  }
});
