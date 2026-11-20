// A Crown Maritime Company patrol (placeholder: reuses the otter pirate's cards and a human body until lion / unicorn parts exist). Dealt by bounty, not by any
// area list: see BOUNTY_PATROL in src/constants.js. Losing means prison (fx prison); beating them raises your Crown bounty.
FS.enemy("crown_patrol", { name: "Crown Marine", species: "human", archetype: "lawman", sex: "m", hp: 40, reason: "none",
    body: { form: "human", sex: "m", pro: "he", height: 185, coin: 10 },
    tags: ["crown"], kinkTags: ["uniform"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 45, resist: 2, likes: [], dislikes: [], note: "[placeholder] By the book." },
    desc: `[placeholder: a Crown marine in white and brass, with your poster in his belt]`,
    mental: 30, weak: "mental", goal: "hp", moves: ["Boarding Axe", "Wink and Grin"] });
FS.scene("win_crown_patrol", { text: `[placeholder: the marine goes down; the Crown will hear about this]`, fx: [{ k: "bounty", f: "crown", n: 100 }] });
FS.scene("lose_crown_patrol", { text: `[placeholder: the marine claps you in irons and marches you to the cells]`, fx: [{ k: "prison" }] });
FS.scene("prison_release", { text: `[placeholder: the cell door opens; your time is served and the Crown's slate is clean][if flag:ship_impounded] (placeholder: your ship is still impounded: the harbour office can tell you more)[/if]`, fx: [{ k: "clearBounty", f: "crown" }] });
