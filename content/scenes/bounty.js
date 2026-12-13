// Bounty scenes (src/bounty.js; docs/WORLD.md "Bounties"). Prose by the Writer. The contract the scenes talk about is the current one: [btitle] [btarget] [breward] [bissuer] [bposter] [blead].
// Per-bounty overrides: bounty_win_<id> (after a won fight), bounty_talk_<id> (a talk confrontation). Each offers the outcomes with fx { k: "bountyComplete", outcome }.
FS.scene("svc_bounty_board", { gen: "bounties", text: `The bounty board stands at the head of the docks under a striped awning: a big cork wall of Crown notices, each one pinned over the last and stamped with red wax. Gulls sit along the top of the frame. [if night]A lamp on a bracket lights the paper, and the shadows of the pins lie long across it.[else][pick]A clerk in Crown blue is re-pinning a corner the wind has loosened.[|]A unicorn-folk clerk is dusting the frame with a small brush.[|]Two lion-folk officers read the newest notice with their hands behind their backs.[/pick][/if]`,
    choices: [{ text: "Step back" }] });
FS.scene("bounty_offer", { text: `[bposter]\n\nAt the foot of the notice a clerk has entered the contract in the Harbour Office ledger, in small, neat handwriting: [btitle], [breward] coin, by order of the [bissuer]. [blead]`,
    choices: [
      { text: "Take the contract", cond: { bounty: { state: "open" } }, fx: [{ k: "bountyAccept" }] },
      { text: "Drop the contract", cond: { bounty: { state: "active" } }, fx: [{ k: "bountyAbandon" }] },
      { text: "Step back" } ] });
// after the fight is won (the generic win scene for bounty targets)
FS.scene("bounty_win", { text: `[btarget] lies at your feet, done with fighting. The Harbour Office pays on delivery, and there's nobody around to see what you do instead.`,
    choices: [
      { text: "Turn them in ([breward] coin)", fx: [{ k: "bountyComplete", outcome: "turnin" }] },
      { text: "\"Got anything worth more than the reward?\"", cond: { bountyOutcome: "bribe" }, fx: [{ k: "bountyComplete", outcome: "bribe" }] },
      { text: "\"Get out of here. I didn't see you.\"", cond: { bountyOutcome: "release" }, fx: [{ k: "bountyComplete", outcome: "release" }] },
      { text: "Walk away for now" } ] });
// a talk confrontation: the target is here and you can settle it without a fight (or draw on them)
FS.scene("bounty_talk", { text: `You find [btarget], and [btarget] knows right away why you're here. The notice is in your hand, and there's no way to hide it. [btarget] looks at the notice, then at you. "So... you're the one they sent."`,
    choices: [
      { text: "\"You're coming with me.\" ([breward] coin)", fx: [{ k: "bountyComplete", outcome: "turnin" }] },
      { text: "\"What'll you give me to walk away?\"", cond: { bountyOutcome: "bribe" }, fx: [{ k: "bountyComplete", outcome: "bribe" }] },
      { text: "\"Go. Quickly.\"", cond: { bountyOutcome: "release" }, fx: [{ k: "bountyComplete", outcome: "release" }] },
      { text: "Draw on them", fx: [{ k: "bountyFight" }] },
      { text: "Walk away for now" } ] });
// Mudge's talk (bounty_convict_gnoll, confront "talk"): found on the beach
FS.scene("bounty_talk_bounty_convict_gnoll", { text: `Mudge is sprawled on a pile of sun-warmed driftwood with his hands behind his head. His huge belly rises and falls, and he's wearing almost nothing, just like the notice said. The smell hits you before you're close: sweat, musk, and something sour. He opens one eye, and a wheezing giggle shakes his gut. "Hehehe... look at you. You've got a poster in your hand, haven't you?"
He hauls himself up, which takes a while, and doesn't try to run. He scratches his hairy armpit, sniffs his fingers, and grins with every one of his teeth. "I'd come quietly... but I'm loud, I'm nearly naked, and I like it that way. Hehehe."`,
    choices: [
      { text: "\"Back to the stocks, Mudge.\" ([breward] coin)", fx: [{ k: "bountyComplete", outcome: "turnin" }] },
      { text: "\"What's in it for me, Mudge?\"", cond: { bountyOutcome: "bribe" }, fx: [{ k: "bountyComplete", outcome: "bribe" }] },
      { text: "\"Go on, Mudge. Keep to the far beaches.\"", cond: { bountyOutcome: "release" }, fx: [{ k: "bountyComplete", outcome: "release" }] },
      { text: "Draw on him", fx: [{ k: "bountyFight" }] },
      { text: "Walk away for now" } ] });
