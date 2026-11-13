// Comeback stub: a chase for your stolen inches (flag stolen_inches, set by the Gloryhole's size thief). Returns them on a pass; repeatable until then.
FS.event("p_size_chase", { r: "local", at: "perryn", area: "docks", cond: { flag: "stolen_inches" }, title: "A Familiar Thief", h: 2,
    text: `[placeholder: you spot the thief from the gloryhole running along the docks with a small jar under one arm. You think it is yours]`,
    choices: [
      { text: "Give chase (Grace check)", check: { stat: "grace", dc: 8 },
        pass: { text: `[placeholder: you catch the thief and take the jar back]`, fx: [{ k: "returnInches" }] },
        fail: { text: `[placeholder: the thief gets away. The jar is still out there]` } },
      { text: "Let it go", decline: true }
    ] });
