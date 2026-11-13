// LUST TAKEOVER cards: never in the deck. As Lust climbs during a fight, ordinary cards in the hand and draw pile are swapped for these (see updateTakeover).
// They revert when the fight ends. level = first takeover level that can produce it. needAny: only appears if the body has one of those tags.
// (Kink cards are made by FS.kink, not here.)

FS.card("Distracted", { takeover: true, level: 1, cost: 1, unplayable: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 2 }], text: "Unplayable. At end of turn, if in hand: Gain 2 lust." });
FS.card("Aroused", { takeover: true, level: 1, cost: 0, unplayable: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 2 }], text: "Unplayable. At end of turn, if in hand: Gain 2 lust." });
FS.card("Weighed Down", { takeover: true, level: 1, cost: 0, unplayable: true, needAny: ["bigcock", "bigbust", "bigass", "taur"], fx: [], trig: [{ when: "handEnd", k: "selfLust", n: 3 }], text: "Unplayable. At end of turn, if in hand: Gain 3 lust." });
FS.card("Touch Yourself", { takeover: true, level: 1, cost: 0, fx: [{ k: "selfLust", n: 5 }], text: "Gain 5 lust." });
FS.card("Beg", { takeover: true, level: 2, cost: 1, fx: [{ k: "selfLust", n: 8 }, { k: "foeLust", n: BEG_FOE_LUST, chance: BEG_FOE_CHANCE, text: "(placeholder: your begging seems to work on them)" }], text: "Gain 8 lust. Half the time, they get 5 lust too." });
FS.card("Present Yourself", { takeover: true, level: 3, cost: 1, fx: [{ k: "selfLust", n: 10 }], text: "Gain 10 lust." });
FS.card("Moan", { takeover: true, level: 4, cost: 1, fx: [{ k: "selfLust", n: 9 }], text: "Gain 9 lust." });
FS.card("Drop To Your Knees", { takeover: true, level: 5, cost: 0, fx: [{ k: "selfLust", n: 15 }], text: "Gain 15 lust." });
FS.card("Give In", { takeover: true, level: 6, cost: 0, fx: [{ k: "selfLust", n: 30 }], text: "Gain 30 lust." });
