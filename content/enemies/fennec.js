// The fennec's moveset (swapped into her body, you get these): Mind attacks and cunning tricks.
FS.card("Hypnotise", { replaces: "Focus", cd: 3, fx: [{ k: "skip" }, { k: "mind", n: 4 }], text: "The target skips their next move. 4 Mind damage. Cooldown 3." });
FS.card("Whisper", { replaces: "Flirt", fx: [{ k: "mind", n: 8 }], text: "8 Mind damage." });
FS.card("Pocket Watch", { replaces: "Throb", tele: true, cd: 3, fx: [{ k: "mind", n: 16 }], text: "16 Mind damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Sand Toss", { replaces: "Guard", fx: [{ k: "dmg", n: 4 }, { k: "weaken" }, { k: "block", n: 4 }], text: "Deal 4 damage. The target's next attack deals half. Gain 4 block." });
FS.enemy("fennec", { name: "Fennec Pirate", species: "fennec", archetype: "scoundrel", sex: "f", hp: 36, reason: "none", heightRange: [86, 97],   // about 2'10" to 3'2"
   
    body: { form: "fennec", sex: "f", pro: "she", coin: 18 },
    tags: ["fennec", "pirate", "furred"], kinkTags: ["paws", "feet"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 40, resist: 0, likes: ["passing"], dislikes: ["rat", "vermin"], note: "[placeholder] A small, quick, flirty scoundrel." },
    desc: `[placeholder: describe the fennec pirate. A small sand-furred fox with huge ears, a tricorn hat, and quick, bare, clever feet]`,
    mind: 34, weak: "lust", goal: "mind", moves: ["Hypnotise", "Whisper", "Pocket Watch", "Sand Toss"] });

FS.scene("win_fennec", { text: `[placeholder: win scene, Fennec Pirate]`, choices: [{ text: "Take her purse (8 coin)", fx: [{ k: "coin", n: 8 }] }, { text: "Take what she was offering", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] });

// PINNED: the only source of a kink for now (a placeholder). Hypnosis plus pawplay: she dangles a charm, counts you down, and plants the paw fixation.
FS.scene("lose_fennec", { text: `[placeholder: loss scene, Fennec Pirate. She takes coin, dangles a charm in front of your eyes and counts you down. When you wake, her bare paws are in your lap and you cannot look anywhere else]`,
    fx: [{ k: "coin", n: -8 }, { k: "mental", n: -3 }, { k: "kink", id: "paws" }] });
