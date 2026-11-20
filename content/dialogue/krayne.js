// Elias Krayne, the harbourmaster (placeholder text: Writer fills it in). His charts are one way to discover islands early.
FS.dialogue("krayne", {
  office: { label: "Visit the harbour office", start: "hello",
    nodes: {
      hello: { say: `He looks up from his ledger, over a pair of tiny round spectacles. "Hm. Yes. Name, vessel, and purpose, if you please."[if firstvisit] He finds the page with a long, ink-stained finger and writes you in. "Twenty-eighth. Hm. Yes."[/if]`, again: `"Something else?"`,
        choices: [
          { text: "Ask about the island to the east.", once: true, fx: [{ k: "unlock", f: "found_tsuzumi", island: "tsuzumi" }, { k: "flag", f: "heard_dragons" }], next: "tsuzumi" },
          { text: "Ask where the cattle barges sail.", once: true, fx: [{ k: "unlock", f: "found_angus", island: "stangus" }], next: "angus" },
          { text: "Ask where the dragon came from.", once: true, cond: { flag: "heard_dragons" }, ifUnmet: "hide", fx: [{ k: "unlock", f: "scalefall_open", island: "scalefall" }], next: "scalefall" },
          { text: "Ask about the other tributes.", next: "tributes" },
          // Crown business (placeholder lines: Writer fills them in). Bounty: pay it off, a pardon at PARDON_REP Crown rep, or turn yourself in (prison); an impounded ship.
          { text: "[placeholder: pay off your bounty ([bounty] coin)]", cond: { bountyAfford: "crown" }, ifUnmet: "hide", fx: [{ k: "payBounty", f: "crown" }], next: "bounty_paid" },
          { text: "[placeholder: ask for a pardon]", cond: { bountyGte: 1, repGte: { crown: PARDON_REP } }, ifUnmet: "hide", fx: [{ k: "clearBounty", f: "crown" }], next: "pardon" },
          { text: "[placeholder: turn yourself in]", cond: { bountyGte: 1 }, ifUnmet: "hide", fx: [{ k: "prison" }], next: "turn_in" },
          { text: "[placeholder: pay to get your ship back ([impoundfee] coin)]", cond: { flag: "ship_impounded", coinGte: IMPOUND_FEE }, ifUnmet: "hide", fx: [{ k: "coin", n: -IMPOUND_FEE }, { k: "unflag", f: "ship_impounded" }], next: "impound_paid" },
          { text: "Leave.", next: "end" } ] },
      bounty_paid: { say: `[placeholder: he writes it off in the ledger]`, choices: [{ text: "Ask something else.", back: "hello" }] },
      pardon: { say: `[placeholder: the Company remembers its friends; he stamps a pardon]`, choices: [{ text: "Ask something else.", back: "hello" }] },
      turn_in: { say: `[placeholder: he sends for the marines]`, choices: [{ text: "[placeholder: go quietly]", next: "end" }] },
      impound_paid: { say: `[placeholder: he signs the release for your ship]`, choices: [{ text: "Ask something else.", back: "hello" }] },
      tsuzumi: { say: `"Tsuzumi Isle. Due east, past the twin rocks." He taps the entry. "A casino and lodging house, kept by a tanuki who calls himself Nuki. Very popular. There's a dragon lodging there at present, with a retinue of kobolds." He sniffs. "He pays his mooring fees promptly, I'll grant him that, which is more than I can say for most."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      angus: { say: `"St. Angus. South-southwest, two days with a fair wind." He turns a page. "Dairy, mostly, and fruit; the barges come in twice a week. Respectable sort of place, if you like sheep."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      scalefall: { say: `"Scalefall. The dragon's home, I gather." He has to dig into the very back of the ledger for it, and then squint. "North. Bearing roughly... here. I've not much more than that; the kobolds don't care to chat."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      tributes: { say: `"Hm. Twenty-six and twenty-five came through on my watch." He turns back a few pages. "Twenty-six bought supplies, asked about Tsuzumi, and sailed east within the week. Twenty-five stayed a good while - worked the Fishery, then signed on with a Crown ship. Last I saw, he was wearing the uniform." He closes the ledger. "Before that is before my time. The older books are in the back, and they're a mess."`, choices: [{ text: "Ask something else.", back: "hello" }] }
    } }
});
