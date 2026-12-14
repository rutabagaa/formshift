// The Size-Thief: Rughar, the buff orc from the Underdock gloryhole (p_gloryhole outcome size_thief, flag met_size_orc), now roaming Perryn's Underdock
// (content/areas/perryn.js ambush list: needs flag met_size_orc, cooldown 36 hours). Placeholder text and numbers: Writer fills the prose in.
// His deck is about taking size: Siphon and Take a Little More shrink your cock (or your bust, with no cock), Measure Up guards. A loss: sizeThief in src/combat.js shrinks you through the ordinary grow/shrink path (no curse).
// Win scenes are size-aware (conds on your size and capacity); the loss scene has a variant per size and per body.
FS.card("Greedy Grip", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 7 }, { k: "lust", n: 6 }], text: "Deal 7 damage. Apply 6 lust." });
FS.card("Siphon", { core: "Trick", fx: [{ k: "dmg", n: 4 }, { k: "lust", n: 8 }, { k: "grow", what: "auto", n: -1 }], text: "Deal 4 damage. Apply 8 lust. Take an inch from your cock (or a bit of your bust)." });
FS.card("Measure Up", { core: "Trick", replaces: "Guard", fx: [{ k: "block", n: 8 }, { k: "weaken" }], text: "Gain 8 block. The target's next attack deals half." });
FS.card("Take a Little More", { core: "Physical", tele: true, cd: 3, fx: [{ k: "dmg", n: 12 }, { k: "grow", what: "auto", n: -2 }], text: "Deal 12 damage. Take two inches from your cock (or your bust). Wound up a turn ahead. Cooldown 3." });
FS.enemy("size_thief", { template: "human", name: "Buff orc", species: "human", archetype: "greedy heavy", hp: 46, reason: "contagious", 
    
    body: { form: "human", origin: "orc", sex: "m", pro: "he", height: 230, build: "stocky", size: "huge", frame: { stretchA: 0.23, stretchM: 0.12 }, organs: { cock: { len: 14, girth: 2.25 } }, coin: 20 },
    tags: ["orc", "muscle", "big"], kinkTags: ["proud", "big", "huge", "sweaty"], corruptionOnLoss: 0, lossCurse: null, lossTf: null,
    lust: { max: 45, resist: 0.1, likes: ["small"], dislikes: [], note: "[placeholder] Likes them small, and smaller after." },
    desc: `[placeholder: the buff orc from the gloryhole, tusks and a gold ring, [if cock][if tiny]looking you over like a snack[else]looking you up and down and stopping at your crotch[/if][else]looking you up and down and stopping at your chest[/if]. He cracks his knuckles and smiles.]`,
    mental: 24, weak: "lust", goal: "lust", moves: ["Greedy Grip", "Siphon", "Measure Up", "Take a Little More"] });

FS.scene("win_size_thief", { npc: "size_thief", text: `[placeholder: win scene, the buff orc. He ends up on his back against the planks, tusks showing, [pick]breathing hard[|]laughing at himself[/pick].]
[if much_smaller_than_npc]He is a lot bigger than you are, and he knows it hasn't helped.[else][if bigger_than_npc]You are no bigger than he is, but you won.[else]You are the bigger one, for once, and he goes quiet about it.[/if][/if]
"Take it," he says, and waves a hand at his own crotch. "That's how it works, isn't it?"`,
  choices: [
    { text: "Take back what he took", cond: { flag: "stolen_inches" }, fx: [{ k: "returnInches" }] },
    { text: "Take a little of his size for yourself", cond: { tag: "cock" }, fx: [{ k: "grow", what: "cock", n: 2 }, { k: "grow", what: "balls", n: 1 }] },
    { text: "Take a little of his size for yourself", cond: { notTag: "cock" }, fx: [{ k: "grow", what: "bust", n: 1 }, { k: "grow", what: "ass", n: 1 }] },
    { text: "Make him take you instead (it will stretch you)", cond: { fitsStretch: "ass", tooBig: "ass" }, fx: [{ k: "stretch", n: 2, hole: "ass" }, { k: "lust", n: -40 }], next: "win_size_thief_ass" },
    { text: "Make him take you", cond: { fits: "ass" }, fx: [{ k: "lust", n: -40 }], next: "win_size_thief_ass" },
    { text: "Take his purse", fx: [{ k: "coin", n: 24 }] },
    { text: "Walk away" }] });
FS.scene("win_size_thief_ass", { npc: "size_thief", text: `[placeholder: you make him go slow. [if toobig:ass]He is far too much for you, and you stop him halfway until your body gives.[else][if fits:ass]He fits you, just, and he is careful.[/if][/if] [if gaped]You are still open from before.[/if]]` });

FS.scene("lose_size_thief", { npc: "size_thief", text: `[placeholder: loss scene, the buff orc. He pins you against the Underdock wall and takes his time.]
[if much_smaller_than_npc]You are so much smaller than he is that he barely has to hold you.[else][if smaller_than_npc]He is bigger than you, and he lets you feel it.[else]He has a size on you, but not much of one, and he makes up for it.[/if][/if]
[if cock][if tiny]He looks at what you've got and laughs, kindly, and takes it anyway.[else][if sizegte:large]There's plenty of you to take, and he takes it by the handful.[else]He takes a long, slow, sure pull, and you feel the inches leave.[/if][/if][if bigcock] You are well hung, and you are not by the end.[/if][else]There's nothing to pull from your crotch, so he takes it from your chest instead, one deep suck at a time.[/if]
[if toobig:ass]He turns you round and tries to fit himself in, and fails, and keeps trying until your body gives and the planks are wet.[else][if fits:ass]He takes you from behind, slow and sure, and you take all of it.[/if][/if]
[placeholder: he leaves a mark on you, a gold ring pressed to your skin, and walks off with his hands in his pockets.]`,
  fx: [{ k: "sizeThief" }, { k: "lust", n: -60 }, { k: "coin", n: -12 }, { k: "flag", f: "met_size_orc" }] });
