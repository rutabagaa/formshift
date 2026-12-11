// Mutation pool cards (content/pools/): placeholder text and numbers. The cow, bimbo and lust ones are mostly unwanted.
FS.card("Udder Sway", { core: "Trick", tags: ["Cow", "Milk"], fx: [{ k: "block", n: 5 }, { k: "lust", n: 5 }, { k: "selfLust", n: 2 }], text: "Gain 5 block. Apply 5 lust. Gain 2 lust." });
FS.card("Giggle", { core: "Status", junk: true, tags: ["Bimbo"], fx: [{ k: "selfLust", n: 3 }, { k: "selfMental", n: -1 }], text: "You giggle. Gain 3 lust. Lose 1 Will." });
FS.card("Blow a Kiss", { core: "Trick", tags: ["Bimbo"], fx: [{ k: "lust", n: 9 }, { k: "selfLust", n: 2 }], text: "Apply 9 lust. Gain 2 lust." });
FS.card("Airhead", { core: "Status", junk: true, tags: ["Bimbo"], fx: [{ k: "block", n: 2 }, { k: "selfMental", n: -2 }], text: "Gain 2 block. Lose 2 Will. What were you doing?" });
