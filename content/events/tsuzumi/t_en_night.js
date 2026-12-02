// [proposal] Night call for the Gift of Tails. The play scenes live in t_en_gift.js.
// "I am here" increments the En night counter, then en_night_play runs (variants see the new count). Skip does not increment, and never undoes progress.
FS.event("t_en_night", { r: "local", at: "tsuzumi", area: "gilded_halls", time: ["evening", "night"], cond: { flag: "en_met", notFlag: "en_done" }, warn: "tf", npc: "en", h: 1,
    blurb: "En's door is open, and the lantern is lit.", title: "En's Room",
    text: `En's room is small and warm, with a single paper lantern, a low table with two little cups, and more cushions than any room needs. She is already among them, tails curled around her, the brass bell resting quiet against a cushion. She pats the place beside her without a word.`,
    choices: [
      { text: "\"I am here.\"", fx: [{ k: "nights", id: "en", add: 1 }], next: "en_night_play" },
      { text: "\"Not tonight, En.\"", next: "en_skip" }
    ] });

FS.scene("en_skip", { npc: "en",
    text: `"Of course." She does not seem disappointed; she seems, if anything, pleased to be asked. "What we have begun will keep. It does not sour, and it does not fade. Come when you are ready, and I will be here."` });
