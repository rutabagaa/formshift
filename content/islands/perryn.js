// Port Perryn's areas are sub-areas: content/areas/perryn.js (FS.areas) plus content/zones/perryn.js (FS.zone). The dock is the one marked dock: true.
FS.island("perryn", { name: "Port Perryn", short: "Perryn",
    desc: `Port Perryn floats on a bright, shallow lagoon, a town of stilt houses and moored rafts strung together by plank bridges at every height. The hulls and shutters are painted red, yellow, and sea-green, the bunting is always out, and [if night]lanterns are lit on every railing, so the whole town doubles itself in the water[else]somebody somewhere is always [pick]playing an accordion[|]singing badly[|]hammering something[/pick][/if]. Everyone ends up here sooner or later: sailors, traders, castaways, and anyone with a reason not to be found.`,
    arrive: `You tie up at Port Perryn, and [pick]a seal-person[|]an otter-person[/pick] on the next jetty looks up from his fishing line[if taur], then all the way along the rest of you[/if][if corrupt], and his whiskers go flat[/if]. Then he goes back to fishing.`,
    services: [] });   // Here lists live on each area (content/areas/perryn.js). Island-wide entries would use everywhere: true here.

FS.note("perryn_wall_read", { at: "perryn", text: "Your name is scratched into the Wall of Tributes." });

FS.note("bridge_fixed", { at: "perryn", text: "The broken bridge is mended." });

FS.relieveWhere("perryn", "You find a quiet corner out of sight on the planks and get your [hand] on yourself.");
