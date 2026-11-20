// A named, returning convict: the fennec pirate, who does time in the Crown stocks (p_stocks). Her body is the fennec enemy's; if you touch the sigil she walks off
// in yours (thief scenario "stocks_convict_fennec", flags stocks_swapped_convict_fennec and convict_fennec_has_your_body). No schedule: she is met in the stocks. Placeholder: Writer fills it in.
FS.npc("convict_fennec", { name: "[placeholder] Sable", pro: "she", species: "fennec", sex: "f", enemy: "fennec",
  intro: `[placeholder: the fennec pirate locked in the stocks, head and wrists through the boards]`, note: "[placeholder] Convict in the Crown stocks. Named, returning.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
