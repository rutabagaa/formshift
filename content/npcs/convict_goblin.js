// A named, returning convict: a goblin woman, who does time in the Crown stocks (p_stocks). Her body is the goblin_f enemy's; if you touch the sigil she walks off
// in yours (thief scenario "stocks_convict_goblin", flags stocks_swapped_convict_goblin and convict_goblin_has_your_body). No schedule: she is met in the stocks. Placeholder: Writer fills it in.
FS.npc("convict_goblin", { name: "[placeholder] Kett", pro: "she", species: "goblin", sex: "f", enemy: "goblin_f",
  intro: `[placeholder: a goblin woman locked in the stocks, head and wrists through the boards]`, note: "[placeholder] Convict in the Crown stocks. Named, returning.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
