// The Herd Bull guards Hollis Farm's cows. He ignores you until you beat a cowgirl (flag beat_cowgirl); then he is very hard and very aggressive, and can't be fled.
// Each loss is one cowgirl TF step, then rolls ONE effect from the pool below (more cowgirl, a lock accessory, a cow name, Bull-Broken, Herd-Bound). With both Bull-Broken and Herd-Bound, a loss can end the run.
FS.card("Horn Hook", { core: "Physical", tags: ["Cow"], replaces: "Strike", fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
FS.card("Trample", { core: "Physical", tags: ["Cow"], tele: true, cd: 3, fx: [{ k: "dmg", n: 22, pierce: true }], text: "Deal 22 damage. Ignores block. Wound up a turn ahead. Cooldown 3." });
FS.card("Bellow", { core: "Trick", tags: ["Cow", "Conditioning"], replaces: "Flirt", fx: [{ k: "mental", n: 5 }, { k: "weaken" }], text: "Erode 5 Will. The target's next attack deals half." });
FS.card("Claim", { core: "Trick", tags: ["Cow", "Musk"], replaces: "Focus", cd: 2, fx: [{ k: "dmg", n: 6 }, { k: "lust", n: 14 }, { k: "tf", form: "bull", n: 1, chance: 0.3 }], text: "Deal 6 damage. Apply 14 lust. A 3 in 10 chance a part turns bovine. Cooldown 2." });
FS.card("Stamp and Snort", { core: "Physical", tags: ["Cow"], replaces: "Guard", fx: [{ k: "block", n: 10 }, { k: "dmg", n: 6 }], text: "Gain 10 block. Deal 6 damage." });
FS.card("Frenzy", { core: "Physical", tags: ["Cow"], replaces: "Strike", cd: 2, fx: [{ k: "dmg", n: 9 }, { k: "dmg", n: 7, vs: { hpBelow: 0.5 } }], text: "Deal 9 damage. +7 if the target is under half HP. Cooldown 2." });
FS.enemy("herd_bull", { name: "Herd Bull", species: "bull", archetype: "jealous herd guard", hp: 54, reason: "converter", heightRange: [230, 245], unfleeable: true,
    body: { form: "bull", sex: "m", pro: "he", height: 236, build: "stocky", organs: { cock: { len: 20 } }, coin: 12 },
    tags: ["bull", "horned", "big"], kinkTags: ["breeder", "rutting", "huge", "big"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 70, resist: 0.25, likes: ["cow"], dislikes: [], note: "[placeholder] Possessive. Every cow on the farm is his, and you hurt one." },
    desc: `[placeholder: the Herd Bull of {{Hollis Farm}}. Nearly eight feet of black hide, horns like a gate, a ring through his nose. He has seen what you did to one of his cows, and he lowers his head.]`,
    mental: 40, weak: "lust", goal: "hp", moves: ["Horn Hook", "Trample", "Bellow", "Claim", "Stamp and Snort", "Frenzy", "Herd Call"] });

FS.scene("win_herd_bull", { text: `[placeholder: the Herd Bull goes down on his knees, blowing hard. The cows at the fence have gone very quiet.]`,
    choices: [{ text: "Take his coin", fx: [{ k: "coin", n: 12 }] }, { text: "Walk away" }] });

// The loss pool. Conds keep an effect from repeating; weights are placeholders. The prose is placeholder throughout.
const HERD_COW_NAMES = ["Daisy", "Buttercup", "Clover", "Bessie", "Honey", "Maple", "Peaches", "Dolly", "Nellie", "Rosie"];
const HERD_LOCK = (id, what) => ({ id: "lock_" + id.toLowerCase().replace(/\W+/g, "_"), w: 2, cond: { notCurse: id },
  text: `[placeholder: while you're still dazed, the farmhands fit you with ${what}. Something about home slips out of reach as they do.]`,
  fx: [{ k: "curse", pool: [id] }, { k: "mental", n: -5 }, { k: "record", art: "a cow of Hollis Farm" }] });
FS.scene("lose_herd_bull", { text: `[placeholder: the Herd Bull pins you in the mud and takes his time making clear whose farm this is.]`,
    fx: [{ k: "cowgirl", n: 1 }, { k: "roll", list: [
      { id: "more_cow", w: 4, text: `[placeholder: afterwards the cows take turns feeding you, and you grow into it.]`,
        fx: [{ k: "cowgirl", n: 2 }, { k: "mental", n: -3 }] },
      HERD_LOCK("Cowbell", "a cowbell on a collar"), HERD_LOCK("Ear Tag", "an ear tag"), HERD_LOCK("Nipple Rings", "a pair of nipple rings"), HERD_LOCK("Nose Ring", "a nose ring"),
      { id: "cow_name", w: 2, fx: [{ k: "rename", names: HERD_COW_NAMES, text: "[placeholder: the farmhands call you [newname] now. After a while, so do you.]" }, { k: "mental", n: -3 }] },
      { id: "bull_broken", w: 1, cond: { notCurse: "Bull-Broken" }, text: `[placeholder: something in you gives way for good.]`, fx: [{ k: "curse", pool: ["Bull-Broken"] }] },
      { id: "herd_bound", w: 1, cond: { notCurse: "Herd-Bound" }, text: `[placeholder: the thought of the ship makes you uneasy now.]`, fx: [{ k: "curse", pool: ["Herd-Bound"] }] },
      { id: "the_herd", w: 6, cond: { allOf: [{ curse: "Bull-Broken" }, { curse: "Herd-Bound" }] }, text: `The Herd Bull's horns come down on either side of your head, and you don't try to stand.`, fx: [{ k: "badEnd", id: "herd" }] }
    ] }] });
