FS.event("p_lamp_stair", { r: "local", at: "perryn", area: "lamp_stair", once: true, blurb: "Someone has lit the lamp.", title: "A Lit Lamp", h: 1, time: ["evening", "night"],
    text: `[placeholder: at the top of the stair, someone has lit the old harbour lamp. A kettle sits beside it, still warm, and a note: DON'T.]`,
    choices: [{ text: "Put out the lamp", fx: [{ k: "mental", n: 2 }] }, { text: "Leave it burning", fx: [{ k: "flag", f: "lamp_left_lit" }] }] });
