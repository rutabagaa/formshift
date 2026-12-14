FS.card("Heavy Swing", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
FS.card("Haymaker", { core: "Physical", tele: true, cd: 3, fx: [{ k: "dmg", n: 20 }], text: "Deal 20 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Roar", { core: "Trick", replaces: "Flirt", fx: [{ k: "block", n: 6 }, { k: "weaken" }], text: "Gain 6 block. The target's next attack deals half." });
FS.card("Brace", { core: "Physical", replaces: "Guard", fx: [{ k: "block", n: 12 }], text: "Gain 12 block." });
FS.enemy("orc", { template: "human", name: "Orc Brute", species: "human", archetype: "sweaty bruiser", hp: 40, reason: "none",
    body: { form: "human", origin: "orc", sex: "m", pro: "he", height: 205, build: "stocky", organs: { cock: { len: 9 } }, coin: 10 },
    tags: ["orc", "muscle", "big"], kinkTags: ["suggestible", "proud", "sweaty", "big", "feet"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 40, resist: 0.15, likes: ["small"], dislikes: ["monstrous"], note: "Big, sweaty and plain. Hits hard, thinks slowly." },
    desc: `An orc brute the size of a doorway, all slab muscle and old scars, with chipped tusks, a shaved head, and a dockhand's shirt so soaked with sweat it's gone see-through. He cracks his knuckles at you one at a time, and grins.`,
    mental: 22, weak: "lust", goal: "hp", moves: ["Heavy Swing", "Haymaker", "Roar", "Brace"] });

FS.scene("win_orc", { text: `The orc goes down like a felled mast, and the planks jump under you. He lies there blowing, sweat running off him, and squints up at you with grudging respect. "Huh. Didn't think you had it in you." He thumps the purse on his belt. "Take it, then. And the sticker, if you want it. Never could get the hang of it."`, choices: [{ text: "Take his purse", fx: [{ k: "coin", n: 8 }] }, { text: "Take the long dagger at his belt", cond: { notItem: "parrying_dagger" }, ifUnmet: "hide", fx: [{ k: "item", id: "parrying_dagger" }] }, { text: "Walk away" }] });

FS.scene("lose_orc", { text: `The last blow lifts you clean off your feet, and you come down with the wind knocked out of you. Before you can get up, the orc hauls you up over one shoulder like a sack of meal, your [ass] in the air beside his ear. [if sizegte:large]"Heavy, you," he grunts, staggering[else]"Light, you," he grunts[/if], and carries you off, emptying your pockets one-handed as he goes.[if byLust] On the way, his big hand finds your [ass] and stays there, squeezing, and he chuckles at the noise you make.[/if] He dumps you in [pick]a heap of old nets[|]a puddle[|]an empty fish barrel[/pick] at the end of it, pats you on the head, and wanders off whistling.`, fx: [{ k: "coin", n: -10 }, { k: "mental", n: -2 }] });
