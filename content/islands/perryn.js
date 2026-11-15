FS.island("perryn", { name: "Port Perryn", short: "Perryn", dock: "docks",
    desc: `Port Perryn floats on a bright, shallow lagoon, a town of stilt houses and moored rafts strung together by plank bridges at every height. The hulls and shutters are painted red, yellow, and sea-green, the bunting is always out, and [if night]lanterns are lit on every railing, so the whole town doubles itself in the water[else]somebody somewhere is always [pick]playing an accordion[|]singing badly[|]hammering something[/pick][/if]. Everyone ends up here sooner or later: sailors, traders, castaways, and anyone with a reason not to be found.`,
    arrive: `You tie up at Port Perryn, and a [pick]seal[|]otter[/pick] on the next jetty looks up from his fishing line[if taur], then all the way along the rest of you[/if][if corrupt], and his whiskers go flat[/if]. Then he goes back to fishing.`,
    areas: {
      docks: { name: "Docks", desc: `The jetties are crowded with boats of every kind, from trim white sloops with polished brass to fat little traders painted like sweets. [if night]Most of the crews are ashore, and the only sounds are rigging ticking against masts and laughter drifting down from the bridges.[else]Otters and seals haul crates up the gangways, orcs haggle over prices on the boardwalk, and a gull is [pick]helping itself to someone's lunch[|]sitting on a sleeping sailor[|]fighting another gull over a fish head[/pick].[/if] Your boat sits tied up at the end of a jetty.` },
      underbridge: { name: "Underbridge", desc: `Below the bridges, the colour drains out of Perryn. The walkways are narrow and slick, barely above the waterline, and [if night]the only light comes from doorways[else]the light comes down in stripes between the planks[/if]. The doors down here open onto rooms nobody rents twice[if corrupt], and something in the dark seems to know you[/if]. People pass close enough to touch you, and some of them do.`,
        ambush: { chance: 0.4, list: [
          { enemy: "goblin_m", w: 2, cond: { notTod: ["night"] }, escape: { text: "Slip away into the crowd (Grace 6+)", cond: { anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "grace", n: 1 }] } },
          { enemy: "goblin_f", w: 2, escape: { text: "Shove past her (Might 6+)", cond: { anyOf: [{ statGte: { might: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "might", n: 1 }] } },
          { enemy: "otter", w: 2, escape: { text: "Talk him down (Charm 6+)", cond: { anyOf: [{ statGte: { charm: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "charm", n: 1 }] } },
          { enemy: "fennec", w: 2, escape: { text: "Out-think her (Wit 6+)", cond: { anyOf: [{ statGte: { wit: 6 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "wit", n: 1 }] } },
          { enemy: "imp", w: 2, cond: { tod: ["evening", "night"] }, escape: { text: "Refuse the offer (Will 7+)", cond: { anyOf: [{ statGte: { will: 7 } }, { item: "sea_charm" }] }, h: 1, fx: [{ k: "stat", s: "will", n: 1 }] } }
        ] } }
    },
    services: [
      { text: "Visit the healer [placeholder NPC]", scene: "svc_healer", h: 1 },
      { text: "Browse the tonic stall [placeholder NPC]", scene: "svc_tonics", h: 1 },
      { text: "Rent a bunk (5 coin, sleep 8 hours)", scene: "svc_bunk", h: 8, reqs: [{ cond: { coinGte: 5 }, why: "You need 5 coin." }] }
    ] });

FS.note("perryn_wall_read", { at: "perryn", text: "[placeholder] Your name is scratched into the wall of tributes." });

FS.note("bridge_fixed", { at: "perryn", text: "[placeholder] The broken bridge is mended." });

FS.relieveWhere("perryn", "You find a quiet corner out of sight on the planks and get your hand on yourself.");
