// Tsuzumi Courtyard: an occasional swamp bounty posted for Nuki's House. Placeholder prose for the Writer.
// Take a contract on the Kitsune Rogue or the Oni Shaman (both swamp encounters). Winning that fight while the contract is open sets tz_bounty_<target>_done
// (variants in win_kitsune_rogue / win_oni_shaman). This card then offers the payout: coin + Nuki's House rep.
// Pay scales with the target enemy level: coin = 20 x level^2, Nuki rep = 2 x level (kitsune_rogue level 2: 80 coin, +4; oni_shaman level 3: 180 coin, +6).
// Angles: haggle the pay up front (Charm; a failed haggle lowers it), hand a finished contract to a kitsune runner instead (more coin, Madame Ren rep up, Nuki rep down),
// or abandon an open contract (small Nuki rep loss). Flags: tz_bounty_kitsune / tz_bounty_oni (open), *_done (target beaten), tz_pay_up / tz_pay_down (haggled pay).
const TZ_CLEAR = [{ k: "unflag", f: "tz_bounty_kitsune" }, { k: "unflag", f: "tz_bounty_oni" }, { k: "unflag", f: "tz_bounty_kitsune_done" }, { k: "unflag", f: "tz_bounty_oni_done" }, { k: "unflag", f: "tz_pay_up" }, { k: "unflag", f: "tz_pay_down" }];
// Level-scaled pay, read from the enemy definition (enemies load before events).
const TZ_LEVEL = id => (ENEMIES[id] && ENEMIES[id].level) || 1;
const TZ_COIN = id => 20 * TZ_LEVEL(id) * TZ_LEVEL(id);
const TZ_REP = id => 2 * TZ_LEVEL(id);
const TZ_KITSUNE = "kitsune_rogue", TZ_ONI = "oni_shaman";
// pay: base coin, plus/minus the haggle result. Exactly one outcome is eligible (pay_up, pay_down, or neither).
const TZ_PAY = (id, base, rep, extra) => ([
  { id: id + "_up", w: 1, cond: { flag: "tz_pay_up" }, text: "[placeholder: the clerk counts out the higher price you haggled for.]", fx: [{ k: "coin", n: Math.round(base * 1.25) }, { k: "rep", f: "nuki", n: rep }].concat(extra || []) },
  { id: id + "_down", w: 1, cond: { flag: "tz_pay_down" }, text: "[placeholder: the clerk counts out the lower price, with a small smile.]", fx: [{ k: "coin", n: Math.round(base * 0.8) }, { k: "rep", f: "nuki", n: rep }].concat(extra || []) },
  { id: id + "_base", w: 1, cond: { notFlag: "tz_pay_up", not: { flag: "tz_pay_down" } }, text: "[placeholder: the clerk counts out the posted price.]", fx: [{ k: "coin", n: base }, { k: "rep", f: "nuki", n: rep }].concat(extra || []) }
]);
const TZ_COLLECT = (id, base, rep) => ([
  { text: "[placeholder] Collect from the house clerk", roll: TZ_PAY(id, base, rep, TZ_CLEAR) },
  { text: "[placeholder] Hand it to the kitsune runner instead", roll: [
    { id: id + "_runner_good", w: 3, text: "[placeholder: the runner pays well and thanks you on Madame Ren's behalf. The house clerk sees it.]", fx: [{ k: "coin", n: Math.round(base * 1.4) }, { k: "rep", f: "madame_ren", n: 2 }, { k: "rep", f: "nuki", n: -2 }].concat(TZ_CLEAR) },
    { id: id + "_runner_short", w: 1, text: "[placeholder: the runner pays, but short, and smiles about it.]", fx: [{ k: "coin", n: base }, { k: "rep", f: "madame_ren", n: 1 }, { k: "rep", f: "nuki", n: -2 }].concat(TZ_CLEAR) } ] },
  { text: "[placeholder] Leave it for now", decline: true }
]);
FS.scene("tz_bounty_kitsune_pay", { text: "[placeholder: the clerk looks at the token you brought back from the swamp.]", choices: TZ_COLLECT("tz_kitsune", TZ_COIN(TZ_KITSUNE), TZ_REP(TZ_KITSUNE)) });
FS.scene("tz_bounty_oni_pay", { text: "[placeholder: the clerk looks at the staff beads you brought back from the swamp.]", choices: TZ_COLLECT("tz_oni", TZ_COIN(TZ_ONI), TZ_REP(TZ_ONI)) });

