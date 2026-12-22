// +endowment consumable dropped by horse foes (horse_man).
// Male anatomy only: with a cock, cock and balls grow. With none, a cock (and balls) grows in.
// Female anatomy shrinks: breasts toward flat, and the pussy closes if present.
FS.item("stud_tonic", { name: "[placeholder: stud tonic]", text: "[placeholder: a heavy little bottle that smells of horse and hay.]", kind: "use", value: 20,
  use: [
    { k: "grow", what: "cock", n: 1.5, cond: { tag: "cock" } },
    { k: "grow", what: "balls", n: 1, cond: { tag: "cock" } },
    { k: "organ", op: "add", what: "cock", cond: { notTag: "cock" } },
    { k: "grow", what: "bust", n: -2, cond: { tag: "breasts" } },
    { k: "organ", op: "remove", what: "pussy", cond: { tag: "pussy" } }
  ] });
