// Gear (Phase B): a sidegrade, not flat power. Fields: src/wear.js and FORMATS.md. Placeholder text and numbers.
FS.item("handlers_collar", { name: "Handler's Collar", text: "[placeholder item] A heavy leather collar with a brass ring and a lock. Whoever fits it to you owns the key; here, that is the price of your freedom.",
    equip: { slot: "acc", wear: "(placeholder) A heavy leather collar with a brass ring is locked around your neck.", stats: { charm: 5, will: -10 }, tags: ["collared"],
      cursed: { release: { coinGte: 300 }, consume: { coin: 300 }, onWear: `(placeholder) The collar locks with a small, final sound.`, why: "(placeholder) The collar is locked. A buyout of 300 coin would open it." },
      look: `(placeholder) A heavy collar sits at your throat, and the ring on it begs to be pulled.` } });
