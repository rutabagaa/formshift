// [proposal] Perryn Beach: the leavings of a party nobody admits to. Loot is a luck check; crossing the mess is a grace check, and a slip rolls corruption, a disease (placeholder) or 1-3 truly random TFs.
// The TFs are fx randomTf, pool "wild" (content/parts/_random_tf.js, docs/BODY_SYSTEM.md §19): each roll retries until the body really changes.
// DEV: the disease is a placeholder (flag beach_sickness, small lust / mental hit). Please look at TiTS's SSTDs for a real system.
// The jewellery is an item (party_jewellery) to sell: the pawn counter (off the outfitter) or the curio stall.
FS.event("p_orgy_mess", { r: "local", at: "perryn", area: "beach", warn: "tf", h: 1,
    blurb: "Trampled sand, torn cloth, and a tide of mess.", title: "The Morning After",
    text: `Someone had a very good night here. The sand above the tideline is trampled flat in a wide ring, with [pick]three rumpled blankets and a split wine skin[|]a heap of cushions gone damp with dew and a string of paper lanterns burnt down to their wires[/pick] in the middle of it, and a great many [pick]cups[|]discarded shirts[|]single stockings[/pick] scattered around as though a gale had gone through a wedding. Between them, glistening in the early light, are wide, wet patches of the other thing the night left behind, and the whole beach smells faintly sweet and thoroughly spent.[if stank] Even you notice it, which is saying something.[/if] Here and there, something small and bright glints in the muck.`,
    choices: [
      { text: "Pick through the leavings for anything worth taking", check: { stat: "luck", dc: 50 },
        pass: { text: `Under a blanket, among the damp cushions, your fingers close on [pick]a small gold ring with a tiny red stone[|]a loop of gold earring, one pearl still hanging from it[/pick], and a few coins fallen between the folds. A pawnbroker on the quay would give you a fair price for the jewellery without asking where it came from.`, fx: [{ k: "item", id: "party_jewellery" }, { k: "coin", n: 2 }], xp: 4 },
        fail: { text: `You turn over every cushion and sift the sand through your fingers, and find nothing but sand, a button, and a peeled grape.` } },
      { text: "Pick your way across the mess", check: { stat: "grace", dc: 55 },
        pass: { text: `You cross the ring light and quick, choosing every footfall, and come out the far side with clean [feet] and a dropped coin you noticed on the way.`, fx: [{ k: "coin", n: 3 }], xp: 3 },
        fail: { text: `Halfway across, you put a [foot] down in exactly the wrong place. It is warm, and it is slick, and it clings.`,
          fx: [{ k: "roll", list: [
            { id: "corrupt", w: 4, text: `It sticks to you, and a slow, warm flush climbs through you, and the thing that frightens you is how much you do not mind it. {{Corruption}} sits a little deeper in you afterward, like a coin in a pocket.`, fx: [{ k: "corr", n: 3 }] },
            { id: "sickness", w: 3, text: `By noon you are itching in places you will not name, flushed hot and clammy with a low fever, and you spend the afternoon being very careful about where you sit.`, fx: [{ k: "lust", n: 10 }, { k: "mental", n: -4 }, { k: "flag", f: "beach_sickness" }] },
            { id: "tf_one", w: 3, reason: "contagious", text: `A warmth starts somewhere you cannot place, then rearranges you, and when it fades you are not quite as you were.`, fx: [{ k: "randomTf", pool: "wild", count: 1 }] },
            { id: "tf_two", w: 2, reason: "contagious", text: `The mess clings, and a strange heat moves through you in two long waves; each one leaves a change behind.`, fx: [{ k: "randomTf", pool: "wild", count: 2 }] },
            { id: "tf_three", w: 1, reason: "contagious", text: `The warmth pours through the whole of you in three long surges, and each one leaves you slightly different than the last.`, fx: [{ k: "randomTf", pool: "wild", count: 3 }] }
          ] }] } },
      { text: "Walk around it" }
    ] });
