// St. Angus roaming event: Maren, the shy centauress hunter.
// Roams meadows, pastures, and St. Angus Town dawn-dusk only (morning, afternoon, evening - never night).
// Progression rule: trophies drop only from monstrous foes in OTHER locations/times (night Werewolf, Tsuzumi Oni Shaman,
// Perryn Beach Cave Giant Bat & Saline Slime, Ocean Stormcaller Skua & Moray). Placeholder prose for the Writer.
const MAREN_TROPHIES = [
  { id: "trophy_werewolf_fang", label: "Werewolf Fang", coin: 30, aff: 8 },
  { id: "trophy_oni_horn", label: "Oni Horn Shard", coin: 55, aff: 12 },
  { id: "trophy_bat_wing", label: "Giant Bat Wing", coin: 25, aff: 6 },
  { id: "trophy_slime_core", label: "Saline Slime Core", coin: 28, aff: 7 },
  { id: "trophy_skua_talon", label: "Stormcaller Talon", coin: 50, aff: 11 },
  { id: "trophy_moray_jaw", label: "Moray Jaw", coin: 35, aff: 8 }
];

MAREN_TROPHIES.forEach(t => {
  FS.scene("maren_give_" + t.id, { npc: "centauress_hunter",
    text: `[placeholder: you hand Maren the ${t.label}. Her hooves shift nervously, then she turns it over in her fingers with quiet awe, tucking it into her saddle-satchel and pressing ${t.coin} coin into your palm before she can talk herself out of it.]`,
    fx: [{ k: "item", id: t.id, n: -1 }, { k: "coin", n: t.coin }, { k: "affection", n: t.aff }, { k: "nights", id: "maren_trophies", add: 1 }],
    choices: [{ text: "Leave her to study it" }] });
});

FS.scene("maren_intro_gentle", { npc: "centauress_hunter",
  text: `[placeholder: you stop a few paces back and speak softly. Maren's shoulders drop an inch. She introduces herself as Maren and admits she hunts stray beasts on the edges of the fields - and quietly asks if you ever bring back fangs, horns, or talons from real monsters off the island or after dark, because she'll pay well to study them.]`,
  fx: [{ k: "unlockNpc", id: "centauress_hunter" }, { k: "learnName", npc: "centauress_hunter" }, { k: "flag", f: "maren_met" }, { k: "affection", n: 4 }],
  choices: [{ text: "Promise to keep an eye out" }] });

FS.scene("maren_story_1", { npc: "centauress_hunter",
  text: `[placeholder: story beat 1 (1+ trophy). Maren is less jumpy around you now. She sits folded in the clover with her quiver beside her and talks quietly about leaving her family's steading - too loud, too many eyes - and why she tracks monsters from afar to prove she can hold her own nerve. She shows you how to read a heavy spoor before she gets shy and hurries off.]`,
  fx: [{ k: "flag", f: "maren_story_1" }, { k: "affection", n: 8 }, { k: "stat", s: "wit", n: 2 }],
  choices: [{ text: "Walk back to the path" }] });

FS.scene("maren_story_2", { npc: "centauress_hunter",
  text: `[placeholder: story beat 2 (3+ trophies). Maren invites you to share a tin of meadow-tea behind a stone wall out of the wind. She confesses she's been keeping the trophies you brought her strung along her pack-frame like charms, and lets you brush a burr out of her bay flank - shivering, flushing, and not pulling away.]`,
  fx: [{ k: "flag", f: "maren_story_2" }, { k: "affection", n: 12 }, { k: "lust", npc: true, n: 12 }],
  choices: [{ text: "Sit with her a while longer" }] });

FS.scene("maren_story_3", { npc: "centauress_hunter",
  text: `[placeholder: story beat 3 (5+ trophies). Maren meets your eyes without looking away and asks if you'll walk with her to a sheltered hollow off the trail. Out of sight of the road, her shyness gives way to quiet, trembling warmth.]`,
  fx: [{ k: "flag", f: "maren_story_3" }, { k: "flag", f: "maren_close" }, { k: "affection", n: 15 }],
  choices: [
    { text: "[placeholder] Hold her close and let things go further", next: "maren_story_3_intimate" },
    { text: "[placeholder] Stay beside her in the grass and just talk", fx: [{ k: "mental", n: 6 }] }
  ] });

