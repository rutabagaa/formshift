FS.item("cooling_tonic", { name: "Cooling Tonic", text: "A little blue bottle of cold, bitter tonic. One swallow takes the heat out of you.",
    use: [{ k: "lust", n: -25 }],
    card: { tags: ["Potion"], fx: [{ k: "selfLust", n: -20 }, { k: "selfMental", n: 4 }], text: "Lose 20 lust. Win back up to 4 Mental." } });
