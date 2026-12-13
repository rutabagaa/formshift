// [proposal] Slow Breath: the calm skill learned in s_meadow_rest (content/events/stangus/s_meadow_rest.js). The existing cards do not cover "block + heal" (Wallow is pig-only and costs lust; Rest has no block).
// Card naming rule: one plain action, two words. Numbers tuned by Dev (v0.30).
FS.card("Slow Breath", { core: "Trick", cd: 2, fx: [{ k: "block", n: 6 }, { k: "heal", n: 4 }], text: "Gain 6 block. Heal 4. Cooldown 2." });