FS.scene("maren_story_3_intimate", { npc: "centauress_hunter",
  text: `[placeholder: tender, explicit-friendly intimate scene with Maren in the sheltered hollow - shy at first, equine flanks warm and trembling, trusting you completely.]`,
  fx: [{ k: "lust", n: -30 }, { k: "lust", npc: true, n: 25 }, { k: "affection", n: 8 }],
  choices: [{ text: "Walk back toward the road together" }] });

FS.event("s_centauress_hunter", { r: "local", at: "stangus", area: ["meadows", "pastures", "angus_town"], time: ["morning", "afternoon", "evening"],
  w: 2, cooldown: 6, npc: "centauress_hunter", h: 1,
  title: "[placeholder] Shy Centauress Hunter",
  blurb: "[placeholder] A shy centauress watching the treeline.",
  text: `[if flag:maren_met][placeholder: Maren spots you across the way and hesitates half a step before trotting over, her bow slung across her back and her fingers worrying the strap of her trophy satchel.][else][placeholder: a bay centauress stands near the edge of the path, bow unstrung and ears flicking nervously at every passerby. She freezes the moment she notices you looking.][/if]`,
  choices: [
    // First meeting
    { text: "[placeholder] Keep your distance and greet her gently", cond: { notFlag: "maren_met" }, ifUnmet: "hide", next: "maren_intro_gentle" },
    { text: "[placeholder] Ask what tracks she's studying", cond: { notFlag: "maren_met" }, ifUnmet: "hide", check: { stat: "wit", dc: 45 },
      pass: { text: "[placeholder: you name the print in the mud before she does. She blinks, flushes, and opens up enough to give her name - Maren - and mention she trades coin for monster trophies brought from outside the fields.]", fx: [{ k: "unlockNpc", id: "centauress_hunter" }, { k: "learnName", npc: "centauress_hunter" }, { k: "flag", f: "maren_met" }, { k: "affection", n: 7 }] },
      fail: { text: "[placeholder: you guess wrong and step too close; her hooves clatter back a pace and she mutters an apology before bolting out of sight.]" } },

    // Story / relationship beats (gated by monster trophies brought from elsewhere)
    { text: "[placeholder] Ask how she ended up hunting alone out here", cond: { flag: "maren_met", notFlag: "maren_story_1", nights: { id: "maren_trophies", gte: 1 } }, ifUnmet: "hide", next: "maren_story_1" },
    { text: "[placeholder] Share a quiet break with her out of the wind", cond: { flag: "maren_story_1", notFlag: "maren_story_2", nights: { id: "maren_trophies", gte: 3 } }, ifUnmet: "hide", next: "maren_story_2" },
    { text: "[placeholder] Walk with her to the sheltered hollow", cond: { flag: "maren_story_2", notFlag: "maren_story_3", nights: { id: "maren_trophies", gte: 5 } }, ifUnmet: "hide", next: "maren_story_3" },
    { text: "[placeholder] Slip off the trail with Maren for a while", cond: { flag: "maren_close" }, ifUnmet: "hide", next: "maren_story_3_intimate" },

    // Monster trophy turn-ins (each hidden unless you carry that trophy)
    ...MAREN_TROPHIES.map(t => ({
      text: `[placeholder] Offer her the ${t.label} (${t.coin} coin)`,
      cond: { flag: "maren_met", item: t.id }, ifUnmet: "hide",
      next: "maren_give_" + t.id
    })),

    // Ambient interaction (no silent relationship skip - story beats require trophies)
    { text: "[placeholder] Offer to help her spot game for an hour", cond: { flag: "maren_met" }, ifUnmet: "hide", check: { stat: "grace", dc: 50 },
      pass: { text: "[placeholder: you move quietly beside her along the hedgerow. She relaxes into the silence and thanks you with a small smile and a handful of trail coin.]", fx: [{ k: "coin", n: 10 }, { k: "stat", s: "grace", n: 1 }] },
      fail: { text: "[placeholder: a dry twig snaps under your foot and flushes a covey of birds. Maren winces, murmurs that it's fine, and slips away to check the far ridge.]" } },

    { text: "Give her space and move on" }
  ] });
