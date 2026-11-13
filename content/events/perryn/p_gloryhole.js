// The Gloryhole: repeatable, Perryn underbridge. Using it relieves Lust (to 0) and rolls a hidden weighted outcome with the seeded RNG (odds shown in dev mode only).
// Outcomes whose cond fails are skipped and the rest renormalise (so a player with no cock never rolls the size thief). Weights: normal 45 + 25, size thief 10, canine 6 + equine 6 (12 together), cursed 8.
// reason: "contagious" marks an outcome that changes your body (the existing TF reason rule). The cursed outcome is unique: it can fire once per game.
// Dev: #dev=event:p_gloryhole&roll:cursed&choose:0   (roll ids: normal normal_coin size_thief canine equine cursed)
FS.event("p_gloryhole", { r: "local", at: "perryn", area: "underbridge", cooldown: 8, title: "A Gloryhole", h: 1,
    text: `[placeholder: a hole in a plank wall under the bridge, with a hand-painted sign that says nothing useful]`,
    choices: [
      { text: "Use it", fx: [{ k: "lust", n: -100 }], roll: [
        { id: "normal", w: 45, text: `[placeholder: it is exactly what it looks like, and you leave lighter]` },
        { id: "normal_coin", w: 25, text: `[placeholder: it is exactly what it looks like. Someone leaves a few coins on the sill]`, fx: [{ k: "coin", n: 3 }] },
        { id: "size_thief", w: 10, reason: "contagious", cond: { tag: "cock", notCurse: "Hair Trigger" },
          text: `[placeholder: something on the other side takes more than it was given]`, fx: [{ k: "sizeThief" }] },
        { id: "canine", w: 6, reason: "contagious", cond: { notCurse: "Hair Trigger" },
          text: `[placeholder: the one on the other side is picky, and canine. You walk out changed]`, fx: [{ k: "setGenitals", set: "canine" }] },
        { id: "equine", w: 6, reason: "contagious", cond: { notCurse: "Hair Trigger" },
          text: `[placeholder: the one on the other side is picky, and equine. You walk out changed]`, fx: [{ k: "setGenitals", set: "equine" }] },
        { id: "cursed", w: 8, unique: true, reason: "contagious", cond: { notCurse: "Hair Trigger" },
          text: `You push up to the hole and wait. Nobody comes. Water slaps the pilings. Somewhere above you, a cart rolls over the bridge.\nThen a faint green light comes through the hole, and a smell with it: old sweat, pork fat and cheap rum, warm, like someone just climbed out of a hammock he never washes. Heat settles between your legs and keeps getting heavier.\nYou step back and look down. Whatever you had there is gone. In its place hangs a stranger's: a stubby, circumcised chode, 4 inches long and very thick, with a little steel ring through the tip. Under it sag two fat balls, already slick with sweat. They smell the way the light did.\nYou reach down to check it's real. One touch and it jumps, and you have to grab the wall to keep from coming on the spot.\nOn your way out, a sailor passes you on the planks. You catch yourself staring at the front of his trousers, and you keep staring until he's gone.`,
          fx: [{ k: "hexGenitals", id: "pig", part: "pigpirate_m", curse: "Hair Trigger", kink: "gay", cockLen: 4, ballMult: 2.2 }] }
      ] },
      { text: "Decline", decline: true }
    ] });
