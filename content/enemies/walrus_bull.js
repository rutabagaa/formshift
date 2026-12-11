// The Walrus Bull: a huge tusked bull hauled out on a wreck-spit, a sea ambush (content/ship.js). A loss turns you toward the walrus form (the source of the walrus species). Placeholder text and numbers.
FS.card("Tusk Charge", { core: "Physical", replaces: "Strike", fx: [{ k: "dmg", n: 11 }], text: "Deal 11 damage." });
FS.card("Crushing Roll", { core: "Physical", tele: true, cd: 3, fx: [{ k: "dmg", n: 18 }, { k: "lust", n: 8 }, { k: "tf", form: "walrus", n: 1, chance: 0.3 }], text: "Deal 18 damage. Apply 8 lust. A 3 in 10 chance a part turns walrus. Wound up a turn ahead. Cooldown 3." });
FS.card("Bull Bellow", { core: "Trick", replaces: "Guard", fx: [{ k: "block", n: 10 }, { k: "weaken" }], text: "Gain 10 block. The target's next attack deals half." });
FS.enemy("walrus_bull", { name: "Walrus Bull", species: "walrus", archetype: "tusked bruiser", hp: 52, reason: "converter", 
    
    body: { form: "walrus", sex: "m", pro: "he", height: 215, size: "giant", frame: { stretchA: -0.13, stretchM: -0.64 }, organs: { cock: { len: 12, girth: 1.55 } }, coin: 20 },
    tags: ["walrus", "fat", "aquatic", "big", "muscle"], kinkTags: ["huge", "big", "musky", "fat"], corruptionOnLoss: 1, lossCurse: null, lossTf: { form: "walrus", n: 1 },
    lust: { max: 50, resist: 0.15, likes: ["small"], dislikes: [], note: "[placeholder] Huge, slow, and very sure of himself." },
    desc: `[placeholder: a vast tusked bull walrus on a wet spit, whiskers bristling, flippers like hams, [if tiny]looking at you the way you'd look at a fish[else]looking you over without hurry[/if].]`,
    mental: 28, weak: "lust", goal: "hp", moves: ["Tusk Charge", "Crushing Roll", "Bull Bellow"] });
FS.scene("win_walrus_bull", { npc: "walrus_bull", text: `[placeholder: win scene, Walrus Bull. He heaves himself back with a groan and a rumbling laugh.]`,
  choices: [{ text: "Take his ivory chips", fx: [{ k: "coin", n: 22 }] }, { text: "Take what he offers (it will stretch you)", cond: { fitsStretch: "ass", tooBig: "ass" }, fx: [{ k: "stretch", n: 2, hole: "ass" }, { k: "lust", n: -40 }] }, { text: "Take what he offers", cond: { fits: "ass" }, fx: [{ k: "lust", n: -40 }] }, { text: "Leave him on his spit" }] });
FS.scene("lose_walrus_bull", { npc: "walrus_bull", text: `[placeholder: loss scene, Walrus Bull. He pins you under his bulk. [if much_smaller_than_npc]Next to him you are tiny, and he can't help noticing.[/if] [if toobig:ass]He is far too big for you, and he is not gentle about finding out.[else][if fits:ass]You are barely big enough for him, and he is careful about it, for a walrus.[/if][/if]]`,
  fx: [{ k: "coin", n: -8 }, { k: "lust", n: 20 }] });
