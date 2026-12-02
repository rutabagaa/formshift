// Gear (Phase B): a sidegrade, not flat power. Fields: src/wear.js and FORMATS.md. Writer text (batch 1); placeholder numbers.
FS.item("demon_earrings", { name: "Demon's Earrings", text: "A pair of dark red studs that hum faintly when you hold them, and are warm, as if somebody had just taken them out. They go in easily. Getting them out is another matter.",
    equip: { slot: "acc", wear: "A pair of dark red studs gleams in your ears.", stats: { charm: 10, will: -10 }, tags: ["earringed"],
      tick: { every: 8, corr: 1, pressure: { form: "demon", n: 1 }, text: `The studs warm against your ears, and something under your skin leans a little towards them.` },
      cursed: { release: { item: "binding_salt" }, consume: { item: "binding_salt" }, onWear: `The studs slide in and click, and when you reach up to take them out again, they won't come.`, why: "The studs won't budge. A pinch of binding salt might loosen them." },
      look: `Two dark red studs glow in your ears, and your eyes have a brightness about them that wasn't there before.` } });
