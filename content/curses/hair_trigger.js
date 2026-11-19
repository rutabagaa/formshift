// Hair Trigger: in a fight against a foe your orientation applies to, any Lust you gain has a chance to take you straight to 100 (the normal lust-defeat scene follows).
// onLustGain.chance is the chance per Lust gain. dispel: this curse can only be removed by the dispel (healer: coin plus the item), never by a normal lift.
FS.curse("Hair Trigger", { removeCost: 120, tags: ["Curse", "Hex"], icon: "\u26A1",
  onLustGain: { chance: 0.2, needs: "attracted", text: "One touch too many. Your fat little cock jerks, you come in your trousers mid-fight, and your knees go." },
  dispel: { coin: 120, item: "binding_salt", why: "[placeholder: the healer says breaking a hex like this one takes 120 coin and a pinch of binding salt]" },
  text: "Against foes you are attracted to, any Lust you gain has a 20% chance to make you climax at once and lose. It can only be dispelled: 120 coin and a pinch of binding salt." });
