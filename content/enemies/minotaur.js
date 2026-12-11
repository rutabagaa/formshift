// The minotaur's musk is contagious: Rut Musk can start a bull change mid-fight.
FS.card("Gore", { core: "Physical", tags: ["Cow"], replaces: "Strike", fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
FS.card("Bull Rush", { core: "Physical", tags: ["Cow"], tele: true, cd: 3, fx: [{ k: "dmg", n: 22 }], text: "Deal 22 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Snort", { core: "Trick", tags: ["Cow", "Musk"], replaces: "Flirt", fx: [{ k: "lust", n: 8 }, { k: "block", n: 6 }], text: "Apply 8 lust. Gain 6 block." });
FS.card("Rut Musk", { core: "Trick", tags: ["Cow", "Musk"], replaces: "Guard", cd: 3, fx: [{ k: "lust", n: 10 }, { k: "tf", form: "bull", n: 1, chance: 0.25 }], text: "Apply 10 lust. A 1 in 4 chance the target changes a part toward bull. Cooldown 3." });
FS.card("Pin Down", { core: "Physical", tags: ["Cow"], replaces: "Focus", fx: [{ k: "dmg", n: 7 }, { k: "lust", n: 10 }], text: "Deal 7 damage. Apply 10 lust." });
FS.enemy("minotaur", { name: "Minotaur", species: "bull", archetype: "rutting bull", hp: 44, reason: "contagious",
    body: { form: "bull", sex: "m", pro: "he", height: 204, organs: { cock: { len: 15 } }, coin: 8 },
    tags: ["bull", "horned", "big"], kinkTags: ["rutting", "huge", "big"], corruptionOnLoss: 0, lossCurse: ["Rut"], lossCurseChance: 0.5, lossTf: { form: "bull", n: 1 },
    lust: { max: 50, resist: 0.1, likes: ["small", "passing"], dislikes: [], note: "[placeholder] Contagious musk. A roving, horny bull. Charges for big damage." },
    desc: `The minotaur is huge before you count the horns: a wall of brown hide and muscle with a brass ring through his nose. He wears a leather belt with a purse on it and nothing else. His enormous cock hangs half-hard between his thighs, dark and wet at the tip, over a pair of balls as big as your fists. You smell him before you see him. Hot musk, sweat and hay, carried on the wind across the whole field. He snorts, scrapes the dirt with a hoof, and lowers his horns.`,
    mental: 30, weak: "lust", goal: "hp", moves: ["Gore", "Bull Rush", "Snort", "Rut Musk", "Pin Down"] });

FS.scene("win_minotaur", { text: `The minotaur drops to one knee, then onto his back in the grass, chest heaving. His cock hasn't softened at all. It lies up along his belly, all of it, leaking a clear puddle into his hide.
"Hrrn. Good fight," he rumbles. "You want something, take it. Purse is on the belt."
He doesn't get up. He watches you and lets his thighs fall a little wider.`, choices: [{ text: "Take his coin", fx: [{ k: "coin", n: 8 }] }, { text: "Spend time with him", fx: [{ k: "lust", n: -20 }, { k: "mental", n: 2 }] }, { text: "Walk away" }] });

FS.scene("lose_minotaur", { text: `You hit the dirt and stay there. The minotaur's hand closes over the back of your neck and rolls you onto your front, easy as turning a sack of feed. He drops his weight on you. His musk is everywhere now, in your nose and your mouth, so thick you can taste it.
[x]He spits in his palm, slicks his cock and lines up. [if pussy]He finds your pussy and shoves in, all that hot bull stretching you open until his balls slap against you.[else]He pushes against your ass until it gives, then works himself in an inch at a time, grunting, until his balls press against you.[/if] Then he ruts. No rhythm, no care, only long hard strokes that shove you forward through the grass. He snorts hot breath on your neck. When he cums he bellows and holds himself deep, and you feel it pump into you, more and more, until it leaks out around him and runs down your thighs.
He pulls out with a wet sound and pats your rump. "Good," he says, and walks off.[|]He grinds against you, slow and heavy, until he bellows and soaks your back. Then he pats your rump and walks off.[/x]
You lie there a long while. Your skin is hot all over. When you sniff your wrist, the musk is coming off you too.`, fx: [{ k: "mental", n: -4 }, { k: "stretch", n: 2, unless: "pussy" }] });
