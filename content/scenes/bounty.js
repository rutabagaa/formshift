// Bounty scenes (src/bounty.js; docs/WORLD.md "Bounties"). All placeholder text for the Writer. The contract the scenes talk about is the current one: [btitle] [btarget] [breward] [bissuer] [bposter] [blead].
// Per-bounty overrides (the Writer): bounty_win_<id> (after a won fight), bounty_talk_<id> (a talk confrontation). Each should offer the outcomes with fx { k: "bountyComplete", outcome }.
FS.scene("svc_bounty_board", { gen: "bounties", text: `[placeholder: the bounty board by the harbour office: a cork wall of Crown notices, each one pinned over the last]`,
    choices: [{ text: "Step back" }] });
FS.scene("bounty_offer", { text: `[bposter]\n\n[placeholder: [btarget], wanted by [bissuer]. Reward: [breward] coin.] [blead]`,
    choices: [
      { text: "Take the contract", cond: { bounty: { state: "open" } }, fx: [{ k: "bountyAccept" }] },
      { text: "Drop the contract", cond: { bounty: { state: "active" } }, fx: [{ k: "bountyAbandon" }] },
      { text: "Step back" } ] });
// after the fight is won (the generic win scene for bounty targets)
FS.scene("bounty_win", { text: `[placeholder: [btarget] is down and out of fight. What do you do with them?]`,
    choices: [
      { text: "Turn them in ([breward] coin)", fx: [{ k: "bountyComplete", outcome: "turnin" }] },
      { text: "Take their bribe and look away", cond: { bountyOutcome: "bribe" }, fx: [{ k: "bountyComplete", outcome: "bribe" }] },
      { text: "Let them go", cond: { bountyOutcome: "release" }, fx: [{ k: "bountyComplete", outcome: "release" }] },
      { text: "Walk away for now" } ] });
// a talk confrontation: the target is here and you can settle it without a fight (or draw on them)
FS.scene("bounty_talk", { text: `[placeholder: you find [btarget]. They know why you are here.]`,
    choices: [
      { text: "Take them in ([breward] coin)", fx: [{ k: "bountyComplete", outcome: "turnin" }] },
      { text: "Hear their offer", cond: { bountyOutcome: "bribe" }, fx: [{ k: "bountyComplete", outcome: "bribe" }] },
      { text: "Let them go", cond: { bountyOutcome: "release" }, fx: [{ k: "bountyComplete", outcome: "release" }] },
      { text: "Draw on them", fx: [{ k: "bountyFight" }] },
      { text: "Walk away for now" } ] });
