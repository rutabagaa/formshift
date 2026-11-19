// Hair Trigger: in a fight against a foe your orientation applies to, any Lust you gain has a chance to take you straight to 100 (the normal lust-defeat scene follows).
// onLustGain.chance is the chance per Lust gain. dispel: this curse can only be removed by the dispel (healer: coin plus the item), never by a normal lift.
FS.curse("Hair Trigger", { removeCost: 120, tags: ["Curse", "Hex"], icon: "\u26A1",
  onLustGain: { chance: 0.2, needs: "attracted", text: "One touch too many. Your fat little cock jerks, you come in your trousers mid-fight, and your knees go." },
  // the hex spreading: each relief while the pig pirate's cock is yours may push it one stage further (src/combat.js hexSpread). Stage parts are
  // real TFs and stay when the hex breaks; the last stage takes your pronouns. Placeholder prose throughout.
  spread: { chance: 0.5, stages: [
    { text: "(placeholder) As you finish, the heat in your cock runs back up your spine and settles at the base of it. Something there curls.",
      fx: [{ k: "tfPart", slot: "tail", id: "pig" }, { k: "mental", n: -3 }, { k: "flag", f: "pig_urges" }] },
    { text: "(placeholder) You grunt as you come, and the grunt does not stop in your throat. It goes up into your face.",
      fx: [{ k: "tfPart", slot: "head", id: "pig" }, { k: "mental", n: -4 }, { k: "kink", id: "musk" }] },
    { text: "(placeholder) Afterwards you lie in the smell of yourself and like it. Your skin prickles all over.",
      fx: [{ k: "tfPart", slot: "covering", id: "pig" }, { k: "mental", n: -4 }, { k: "libido", n: 3 }] },
    { text: "(placeholder) Your hands are clumsy on yourself now, and they get clumsier while you watch.",
      fx: [{ k: "tfPart", slot: "arms", id: "pig" }, { k: "mental", n: -5 }, { k: "flag", f: "pig_mind" }] },
    { text: "(placeholder) When you try to stand, you stand on trotters. You stop wondering who you used to be. The hex has a word for you, and the word is not a name.",
      fx: [{ k: "tfPart", slot: "lowerBody", id: "pig" }, { k: "mental", n: -6 }, { k: "pro", pro: "it", text: "(placeholder) The pirate's hex has finished with you." }] }
  ] },
  dispel: { coin: 120, item: "binding_salt", why: "[placeholder: the healer says breaking a hex like this one takes 120 coin and a pinch of binding salt]" },
  text: "Against foes you are attracted to, any Lust you gain has a 20% chance to make you climax at once and lose. It can only be dispelled: 120 coin and a pinch of binding salt." });
