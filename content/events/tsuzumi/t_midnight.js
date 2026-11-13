FS.event("t_midnight", { r: "timed", at: "tsuzumi", area: "springs", time: ["night"], title: "Midnight Bath", h: 2, text: `[placeholder: a spirit shares the springs with you at midnight]`,
    choices: [{ text: "Let it touch you (corvid transformation +3)", fx: [{ k: "pressure", form: "corvid", n: 3 }, { k: "lust", n: 6 }] }, { text: "Get out" }] });
