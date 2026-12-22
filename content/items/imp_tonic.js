// Corrupted +endowment consumable dropped by imps: the stud tonic's growth, plus Corruption. Using it is the player's own choice, so the corr fx is allowed.
FS.item("imp_tonic", { name: "[placeholder: imp tonic]", text: "[placeholder: a small red vial, warm to the touch, that smells faintly of brimstone.]", kind: "use", value: 20,
  use: [
    { k: "grow", what: "cock", n: 1.5, cond: { tag: "cock" } },
    { k: "grow", what: "balls", n: 1, cond: { tag: "cock" } },
    { k: "grow", what: "pussy", n: 2, cond: { notTag: "cock", tag: "pussy" } },
    { k: "grow", what: "bust", n: 1, cond: { notTag: "cock" } },
    { k: "corr", n: 3 }
  ] });
