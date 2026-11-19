// Cowgirl: a huge, doting farmgirl of Hollis Farm who wants to feed you until you're one of the herd (a converter: her milk changes you, mid-fight and on a loss).
// Beating one sets the flag beat_cowgirl, and from then on the Herd Bull (herd_bull.js) treats you as a threat.
FS.card("Udder Smother", { tags: ["Bovine"], replaces: "Strike", fx: [{ k: "dmg", n: 6 }, { k: "lust", n: 8 }], text: "Deal 6 damage. Apply 8 lust." });
FS.card("Hip Check", { tags: ["Bovine"], replaces: "Strike", fx: [{ k: "dmg", n: 9 }], text: "Deal 9 damage." });
FS.card("Fresh Milk", { tags: ["Bovine", "Milk"], replaces: "Flirt", cd: 2, fx: [{ k: "lust", n: 6 }, { k: "grow", what: "bust", n: 1 }, { k: "tf", form: "bull", n: 1, chance: 0.5 }],
  text: "Feed the target: apply 6 lust, their chest swells, and half the time a part turns bovine. Cooldown 2." });
FS.card("Herd Lullaby", { tags: ["Bovine", "Conditioning"], replaces: "Focus", fx: [{ k: "mental", n: 8 }], text: "Erode 8 Mental." });
FS.card("Big Hug", { tags: ["Bovine"], replaces: "Guard", tele: true, cd: 3, fx: [{ k: "dmg", n: 10 }, { k: "lust", n: 12 }], text: "Deal 10 damage. Apply 12 lust. Wound up a turn ahead. Cooldown 3." });
FS.enemy("cowgirl", { name: "Cowgirl", species: "bull", archetype: "doting milkmaid", sex: "f", hp: 44, reason: "converter", heightRange: [198, 214],
    body: { form: "bull", sex: "f", pro: "she", height: 200, torso: "soft", coin: 6, numbers: { breasts: 16, ass: 9 } },
    tags: ["bull", "cow", "big"], kinkTags: ["huge", "big"], corruptionOnLoss: 0, lossCurse: null, lossTf: { form: "bull", n: 1 },
    lust: { max: 55, resist: 0, likes: ["small", "tiny"], dislikes: [], note: "[placeholder] Wants to mother you, then milk you." },
    desc: `[placeholder: a cowgirl of {{Hollis Farm}} towers over you, seven feet and then some, with an udder-heavy chest straining a gingham dress. She looks you up and down and tuts. "Oh, you poor scrawny thing. Let's get some milk in you."]`,
    mental: 30, weak: "lust", goal: "lust", moves: ["Udder Smother", "Hip Check", "Fresh Milk", "Herd Lullaby", "Big Hug"] });

FS.scene("win_cowgirl", { text: `[placeholder: the cowgirl sits down hard in the grass, flushed and pouting. "Well! You didn't have to be so rough." Across the field, a very large bull has stopped grazing to watch you.]`,
    fx: [{ k: "flag", f: "beat_cowgirl" }],
    choices: [{ text: "Take her coin (6 coin)", fx: [{ k: "coin", n: 6 }] }, { text: "Let her feed you anyway", fx: [{ k: "tf", form: "bull", n: 1 }, { k: "grow", what: "bust", n: 1 }, { k: "lust", n: 6 }, { k: "hp", n: 10 }] }, { text: "Walk away" }] });

FS.scene("lose_cowgirl", { text: `[placeholder: the cowgirl scoops you up like a calf and settles you in her lap with your face against her chest. She doesn't let you up until you've drunk your fill, and then some. "There. Isn't that better? You'll fill out lovely."]`,
    fx: [{ k: "grow", what: "bust", n: 2 }, { k: "grow", what: "ass", n: 1 }, { k: "grow", what: "height", n: 1 }, { k: "mental", n: -2 }] });
