FS.event("s_night_lights", { r: "timed", at: "stangus", area: "backfields", time: ["night"], title: "Lights in the Field", h: 2, text: `[placeholder: strange lights move in the field at night]`,
    choices: [{ text: "Follow them", fx: [{ k: "combat", enemy: "minotaur" }] }, { text: "Stay away" }] });
