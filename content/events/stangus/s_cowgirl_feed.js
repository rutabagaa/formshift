// A doting cowgirl wants to feed you up until you are a fitting member of the herd. Fighting her (and winning) is what makes the Herd Bull hostile.
FS.event("s_cowgirl_feed", { r: "local", w: 4, at: "stangus", area: "farmlands", blurb: "A big cowgirl leans over the fence.", warn: "tf", title: "A Doting Cowgirl", h: 1,
    text: `[placeholder: a huge cowgirl leans over the fence and coos at you. You're [height] in size, and she has to bend a long way down. "Look at you, all skin and bone! Come here and let Mama fix that."]`,
    choices: [
      { text: "Let her feed you", fx: [{ k: "cowgirl", n: 1 }, { k: "lust", n: 8 }, { k: "mental", n: -2 }, { k: "hp", n: 10 }] },
      { text: "Fight her off", fx: [{ k: "combat", enemy: "cowgirl" }] },
      { text: "Slip away", check: { stat: "grace", dc: 70 }, pass: { text: `[placeholder: you duck under her arm and away]` }, fail: { text: `[placeholder: she catches you by the collar, laughing]`, fx: [{ k: "combat", enemy: "cowgirl" }] } }
    ] });
