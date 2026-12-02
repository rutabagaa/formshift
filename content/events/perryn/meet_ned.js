// Meeting Ned Pike (perryn_local, skewer seller). He can't be lost: a failed haggle just doesn't unlock him, and the event comes back.
FS.event("meet_ned", { r: "local", at: "perryn", area: "market_street", time: ["morning", "afternoon"], meets: "perryn_local", npc: "perryn_local", h: 1,
    blurb: "A skewer seller waves one under your nose.", title: "Something on a Stick",
    text: `A stocky human with a sunburnt nose leans out from behind a half-barrel of glowing coals and waves a skewer right under your nose, the fish still sizzling and the fat dripping onto the boards. "Two coin! Best on the street, and the gulls'd tell you so if they could talk." A gull on the awning above him eyes the skewer with intent.[if !human] He takes in the look of you without blinking; he's seen stranger come off the boats.[/if]`,
    choices: [
      { text: "Buy one (2 coin).", cond: { coinGte: 2 }, fx: [{ k: "coin", n: -2 }, { k: "unlockNpc", id: "perryn_local" }], next: "meet_ned_ok" },
      { text: "\"Two coin for a skewer? I'll give you one.\"", check: { stat: "charm", dc: 60 },
        pass: { text: `He laughs and hands it over. "One coin! Robbery. Go on, then, just this once." He drops the coin in his apron pocket. "Ned Pike. I'm here most days, mornings and afternoons, gulls permitting. You'll be back. They always come back for the skewers."`, fx: [{ k: "coin", n: -1 }, { k: "unlockNpc", id: "perryn_local" }, { k: "learnName", npc: "perryn_local" }] },
        fail: { text: `He snorts and turns to the next customer, skewer and all. "Two coin's the price, friend. Come back when you're hungrier."` } },
      { text: "Walk past." } ] });
FS.scene("meet_ned_ok", { fx: [{ k: "learnName", npc: "perryn_local" }], text: `It's good: hot and salty and charred at the edges, with a squeeze of lemon over it that makes your mouth water before you've even bitten in. He watches you eat with real satisfaction. "Told you. Ned Pike. I'm here most days, mornings and afternoons, gulls permitting." One of them swoops at your skewer, and he swats it off with his tongs without looking.` });
