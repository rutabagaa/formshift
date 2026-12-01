// Port Perryn's areas are sub-areas: content/areas/perryn.js (FS.areas). The dock is the sub-area marked dock: true.
FS.island("perryn", { name: "Port Perryn", short: "Perryn",
    desc: `Port Perryn floats on a bright, shallow lagoon, a town of stilt houses and moored rafts strung together by plank bridges at every height. The hulls and shutters are painted red, yellow, and sea-green, the bunting is always out, and [if night]lanterns are lit on every railing, so the whole town doubles itself in the water[else]somebody somewhere is always [pick]playing an accordion[|]singing badly[|]hammering something[/pick][/if]. Everyone ends up here sooner or later: sailors, traders, castaways, and anyone with a reason not to be found.`,
    arrive: `You tie up at Port Perryn, and [pick]a seal-person[|]an otter-person[/pick] on the next jetty looks up from his fishing line[if taur], then all the way along the rest of you[/if][if corrupt], and his whiskers go flat[/if]. Then he goes back to fishing.`,
    services: [
      { text: "Read the notice board", scene: "svc_board", h: 0, area: "southern_docks" },
      { text: "Visit the healer", scene: "svc_healer", h: 1 },
      { text: "Browse the tonic stall", scene: "svc_tonics", h: 0 },
      { text: "Visit the gunsmith", scene: "svc_gunsmith", h: 0 },
      { text: "Visit the outfitter", scene: "svc_outfitter", h: 0 },
      { text: "Rent a bunk (5 coin)", scene: "svc_bunk", h: 8, reqs: [{ cond: { coinGte: 5 }, why: "You need 5 coin." }] },
      // the harbour office's Crown business, through the clerk, while Krayne himself is not met (or lost): area-only, hidden once he is unlocked
      { text: "Visit the harbour office", scene: "svc_harbour_office", h: 1, area: "southern_docks", cond: { not: { npcUnlocked: "krayne" } } }
    ] });

FS.note("perryn_wall_read", { at: "perryn", text: "Your name is scratched into the Wall of Tributes." });

FS.note("bridge_fixed", { at: "perryn", text: "The broken bridge is mended." });

FS.relieveWhere("perryn", "You find a quiet corner out of sight on the planks and get your hand on yourself.");
