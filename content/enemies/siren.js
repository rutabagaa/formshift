// Ocean travel ambush: Siren. Cute fishy girl (green scales/skin, gills, fin-hair), very susceptible to lust defeats.
// Placeholder prose for the Writer.
FS.card("Luring Song", { core: "Magical", replaces: "Flirt", fx: [{ k: "lust", n: 9 }, { k: "mental", n: 2 }], text: "Apply 9 lust. Target's Will -2." });
FS.card("Slick Embrace", { core: "Trick", fx: [{ k: "lust", n: 10 }], text: "Apply 10 lust." });
FS.card("Fin Slap", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 5 }], text: "Deal 5 damage." });
FS.card("Brine Veil", { core: "Magical", replaces: "Guard", cd: 2, fx: [{ k: "block", n: 8 }], text: "Gain 8 block. Cooldown 2." });
FS.enemy("siren", { template: "human", drops: false, name: "Siren", species: "human", archetype: "sea temptress", hp: 36, level: 2, grace: 55, luck: 45, heightRange: [152, 168], reason: "none",
    body: { form: "human", race: "siren", sex: "f", pro: "she", height: 160, build: "lean", coin: 18 },
    tags: ["aquatic", "fish"], kinkTags: ["wet", "song"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 22, resist: -0.3, likes: [], dislikes: [], note: "[placeholder] Cute, green-tinted, gill-slit and fin-haired; all tease and song, and easily flustered and overwhelmed by lust herself." },
    desc: `[placeholder: a cute, greenish fishy girl hauls herself over the gunwale, seawater streaming off her translucent fin-hair and fluttering along the gills at her neck. She grins up at you and starts to hum.]`,
    mental: 26, weak: "lust", goal: "lust", moves: ["Luring Song", "Slick Embrace", "Fin Slap", "Brine Veil"] });
FS.scene("win_siren", { npc: "siren", text: `[placeholder: win scene, Siren. Flushed and breathless, her gills flaring, she drops a handful of salvaged coins on the planks and eyes you with a shy, wicked grin before slipping over the rail.]`,
    choices: [
      { text: "[placeholder] Pull her back over the rail and take advantage of her fluster", next: "siren_win_sex" },
      { text: "Pocket her salvaged coin", fx: [{ k: "coin", n: 18 }] },
      { text: "Let her dive back in" }
    ] });
FS.scene("siren_win_sex", { npc: "siren", text: `[placeholder: sexual post-combat win scene with the Siren. Slick, green, giggling and very eager once she's worked up, leaving her salvaged coins behind when she finally slips back into the swell.]`,
    fx: [{ k: "lust", n: -30 }, { k: "coin", n: 18 }],
    choices: [{ text: "Take the tiller and sail on" }] });
FS.scene("lose_siren", { npc: "siren", text: `[placeholder: loss scene, Siren. Sexual, no TF: her song melts your knees and she straddles you on the wet deck until you're spent and dizzy, then laughs and dives overboard.]`,
    fx: [{ k: "lust", n: 22 }],
    choices: [{ text: "Catch your breath and sail on" }] });
