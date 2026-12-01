// Lasting effect (kept from Phase B Milk-Swollen). Placeholder id and name: brandy will propose both.
// Engine fields are unchanged (needTag, bodyTags, days, daily, cards, look). Source: a labelled draught at the tonic stall.
FS.curse("lactation_placeholder", { name: "[milk effect]", removeCost: 25, tags: ["Curse", "Milk"], icon: "\u2740", brief: "Heavy and leaking", needTag: "breasts", bodyTags: ["lactating"], days: 6, cards: ["Udder Sway"],
    daily: [{ k: "grow", what: "bust", n: 1, max: 12 }, { k: "libido", n: 2 }],
    look: `(placeholder) Your breasts are full to aching, and damp patches spread through anything you wear.`,
    text: "[placeholder] [milk effect]: for six days your chest swells a cup each morning (up to a point) and you leak. Needs a chest. Libido +2 a day. A Udder Sway takes a slot in your deck." });
