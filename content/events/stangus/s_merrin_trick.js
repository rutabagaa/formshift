// [proposal] The Ram's Trick (Merrin). No offer: he tricks you with a friendly farmhands' custom, "the drovers' greeting". The swap is lasting; you get your body back by catching him.
// Location is generic (a farm lane; prose never names an area). area:"farmlands" is only the engine's required id for St. Angus's farm.
// DEV: swap fx with { npc, scenario } (see swap_review.md). The thief roams normally (pickThiefLoc). Swap-back is the existing hunt (win_hunt / hunt_offer).
FS.event("s_merrin_trick", { r: "local", at: "stangus", area: "farmlands", time: ["morning", "afternoon"], once: true, cond: { canSwap: "merrin_trick" }, warn: "tf", npc: "merrin", h: 1,
    blurb: "A ram-man by a gate offers a farmhands' greeting.", title: "The Drovers' Greeting",
    text: `A big ram-man is leaning on a field gate beside the lane, in the sun, with a brass ring on one horn and the loose, easy look of someone with nowhere to be. He straightens when he sees you, and his smile gets there first.
"Morning, traveller. Merrin, they call me." He nods at your [feet], then your face. "You look like someone who could do with a bit of luck. Do you know the drovers' greeting? It is only a farmhands' custom. You touch brows, horn to forehead, with the lucky ring held between, and it keeps the whole season kind to you." He taps the brass ring on his horn. "It costs nothing, and it never did anyone any harm."`,
    choices: [
      { text: "\"What does the luck actually do?\"", fx: [{ k: "learnName", npc: "merrin" }], next: "merrin_ask" },
      { text: "\"All right. Show me how.\"", fx: [{ k: "learnName", npc: "merrin" }], next: "merrin_greeting" },
      { text: "Leave" }
    ] });

FS.scene("merrin_ask", { npc: "merrin",
    text: `[Npcname] laughs, a warm, rolling sound that shakes his wool. "What does luck do? It does what luck does. Nobody ever got to the bottom of it, and I would not trust the one who said he had." He tips the ring on his horn so it catches the light. "I will say that every drover who ever did it with me has had a season to sing about. Horn to brow?"`,
    choices: [
      { text: "\"All right. Show me how.\"", next: "merrin_greeting" },
      { text: "Leave" }
    ] });

// THE SWAP MOMENT. The text runs before the swap fx, so only Merrin's fixed facts are described; the player's body is still the old one here.
FS.scene("merrin_greeting", { npc: "merrin", fx: [{ k: "swap", npc: "merrin", scenario: "merrin_trick", named: true }, { k: "flag", f: "merrin_has_your_body" }],
    choices: [{ text: "Open your eyes", next: "merrin_after" }],
    text: `"Just lean in," says [npcname], and he slips the brass ring off his horn and holds it up between the two of you, a small bright circle at the height of your brows. "Easy as breathing. Horn to brow, and hold still."
You lean in. The ring is cool against your forehead, and the curl of his horn rests above it, and for a moment there is only the smell of clover and warm wool and the far-off complaint of a sheep. [Npche] is smiling at you from very close, and the smile is not quite as simple as it was.
The ring warms, and warms again, quickly. Heat runs from your brow down the back of your head, and the lane tilts sideways. Your weight slides out from under you like water poured from a cup, and for one dizzy, weightless moment you are nowhere at all; then you are pouring into something much heavier, and somebody else is pouring into you.` });

// AFTERMATH (in Merrin's body, a fixed fact: a big woolly ram-man). Sex organs and limbs still use tags.
// He addresses the player's mind, not the body he just left them in: [truename], never [name]. After a named swap, [name] is Merrin.
FS.scene("merrin_after", { npc: "merrin",
    text: `You blink, and the lane is lower and wider than it was. You are in a big, stocky, woolly body, with thick wool at your throat and curled [horns] heavy on either side of your head, and a slow, thrumming warmth sits low in your belly, banked and never quite asleep. Between your legs there is a heavy, unfamiliar weight; your [cockadj] [cock] hangs thick and easy, [if balls]and your [ballsadj] balls swing warm beneath it with every small shift[else]and it stirs a little at the thought of being looked at[/if].
Across from you, [thief] is looking down at [thiefhimself] in your old body, flexing [thiefhis] [if thief:cock]hips[else]shoulders[/if] with great satisfaction. The brass ring is on [thiefhis] finger. "Oh, that is much better." [Thiefhe] gives you a bow, as grave as a gate. "Thank you kindly, [truename]. I will be about, wherever the cider is. You will know me when you see me."
[Thiefhe] strolls off down the lane, humming.`,
    choices: [
      { text: "Take a moment to find out what you are wearing", next: "merrin_explore" },
      { text: "Go after him" }
    ] });

FS.scene("merrin_explore", { npc: "merrin", fx: [{ k: "lust", n: -60 }],
    text: `You sit down on the field gate, which complains, and run your [hands] down your chest, over the thick wool of your belly, and lower. The rut answers at once, a full-bodied drumbeat, and your [cock] fills in your hand, heavy and eager and more than you would have asked for. It is a pleasure you know and do not know: you have never had to hold this much of it. [if balls]Your balls tighten, hot and full, in your other hand.[/if] You stroke it slowly, then not slowly, and you cum with a [sound], thick and long and hard enough to rattle the gate, with the wool on your throat damp and your [horns] ringing.
When you are done, you sit for a while and breathe, and look down the lane at the shape of your own old body going away between the hedges.` });
