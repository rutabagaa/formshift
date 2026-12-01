// Lasting effect (Phase B). Fields are described in src/wear.js and FORMATS.md. Placeholder text and numbers.
FS.curse("Hypersensitive", { removeCost: 30, tags: ["Curse"], icon: "\u2736", brief: "Every touch lands", bodyTags: ["sensitive"], days: 3, mods: { lustTakenPct: 50 }, stats: { grace: -1 }, cards: ["Shiver"],
    tick: { every: 6, lust: 3, text: `(placeholder) The brush of your own clothes sets you tingling.` },
    look: `(placeholder) Your skin is flushed and twitchy; even the air seems to be touching you on purpose.`,
    text: "[placeholder] For three days you take 50% more lust, and gain 3 Lust every six hours. Grace -1. An unwanted Shiver takes a slot in your deck." });
