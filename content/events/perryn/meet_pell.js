// Meeting Pell (lantern_fixer). Fail the check and she won't deal with you this run.
FS.event("meet_pell", { r: "local", at: "perryn", area: "underdock", time: ["evening", "night"], meets: "lantern_fixer", npc: "lantern_fixer", h: 1,
    blurb: "A goblin is up a ladder, swearing at a lantern.", title: "The Lantern Ladder",
    text: `(placeholder) A goblin woman is up a rickety ladder, elbow-deep in a broken lantern. The ladder wobbles.`,
    choices: [
      { text: "Steady the ladder.", check: { stat: "grace", dc: 8 },
        pass: { text: `(placeholder) The ladder holds. She climbs down, looks you over, and says to come find her if you need anything fixed. Or fenced.`, fx: [{ k: "unlockNpc", id: "lantern_fixer" }] },
        fail: { text: `(placeholder) The ladder goes. So does she, and the lantern. She blames you, loudly, and stomps off. She won't be dealing with you.`, fx: [{ k: "loseNpc", id: "lantern_fixer" }] } },
      { text: "Leave her to it." } ] });
