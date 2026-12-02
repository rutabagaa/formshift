FS.zone("glacea", "research_camp", { name: "Research Camp", kind: "town", dock: true, danger: "safe", desc: `[placeholder: describe the research camp on the ice]`, links: { prison: true } });
FS.zone("glacea", "prison", { name: "Prison", kind: "prison", danger: "safe", desc: `[placeholder: describe the prison]`,
    lock: { cond: { flag: "exiled_glacea" }, hidden: true, why: `[placeholder: a guarded door]` } });   // reached by exile (EXILE in src/constants.js): a huge Crown bounty sends you here
