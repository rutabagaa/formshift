// The harbour office without Krayne (not met, or lost): his clerk handles Crown business. Same effects as Krayne's own office choices. Placeholder text.
FS.scene("svc_harbour_office", { text: `(placeholder) A tired clerk behind the counter looks up. "Crown business?"`,
    choices: [
      { text: "\"I'll take a Crown contract mark for 40 coin.\"", cond: { notCurse: "Crown Brand", notWanted: "crown" }, ifUnmet: "hide", fx: [{ k: "coin", n: 40 }, { k: "curse", id: "Crown Brand" }], next: "svc_harbour_done" },
      { text: "Settle your bounty ([bounty] coin).", cond: { bountyAfford: "crown" }, fx: [{ k: "payBounty", f: "crown" }], next: "svc_harbour_done" },
      { text: "\"Is there any chance of a pardon?\"", cond: { bountyGte: 1, repGte: { crown: PARDON_REP } }, fx: [{ k: "clearBounty", f: "crown" }], next: "svc_harbour_done" },
      { text: "\"I'm turning myself in.\"", cond: { bountyGte: 1 }, fx: [{ k: "prison" }] },
      { text: "Pay to get your ship back ([impoundfee] coin).", cond: { flag: "ship_impounded", coinGte: IMPOUND_FEE }, fx: [{ k: "coin", n: -IMPOUND_FEE }, { k: "unflag", f: "ship_impounded" }], next: "svc_harbour_done" },
      { text: "Report your ship stolen ([shipreportfee] coin).", cond: { flag: "ship_stolen", coinGte: SHIP_REPORT_FEE, shipReported: false }, fx: [{ k: "coin", n: -SHIP_REPORT_FEE }, { k: "shipReport" }], next: "svc_harbour_done" },
      { text: "Leave." } ] });
FS.scene("svc_harbour_done", { text: `(placeholder) The clerk stamps a form and files it. "Next."` });
