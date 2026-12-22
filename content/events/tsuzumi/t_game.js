// Tsuzumi: a repeatable game on the courtyard (pier / veranda / springs). Not in the Gilded Halls. Placeholder prose for the Writer.
// A self-contained instance with stakes and angles:
//   stake small 5 / medium 15 / bold 40 coin, then play fair (Luck) or cheat (Wit: better payout, but a caught cheat costs coin and Freeholders rep).
//   fair win: stake x2 back, plus a chance of a bigger payout; a big win on medium/bold also raises Freeholders rep (+1 / +2).
//   fair loss: stake gone, Lust up a little; on a bold stake, sometimes a tanuki twist (TF pressure toward tanuki).
//   cheat win: stake x3; cheat fail: stake lost, +Lust, Freeholders rep -2, and on bold a tanuki twist.
//   watch and study: no coin risk, small Wit or Luck gain. Leave.
const GAME_PLAY = (stake, mult) => ([
  { text: "[placeholder] Play fair", check: { stat: "luck", dc: 60 },
    pass: { text: "[placeholder: the hand goes your way.]", roll: [
      { w: 3, text: "[placeholder: a clean win. The dealer pays out.]", fx: [{ k: "coin", n: stake * 2, exact: true }] },
      { w: 1, text: "[placeholder: a big win. The table notices.]", fx: [{ k: "coin", n: stake * 3, exact: true }].concat(mult ? [{ k: "rep", f: "freeholders", n: mult }] : []) } ] },
    fail: { text: "[placeholder: the hand goes against you.]", roll: [
      { w: 3, text: "[placeholder: you lose the hand, and your stake.]", fx: [{ k: "coin", n: -stake, exact: true }, { k: "lust", n: 5 }] } ].concat(stake >= 40 ? [
      { w: 1, text: "[placeholder: you lose, and something in the house sake leaves you feeling a little more tanuki.]", fx: [{ k: "coin", n: -stake, exact: true }, { k: "lust", n: 5 }, { k: "pressure", form: "tanuki", n: 2 }] } ] : []) } },
  { text: "[placeholder] Cheat", check: { stat: "wit", dc: 65 },
    pass: { text: "[placeholder: nobody sees it. You walk off heavier.]", fx: [{ k: "coin", n: stake * 3, exact: true }] },
    fail: { text: "[placeholder: you are caught. It costs you more than the stake.]", fx: [{ k: "coin", n: -stake * 2, exact: true }, { k: "lust", n: 8 }, { k: "rep", f: "freeholders", n: -2 }].concat(stake >= 40 ? [{ k: "pressure", form: "tanuki", n: 2 }] : []) } },
  { text: "[placeholder] Back out" }
]);
FS.scene("t_game_small", { text: "[placeholder: you put down 5 coin.]", choices: GAME_PLAY(5, 0) });
FS.scene("t_game_medium", { text: "[placeholder: you put down 15 coin.]", choices: GAME_PLAY(15, 1) });
FS.scene("t_game_bold", { text: "[placeholder: you put down 40 coin. The dealer smiles.]", choices: GAME_PLAY(40, 2) });

FS.event("t_game", { r: "local", at: "tsuzumi", area: "courtyard", cooldown: 6, h: 1,
    blurb: "[placeholder] Someone is running a game for coin.", title: "[placeholder] A Game for Coin",
    text: "[placeholder: a small crowd around a game of chance on the veranda, and a dealer waving you over.]",
    choices: [
      { text: "[placeholder] Small stake (5 coin)", cond: { coinGte: 5 }, why: "You need 5 coin.", next: "t_game_small" },
      { text: "[placeholder] Medium stake (15 coin)", cond: { coinGte: 15 }, why: "You need 15 coin.", next: "t_game_medium" },
      { text: "[placeholder] Bold stake (40 coin)", cond: { coinGte: 40 }, why: "You need 40 coin.", next: "t_game_bold" },
      { text: "[placeholder] Watch and study", roll: [
        { id: "study_wit", w: 1, text: "[placeholder: you watch the dealer's hands and pick up a trick.]", fx: [{ k: "stat", s: "wit", n: 1 }] },
        { id: "study_luck", w: 1, text: "[placeholder: you watch the table's luck turn and learn to read it.]", fx: [{ k: "stat", s: "luck", n: 1 }] } ] },
      { text: "[placeholder] Leave", decline: true }
    ] });
