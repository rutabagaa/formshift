// Corrupted +endowment consumable dropped by imps: the stud tonic's changes, plus Corruption. Using it is the player's own choice, so the corr fx is allowed.
// Male anatomy only: with a cock, cock and balls grow. With none, a cock (and balls) grows in.
// Female anatomy shrinks: breasts toward flat, and the pussy closes if present.
FS.item("imp_tonic", { name: "[placeholder: imp tonic]", text: "[placeholder: a small red vial, warm to the touch, that smells faintly of brimstone.]", kind: "use", value: 20,
  use: [
    { k: "grow", what: "cock", n: 1.5, cond: { tag: "cock" } },
    { k: "grow", what: "balls", n: 1, cond: { tag: "cock" } },
    { k: "organ", op: "add", what: "cock", cond: { notTag: "cock" } },
    { k: "grow", what: "bust", n: -2, cond: { tag: "breasts" } },
    { k: "organ", op: "remove", what: "pussy", cond: { tag: "pussy" } },
    { k: "corr", n: 3 }
  ] });
