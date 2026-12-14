// The pig pirate (PIG_PIRATE_NAME): the owner of the cock the Underbridge gloryhole hex gives you. Not in any encounter table yet: he exists so his body
// and his stored 10-card deck are real. The hex spreading (content/curses/hair_trigger.js) turns your parts into his and your deck into this one (fx deckFrom).
FS.card("Hog Charge", { core: "Physical", tele: true, cd: 3, fx: [{ k: "dmg", n: 18 }], text: "Deal 18 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Rum Breath", { core: "Trick", fx: [{ k: "mental", n: 3 }, { k: "lust", n: 4 }], text: "Erode 3 Will. Apply 4 lust." });
FS.enemy("pig_pirate", { name: PIG_PIRATE_NAME, species: "pig", archetype: "pirate captain", hp: 50, level: 3, reason: "none",
    body: { form: "pig", sex: "m", pro: "he", coin: 30 },
    variants: [{ id: "grunt", label: "Grunt", desc: "[placeholder: the pig pirate himself]", variant: "pig_grunt" }],
    tags: ["pig", "pirate"], kinkTags: ["proud", "watched", "musky", "salty"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 45, resist: 0.1, likes: [], dislikes: [], note: "[placeholder] Loud, sweaty and pleased with himself." },
    desc: `[placeholder: describe the pig pirate. A stout, tattooed boar in a stained captain's coat, a brass ring through his snout, reeking of rum]`,
    mental: 28, weak: "mental", goal: "lust", moves: ["Hog Charge", "Body Slam", "Wicked Grope", "Rum Breath"],
    deck: ["Hog Charge", "Body Slam", "Body Slam", "Wicked Grope", "Wicked Grope", "Rum Breath", "Rum Breath", "Strike", "Strike", "Guard"] });

FS.scene("win_pig_pirate", { text: `[placeholder: win scene, the pig pirate]`, choices: [{ text: "Take his purse", fx: [{ k: "coin", n: 15 }] }, { text: "Walk away" }] });
FS.scene("lose_pig_pirate", { text: `[placeholder: loss scene, the pig pirate]`, fx: [{ k: "mental", n: -4 }, { k: "coin", n: -10 }] });
