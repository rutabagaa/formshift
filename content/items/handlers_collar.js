// Gear (Phase B): a sidegrade, not flat power. Fields: src/wear.js and FORMATS.md. Writer text (batch 1); placeholder numbers.
FS.item("handlers_collar", { name: "Handler's Collar", text: "A heavy leather collar with a brass ring and a lock. Whoever fits it to you holds the key; here, the key is a price.",
    equip: { slot: "acc", wear: "A heavy leather collar with a brass ring is locked around your neck.", stats: { charm: 5, will: -10 }, tags: ["collared"],
      cursed: { release: { coinGte: 300 }, consume: { coin: 300 }, onWear: `The collar closes around your throat, and the lock shuts with a small, final sound.`, why: "The collar is locked. Somebody would have to buy you out of it." },
      look: `A heavy collar sits at your throat, and the brass ring on the front is just the right size for a finger, or a leash.` } });
