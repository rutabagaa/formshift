// The human Perryn local (placeholder text and name: Writer fills it in). Branches: ned_work, ned_family, ned_town, ned_rumour.
FS.dialogue("perryn_local", {
  chat: { label: "Chat with the stallholder", start: "hello",
    end: { fx: [{ k: "learnName" }] },   // fallback if you met him via the haggle pass, which never says the name
    nodes: {
      hello: { say: `"Morning! Skewers are two coin, and the gossip's free."[if stage:friendly] He's already reaching for one. "Back again? You're getting to be a regular."[/if]`, again: `"Anything else?"`,
        choices: [
          { text: "\"Where does the fruit come from?\"", once: true, fx: [{ k: "unlock", f: "found_angus", island: "stangus" }], next: "angus" },
          { text: "\"How's the stall doing, then?\"", next: "ned_work" },
          { text: "\"Where are you from, then?\"", next: "ned_family" },
          { text: "\"What's this town like, then?\"", next: "ned_town" },
          { text: "\"What's the gossip, then?\"", next: "ned_rumour" },
          { text: "Leave.", next: "end" } ] },
      angus: { say: `"Comes in on the cattle barges from St. Angus, south of here - fruit, milk, cream, all of it. Lovely stuff." He wipes his hands on his apron. "The sheep that come over with it are a stiff lot, mind. Won't touch a skewer if it's been near a pork one."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      ned_work: { say: `"Fish on a stick. Doesn't get simpler." He turns one over the coals. "Best spot on the street, this; the smell drifts right down to the docks, and every crew that comes in follows their noses straight here. Only trouble is the gulls." One lands on the awning as he says it, and he swats at it with his tongs.`, choices: [{ text: "Ask something else.", back: "hello" }] },
      ned_family: { say: `"Long way west of here. Further than that skiff of yours would get you, anyhow." He shrugs. "Came over on a proper ship with my old man when I was a lad, and he set up this stall. He's retired now, and I'm stuck with the gulls." [if human]He gives you a look. "Don't see many of us round here, do you?"[else]"Only one of me round here. You get used to the stares."[/if]`, choices: [{ text: "Ask something else.", back: "hello" }] },
      ned_town: { say: `"Friendly enough, so long as you don't owe anyone." He counts it off on his fingers. "Stay out of the Underdock after dark unless you've got business there. Don't play dice with the otters unless you can stand to lose. And if you need to know anything, old Krayne at the harbour office has it written down somewhere."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      ned_rumour: { say: `[pick]"Crown ship came in yesterday - all brass and white uniforms. Everyone's on their best behaviour 'til it sails."[|]"Somebody's been nicking rope from the Fishery. [npcname:marrow]'s fit to burst."[|]"Lantern Guild's hiring again, apparently. Mind, they're always hiring."[|]"Gulls had a whole skewer off a customer this morning. Right out of his hand."[/pick]`, choices: [{ text: "Ask something else.", back: "hello" }] }
    } }
});
