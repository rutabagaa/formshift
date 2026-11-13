FS.enemy("imp", { name: "Imp", species: "demon", archetype: "contract-pusher", sex: "m", hp: 80, reason: "converter",
    body: { form: "demon", sex: "m", pro: "he", height: 140, corruption: 35, coin: 25, numbers: { cockLen: 6 } },
    tags: ["demon", "supernatural"], kinkTags: [], corruptionOnLoss: 22, lossCurse: null, lossTf: null, lossChoice: "lose_imp",
    lust: { max: 90, resist: 0.3, likes: [], dislikes: [], note: "[placeholder] Demon. Losing to it is a choice, and both choices cost Corruption." },
    desc: `[placeholder: describe the imp. A small horned demon in a clerk's waistcoat, holding out a pen and a very long contract]`,
    pattern: [{ name: "Fine Print", block: 10 }, { name: "Hellfire Claw", dmg: 20 }, { name: "Silken Offer", lust: 14, mental: 4 }, { name: "Hellfire Claw", dmg: 24 }] });

FS.scene("win_imp", { text: `[placeholder: win scene, Imp]`, choices: [{ text: "Take his purse (10 coin)", fx: [{ k: "coin", n: 10 }] }, { text: "Feed on him", fx: [{ k: "corr", n: 6 }, { k: "tf", form: "demon", n: 1 }, { k: "lust", n: -20 }] }, { text: "Walk away" }] });

FS.scene("lose_imp", { text: `[placeholder: loss scene, Imp. He has you on your knees and offers two ways to go]`, fx: [{ k: "mental", n: -4 }],
    choices: [
      { text: "Suck him off", fx: [{ k: "tf", form: "demon", n: 2 }, { k: "curse", pool: ["Demon's Brand"] }, { k: "libido", n: 10 }, { k: "lust", n: -20 }], next: "imp_suck" },
      { text: "Sign the Deal (you feel like this might be a very bad idea...)", cond: { canSwap: true }, why: "Something is already wearing your old body, or body swaps are off in your content settings.", fx: [{ k: "swap", by: "imp" }], next: "imp_deal" }
    ] });

FS.scene("imp_suck", { text: `[placeholder: you do it, and it is thorough. He leaves a mark on you, and a taste you do not shake]` });

FS.scene("imp_deal", { text: `[placeholder: you sign. The imp walks off wearing your old body, and you are left in his]` });
