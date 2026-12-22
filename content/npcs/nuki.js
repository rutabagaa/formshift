// Nuki, the resort owner (t_greet, t_ledger). Placeholder numbers (cock AREA = length x girth in inches).
FS.npc("nuki", { body: { variant: "nuki" }, name: "Nuki", unknownName: "Tanuki host", note: "[placeholder] A shopkeeper's eye for stock. Hard to impress, harder to put off.",
    fit: { min: 10 }, prefer: { min: 20, max: 60 },
    prejudice: { demon: "wary" },
    faction: "nuki", schedule: [{ away: true, cond: { notFlag: "nuki_direct", repLt: { nuki: NUKI_DIRECT_REP } } }, { at: "tsuzumi:gilded_halls" }] });   // away (his events do not deal) until Nuki's House rep >= NUKI_DIRECT_REP, or the flag nuki_direct
