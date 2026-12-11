// The Seal Matron: a huge, soft, slick seal-woman on a rock, a sea ambush (content/ship.js). A loss turns you toward the seal form (the source of the seal species). Placeholder text and numbers.
FS.card("Blubber Bump", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 8 }, { k: "block", n: 3 }], text: "Deal 8 damage. Gain 3 block." });
FS.card("Warm Roll", { core: "Physical", tele: true, cd: 3, fx: [{ k: "dmg", n: 12 }, { k: "lust", n: 10 }, { k: "tf", form: "seal", n: 1, chance: 0.3 }], text: "Deal 12 damage. Apply 10 lust. A 3 in 10 chance a part turns seal. Wound up a turn ahead. Cooldown 3." });
FS.card("Seal Hug", { core: "Trick", replaces: "Flirt", fx: [{ k: "lust", n: 11 }, { k: "block", n: 4 }], text: "Apply 11 lust. Gain 4 block." });
FS.enemy("seal_matron", { name: "Seal Matron", species: "seal", archetype: "sunning matron", hp: 42, reason: "converter", 
    
    body: { form: "seal", sex: "f", pro: "she", height: 168, size: "large", frame: { stretchV: 0.56, stretchA: 0.52, stretchM: -0.24 }, coin: 18 },
    tags: ["seal", "fat", "aquatic"], kinkTags: ["fat", "musky", "wet", "big"], corruptionOnLoss: 1, lossCurse: null, lossTf: { form: "seal", n: 1 },
    lust: { max: 45, resist: 0.05, likes: ["fat", "slow"], dislikes: ["thin"], note: "[placeholder] Soft, slick and in no hurry." },
    desc: `[placeholder: a huge, slick, grey seal-woman sprawled across a wet rock, belly rolling, tail thick as a barrel, [if fat]giving your own soft shape a long, approving look[else]giving you a long, hungry look[/if].]`,
    mental: 24, weak: "lust", goal: "lust", moves: ["Blubber Bump", "Warm Roll", "Seal Hug"] });
FS.scene("win_seal_matron", { npc: "seal_matron", text: `[placeholder: win scene, Seal Matron. She flops back on her rock, laughing, and pats the wet stone beside her.]`,
  choices: [{ text: "Take her pearls", fx: [{ k: "coin", n: 14 }] }, { text: "Lie down in the warm with her", fx: [{ k: "lust", n: -40 }, { k: "tf", form: "seal", n: 1 }], next: "seal_matron_lie" }, { text: "Leave her to her rock" }] });
FS.scene("seal_matron_lie", { npc: "seal_matron", text: `[placeholder: you lie against her blubber and the rock goes warm. [if fat]You fit against her as if you'd been cast from the same mould.[else]She gathers you in, soft on every side.[/if] [if size:tiny]You are tiny against her, a pup against a barrel.[/if]]` });
FS.scene("lose_seal_matron", { npc: "seal_matron", text: `[placeholder: loss scene, Seal Matron. She rolls on top of you, slick and heavy, and the sea slaps the rock. [if bigger_than_npc]You are bigger than she is, and it makes no difference.[else]She is a lot of seal and you are not very much.[/if] [if toobig:mouth]There's more of her than your mouth can take, and she keeps going until it does.[/if]]`,
  fx: [{ k: "coin", n: -6 }, { k: "lust", n: 20 }] });
