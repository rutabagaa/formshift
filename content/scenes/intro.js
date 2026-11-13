FS.scene("intro_pencreak", { text: `[placeholder: Pencreak. Your people have sent you off as a tribute, to stop the corruption spreading across the land. They do not expect you to come back.]`,
    choices: [{ text: "Board the boat", next: "intro_currents" }] });

FS.scene("intro_currents", { text: `[placeholder: the currents take the boat. Pencreak is gone behind you, and the chart has stopped matching the sea. You know others were sent before you.]`,
    choices: [{ text: "Sail on", fx: [{ k: "time", n: 30 }, { k: "lust", n: -100 }, { k: "moveTo", loc: "perryn" }] }] });
