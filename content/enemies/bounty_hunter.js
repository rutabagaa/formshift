// A generated bounty hunter (docs/WORLD.md "Bounties"; event bounty_hunter). Each one is a random species and sex (variants: form, sex), with HP scaled by your Crown bounty.
// Add a species: its form id in the variants list. meet: the line shown when one finds you ([race] etc. are the hunter's body). Placeholder text and numbers.
// Hunter archetype cards: any hunter-type enemy can list these in its moves.
FS.card("Study Prey", { core: "Strategy", tags: ["Hunter"], fx: [{ k: "buff", s: "might", n: 20 }], text: "[placeholder] Your attacks hit a little harder for the rest of the fight. Stacks." });
FS.card("Exploit Weakness", { core: "Physical", tags: ["Hunter"], fx: [{ k: "dmg", n: 4 }, { k: "drain", s: "grace", n: 10 }], text: "[placeholder] Deal 4 damage. The target's Grace -10 for this fight." });
FS.card("Snare Net", { core: "Physical", fx: [{ k: "dmg", n: 6 }, { k: "weaken" }], text: "[placeholder] Deal 6 damage. Their next attack is halved." });
FS.card("Bounty Shot", { core: "Physical", tags: ["Physical"], fx: [{ k: "dmg", n: 18 }], next: { hand: ["Placeholder Rest"] }, text: "[placeholder] Deal 18 damage. Their next hand is only Rest." });
FS.enemy("bounty_hunter", { template: "human", name: "Bounty Hunter", species: "human", archetype: "bounty hunter", hp: 34, level: 2, hpScale: { per: 4, max: 36 }, reason: "none",
    body: { form: "human", sex: "m", height: 180, coin: 12 },
    variants: ["human", "gnoll", "otter", "rat", "fox", "cat", "dog", "lion", "kobold", "skunk", "goblin", "ice_bear"].flatMap(f => ["m", "f"].map(sex => ({ id: f + "_" + sex, label: f, desc: "[placeholder]", form: f, sex }))),
    tags: ["hunter"], kinkTags: ["uniform"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 50, resist: 1, likes: [], dislikes: [], note: "[placeholder] A professional. Mostly." },
    meet: `[placeholder: a [race] with a coil of rope, a rolled-up copy of your poster and the look of someone counting coin]`,
    desc: `[placeholder: the [race] bounty hunter squares up, net in one hand]`,
    mental: 30, weak: "mental", goal: "hp", moves: ["Snare Net", "Bounty Shot", "Study Prey", "Exploit Weakness"] });
FS.scene("win_bounty_hunter", { text: `[placeholder: the hunter goes down; you take their purse and their copy of your poster]`, fx: [{ k: "coin", n: 20 }] });
FS.scene("lose_bounty_hunter", { text: `[placeholder: the hunter trusses you up and hands you in to the Crown for the reward]`, fx: [{ k: "prison" }] });
