// Gambling tier 1 (Phase C): the street shell game on Tsuzumi's pier. Cheap, small stakes, wit helps. Format: docs/FORMATS.md, "Gambling".
// FS.game(id, { name, tier, chance, stat, statPer, streak, h, win, lose, again, stakes: [{ id, text, coin, pay, chance, cond, win: { text, fx, next }, lose: {...} }] })
// The scene that hosts it (content/scenes/gambling.js, game: "shells") lists the stakes as choices, each shown with its odds in words. Placeholder text: Writer fills it in.
FS.game("shells", { name: "Shell Game", tier: "street", chance: 0.38, stat: "wit", statPer: 0.005, h: 1,
  win: `[placeholder] [pick]You follow the right shell and tap it. The little pea is under it.[|]The dealer lifts it with a sigh. The pea is there, and your coin is back, doubled.[/pick]`,
  lose: `[placeholder] [pick]You tap a shell. It's empty. The dealer's grin doesn't change.[|]You were sure it was the left one. It was not the left one.[/pick]`,
  stakes: [
    { id: "s3", text: "Bet 3 coin", coin: 3, pay: 2 },
    { id: "s10", text: "Bet 10 coin", coin: 10, pay: 2, chance: 0.34, win: { text: `[placeholder] A small crowd cheers you. The dealer, less so.` } }
  ] });
