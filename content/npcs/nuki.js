// Nuki, the resort owner (t_greet, t_ledger). Placeholder numbers (cock AREA = length x girth in inches).
FS.npc("nuki", { body: { variant: "nuki" }, name: "Nuki", unknownName: "Tanuki host", note: "[placeholder] A shopkeeper's eye for stock. Hard to impress, harder to put off.",
    fit: { min: 10 }, prefer: { min: 20, max: 60 },
    prejudice: { demon: "wary" },
    schedule: [{ away: true, cond: { notFlag: "nuki_direct" } }, { at: "tsuzumi:gilded_halls" }] });   // away (his events do not deal) until the flag nuki_direct (a Nuki task chain sets it); contact before that is by courier (TBD)
