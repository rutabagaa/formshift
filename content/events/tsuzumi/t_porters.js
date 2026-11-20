// Placeholder event, and the worked example of fit / prejudice branching (see content/README.md, "Fit and prejudice").
// The "Ask for a private tour" choice is hidden without a cock, greyed (with a reason) when you are too big for the porter, and then branches: a wary porter (prejudice) first, then the porter's favourite size, else the plain scene.
FS.event("t_porters", { r: "fixed", at: "tsuzumi", area: "pier", hours: { from: 7, to: 17 }, npc: "tanuki_porter", blurb: "Tanuki porters carry bags up from the pier.", title: "Tanuki Porters", h: 1, text: `[placeholder: tanuki porters carry guests' bags up from the pier]
[if prej]*(placeholder: the porter's eyes stop on your [prejtag] parts, and the smile goes professional. Reaction: [prejreaction].)*[/if]`,
    choices: [{ text: "Carry a bag", fx: [{ k: "coin", n: 4 }] },
      { text: "\"Any chance of a private tour?\"", gates: [{ cond: { tag: "cock" }, ifUnmet: "hide" }, { cond: { fit: ["small", "ok"] }, why: "Too big for the porter." }],
        next: [{ cond: { prej: true }, scene: "t_porter_wary" }, { cond: { fit: "prefer" }, scene: "t_porter_prefer" }, "t_porter_ok"] },
      { text: "Move on" }] });
FS.scene("t_porter_prefer", { text: `[placeholder: the porter looks you over and likes what is there. A good tour follows]`, fx: [{ k: "lust", n: -20 }] });
FS.scene("t_porter_wary", { text: `[placeholder: the porter stays polite and keeps a table between you. The tour is short and stays on the corridors]` });
FS.scene("t_porter_ok", { text: `[placeholder: the porter gives you a perfectly fine tour, with a few lingering stops]`, fx: [{ k: "lust", n: -10 }] });
