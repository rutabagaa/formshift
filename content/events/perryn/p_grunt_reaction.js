// Placeholder reaction event (Writer is drafting): a local on the docks reacts to you wearing the pig pirate's parts (flag pig_hexed, set by the Gloryhole's cursed outcome).
// Does not introduce the pig pirate himself. Fires once.
FS.event("p_grunt_reaction", { r: "unique", at: "perryn", area: "docks", cond: { flag: "pig_hexed" }, title: "[placeholder: a local reacts to your parts]", h: 1,
    text: `[placeholder: a local on the docks notices what you are wearing between your legs and reacts]`,
    choices: [
      { text: "Let them look", fx: [{ k: "mental", n: -2 }] },
      { text: "Walk away", decline: true }
    ] });
