// +endowment consumable dropped by horse foes (horse_man). With a cock: cock and balls grow. Without one: pussy depth and breasts grow.
FS.item("stud_tonic", { name: "[placeholder: stud tonic]", text: "[placeholder: a heavy little bottle that smells of horse and hay.]", kind: "use", value: 20,
  use: [
    { k: "grow", what: "cock", n: 1.5, cond: { tag: "cock" } },
    { k: "grow", what: "balls", n: 1, cond: { tag: "cock" } },
    { k: "grow", what: "pussy", n: 2, cond: { notTag: "cock", tag: "pussy" } },
    { k: "grow", what: "bust", n: 1, cond: { notTag: "cock" } }
  ] });
