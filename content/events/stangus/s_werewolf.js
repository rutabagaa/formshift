// St Angus meadows, night only: a werewolf is out. The meadows are "safe" by day (no ambush roll), so the night encounter comes as an event card.
// Angles: hide (Grace), stand your ground and scare it off (Might / Will), follow it to a den (Luck: coin, or it turns on you), or fight. Placeholder prose for the Writer.
FS.event("s_werewolf", { r: "timed", at: "stangus", area: "meadows", time: ["night"], w: 3, cooldown: 10, h: 1, warn: "tf",
    blurb: "[placeholder] Something big is moving through the grass.", title: "[placeholder] Howling in the Meadow",
    text: "[placeholder: a howl carries across the meadow, close, and the grass parts ahead of you as a werewolf comes into view.]",
    choices: [
      { text: "[placeholder] Hide in the long grass", check: { stat: "grace", dc: 65 },
        pass: { text: "[placeholder: you stay still until it passes.]", fx: [{ k: "stat", s: "grace", n: 2 }] },
        fail: { text: "[placeholder: it hears you move.]", fx: [{ k: "combat", enemy: "werewolf" }] } },
      { text: "[placeholder] Stand your ground and stare it down", check: { stat: "might", dc: 75 },
        pass: { text: "[placeholder: it decides you are not worth the trouble and lopes off.]", fx: [{ k: "stat", s: "will", n: 2 }] },
        fail: { text: "[placeholder: it takes your hesitation for weakness.]", fx: [{ k: "combat", enemy: "werewolf" }] } },
      { text: "[placeholder] Follow it at a distance", roll: [
        { id: "wolf_den_coin", w: 2, text: "[placeholder: it leads you to a den with a few things it dragged there.]", fx: [{ k: "coin", n: 18 }, { k: "stat", s: "luck", n: 2 }] },
        { id: "wolf_den_lust", w: 1, text: "[placeholder: you find the den, and the smell of it leaves you flushed and restless.]", fx: [{ k: "coin", n: 8 }, { k: "lust", n: 12 }] },
        { id: "wolf_den_caught", w: 2, text: "[placeholder: it doubles back and catches you following.]", fx: [{ k: "combat", enemy: "werewolf" }] } ] },
      { text: "[placeholder] Fight it", fx: [{ k: "combat", enemy: "werewolf" }] },
      { text: "[placeholder] Back away", check: { stat: "grace", dc: 55 },
        pass: { text: "[placeholder: you back off slowly and it lets you go.]" },
        fail: { text: "[placeholder: it follows.]", fx: [{ k: "combat", enemy: "werewolf" }] } }
    ] });
