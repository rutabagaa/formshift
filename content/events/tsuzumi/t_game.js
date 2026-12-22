// Tsuzumi: a repeatable generic game on the courtyard (pier / veranda / springs). Not in the Gilded Halls. Placeholder prose for the Writer.
FS.event("t_game", { r: "local", at: "tsuzumi", area: "courtyard", cooldown: 6, h: 1, cond: { coinGte: 5 },
    blurb: "[placeholder] Someone is running a game for coin.", title: "[placeholder] A Game for Coin",
    text: `[placeholder: a small crowd around a game of chance on the veranda, and a dealer waving you over.]`,
    choices: [
      { text: "[placeholder] Play for 5 coin", check: { stat: "luck", dc: 60 },
        pass: { text: `[placeholder: the game goes your way, and the dealer pays out.]`, fx: [{ k: "coin", n: 10, exact: true }] },
        fail: { text: `[placeholder: the game goes against you, and your stake is gone.]`, fx: [{ k: "coin", n: -5, exact: true }] } },
      { text: "[placeholder] Watch a round" }
    ] });
