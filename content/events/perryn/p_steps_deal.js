FS.event("p_steps_deal", { r: "local", at: "perryn", area: "smugglers_steps", blurb: "A boat comes in without lamps.", title: "A Quiet Landing", h: 1, boost: [{ cond: { wanted: "crown" }, mult: 2 }],
    text: `[placeholder: a boat noses in without lamps. A voice from the dark asks whether you are the one who asks no questions. [if wanted]You suspect they know exactly who you are.[/if]]`,
    choices: [{ text: "Buy something, no questions (10 coin)", cond: { coinGte: 10 }, fx: [{ k: "coin", n: -10 }, { k: "mental", n: 1 }] }, { text: "Walk away" }] });
