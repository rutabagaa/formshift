// Male goblins fight: cutlass work, a telegraphed lunge, and jeering.
FS.card("Cutlass Slash", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
FS.card("Lunge", { core: "Physical", tele: true, cd: 3, fx: [{ k: "dmg", n: 17 }], text: "Deal 17 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Jeer", { core: "Trick", replaces: "Flirt", fx: [{ k: "dmg", n: 4 }, { k: "weaken" }], text: "Deal 4 damage. The target's next attack deals half." });
FS.enemy("goblin_m", { name: "Goblin Pirate (M)", species: "goblin", archetype: "cutthroat", hp: 28, reason: "none",
    body: { form: "goblin", sex: "m", pro: "he", height: 140, coin: 12 },
    tags: ["goblin", "pirate"], kinkTags: ["swallowable", "mocking", "sweaty", "feet"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 30, resist: -0.25, likes: ["small"], dislikes: [], note: "Quick to pick a fight, and quicker to lose his head over a pretty face." },
    desc: `A scrawny goblin cutthroat with a rusty cutlass, a red rag knotted round his head, and a great deal more nerve than size. He's all knees and elbows and grin, and he smells strongly of bilge and old sweat.`,
    mental: 22, weak: "lust", goal: "hp", lasting: { chance: 0.45, base: [1, 3], capTemp: { n: -15, hours: 8 } },
    moves: ["Cutlass Slash", "Lunge", "Jeer", "Needle Jibe"] });

// A loss may change you only if the foe has a reason (ENEMIES[*].reason: contagious or converter). See docs/COMBAT_AUDIT.md.
FS.scene("win_goblin_m", { text: `The goblin's cutlass goes clattering off across the planks, and he sits down hard on his backside after it, scowling up at you. "Alright! Alright, you win, you [if sizegte:large]great lump[else]menace[/if]. Don't hit me again." He fishes a little purse out of his shirt and holds it up, tight-lipped. "That's all I've got. Honest." He thinks about it. "Mostly."`, choices: [{ text: "Take his purse", fx: [{ k: "coin", n: 8 }] }, { text: "Walk away" }] });

FS.scene("lose_goblin_m", { text: `You go down, and before you can get up, the goblin is sat on your chest with his cutlass at your throat and a nasty grin on his face. "Toll," he says, and goes through your pockets with his free hand, quick and practised, and helps himself. [if byLust]He notices the state you're in, and snickers, and grinds himself against you through his breeches until you're squirming, and then leaves you like that.[else][if bare_below]Then he looks down at the rest of you, and snickers. "Not even a pair of trousers. Rough week, eh?"[else][pick]Then he slaps your cheek, not hard, and laughs at you.[|]Then he spits on the planks beside your head, for good measure.[/pick][/if][/if] He's off over the rail before you've got your breath back.`, fx: [{ k: "coin", n: -8 }, { k: "mental", n: -3 }] });
