// Tsuzumi Swamp: Kitsune Rogue. Quick and tricky (high Grace, low HP), leans on lust and a small fox-fire TF push toward the fox form.
// A swamp bounty target for Nuki's House (content/events/tsuzumi/t_swamp_bounty.js). Placeholder prose for the Writer.
FS.card("Fox-fire Dart", { core: "Magical", replaces: "Strike", fx: [{ k: "dmg", n: 5 }, { k: "tf", goal: "fox", n: 1 }], text: "Deal 5 damage. Push 1 step toward the fox form." });
FS.card("Sly Tail Flick", { core: "Trick", replaces: "Flirt", fx: [{ k: "lust", n: 9 }], text: "Apply 9 lust." });
FS.card("Vanishing Trick", { core: "Trick", replaces: "Guard", cd: 2, fx: [{ k: "block", n: 10 }], text: "Gain 10 block. Cooldown 2." });
FS.card("Pickpocket", { core: "Trick", cd: 3, fx: [{ k: "dmg", n: 3 }, { k: "drain", s: "luck", n: 6 }], text: "Deal 3 damage. The target's Luck -6 for this fight. Cooldown 3." });
FS.enemy("kitsune_rogue", { name: "Kitsune Rogue", species: "fox", archetype: "swamp cutpurse", hp: 32, level: 2, grace: 70, luck: 50, heightRange: [160, 175], reason: "none",
    body: { form: "kitsune", sex: "f", pro: "she", height: 168, build: "lean", coin: 16 },
    tags: ["fox", "kitsune"], kinkTags: ["tails"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 30, resist: 0.15, likes: [], dislikes: [], note: "[placeholder] Quick, amused, and hard to pin down." },
    desc: `[placeholder: a slim kitsune in dark travelling clothes steps onto the path between the reeds, several tails swaying, a stolen purse swinging from one hand.]`,
    mental: 30, weak: "hp", goal: "lust", moves: ["Fox-fire Dart", "Sly Tail Flick", "Vanishing Trick", "Pickpocket"] });
FS.scene("win_kitsune_rogue", { npc: "kitsune_rogue", text: `[placeholder: win scene, Kitsune Rogue. She drops the purse, hisses, and crouches in the reeds, tails flared and eyes glinting.]`,
    variants: [
      { cond: { flag: "tz_bounty_kitsune", notFlag: "tz_bounty_kitsune_done" }, fx: [{ k: "flag", f: "tz_bounty_kitsune_done" }],
        text: `[placeholder: win scene, Kitsune Rogue, while her bounty is open. She drops the stolen purse and the house token she was carrying - proof enough to collect in the Courtyard - and eyes you warily from the reeds.]` }
    ],
    choices: [
      { text: "[placeholder] Pin her in the reeds and take your pleasure instead", fx: [{ k: "nights", id: "kitsune_sex", add: 1 }], next: "kitsune_rogue_win_sex" },
      { text: "Take the purse", fx: [{ k: "coin", n: 16 }] },
      { text: "Leave" }
    ] });
FS.scene("kitsune_rogue_win_sex", { npc: "kitsune_rogue", text: `[placeholder: sexual post-combat win scene with the Kitsune Rogue. She laughs breathless under you, tails curling around your waist, before slipping into the mist.]`,
    fx: [{ k: "lust", n: -25 }],
    variants: [
      { cond: { nights: { id: "kitsune_sex", gte: 3 }, notFlag: "rens_house_found" }, fx: [{ k: "flag", f: "rens_house_found" }],
        text: `[placeholder: sexual post-combat win scene (3rd+ time). Afterwards she grins, tucks a lacquered fox-tag into your palm, and murmurs the turns past the red lanterns to Madame Ren's House in the swamp - "Tell them you're a friend of the tails." (Ren's House unlocked!)]` }
    ],
    choices: [{ text: "Take her purse and move on", fx: [{ k: "coin", n: 16 }] }, { text: "Leave" }] });
FS.scene("lose_kitsune_rogue", { npc: "kitsune_rogue", text: `[placeholder: loss scene, Kitsune Rogue. She pins you in the swamp mud with a teasing grin, tails brushing over you as she reaches for your belt.]`,
    fx: [{ k: "lust", n: 18 }],
    choices: [
      { text: "[placeholder] Give in to her teasing and let her have her way", fx: [{ k: "nights", id: "kitsune_sex", add: 1 }], next: "kitsune_rogue_lose_sex" },
      { text: "Shove her off and leave" }
    ] });
FS.scene("kitsune_rogue_lose_sex", { npc: "kitsune_rogue", text: `[placeholder: sexual post-combat loss scene with the Kitsune Rogue. She rides out her fun with you in the reeds, laughing softly before vanishing back into the swamp.]`,
    fx: [{ k: "lust", n: -20 }],
    variants: [
      { cond: { nights: { id: "kitsune_sex", gte: 3 }, notFlag: "rens_house_found" }, fx: [{ k: "flag", f: "rens_house_found" }],
        text: `[placeholder: sexual post-combat loss scene (3rd+ time). Purring over you, she decides you're far too entertaining to leave on the boardwalk and whispers the secret lantern-path to Madame Ren's House in the swamp. (Ren's House unlocked!)]` }
    ],
    choices: [{ text: "Pick yourself up and move on" }] });
