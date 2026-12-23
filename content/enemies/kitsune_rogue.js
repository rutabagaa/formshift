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
FS.scene("win_kitsune_rogue", { npc: "kitsune_rogue", text: `[placeholder: win scene, Kitsune Rogue. She drops the purse, hisses, and slips away into the reeds.]`,
    variants: [
      { cond: { flag: "tz_bounty_kitsune", notFlag: "tz_bounty_kitsune_done" }, fx: [{ k: "flag", f: "tz_bounty_kitsune_done" }],
        text: `[placeholder: win scene, Kitsune Rogue, while her bounty is open. She drops the stolen purse and bolts into the reeds. You take the house token she was carrying as proof, and can collect in the Courtyard.]` }
    ],
    choices: [{ text: "Take the purse", fx: [{ k: "coin", n: 16 }] }, { text: "Leave" }] });
FS.scene("lose_kitsune_rogue", { npc: "kitsune_rogue", text: `[placeholder: loss scene, Kitsune Rogue. Sexual and teasing; she takes your purse and leaves you in the mud, a little more fox-touched if her fox-fire landed.]`,
    fx: [{ k: "lust", n: 18 }],
    choices: [{ text: "Leave" }] });