const TZ_NO_CONTRACT = { notFlag: "tz_bounty_kitsune", not: { anyOf: [{ flag: "tz_bounty_oni" }] } };   // no contract open
FS.event("t_swamp_bounty", { r: "local", at: "tsuzumi", area: "courtyard", w: 1.5, cooldown: 12, h: 1,
    blurb: "[placeholder] A swamp bounty is posted by the house.", title: "[placeholder] Swamp Bounty",
    text: "[placeholder: a notice pinned by the courtyard: the house wants troublemakers from the swamp dealt with, and pays in coin and favour.]",
    choices: [
      // no contract open
      { text: "[placeholder] Take the kitsune rogue contract", cond: TZ_NO_CONTRACT, ifUnmet: "hide", fx: [{ k: "flag", f: "tz_bounty_kitsune" }], next: "tz_bounty_taken" },
      { text: "[placeholder] Take the oni shaman contract", cond: TZ_NO_CONTRACT, ifUnmet: "hide", fx: [{ k: "flag", f: "tz_bounty_oni" }], next: "tz_bounty_taken" },
      { text: "[placeholder] Haggle, then take the kitsune rogue contract", cond: TZ_NO_CONTRACT, ifUnmet: "hide", check: { stat: "charm", dc: 60 },
        pass: { text: "[placeholder: the clerk sighs and agrees to pay more.]", fx: [{ k: "flag", f: "tz_bounty_kitsune" }, { k: "flag", f: "tz_pay_up" }] },
        fail: { text: "[placeholder: the clerk is offended and lowers the price.]", fx: [{ k: "flag", f: "tz_bounty_kitsune" }, { k: "flag", f: "tz_pay_down" }] } },
      { text: "[placeholder] Haggle, then take the oni shaman contract", cond: TZ_NO_CONTRACT, ifUnmet: "hide", check: { stat: "charm", dc: 65 },
        pass: { text: "[placeholder: the clerk sighs and agrees to pay more.]", fx: [{ k: "flag", f: "tz_bounty_oni" }, { k: "flag", f: "tz_pay_up" }] },
        fail: { text: "[placeholder: the clerk is offended and lowers the price.]", fx: [{ k: "flag", f: "tz_bounty_oni" }, { k: "flag", f: "tz_pay_down" }] } },
      { text: "[placeholder] Settle the kitsune bounty", cond: { flag: "tz_bounty_kitsune_done" }, ifUnmet: "hide", next: "tz_bounty_kitsune_pay" },
      { text: "[placeholder] Settle the oni bounty", cond: { flag: "tz_bounty_oni_done" }, ifUnmet: "hide", next: "tz_bounty_oni_pay" },
      { text: "[placeholder] Ask where the target was last seen", cond: { anyOf: [{ flag: "tz_bounty_kitsune", notFlag: "tz_bounty_kitsune_done" }, { flag: "tz_bounty_oni", notFlag: "tz_bounty_oni_done" }] }, ifUnmet: "hide", next: "tz_bounty_hint" },
      { text: "[placeholder] Abandon the contract", cond: { anyOf: [{ flag: "tz_bounty_kitsune", notFlag: "tz_bounty_kitsune_done" }, { flag: "tz_bounty_oni", notFlag: "tz_bounty_oni_done" }] }, ifUnmet: "hide", fx: [{ k: "rep", f: "nuki", n: -1 }].concat(TZ_CLEAR), next: "tz_bounty_abandon" },
      { text: "[placeholder] Leave", decline: true }
    ] });
FS.scene("tz_bounty_taken", { text: "[placeholder: you take the contract. The target keeps to the swamp behind the resort.]" });
FS.scene("tz_bounty_hint", { text: "[placeholder: the clerk points you toward the swamp and tells you what the target was last seen doing.]" });
FS.scene("tz_bounty_abandon", { text: "[placeholder: you hand the contract back. The clerk makes a note of it.]" });
