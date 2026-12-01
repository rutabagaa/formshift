// Gambling tier 3 (Phase C): Nuki's high table, in Nuki's House. He does not want your coin so much as your company: anything you can put on the cloth can be a stake, and a loss takes it.
// Stakes: coin, inches (cock), bust, a whole size, a curse (win: lifted; lose: a worse one), your shape (a loss turns you toward the seal form), three days of service (the Nuki's Servant curse), and your ship (a loss sets flag ship_wagered: buy it back for NUKI_SHIP_REDEEM).
// Odds are in words only. Placeholder text and numbers: Writer fills it in. Use body tags in the texts.
FS.game("nuki_table", { name: "Nuki's Table", tier: "high", chance: 0.45, stat: "wit", statPer: 0.01, h: 1,
  win: `[placeholder] The cards turn, and the table goes quiet. Nuki smiles as if he'd planned it.`,
  lose: `[placeholder] The cards turn, and Nuki sighs, so sorry, and reaches for what you put up.`,
  stakes: [
    { id: "gold", text: "Stake 100 coin", coin: 100, pay: 2 },
    { id: "inches", text: "Stake two inches of your cock", cond: { tag: "cock" }, chance: 0.44,
      win: { text: `[placeholder] The house adds two. [if tinycock]You are no longer small.[else]It's a pleasant weight in your hand.[/if]`, fx: [{ k: "grow", what: "cock", n: 2 }] },
      lose: { text: `[placeholder] Nuki's assistant measures out two inches with a very small ruler. You feel them go. [if bigcock]You can spare them.[else]You were not exactly spoilt.[/if]`, fx: [{ k: "grow", what: "cock", n: -2 }] } },
    { id: "bust", text: "Stake a cup size", cond: { tag: "breasts" }, chance: 0.44,
      win: { text: `[placeholder] The house adds two sizes. You fill the front of your clothes.`, fx: [{ k: "grow", what: "bust", n: 2 }] },
      lose: { text: `[placeholder] A cup size leaves you with a warm, drawing pull. You feel lighter.`, fx: [{ k: "grow", what: "bust", n: -1 }] } },
    { id: "size", text: "Stake a whole size", chance: 0.38,
      win: { text: `[placeholder] The room drops away below you. Nuki looks up at you, delighted.`, fx: [{ k: "grow", what: "size", n: 1 }] },
      lose: { text: `[placeholder] The room swells around you. Nuki looks down at you, delighted.`, fx: [{ k: "grow", what: "size", n: -1 }] } },
    { id: "curse", text: "Stake a curse you carry (lifted if you win)", cond: { hasCurse: true }, chance: 0.5,
      win: { text: `[placeholder] The curse lifts off you like smoke. Nuki fans it away, a little disappointed.`, fx: [{ k: "uncurse", id: "any" }] },
      lose: { text: `[placeholder] "Another one for the collection," says Nuki, and a new curse settles on your skin.`, fx: [{ k: "curse", id: "Hypersensitive" }] } },
    { id: "shape", text: "Stake your shape", chance: 0.42,
      win: { text: `[placeholder] Nuki pays out in coin and a long look at what you are.`, fx: [{ k: "coin", n: 80 }] },
      lose: { text: `[placeholder] Something in the cloth takes your measure. A slick, heavy warmth runs through you, and your body begins to remember being a seal.`, fx: [{ k: "tf", form: "seal", n: 1 }] } },
    { id: "service", text: "Stake three days in Nuki's service", chance: 0.5,
      win: { text: `[placeholder] Nuki pays out grandly, and writes you down as a friend of the house.`, fx: [{ k: "coin", n: 150 }, { k: "flag", f: "nuki_friend" }] },
      lose: { text: `[placeholder] A little bell rings somewhere in the house. A tanuki attendant bows to you. "This way, guest."`, fx: [{ k: "curse", id: "Nuki's Servant" }] } },
    { id: "ship", text: "Stake your ship", cond: { notFlag: "ship_wagered" }, chance: 0.4, why: "Your ship is already in Nuki's hands.",
      win: { text: `[placeholder] The deed to a very large boat is pushed across the cloth to you, and Nuki's smile goes thin.`, fx: [{ k: "coin", n: 400 }] },
      lose: { text: `[placeholder] A tanuki clerk writes your ship's name on a card and carries it away on a tray.`, fx: [{ k: "flag", f: "ship_wagered" }] } }
  ] });
