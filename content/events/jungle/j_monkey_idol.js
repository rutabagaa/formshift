// The Little Idol (Beppo). A feral monkey snatches something of yours in the Jungle Hills.
// Chase him and he presses a cursed idol into your hand: a sudden full TF into feral_monkey (permanent).
// He then bolts. You can snatch your thing back (and learn his name) or let him keep it. No swap, no hunt, no cleanse.
// The TF fx is a batch of tfPart / organ type changes, so the whole form lands at once (pace-capped { k: "tf", form, n } cannot).
const BEPPO_TF = [
  { k: "tfPart", slot: "head", id: "monkey" },
  { k: "tfPart", slot: "covering", id: "monkey" },
  { k: "tfPart", slot: "arms", id: "monkey" },
  { k: "tfPart", slot: "lowerBody", id: "monkey_feral" },
  { k: "tfPart", slot: "tail", id: "monkey" },
  { k: "tfPart", slot: "wings", id: "none" },
  { k: "tfPart", slot: "horns", id: "none" },
  { k: "tfPart", slot: "torso", id: "wiry" },
  { k: "organ", op: "type", what: "cock", type: "monkey", which: "other" },
  { k: "organ", op: "type", what: "pussy", type: "monkey" },
  { k: "flag", f: "monkey_idol" }
];

FS.event("j_monkey_idol", { r: "local", at: "jungle", area: "jungle_hills", once: true,
    cond: { notPart: ["lowerBody", "monkey_feral"] }, warn: "tf", npc: "beppo", h: 1,
    blurb: "A monkey snatches something and bolts.", title: "The Little Idol",
    text: `[placeholder: j_monkey_idol: a grabby feral monkey drops out of the canopy in the Jungle Hills and snatches something of yours (a pouch, a shiny, a scrap of cloth; flavour only, no inventory loss). He holds it up, delighted, and bounds off through the branches.]`,
    choices: [
      { text: "Chase it", next: "beppo_chase" },
      { text: "Let it go" }
    ] });

// THE TF MOMENT. Scene fx (other than learnName) runs after the text, so this prose is still in your old body. The part tf lines log after.
FS.scene("beppo_chase", { npc: "beppo", fx: BEPPO_TF,
    choices: [{ text: "Look down at yourself", next: "beppo_after" }],
    text: `[placeholder: beppo_chase: you catch up in the branches; just as you reach for your thing, the monkey presses a small, warm, ugly little idol into your hand instead. The curse hits all at once: you drop to all fours as a feral monkey.]` });

// AFTERMATH (in the feral monkey body). Tags are safe here. The other monkey is still Beppo, still in his own skin; he scampers off.
FS.scene("beppo_after", { npc: "beppo",
    text: `[placeholder: beppo_after: you are a low, long-limbed feral monkey now (use [hands], [feet], [tail], [if cock]/[if pussy]/[if balls]; grip and climbing work, noHands for writing and lockpicking). The grabby monkey still has your thing, and is watching you with bright interest, as if waiting to see whether you will use the new body.]`,
    choices: [
      { text: "Snatch your thing back", next: "beppo_snatch" },
      { text: "Let it keep it", next: "beppo_keep" },
      { text: "Take a moment with this body", next: "beppo_explore" }
    ] });

FS.scene("beppo_snatch", { npc: "beppo", fx: [{ k: "learnName", npc: "beppo" }],
    text: `[placeholder: beppo_snatch: you pounce with your new grip and climbing and take your thing back. The monkey is delighted you got the joke. He chatters a name, Beppo, and bounds off into the hills toward Tokko Mas, empty-handed and pleased.]` });

FS.scene("beppo_keep", { npc: "beppo",
    text: `[placeholder: beppo_keep: you let him keep it. He chatters once, pleased with himself, and vanishes into the canopy with your thing. You do not catch a name.]` });

FS.scene("beppo_explore", { npc: "beppo", fx: [{ k: "lust", n: -60 }],
    text: `[placeholder: beppo_explore: a lewd beat in the new feral monkey body (use [cock]/[pussy]/[balls]/[hands]/[tail]/[sound]; you have grip). When you are done, the grabby monkey is already gone, and so is your thing.]` });
