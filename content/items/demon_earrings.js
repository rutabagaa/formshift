// Gear (Phase B): a sidegrade, not flat power. Fields: src/wear.js and FORMATS.md. Placeholder text and numbers.
FS.item("demon_earrings", { name: "Demon's Earrings", text: "[placeholder item] A pair of dark red studs that hum faintly. They go on easily. They come off only with salt.",
    equip: { slot: "acc", wear: "(placeholder) A pair of dark red studs gleams in your ears.", stats: { charm: 10, will: -10 }, tags: ["earringed"],
      tick: { every: 8, corr: 1, pressure: { form: "demon", n: 1 }, text: `(placeholder) The studs warm against your ears, and something under your skin leans a little toward them.` },
      cursed: { release: { item: "binding_salt" }, consume: { item: "binding_salt" }, onWear: `(placeholder) The studs slide in and click, and when you reach up to feel them, they are not coming out.`, why: "(placeholder) The studs will not budge. A pinch of binding salt might loosen them." },
      look: `(placeholder) Two dark red studs glow in your ears, and your eyes look a little too bright.` } });
