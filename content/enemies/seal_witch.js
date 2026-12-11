// The Seal Witch: a sea-cave hedge witch (Perryn Cave, event p_seal_witch). Her hexes fatten you: grow what: "plump" picks hips, ass or weight at random.
// Placeholder text and numbers. Clinging Hex sticks a Heat card in your hand (docs/COMBAT.md, stuck cards).
FS.card("Placeholder Plumping Hex", { core: "Magical", tags: ["Hex"], fx: [{ k: "lust", n: 5 }, { k: "grow", what: "plump", n: 1, chance: 0.6 }], text: "[placeholder] Apply 5 lust. A 6 in 10 chance their hips, ass or weight swell." });
FS.card("Placeholder Witch's Swat", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 8 }], text: "[placeholder] Deal 8 damage." });
FS.enemy("seal_witch", { name: "Seal Witch", species: "seal", archetype: "cave witch", hp: 38, level: 2, reason: "converter",
    body: { form: "seal", sex: "f", pro: "she", height: 165, size: "large", build: "obese", coin: 16 },
    tags: ["seal", "fat", "aquatic", "witch"], kinkTags: ["fat", "wet", "magic"], corruptionOnLoss: 1, lossCurse: null, lossTf: null,
    lust: { max: 50, resist: 0.05, likes: ["fat"], dislikes: ["thin"], note: "[placeholder] Fond of a soft shape, especially one she made." },
    desc: `[placeholder: a broad, blubbery seal-woman in a weed-hung shawl, stirring something in a shell over a little blue fire, who looks you up and down as if measuring you for more]`,
    mental: 26, weak: "mental", goal: "lust", moves: ["Placeholder Witch's Swat", "Placeholder Plumping Hex", "Placeholder Clinging Hex"] });
FS.scene("win_seal_witch", { npc: "seal_witch", text: `[placeholder: win scene, Seal Witch. She sits down hard in her own puddle, wand rolling loose.]`,
    choices: [
      { text: "[placeholder] Take her purse", fx: [{ k: "coin", n: 14 }] },
      { text: "[placeholder] Take her wand and learn its trick", fx: [{ k: "learn", card: "Placeholder All In" }] },
      { text: "[placeholder] Drink from her shell", fx: [{ k: "randomTf", pool: "plump", count: 2 }] },
      { text: "Leave her be" }
    ] });
FS.scene("lose_seal_witch", { npc: "seal_witch", text: `[placeholder: loss scene, Seal Witch. She pats your new softness approvingly and works one more charm into it.]`,
    fx: [{ k: "grow", what: "plump", n: 1 }, { k: "grow", what: "plump", n: 1 }, { k: "lust", n: 15 }, { k: "coin", n: -5 }] });
