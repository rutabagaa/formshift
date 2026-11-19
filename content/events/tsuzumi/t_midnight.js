FS.event("t_midnight", { r: "timed", at: "tsuzumi", area: "springs", time: ["night"], blurb: "Someone else is in the springs.", title: "Midnight Bath", h: 2, text: `[placeholder: a spirit shares the springs with you at midnight]`,
    choices: [{ text: "Let it touch you", fx: [{ k: "pressure", form: "corvid", n: 3 }, { k: "lust", n: 6 }] }, { text: "Get out" }] });
