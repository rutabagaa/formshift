// The Moray: a long, dark eel-woman out of the wreck-water, a sea ambush (content/ship.js). A loss turns you toward the eel form (the source of the eel species). Placeholder text and numbers.
FS.card("Needle Bite", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 9 }, { k: "lust", n: 4 }], text: "Deal 9 damage. Apply 4 lust." });
FS.card("Constrict", { core: "Physical", tele: true, cd: 3, fx: [{ k: "dmg", n: 10 }, { k: "lust", n: 12 }, { k: "tf", form: "eel", n: 1, chance: 0.3 }], text: "Deal 10 damage. Apply 12 lust. A 3 in 10 chance a part turns eel. Wound up a turn ahead. Cooldown 3." });
FS.card("Shock", { core: "Trick", replaces: "Flirt", fx: [{ k: "dmg", n: 5 }, { k: "lust", n: 8 }, { k: "weaken" }], text: "Deal 5 damage. Apply 8 lust. The target's next attack deals half." });
FS.enemy("moray", { drops: [{ id: "trophy_moray_jaw", chance: 0.55 }], name: "Moray", species: "eel", archetype: "coiling lurker", hp: 34, reason: "converter", 
    
    body: { form: "eel", sex: "f", pro: "she", height: 190, size: "large", frame: { stretchV: 1.2, stretchA: 0.04, stretchM: -0.72 }, coin: 14 },
    tags: ["eel", "aquatic", "tailed"], kinkTags: ["hungry", "wet", "tail", "tentacles"], corruptionOnLoss: 1, lossCurse: null, lossTf: { form: "eel", n: 1 },
    lust: { max: 38, resist: 0, likes: ["tailed", "slick"], dislikes: [], note: "[placeholder] Patient, slick, and quick when it matters." },
    desc: `[placeholder: a long, dark eel-woman rising out of the water beside the hull, her lower half still coiled below the surface, her pale eyes fixed on [if tailed]your tail[else]your legs[/if].]`,
    mental: 22, weak: "lust", goal: "lust", moves: ["Needle Bite", "Constrict", "Shock"] });
FS.scene("win_moray", { npc: "moray", text: `[placeholder: win scene, Moray. She sinks halfway back into the water, unhurt, and watches you with her head tilted.]`,
  choices: [{ text: "Take the pearl she was guarding", fx: [{ k: "coin", n: 16 }] }, { text: "Let her coil round you", fx: [{ k: "lust", n: -35 }, { k: "tf", form: "eel", n: 1 }] }, { text: "Leave her to the wreck" }] });
FS.scene("lose_moray", { npc: "moray", text: `[placeholder: loss scene, Moray. She winds her whole length around you and pulls you down to the rail. [if fits:ass]She finds you open enough, and uses it.[else][if toobig:ass]She tries, and gives up on the first try, and uses her tongue instead.[/if][/if]]`,
  fx: [{ k: "coin", n: -5 }, { k: "lust", n: 25 }] });
