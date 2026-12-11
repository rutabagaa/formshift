// Rare TF cards: they progress your state in a form (pressure toward that species; 3 pressure converts another part) or deepen affinity.
// Marked with tf: true (Transformation frame, band and tag). Names are prefixed "TF:" so they read clearly in the deck.
// Species attack and utility cards must not add pressure; those live in content/cards/species.js and content/cards/sea_tf.js.
// Unlock at 3+ parts of the species (DECK_RULES). Placeholder numbers and text.

FS.card("TF: Nest Urge", { core: "Trick", tf: true, sp: "rat", replaces: "Focus", fx: [{ k: "lust", n: 5 }, { k: "pressure", form: "rat", n: 2 }], text: "[placeholder] Apply 5 lust. +2 rat pressure." });
FS.card("TF: Hellward", { core: "Trick", tf: true, tags: ["Hex"], sp: "demon", replaces: "Focus", fx: [{ k: "selfLust", n: 4 }, { k: "pressure", form: "demon", n: 2 }], text: "[placeholder] Gain 4 lust. +2 demon pressure." });
FS.card("TF: Rut Deepens", { core: "Trick", tf: true, sp: "stag", replaces: "Focus", fx: [{ k: "block", n: 5 }, { k: "pressure", form: "stag", n: 2 }], text: "[placeholder] Gain 5 block. +2 stag pressure." });
FS.card("TF: Molting Urge", { core: "Trick", tf: true, sp: "corvid", replaces: "Focus", fx: [{ k: "draw", n: 1 }, { k: "pressure", form: "corvid", n: 2 }], text: "[placeholder] Draw 1. +2 corvid pressure." });
FS.card("TF: Green Spread", { core: "Trick", tf: true, sp: "goblin", replaces: "Focus", fx: [{ k: "draw", n: 1 }, { k: "pressure", form: "goblin", n: 2 }], text: "[placeholder] Draw 1. +2 goblin pressure." });
FS.card("TF: Foxfire", { core: "Trick", tf: true, tags: ["Hypnosis"], sp: "fennec", replaces: "Focus", fx: [{ k: "mental", n: 4 }, { k: "pressure", form: "fennec", n: 2 }], text: "[placeholder] Erode 4 Mental. +2 fennec pressure." });
FS.card("TF: Pack Mark", { core: "Trick", tf: true, sp: "gnoll", replaces: "Focus", fx: [{ k: "lust", n: 5 }, { k: "selfLust", n: 3 }, { k: "pressure", form: "gnoll", n: 2 }], text: "[placeholder] Apply 5 lust. Gain 3 lust. +2 gnoll pressure." });
FS.card("TF: River Take", { core: "Trick", tf: true, sp: "otter", replaces: "Focus", fx: [{ k: "block", n: 5 }, { k: "pressure", form: "otter", n: 2 }], text: "[placeholder] Gain 5 block. +2 otter pressure." });
FS.card("TF: Stybound", { core: "Trick", tf: true, sp: "pig", replaces: "Focus", fx: [{ k: "lust", n: 6 }, { k: "pressure", form: "pig", n: 2 }], text: "[placeholder] Apply 6 lust. +2 pig pressure." });
FS.card("TF: Blubber In", { core: "Trick", tf: true, sp: "seal", replaces: "Focus", fx: [{ k: "block", n: 6 }, { k: "pressure", form: "seal", n: 2 }], text: "[placeholder] Gain 6 block. +2 seal pressure." });
FS.card("TF: Current Pull", { core: "Trick", tf: true, sp: "eel", replaces: "Focus", fx: [{ k: "lust", n: 5 }, { k: "pressure", form: "eel", n: 2 }], text: "[placeholder] Apply 5 lust. +2 eel pressure." });
FS.card("TF: Tusk Growth", { core: "Trick", tf: true, sp: "walrus", replaces: "Focus", fx: [{ k: "block", n: 6 }, { k: "pressure", form: "walrus", n: 2 }], text: "[placeholder] Gain 6 block. +2 walrus pressure." });
FS.card("TF: Herd Deepens", { core: "Trick", tf: true, tags: ["Cow"], sp: "bull", replaces: "Focus", fx: [{ k: "lust", n: 5 }, { k: "pressure", form: "bull", n: 2 }], text: "[placeholder] Apply 5 lust. +2 cow pressure." });
