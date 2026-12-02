// [proposal] The Kind Wreck (Rhess). An open-sea meeting in the Inner Waters: the player's skiff comes alongside her downed seaplane. She wins you over, beds you, and takes your body at the moment you cum.
// Brandy: if the player has a cock and sleeps with her, the body they inherit is one THEY just knocked up. They wake carrying eggs; the eggs come EVENTUALLY, laid later on the normal pregnancy timeline (preg_lay), not now.
// The pregnant fx is on rhess_swap_cock, AFTER the swap, so it marks the body you just took. by: "player" is the sire id for flag preg_by.
// cond waters:"inner" is forthcoming (Inner Waters: Perryn, Tsuzumi, Scalefall). The thief roams normally; hunt is the existing hunt.
FS.event("sea_rhess", { r: "local", at: "sea", w: 1, once: true, cond: { canSwap: "kind_wreck", waters: "inner" }, warn: "tf", npc: "rhess", h: 1,
    blurb: "A seaplane is sitting on the swell, lamp lit.", title: "The Kind Wreck",
    fx: [{ k: "learnName", npc: "rhess" }],
    text: `A small seaplane is sitting on the open water with its lamp lit and its engine silent, rocking a little on the swell, and a lean corvid in a flight jacket is lounging on one of the floats as if she had been waiting for you in particular. She watches your skiff come alongside, and does not get up.
"Good evening," she says, like a woman who has kept an appointment. "Rhess. Pilot, and thief, in that order; I find it easier to be upfront about both." She holds up a closed hand, and when she opens it the little knife from your belt is lying across her palm, hilt first. "I never take more than I need, and I always need exactly that much. This, I do not need." She smiles, slow and dry, and tips the bottle hanging from her other hand. "Share it with me. I promise I will only steal your evening."`,
    choices: [
      { text: "\"You are a thief, and you are telling me?\"", next: "rhess_talk" },
      { text: "\"I would like that.\"", next: "rhess_bed" },
      { text: "\"I do not drink with thieves.\"", next: "rhess_refuse" },
      { text: "Sail on" }
    ] });

FS.scene("rhess_talk", { npc: "rhess",
    text: `"Of course." [Npcname] pours two tin cups of something amber and leans over to hand you one, still not quite bothering to stand. "The honest ones are the ones who never tell you. I think of it as manners." She taps the knife, once, against the float, and slides it back toward you with a fingertip. "You noticed. Very few people do, and I have a weakness for the ones who do."`,
    choices: [
      { text: "\"All right. One drink.\"", next: "rhess_bed" },
      { text: "\"I think I will go.\"", next: "rhess_refuse" }
    ] });

FS.scene("rhess_refuse", { npc: "rhess",
    text: `[Npcname] tips an imaginary hat, perfectly good-humoured. "Then the evening is yours, and I shall steal nothing from it." She hooks the bottle back in her fingers and, without any particular hurry, steps up into the cockpit. The engine that would not start catches on the first try, and the plane lifts off into the dark with a long, easy roar.` });

// The bed scene. Cock branches check the scene NPC's capacity (your cock into her); the fallback is the no-cock scene.
FS.scene("rhess_bed", { npc: "rhess",
    text: `She makes room for you on the float, under the wing, where the lantern light catches the dark gloss of her feathers, and the amber tastes of honey and smoke. She talks about the stars, and the best bread in six different ports, and how the sea looks at six in the morning when you are the only fool still awake; she makes you laugh, and her own laugh is low and quick and pleased with itself. After a while she sets her cup aside and stretches, long and unhurried, and her beak brushes your cheek.
"I have a cold bunk," she murmurs, "and I have you. I know which one I prefer."`,
    choices: [
      { text: "\"Stay.\"", cond: { hasCock: true, npcFits: "vag", notBlocked: "cock" }, ifUnmet: "hide", next: "rhess_sex_cock" },
      { text: "\"Stay. I may be a lot.\"", cond: { hasCock: true, npcFitsStretch: "vag", npcTooBig: "vag", notBlocked: "cock" }, ifUnmet: "hide", next: "rhess_sex_cock_big" },
      { text: "\"Stay.\"", cond: { anyOf: [{ hasCock: false }, { blocked: "cock" }] }, ifUnmet: "hide", next: "rhess_sex_other" },
      { text: "\"On second thought, not tonight.\"", next: "rhess_refuse_bed" }
    ] });

FS.scene("rhess_refuse_bed", { npc: "rhess",
    text: `She draws back with a small, theatrical bow, not in the least put out. "Another time, then. I remember the ones I like." She collects the bottle and the lantern, and the plane's door closes behind her with a polite click. A moment later the silent engine starts, first try, and she is gone.` });

// The cock branches end with you cumming inside her; that is the whole point of the swap that follows.
FS.scene("rhess_sex_cock", { npc: "rhess", fx: [{ k: "lust", n: -90 }],
    choices: [{ text: "Hold her", next: "rhess_swap_cock" }],
    text: `She spreads her jacket on the float and sheds the rest with the same unhurried grace, dark-feathered all down the long line of her, and lies back to pull you down with her. The plane rocks a little under you. Her hands are light and clever, and she guides your [cockadj] [cock] to her as if it were a small, valuable thing she had just found. She is warm and snug and very wet, and she moves with you in a slow rolling rhythm, her beak against your throat. [if balls]Your [ballobj] press against her with each stroke, and she laughs, breathless and pleased.[/if] "There," she breathes, "there you are." You cum with a [sound], deep inside her, pulse after thick pulse, and her legs lock behind you to keep every drop where it is.` });

