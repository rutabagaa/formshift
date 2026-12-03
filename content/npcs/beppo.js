// Beppo, a feral (animal-bodied, not anthro) monkey trickster on Tekoro. Event-only.
// Met in j_monkey_idol: he snatches something, and if you chase him he presses a cursed idol into your hand that TFs you fully into feral_monkey. Then he bolts.
FS.npc("beppo", { body: { variant: "beppo" }, name: "Beppo", unknownName: "Grabby monkey", pro: "he", level: 1,
    desc: "[placeholder: beppo.desc: a small, wiry, animal-bodied feral monkey, quick-fingered and delighted with himself]",
    look: `[placeholder: beppo.look: describe Beppo as a real feral monkey (not anthro): small, long-limbed, prehensile tail, clever gripping hands and feet, a thief's bright eyes][if bigger_than_npc] [placeholder: beppo.look_bigger: he is much smaller than you][/if][if smaller_than_npc] [placeholder: beppo.look_smaller: rare; he still looks glad to see you][/if][if stank] [placeholder: beppo.look_stank: he does not mind your smell][/if]`,
    smell: `[placeholder: beppo.smell: warm fur, crushed leaves, a little ripe fruit][if inheat] [placeholder: beppo.smell_heat: your body notices][/if]`,
    intro: `[placeholder: beppo.intro: a grabby feral monkey watching you from a branch, something of yours already in his hands]`,
    note: "Event-only feral monkey trickster. Animal-bodied, not anthro. Snatches, bolts, and presses a cursed idol on anyone who chases him.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
