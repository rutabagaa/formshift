// Perryn Beach: a crab guards a rock pool. A fight (no TF, no lust), a grace check to slip by, or leave.
FS.event("p_beach_crab", { r: "local", at: "perryn", area: "beach", h: 1,
    blurb: "A big crab is guarding a rock pool.", title: "Something in the Shallows",
    text: `Among the rocks at the water's edge there is a pool the colour of green glass, with a small pale gleam at the bottom of it, and sitting on the lip like a toll collector is a crab as big as a dinner plate. It raises its great claw as you come near, and the stalks of its eyes lean toward you.`,
    choices: [
      { text: "Fight it", fx: [{ k: "combat", enemy: "beach_crab" }] },
      { text: "Step around it carefully", check: { stat: "grace", dc: 45 },
        pass: { text: `You slide along the far side of the pool on your toes, and the crab turns to follow but never quite catches up. The gleam at the bottom is a small pearl, and the crab is left to resent you from its rock.`, fx: [{ k: "coin", n: 6 }], xp: 3 },
        fail: { text: `Your [foot] skids on the weed, and the crab takes the chance to give it a sharp, businesslike pinch before it retreats to its ledge. The pearl, if there is one, stays where it is.`, fx: [{ k: "mental", n: -2 }] } },
      { text: "Leave" }
    ] });
