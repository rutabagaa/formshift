// The bimbo pool: [placeholder] open while the bimbo flag is set (nothing sets it yet) or your Mental is very low. Sticky: these stay until cleansed.
FS.pool("bimbo", { need: { anyOf: [{ flag: "bimbo" }, { mentalLt: 20 }] }, form: null, revert: false,
  cards: ["Giggle", "Blow a Kiss", "Airhead"], becomes: { Flirt: "Blow a Kiss", Focus: "Airhead" } });
