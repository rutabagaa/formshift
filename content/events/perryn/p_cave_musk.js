// Perryn Beach Cave: hit-or-miss finds. Three distinct approaches per event (different stats, Luck, bold or careful gambles), each with its own reward and penalty mix. ALL PROSE IS PLACEHOLDER for the Writer.

FS.event("p_cave_musk", { r: "local", at: "perryn", area: "cave", cooldown: 12, h: 1, warn: "tf",
    blurb: "[placeholder] A sweet, heavy smell drifts from a passage.", title: "[placeholder] The Sweet Air",
    text: `[placeholder: a side passage breathes warm, sweet air that makes your head swim.]`,
    choices: [
      { text: "[placeholder] Brave the passage", check: { stat: "will", dc: 60 },
        pass: { text: `[placeholder: you hold your breath and find a cache at the end.]`, fx: [{ k: "coin", n: 12 }] },
        fail: { text: `[placeholder: the smell gets into you. You stagger out flushed, and not quite as you went in.]`, fx: [{ k: "lust", n: 15 }, { k: "randomTf", pool: "wild", count: 1 }] } },
      { text: "[placeholder] Creep in low along the floor", check: { stat: "grace", dc: 60 },
        pass: { text: `[placeholder: below the drifting smell, you find a dropped purse.]`, fx: [{ k: "coin", n: 9 }, { k: "lust", n: 4 }] },
        fail: { text: `[placeholder: you slip on the damp floor and breathe in a lungful.]`, fx: [{ k: "hp", n: -3 }, { k: "lust", n: 10 }, { k: "status", id: "drain_grace" }] } },
      { text: "[placeholder] Hold your nose and look in", roll: [
        { id: "find", w: 1, text: `[placeholder: just inside, a dropped purse.]`, fx: [{ k: "coin", n: 5 }] },
        { id: "dizzy", w: 2, text: `[placeholder: the air leaves you light-headed.]`, fx: [{ k: "status", id: "drain_will" }] },
        { id: "warm", w: 1, text: `[placeholder: the sweetness lingers on your tongue and warms you through.]`, fx: [{ k: "lust", n: 8 }, { k: "randomTf", pool: "wild", count: 1 }] } ] }
    ] });
