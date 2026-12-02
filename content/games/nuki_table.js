// Gambling tier 3 (Phase C, corrected): Nuki's high table, coin stakes only. Body, size, curse, shape, service and ship stakes were cut (see DESIGN.md TODO: tanuki servant as a true loss / bad end; a flexible tanuki form from a Dedication; Ace's Dormaus Valley gambling as the model for high-stakes body bets).
// Odds in words only. Debt and credit live on the mid-tier cho-han table. Placeholder text.
FS.game("nuki_table", { name: "Nuki's Table", tier: "high", chance: 0.45, stat: "wit", statPer: 0.0017, h: 1,
  win: `[placeholder] The cards turn, and the table goes quiet. Nuki smiles as if he'd planned it.`,
  lose: `[placeholder] The cards turn, and Nuki sighs, so sorry, and reaches for your coin.`,
  stakes: [
    { id: "gold100", text: "Stake 100 coin", coin: 100, pay: 2 },
    { id: "gold250", text: "Stake 250 coin", coin: 250, pay: 2, chance: 0.42 },
    { id: "gold500", text: "Stake 500 coin", coin: 500, pay: 2, chance: 0.38 }
  ] });
