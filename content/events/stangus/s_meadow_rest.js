// [proposal] Rest in the Meadow (Writer, round 3, contractions and phrasing fixed in round 4; replaces the Clover Patch, which had a livestock bad end: that end is gone). No NPCs, no bad end.
// Reached: St. Angus, the meadows (an ordinary local card). ONE check: lie down and rest, and a Will check decides whether you also pick up the calm of it (you learn Slow Breath, once).
// Fail or not, you get a pleasant rest and heal a little. Once you know the card, the same spot is a plain rest. DC and healing tuned by Dev (v0.30).
// Register: storybook narration for the place; the check and card lines are engine game text.
FS.event("s_meadow_rest", { r: "local", w: 3, at: "stangus", area: "meadows", blurb: "A deep hollow in the meadow grass.", title: "Rest in the Meadow", h: 1,
    text: `A little way off the path there's a hollow in the meadow where the grass grows deep and soft, pressed flat in the middle like a nest, and the sun lands in it in one wide, warm patch. The air smells of clover and dry hay, and bees are working the flowers with a low, steady drone. Nobody's around. It looks like the sort of place you could lie down and not get up for an hour.`,
    choices: [
      { text: "Lie down in the grass and rest.", cond: { notFlag: "learned_slow_breath" }, ifUnmet: "hide", h: 2, check: { stat: "will", dc: 55 }, // about 66% at a base Will of 20
        pass: { text: "You lie back in the grass.", next: "meadow_calm", fx: [{ k: "hp", n: 8 }, { k: "learn", card: "Slow Breath" }, { k: "flag", f: "learned_slow_breath" }, { k: "xp", n: 5, key: "meadow_slow_breath", why: "learned to breathe slowly" }] },
        fail: { text: "You lie back in the grass.", next: "meadow_rest", fx: [{ k: "hp", n: 8 }] } },
      { text: "Lie down and breathe the way you learned.", cond: { flag: "learned_slow_breath" }, ifUnmet: "hide", h: 2, fx: [{ k: "hp", n: 8 }], next: "meadow_rest_again" },
      { text: "Keep walking.", decline: true }
    ] });

FS.scene("meadow_calm", {
    text: `The deep grass takes your weight. You breathe slowly, in and out, in time with the clouds drifting across the big sky, and after a while the world stops asking anything of you. A calm settles over you like a warm blanket; it's only the knack of taking your time, of letting your thoughts come down as slowly as dust. You learn the rhythm of it, a slow breath that belongs to this place, and you take it with you when you go.` });

FS.scene("meadow_rest", {
    text: `You doze in the warm hollow, with the bees droning and the clover smelling sweet, and the afternoon slides past. When you wake you're rested and loose-limbed, and the sun's moved a hand's width across the grass.` });

FS.scene("meadow_rest_again", {
    text: `You lie down in the hollow again and breathe the way you learned: slow, deliberate, in and out. The calm comes back at once, a warm weight that lets you rest all the way down.` });
