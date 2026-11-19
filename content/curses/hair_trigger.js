// Hair Trigger: in a fight against a foe your orientation applies to, any Lust you gain has a chance to take you straight to 100 (the normal lust-defeat scene follows).
// onLustGain.chance is the chance per Lust gain. dispel: this curse can only be removed by the dispel (healer: coin plus the item), never by a normal lift.
FS.curse("Hair Trigger", { removeCost: 120, tags: ["Curse", "Hex"], icon: "\u26A1", brief: "You go off far too easily",
  onLustGain: { chance: 0.2, needs: "attracted", text: "One touch too many. Your fat little cock jerks, you come in your trousers mid-fight, and your knees go." },
  // the hex spreading: any climax while the pig pirate's cock is yours (relief, a lust loss, a sex scene) may push it one stage further (src/combat.js hexSpread).
  // It makes you HIM, piece by piece: his parts (content/parts/pig.js), his moveset (deckFrom his stored deck), and at the end his pronouns and his name.
  // Stage parts are real TFs and stay when the hex breaks. dayLibido: the hex wears your Libido up a little every day. Placeholder prose throughout.
  dayLibido: 1,
  spread: { chance: 0.35, stages: [
    { text: "(placeholder) As you finish, the heat in your cock runs back up your spine and settles at the base of it. Something there curls. You smell rum.",
      fx: [{ k: "tfPart", slot: "tail", id: "pigpirate" }, { k: "deckFrom", enemy: "pig_pirate", n: 2 }, { k: "flag", f: "pig_urges" }, { k: "mental", n: -3 }] },
    { text: "(placeholder) You grunt as you come, and the grunt does not stop in your throat. It goes up into your face, and a ring goes through your nose with it.",
      fx: [{ k: "tfPart", slot: "head", id: "pigpirate" }, { k: "deckFrom", enemy: "pig_pirate", n: 2 }, { k: "kink", id: "musk" }, { k: "mental", n: -4 }] },
    { text: "(placeholder) Afterwards you lie in the smell of yourself and like it. Tattoos you never sat for come up on your arms.",
      fx: [{ k: "tfPart", slot: "covering", id: "pigpirate" }, { k: "tfPart", slot: "torso", id: "stocky" }, { k: "deckFrom", enemy: "pig_pirate", n: 2 }, { k: "mental", n: -4 }] },
    { text: "(placeholder) Your hands are clumsy on yourself now, and they get thicker while you watch. There is a gold ring on each little finger.",
      fx: [{ k: "tfPart", slot: "arms", id: "pigpirate" }, { k: "deckFrom", enemy: "pig_pirate", n: 2 }, { k: "flag", f: "pig_mind" }, { k: "mental", n: -5 }] },
    { text: "(placeholder) When you try to stand, you stand on trotters, bow-legged, the way he stands. You know his ship, his crew, his debts. You stop remembering who else you were.",
      fx: [{ k: "tfPart", slot: "lowerBody", id: "pigpirate" }, { k: "deckFrom", enemy: "pig_pirate", n: 10 },
           { k: "pro", pro: "he", text: "(placeholder) The pirate's hex has finished with you." }, { k: "rename", names: [PIG_PIRATE_NAME], text: "(placeholder) You are [newname]. You always were." }, { k: "flag", f: "pig_became" }, { k: "mental", n: -6 }] }
  ] },
  dispel: { coin: 120, item: "binding_salt", why: "[placeholder: the healer says breaking a hex like this one takes 120 coin and a pinch of binding salt]" },
  text: "Against foes you are attracted to, any Lust you gain has a 20% chance to make you climax at once and lose. It can only be dispelled: 120 coin and a pinch of binding salt." });
