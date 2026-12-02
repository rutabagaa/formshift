// [proposal] Perryn Beach: the leavings of a party nobody admits to. Loot is a luck check; crossing the mess is a grace check, and a slip rolls corruption, a disease (placeholder) or 1-3 truly random TFs.
// DEV: no { k: "tf", form: "random" } or random-part fx exists. The pool below is built at load time from live PARTS, ORGANS and BUILD_PRESETS (every visible slot x every part in it, every cock/pussy type as add/remove/type, balls and breasts add/remove, and extreme grow steps). A real engine fx would replace BEACH_TF. Organ type/remove/add can no-op if the body already lacks or already has that organ; a "set or add" op would land more reliably.
// DEV: the disease is a placeholder (flag beach_sickness, small lust / mental hit). Please look at TiTS's SSTDs for a real system.
// DEV: no item-sell mechanic exists, so the jewellery pays out as coin at once.
var BEACH_TF;
(function () {
  const parts = [], organs = [], grows = [];
  const always = ["head", "covering", "arms", "lowerBody"];
  ["head", "covering", "arms", "lowerBody", "tail", "wings", "horns"].forEach(slot => {
    Object.keys(PARTS[slot] || {}).forEach(id => {
      if (id === "none" && always.includes(slot)) return;
      parts.push({ id: "beachtf_" + slot + "_" + id, w: 1, reason: "contagious", fx: [{ k: "tfPart", slot, id }] });
    });
  });
  Object.keys(BUILD_PRESETS || {}).forEach(id => {
    parts.push({ id: "beachtf_torso_" + id, w: 1, reason: "contagious", fx: [{ k: "tfPart", slot: "torso", id }] });
  });
  Object.keys((ORGANS && ORGANS.cock) || {}).forEach(type => {
    organs.push({ id: "beachtf_addcock_" + type, w: 1, reason: "contagious", fx: [{ k: "organ", op: "add", what: "cock", type }] });
    organs.push({ id: "beachtf_typecock_" + type, w: 1, reason: "contagious", fx: [{ k: "organ", op: "type", what: "cock", type }] });
  });
  Object.keys((ORGANS && ORGANS.pussy) || {}).forEach(type => {
    organs.push({ id: "beachtf_addpussy_" + type, w: 1, reason: "contagious", fx: [{ k: "organ", op: "add", what: "pussy", type }] });
    organs.push({ id: "beachtf_typepussy_" + type, w: 1, reason: "contagious", fx: [{ k: "organ", op: "type", what: "pussy", type }] });
  });
  organs.push({ id: "beachtf_removecock", w: 2, reason: "contagious", fx: [{ k: "organ", op: "remove", what: "cock" }] });
  organs.push({ id: "beachtf_removepussy", w: 2, reason: "contagious", fx: [{ k: "organ", op: "remove", what: "pussy" }] });
  organs.push({ id: "beachtf_addballs", w: 2, reason: "contagious", fx: [{ k: "organ", op: "add", what: "balls" }] });
  organs.push({ id: "beachtf_removeballs", w: 2, reason: "contagious", fx: [{ k: "organ", op: "remove", what: "balls" }] });
  organs.push({ id: "beachtf_addbreasts", w: 2, reason: "contagious", fx: [{ k: "organ", op: "add", what: "breasts", size: 3 }] });
  organs.push({ id: "beachtf_removebreasts", w: 2, reason: "contagious", fx: [{ k: "organ", op: "remove", what: "breasts" }] });
  [
    ["cock", 2], ["cock", -2], ["girth", 2], ["balls", 2], ["bust", 2], ["bust", -2],
    ["belly", 2], ["ass", 2], ["hips", 2], ["pussy", 2], ["weight", 2], ["height", 2], ["height", -2]
  ].forEach(([what, n], i) => {
    grows.push({ id: "beachtf_grow_" + what + (n < 0 ? "_down" : "") + "_" + i, w: 1, reason: "contagious", fx: [{ k: "grow", what, n }] });
  });
  // Balanced categories so a gendered change is about as likely as a part swap, and a size swing is not rare.
  BEACH_TF = { k: "roll", list: [
    { id: "beachtf_cat_part", w: 3, reason: "contagious", fx: [{ k: "roll", list: parts }] },
    { id: "beachtf_cat_organ", w: 3, reason: "contagious", fx: [{ k: "roll", list: organs }] },
    { id: "beachtf_cat_grow", w: 2, reason: "contagious", fx: [{ k: "roll", list: grows }] }
  ] };
})();
FS.event("p_orgy_mess", { r: "local", at: "perryn", area: "beach", warn: "tf", h: 1,
    blurb: "Trampled sand, torn cloth, and a tide of mess.", title: "The Morning After",
    text: `Someone had a very good night here. The sand above the tideline is trampled flat in a wide ring, with [pick]three rumpled blankets and a split wine skin[|]a heap of cushions gone damp with dew and a string of paper lanterns burnt down to their wires[/pick] in the middle of it, and a great many [pick]cups[|]discarded shirts[|]single stockings[/pick] scattered around as though a gale had gone through a wedding. Between them, glistening in the early light, are wide, wet patches of the other thing the night left behind, and the whole beach smells faintly sweet and thoroughly spent.[if stank] Even you notice it, which is saying something.[/if] Here and there, something small and bright glints in the muck.`,
    choices: [
      { text: "Pick through the leavings for anything worth taking", check: { stat: "luck", dc: 75 },
        pass: { text: `Under a blanket, among the damp cushions, your fingers close on [pick]a small gold ring with a tiny red stone[|]a loop of gold earring, one pearl still hanging from it[/pick], and a few coins fallen between the folds. A pawnbroker on the quay would give you a fair price for the jewellery without asking where it came from.`, fx: [{ k: "coin", n: 18 }], xp: 4 },
        fail: { text: `You turn over every cushion and sift the sand through your fingers, and find nothing but sand, a button, and a peeled grape.` } },
      { text: "Pick your way across the mess", check: { stat: "grace", dc: 80 },
        pass: { text: `You cross the ring light and quick, choosing every footfall, and come out the far side with clean [feet] and a dropped coin you noticed on the way.`, fx: [{ k: "coin", n: 3 }], xp: 3 },
        fail: { text: `Halfway across, you put a [foot] down in exactly the wrong place. It is warm, and it is slick, and it clings.`,
          fx: [{ k: "roll", list: [
            { id: "corrupt", w: 4, text: `It sticks to you, and a slow, warm flush climbs through you, and the thing that frightens you is how much you do not mind it. {{Corruption}} sits a little deeper in you afterward, like a coin in a pocket.`, fx: [{ k: "corr", n: 3 }] },
            { id: "sickness", w: 3, text: `By noon you are itching in places you will not name, flushed hot and clammy with a low fever, and you spend the afternoon being very careful about where you sit.`, fx: [{ k: "lust", n: 10 }, { k: "mental", n: -4 }, { k: "flag", f: "beach_sickness" }] },
            { id: "tf_one", w: 3, reason: "contagious", text: `A warmth starts somewhere you cannot place, then rearranges you, and when it fades you are not quite as you were.`, fx: [BEACH_TF] },
            { id: "tf_two", w: 2, reason: "contagious", text: `The mess clings, and a strange heat moves through you in two long waves; each one leaves a change behind.`, fx: [BEACH_TF, BEACH_TF] },
            { id: "tf_three", w: 1, reason: "contagious", text: `The warmth pours through the whole of you in three long surges, and each one leaves you slightly different than the last.`, fx: [BEACH_TF, BEACH_TF, BEACH_TF] }
          ] }] } },
      { text: "Walk around it" }
    ] });
