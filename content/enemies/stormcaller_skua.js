// Ocean travel ambush: Stormcaller Skua. Mid-level seabird predator, lightning magic and talons, zero lust (lust-immune).
// Drops trophy_skua_talon for the centauress hunter (s_centauress_hunter). Placeholder prose for the Writer.
FS.card("Sky Talon", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 9 }], text: "Deal 9 damage." });
FS.card("Static Bolt", { core: "Magical", fx: [{ k: "dmg", n: 8 }, { k: "mental", n: 3 }], text: "Deal 8 damage. Target's Will -3." });
FS.card("Thunder Dive", { core: "Magical", tele: true, cd: 3, fx: [{ k: "dmg", n: 17 }], text: "Deal 17 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Gale Guard", { core: "Magical", replaces: "Guard", cd: 2, fx: [{ k: "block", n: 11 }], text: "Gain 11 block. Cooldown 2." });
FS.enemy("stormcaller_skua", { drops: [{ id: "trophy_skua_talon", chance: 0.6 }], name: "Stormcaller Skua", species: "corvid", archetype: "lightning seabird", hp: 54, level: 3, grace: 62, luck: 40, heightRange: [150, 175], reason: "none",
    body: { form: "corvid", sex: "f", pro: "it", height: 162, build: "lean", coin: 0 },
    tags: ["bird", "winged", "monstrous"], kinkTags: [], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 0, resist: 1, likes: [], dislikes: [], note: "[placeholder] Pure predator and storm-magic; completely unmoved by seduction." },
    desc: `[placeholder: a huge dark seabird drops out of a sudden squall-cloud onto your rail, feathers bristling with pale blue sparks and hooked talons gouging the wood.]`,
    mental: 38, weak: "hp", goal: "hp", moves: ["Sky Talon", "Static Bolt", "Thunder Dive", "Gale Guard"] });
FS.scene("win_stormcaller_skua", { npc: "stormcaller_skua", text: `[placeholder: win scene, Stormcaller Skua. With a harsh shriek it banks off the mast and rides the wind back into the clouds, leaving charred feathers across your deck.]`,
    choices: [{ text: "Clear the deck and sail on" }] });
FS.scene("lose_stormcaller_skua", { npc: "stormcaller_skua", text: `[placeholder: loss scene, Stormcaller Skua. Non-sexual: a bolt knocks you flat against the thwart while it tears into your deck stores and claws a few loose bits from the locker before wheeling off.]`,
    fx: [{ k: "coin", n: -8 }],
    choices: [{ text: "Pick yourself up and take the tiller" }] });