FS.scene("rhess_sex_cock_big", { npc: "rhess", fx: [{ k: "lust", n: -90 }],
    choices: [{ text: "Hold her", next: "rhess_swap_cock" }],
    text: `She looks at your [cockadj], [girthadj] [cock] with a long, appreciative whistle. "Oh, I do like a challenge," she says, and lies back, and takes it in slowly, one careful rock of her hips at a time, with a low, delighted noise every time she thinks she has found the end of you and has not. The float tips; she does not seem to mind. When she has all she can take, she holds you there and moves, and you cum with a [sound], deep in her, hot and thick and long, with her fingers in your hair and her laugh coming out of her in little gasps.` });

FS.scene("rhess_sex_other", { npc: "rhess", fx: [{ k: "lust", n: -90 }],
    choices: [{ text: "Hold her", next: "rhess_swap_other" }],
    text: `She grins when she finds out what you have, and what you have not, and pulls you onto the jacket with a delighted rustle of feathers. "Even better." Her mouth is warm and clever, her hands are everywhere, and she brings you off once with her tongue before she has finished undressing. Then she lies along your side, thigh against thigh, and the two of you move together, slow and slick, until she makes a small, satisfied sound and you cum with a [sound], almost on top of each other.` });

// THE SWAP MOMENT. The text runs before the swap fx, so only Rhess's fixed facts are described; the player's body is still the old one here.
// pregnant fx is on rhess_swap_cock, AFTER the swap, so the body you just took is the one that is carrying.
FS.scene("rhess_swap_cock", { npc: "rhess", fx: [{ k: "swap", npc: "rhess", scenario: "kind_wreck", named: true }, { k: "pregnant", kind: "eggs", by: "player" }],
    choices: [{ text: "Wake", next: "rhess_after_cock" }],
    text: `In the warm, panting quiet she cups your face in both hands, and looks at you with a small, satisfied smile. "Thank you for the evening," she says. "And for the rest of it." Her dark eyes hold yours, and you feel a tipping, as if the whole sea had slid a quarter-turn and taken you with it.
The last thing you see through your own eyes is that smile. The last thing you feel is her body under yours, warm and full of what you gave it. Then the lantern light folds inward, and you are lying on the jacket, looking up at yourself; and your own face, with her bright, lazy expression on it, leans down to kiss your forehead, very lightly, as if to seal a job well done.` });

FS.scene("rhess_swap_other", { npc: "rhess", fx: [{ k: "swap", npc: "rhess", scenario: "kind_wreck", named: true }],
    choices: [{ text: "Wake", next: "rhess_after_other" }],
    text: `In the trembling quiet after, she cups your face in both hands, and looks at you with a small, satisfied smile. "Thank you for the evening," she says. "And for the rest of it." Her dark eyes hold yours, and you feel a tipping, as if the whole sea had slid a quarter-turn and taken you with it.
Then the lantern light folds inward, and you are lying on the jacket, looking up at yourself; and your own face, with her bright, lazy expression on it, leans down to kiss your forehead, very lightly, as if to seal a job well done.` });

// AFTERMATH (in Rhess's body, a fixed fact: a lean glossy corvid woman). Organs still read through tags. The player wakes on their own boat; the plane is gone.
FS.scene("rhess_after_cock", { npc: "rhess",
    text: `You wake alone on your own boat, in the grey before dawn. The sea is empty. The plane is gone. You are lighter than you were: lean, sharp-boned, feathered all the way down, and your [hands] are long and quick. Her jacket is draped over your shoulders, and the pocket is stiff with a folded note.
Between your legs you are still wet, and still warm from your own cum; and lower, behind the navel, there is [belly], a weight you did not carry last night. You press your palm against it.
The body knows exactly what it is: a clutch of eggs, started a moment before the swap by what you gave it, resting snug and quiet. They will come in their own time, the body tells you, with the calm certainty of something that has done this before. Not today.
You unfold the note. "Darling. I never take more than I need, and I needed a new shape. Don't take it personally; take it as a compliment. Look after her. She is a good body, and she is carrying a little something I trust you will manage in due course. Come and find me, if you like. I will be easy to spot. R."` });

FS.scene("rhess_after_other", { npc: "rhess",
    text: `You wake alone on your own boat, in the grey before dawn. The sea is empty. The plane is gone. You are lighter than you were: lean, sharp-boned, feathered all the way down, and your [hands] are long and quick. Her jacket is draped over your shoulders, and the pocket is stiff with a folded note.
You are still warm and sensitive from the night, and the body fits like a borrowed coat that is already starting to feel like yours. You unfold the note. "Darling. I never take more than I need, and I needed a new shape. Don't take it personally; take it as a compliment. Look after her. She is a good body. Come and find me, if you like. I will be easy to spot. R."` });
