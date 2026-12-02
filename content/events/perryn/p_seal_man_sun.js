// [proposal] Selki sunning himself: the repeatable follow-up to p_seal_man (any outcome of that meeting sets met_seal_man). An event, not a sidebar NPC.
// Sex scenes are shared with p_seal_man (seal_man_lie_first / seal_man_lie, SEALMAN_SEX). The trade is a PLACEHOLDER (DEV: trade system).
FS.event("p_seal_man_sun", { r: "local", at: "perryn", area: "beach", cond: { flag: "met_seal_man" }, time: ["morning", "afternoon"], weather: ["clear"], cooldown: 10, npc: "seal_man", h: 1,
    blurb: "A seal-man is sunning himself on a rock.", title: "Sunning on the Shore",
    text: `[if named][Npcname][else]The seal-man[/if] is stretched out on a flat grey rock above the tideline, [pick]one arm folded behind his head and the other resting on his heavy belly[|]his pale belly risen in the sun, his tail trailing in a tide pool and his whiskers lifting in the breeze[/pick]. He is nude, and wholly at ease about it, and when your shadow falls across him he opens one dark eye and smiles without sitting up. "Ah," he says. "[pick]Good company, at last[|]The day improves[/pick]."`,
    choices: [
      { text: "Lie down beside him", cond: { notNamed: "seal_man" }, ifUnmet: "hide", next: "seal_man_lie_first" },
      { text: "Lie down beside him", cond: { named: "seal_man" }, ifUnmet: "hide", next: "seal_man_lie" },
      { text: "\"Tell me about yourself.\"", next: "seal_man_ask" },
      { text: "\"Do you have anything to trade?\"", next: "seal_man_trade" },
      { text: "Leave" }
    ] });

FS.scene("seal_man_ask", { npc: "seal_man", text: `He turns his head on the warm stone and looks at you with that calm, amused attention of his, as if he had been waiting for the question and was pleased it had been put to him.`,
    choices: [
      { text: "\"Who are you, exactly?\"", cond: { notNamed: "seal_man" }, ifUnmet: "hide", next: "seal_man_who" },
      { text: "\"Tell me again who you are.\"", cond: { named: "seal_man" }, ifUnmet: "hide", next: "seal_man_who_known" },
      { text: "Leave" }
    ] });

FS.scene("seal_man_who", { npc: "seal_man", fx: [{ k: "learnName", npc: "seal_man" }],
    text: `He sits up slowly, settling his belly between his knees. "Selki," he says, and the word has the weight of something he does not often hand out. "I am a swimmer, mostly. I answer to the tide, and to nobody's payroll, and I am rather fond of both arrangements. This stretch of shore suits me, and so I come to be warm on it when the sun is kind." He smiles, slow and sidelong. "That is nearly all there is to know. The rest is better told on the rock."`,
    choices: [
      { text: "Lie down beside him", next: "seal_man_lie" },
      { text: "Leave" }
    ] });

FS.scene("seal_man_who_known", { npc: "seal_man", text: `[Npcname] chuckles, a soft rumble in his chest. "Still Selki, still a swimmer, and still fond of warm stone and good company." He tips his head. "I am glad to be asked twice. It means somebody has been thinking of me."`,
    choices: [
      { text: "Lie down beside him", next: "seal_man_lie" },
      { text: "Leave" }
    ] });

FS.scene("seal_man_trade", { npc: "seal_man", text: `He sits up, brushing grains of sand from his belly. "Trade? I have little but what the sea gives me, and the sea is mostly generous with shells, smooth stones, and the odd bottle that has been a long way." He gestures at the rock beside him. "I am no merchant, but I am no miser either. We can come to terms." [placeholder: Selki's goods and prices (Dev: trade system)]`,
    choices: [{ text: "Leave" }] });
