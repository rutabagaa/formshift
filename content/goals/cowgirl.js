// The cowgirl TF (fx { k: "cowgirl", n }, cards, the herd's losses): bull parts first-come, then a cow pussy (once two cow parts are in) that replaces
// any cock, a softer, heavier frame, wide hips, big breasts and a big ass, and height. Pick mode chooses among ANY open step, so the areas mix.
// Once female with four cow parts, the herd's idea of you wins: she/her, once per body. Engine: src/goals.js; docs/BODY_SYSTEM.md
FS.goal("cowgirl", { template: "bull", pickFrom: 99,
  steps: [
    { id: "cowpussy", if: { spGte: ["bull", 2] }, organ: { op: "add", what: "pussy", type: "bull" } },
    { id: "nocock", if: { spGte: ["bull", 2], hasPussy: true }, organ: { op: "remove", what: "cock", which: "all" } },
    { id: "soft", grow: { what: "tone", n: -2, to: 25 } },
    { id: "heavy", grow: { what: "weight", n: 1, to: 55 } },
    { id: "hips", grow: { what: "hips", n: 1, to: 9 } },
    { id: "bust", grow: { what: "bust", n: 2, to: 14 } },
    { id: "bust_more", if: { measure: { bust: { gte: 14 } } }, grow: { what: "bust", n: 1, to: 18 } },
    { id: "ass", grow: { what: "ass", n: 1, to: 9 } },
    { id: "height", grow: { what: "height", n: 1, to: 240 } },
    { id: "cowpro", free: true, once: true, if: { spGte: ["bull", 4], gender: "female" },
      fx: [{ k: "pro", pro: "she", text: "(placeholder) Somewhere between the bell and the milking, you stopped thinking of yourself as anything but a cow-girl." }] }
  ] });
