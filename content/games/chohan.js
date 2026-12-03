// Gambling tier 2 (Phase C): cho-han in the tanuki parlour on the veranda. Call even (cho) or odd (han). Light mechanic: a streak (up to +3 wins in a row, +4 chance each) and "watch the dealer" (a free
// scene choice that sets flag streak_chohan to 2 so the next call is a little better). Luck helps. One stake is on credit: a loss adds debt to Nuki (fx debt, cond debtGte).
FS.game("chohan", { name: "Cho-Han", tier: "parlour", chance: 0.46, stat: "luck", statPer: 0.0025, streak: 0.04, h: 1,
  win: `[placeholder] The cup lifts. [pick]Two dice, and the sum is what you called.[|]The tanuki dealer reads the dice aloud and pushes your winnings over without looking at you.[/pick]`,
  lose: `[placeholder] The cup lifts. [pick]The sum is the other one.[|]The dealer clicks her tongue, sympathetic as a cat.[/pick]`,
  stakes: [
    { id: "cho20", text: "Call cho (even), 20 coin", coin: 20, pay: 2 },
    { id: "han50", text: "Call han (odd), 50 coin", coin: 50, pay: 2, chance: 0.44 },
    { id: "credit", text: "Call it on credit, 60 coin on Nuki's tab", needDebtLt: NUKI_DEBT_CAP, chance: 0.44, why: "Nuki will not extend you more credit.",
      win: { text: `[placeholder] The tab stays clean, and the dealer slides you the winnings with a small, professional smile.`, fx: [{ k: "coin", n: 60, exact: true }] },
      lose: { text: `[placeholder] The dealer writes a number in a ledger with a very small brush. "Nuki will be so pleased to see you again," she says.`, fx: [{ k: "debt", n: 60 }] } }
  ] });
