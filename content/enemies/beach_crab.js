// Perryn Beach: a crab. No TF and no lust (lust.max 0 makes it immune). Placeholder numbers; mechanics are Dev's.
// DEV: no crab species or creature body exists; the body below is a human placeholder (it needs a creature body with no genitals), and its pronoun "it" is a placeholder too.
FS.card("Crab Pinch", { replaces: "Strike", fx: [{ k: "dmg", n: 7 }], text: "Deal 7 damage." });
FS.card("Crab Shell Up", { replaces: "Guard", fx: [{ k: "block", n: 6 }], text: "Gain 6 block." });
FS.enemy("beach_crab", { name: "Shore Crab", species: "human", archetype: "territorial crab", hp: 22, reason: "none",
    body: { form: "human", sex: "m", pro: "it", height: 45, size: "tiny", coin: 4 },
    tags: ["crab"], kinkTags: [], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 0, resist: 0, likes: [], dislikes: [], note: "A crab. Not interested." },
    desc: `A big rust-red shore crab, broad as a dinner plate, sidles out from under a ledge of weed with one oversized claw held high like a challenge. Its eyes stand up on stalks and swivel to follow you, and it clicks its smaller claws together in a quick dry rattle that sounds very much like a warning.`,
    mental: 10, weak: "hp", goal: "hp", moves: ["Crab Pinch", "Crab Shell Up"] });
FS.scene("win_beach_crab", { npc: "beach_crab", text: `The crab goes over on its back, legs paddling the air, and then rights itself with a scuttle and a final dignified click before it backs away into the weed. The big claw it dropped lies on the stones, still twitching a little, and the meat in it looks very good indeed.`,
    choices: [{ text: "Crack the claw for the meat", fx: [{ k: "item", id: "healing_ration" }] }, { text: "Leave it" }] });
FS.scene("lose_beach_crab", { npc: "beach_crab", text: `You stumble on the wet stones, and the crab is on you at once, nipping at your [foot], snatching at your purse-string, and dragging a few coins out into the weed before it retreats, clicking in what sounds very like triumph.[if naked] You are left sitting on the shingle with nothing to cover the insult.[/if]`,
    fx: [{ k: "coin", n: -3 }, { k: "mental", n: -2 }] });
