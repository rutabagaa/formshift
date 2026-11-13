// Comeback stub: you meet the pig pirate once you have worn his equipment (flag pig_hexed, set by the Gloryhole's cursed outcome).
FS.event("p_pig_pirate", { r: "unique", at: "perryn", area: "docks", cond: { flag: "pig_hexed" }, title: `[placeholder: meeting ${PIG_PIRATE_NAME}]`, h: 1,
    text: `[placeholder: ${PIG_PIRATE_NAME} sees you on the docks and recognises his own equipment on you. He is very pleased]`,
    choices: [
      { text: "Talk to him", fx: [{ k: "flag", f: "met_pig_pirate" }, { k: "mental", n: -2 }] },
      { text: "Walk away", decline: true }
    ] });
