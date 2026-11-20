// The gnoll: Mudge's moves (convict_gnoll), and the foe you fight if you hunt him down in your old body. Not in any encounter table. Placeholder.
FS.enemy("gnoll", { name: "Gnoll", species: "gnoll", archetype: "brute", sex: "m", hp: 42, reason: "none",
    body: { form: "gnoll", sex: "m", pro: "he", torso: "obese", coin: 6, traits: ["stank", "pithair", "butthair"] },
    tags: ["gnoll", "furred"], kinkTags: ["musky", "huge"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 40, resist: 0, likes: [], dislikes: [], note: "[placeholder] Loud, filthy and shameless." },
    desc: `[placeholder: a huge, fat, spotted gnoll, and you can smell him from here]`,
    mental: 28, weak: "mental", goal: "lust", moves: ["Belly Flop", "Wink and Grin", "Boarding Axe"] });
FS.scene("win_gnoll", { text: `[placeholder: the gnoll goes down, cackling]` });
FS.scene("lose_gnoll", { text: `[placeholder: the gnoll sits on you]` });
