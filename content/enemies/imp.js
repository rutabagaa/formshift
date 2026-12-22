// The imp's moveset (it goes with his body: sign the Deal and these are yours). Lust magic with a Corruption kickback, a telegraphed Hellfire, contract tricks.
FS.card("Brimstone Kiss", { core: "Magical", tags: ["Hex", "Demon"], replaces: "Flirt", fx: [{ k: "lust", n: 12 }, { k: "corr", n: 1 }], text: "Apply 12 lust. The caster gains 1 Corruption." });
FS.card("Hellfire", { core: "Magical", tags: ["Hex", "Demon"], tele: true, cd: 3, fx: [{ k: "dmg", n: 18 }], text: "Deal 18 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Fine Print", { core: "Trick", tags: ["Demon"], replaces: "Guard", fx: [{ k: "block", n: 6 }, { k: "mental", n: 4 }], text: "Gain 6 block. Erode 4 Will." });
FS.enemy("imp", { drops: [{ id: "vial_demon", chance: 0.25 }, { id: "imp_tonic", chance: 0.35 }], name: "Imp", species: "demon", archetype: "contract-pusher", hp: 40, reason: "converter",
    body: { variant: "imp", sex: "m", pro: "he", corruption: 35, coin: 25 },
    heightRange: [61, 91],   // 2'0" to 3'0", rolled per imp
    // Each imp rolls one variant when it is drawn. It is kept on the body (so Look shows it) and the Deal swaps you into that exact body.
    // Bodies: content/variants/foes.js (imp = a demon variant; imp_hooved / imp_smooth build on it). Small wings only on Smooth (owner call).
    variants: [
      { id: "hooved", label: "Hooved", desc: `[placeholder: red-furred goat legs with hooves, a short cock and a big pair of balls, no wings]`,
        variant: "imp_hooved", kinkTags: ["musky"] },
      { id: "smooth", label: "Smooth", desc: `[placeholder: smooth red skin all over, sharp clawed feet, small wings, and a puny cock and balls]`,
        variant: "imp_smooth", kinkTags: ["feet"] }
    ],
    tags: ["demon", "supernatural"], kinkTags: ["corrupting", "swallowable"], corruptionOnLoss: 22, lossCurse: null, lossTf: null, lossChoice: "lose_imp",
    lust: { max: 50, resist: 0.3, likes: [], dislikes: [], note: "[placeholder] Demon. Losing to it is a choice, and both choices cost Corruption." },
    desc: `[placeholder: describe the imp. A small horned devil, 2 to 3 feet tall, holding out a pen and a very long contract]`,
    mental: 30, weak: "hp", goal: "lust", moves: ["Brimstone Kiss", "Hellfire", "Fine Print", "Drain Will"],
    deck: ["Brimstone Kiss", "Brimstone Kiss", "Seduce", "Flirt", "Drain Will", "Fine Print", "Fine Print", "Hellfire", "Guard", "Strike"] });   // a stored deck: mostly lewd Hexes

FS.scene("win_imp", { text: `[placeholder: win scene, Imp]`, choices: [{ text: "Take his purse", fx: [{ k: "coin", n: 10 }] }, { text: "Take the red studs from his ears", cond: { notItem: "demon_earrings" }, ifUnmet: "hide", fx: [{ k: "item", id: "demon_earrings" }] }, { text: "Feed on him", fx: [{ k: "corr", n: 6 }, { k: "tf", form: "demon", n: 1 }, { k: "lust", n: -20 }] }, { text: "Walk away" }] });

// The Deal is offered with chance IMP_DEAL_CHANCE each time you lose to an imp (rolled when this scene opens), until you sign it (flag imp_deal_signed, set on signing, not on offering).
// Declining (the other choice) just means it can turn up again after a later imp fight. Signing swaps you into that imp's body and deck, and he takes your name (state.thieves.imp, see content/README.md).
FS.scene("lose_imp", { text: `[placeholder: loss scene, Imp. He has you on your knees and offers two ways to go]`, fx: [{ k: "mental", n: -4 }, { k: "rollFlag", f: "imp_deal_offered", chance: IMP_DEAL_CHANCE }],
    choices: [
      { text: "Suck him off", gates: [{ cond: { notBeak: true }, ifUnmet: "show", why: "Your beak gets in the way." }], fx: [{ k: "tf", form: "demon", n: 1 }, { k: "curse", pool: ["Demon's Brand"] }, { k: "libido", n: 10 }, { k: "lust", n: -20 }], next: "imp_suck" }, // lint-ok: beak
      { text: "Sign the Deal (you feel like this might be a very bad idea...)", gates: [{ cond: { flag: "imp_deal_offered", notFlag: "imp_deal_signed" }, ifUnmet: "hide" }, { cond: { canSwap: "imp" }, ifUnmet: "show", why: "Something is already wearing your old body, or body swaps are off in your content settings." }], fx: [{ k: "flag", f: "imp_deal_signed" }, { k: "swap", by: "imp", named: true }], next: "imp_deal" }
    ] });

FS.scene("imp_suck", { text: `[placeholder: you do it, and it is thorough. He leaves a mark on you, and a taste you do not shake]` });

FS.scene("imp_deal", { text: `[placeholder: you sign. The imp walks off wearing your old body, and you are left in his]` });
