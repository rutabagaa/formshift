// [proposal] The Gift of Tails (En, Madame Ren's house). A kitsune courtship custom: three to five nights of company, then a wedding-like exchange of bodies.
// Brandy: skipping a night never undoes progress. The swap is lasting; only a proper cleansing (the healer's route) undoes it.
// Nights: on accept, { k:"nightsRoll", id:"en", min:3, max:5 }. Each "I am here" does { k:"nights", id:"en", add:1 } and then runs en_night_play (fx already applied, so variants see the new count). nightsDone sends you to the last night; eq 1..4 pick the flicker. Skip does not add.

FS.event("t_en_gift", { r: "local", at: "tsuzumi", area: "rens_house", time: ["evening", "night"], once: true, cond: { canSwap: "en_gift" }, warn: "tf", npc: "en", h: 1,
    blurb: "A plump kitsune offers you an old house custom.", title: "The Gift of Tails",
    text: `Ren's House is quiet but for the creak of the swamp outside, and a small brass bell is chiming through all of it, closer with every step. A plump kitsune in frilled silks stops in front of you, tails swaying, and looks you over from your face to your [feet] and back with the unhurried pleasure of someone choosing a good plum.
"I have been watching you for a while," she says. "I am En, of Madame Ren's house. May I offer you the Gift?" She laughs at your face, softly. "It is an old custom of ours. Two people keep company for a few nights, three or four or five, as the fox-fire decides. On the last night they trade places, body for body, and Madame Ren ties the cord. It is a kind of wedding." She tilts her head. "It is not something to say yes to quickly. It is not something that is easily undone, either."`,
    choices: [
      { text: "\"Tell me more.\"", next: "en_explain" },
      { text: "\"Yes. I would like that.\"", fx: [{ k: "flag", f: "en_met" }, { k: "nightsRoll", id: "en", min: 3, max: 5 }], next: "en_accept" },
      { text: "\"No, thank you.\"", next: "en_decline" },
      { text: "Leave" }
    ] });

FS.scene("en_explain", { npc: "en", fx: [{ k: "learnName", npc: "en" }],
    text: `[Npcname] settles onto a cushion along the wall, and her tails pool around her. "Each night you come to my room, and we are kind to one another. Each night, at the very top of it, you will feel me from the inside for a breath: my tails, my weight, my pleasure, all of it yours. Then it passes. On the last night it does not pass." She pats the cushion beside her. "You will wear my body, and I will wear yours, and the cord will hold us there. If you ever wish to go back, there is a cleansing that the healers keep; Madame Ren does not permit anything else. I would like you to know that now, so that no one is surprised."`,
    choices: [
      { text: "\"Then I accept.\"", fx: [{ k: "flag", f: "en_met" }, { k: "nightsRoll", id: "en", min: 3, max: 5 }], next: "en_accept" },
      { text: "\"I need to think.\"", next: "en_decline" }
    ] });

FS.scene("en_accept", { npc: "en", fx: [{ k: "learnName", npc: "en" }],
    text: `Her smile opens, slowly, like a paper lantern being lit. "Then it begins." She brushes two fingers down the inside of your wrist, and the brass bell on her tail chimes once. "Come to my room tonight, when the lanterns are down. Madame Ren will know, and she will be very pleased; she has been waiting for me to ask someone for a long time." She drifts away down the hall, tails swaying, and does not look back.` });

FS.scene("en_decline", { npc: "en",
    text: `[Npcname] bows her head, and the bell chimes once, softly. "Of course. A Gift is only a Gift when it is wanted." She touches your sleeve. "If you change your mind, I am here most evenings."` });

// Shared body forks for the flicker nights and the last night.
const EN_FORK = `[if cock][if npcfits:vag]She settles over you and guides your [cockadj] [cock] into her with a pleased hum; she is soft, wet, and very warm, and she takes her time with it.[else]She laughs when she sees how much of you there is, and settles for the length of you between her thighs and her soft belly, rocking slowly until you are both slick.[/if][else][if pussy]She lies you back among the cushions and kisses her way down, and her tongue is slow and certain against your [sex] until your knees come up on their own.[else]She lies you back among the cushions and has your pleasure out of you with her mouth and her hands and the soft, steady drag of her tails, until your breath shakes.[/if][/if]`;

// Choice fx on t_en_night has already added 1 to the En counter when this scene starts, so variants can use nights / nightsDone.
FS.scene("en_night_play", { npc: "en",
    variants: [
      { cond: { nightsDone: "en" },
        fx: [{ k: "swap", npc: "en", scenario: "en_gift", named: true }, { k: "flag", f: "en_done" }, { k: "lust", n: -80 }, { k: "time", n: 8 }],
        choices: [{ text: "Open your eyes", next: "en_after" }],
        text: `The room is dressed for a wedding. A red cord lies coiled on a lacquered tray beside two little cups, and the brass bell on [npcname]'s tail has been polished until it shines. Madame Ren's soft chime comes through the paper wall, once, and En's whole body goes still with happiness.
She ties the cord around your wrist, and then around her own, and pulls the knot snug with her teeth. You drink from the same cup. "No one is surprised," she says. "You know what this is."
${EN_FORK}
It is slower than any of the nights before, and she does not close her eyes. When you cum with a [sound], the room gives its bright, familiar lurch, and this time it does not let go. Her warmth pours into you, and yours pours into her, and for a long, tilting moment there is no one at all, only the cord, and the bell, and the sound of two people breathing in each other's lungs.` },
      { cond: { nights: { id: "en", eq: 2 } }, fx: [{ k: "lust", n: -60 }, { k: "time", n: 8 }],
        text: `She has kept the sake warm for you, and she feeds you the first sip from her fingers. [pick]Her tails curl around your wrists and hold them gently, as if for practice.[|]She hums as she undresses you, one low note, over and over, and you realise it is the same song as the bell.[|]She makes you laugh by telling you what the other courtesans said when she told them, and the laugh turns into a kiss.[/pick]
${EN_FORK}
When you cum with a [sound], the flicker is longer. For two long heartbeats you are in her skin, and the world is plush and low and slow, and the bell on her tail rings as you shake, and you feel it from the inside. You feel her feel you. Then you are back, and she is laughing quietly against your neck, and you are laughing too.` },
      { cond: { nights: { id: "en", eq: 3 } }, fx: [{ k: "lust", n: -60 }, { k: "time", n: 8 }],
        text: `By now you know the way to her door, and where the cushions are, and which cup is yours. She greets you at the threshold and takes your hands without a word. [pick]She undresses you very slowly, and herself slower.[|]She lies back and pulls you after her, tails fanned around her head like a lantern shade.[|]She sits you down between her knees and holds you to her chest, one slow breath at a time.[/pick]
${EN_FORK}
The flicker comes with the very first wave of it, and this time it holds. You are her for three, four, five breaths: her soft belly, her heavy tails, the whole warm weight of her. You feel her love you, plainly, the way you feel the sun on your face. When it lets go, she is looking at you as if she is afraid she has said something too soon. "Almost," she whispers.` },
      { cond: { nights: { id: "en", eq: 4 } }, fx: [{ k: "lust", n: -60 }, { k: "time", n: 8 }],
        text: `The room has been tidied, and there are fresh cushions, and a bowl of peaches that she has plainly been saving. She sits very straight when you come in, and then ruins it by smiling. [pick]She asks you your favourite thing, and listens to the answer as if it will be examined later.[|]She tells you what she is afraid of, which is very small, and very sweet, and you tell her yours.[/pick]
${EN_FORK}
The flicker comes before the peak, a long slow slide into her, and stays for a dozen heartbeats. You see your own face through her eyes; you feel your own hand on her through hers. When you come back she is crying a little, and smiling through it. "One more," she says. "One more night, and then we are wed."` }
    ],
    fx: [{ k: "lust", n: -60 }, { k: "time", n: 8 }],
    text: `The cups are warm sake, and she does not rush you. [npcname] undresses you with great care, as though you were something that had been wrapped for her, and her tails settle over your [legs] like a blanket.
${EN_FORK}
At the very top of it, as you cum with a [sound], the room gives a small, bright lurch. For one heartbeat you are looking up at yourself from below, with the weight of her tails on your spine and the slow, thick pleasure of her own climax, bell chiming, and then it is gone and you are only yourself again, gasping against her shoulder.
She is watching you with soft, fond eyes. "There. You felt it, did you not?"` });

// AFTERMATH (in En's body). Names do not swap: [truename] is you, [name] is En, [thief] is your old name, [thiefreal] is En.
FS.scene("en_after", { npc: "en",
    text: `You open your eyes in a softer, rounder body. Your [tail] shift behind you, each one a separate, living weight, and the brass bell chimes against your hip when you breathe. The red cord is still on your wrist; the knot has not loosened. Across the cushions, [thief] is propped on an elbow in your old body, looking down at [thiefhimself] with open delight. [Thiefhe] flexes [thiefhis] [if thief:cock]hips, and laughs aloud[else]shoulders, and laughs aloud[/if]. "Oh, my dear," [thiefhe] says, in your own voice. "Look at us."
Madame Ren is standing in the doorway with her sleeves folded, and she does not seem surprised. "The Gift is given, and the house is witness. You are wed, and I wish you joy." She looks at the cord on your wrist, and her mouth does something gentle. "It is not easily undone. Nothing in this house will do it. Only a proper cleansing, such as the healers keep, can unknot what a Gift has tied."`,
    choices: [
      { text: "\"How would I undo it?\"", next: "en_after_cleanse" },
      { text: "\"I do not want it undone. Not yet.\"", next: "en_after_stay" }
    ] });

FS.scene("en_after_cleanse", { npc: "en",
    text: `"At the healer's," says Madame Ren, "for a fee, and with salt and a bell." [Thief] is watching you with a very small, very still smile. "I would not stop you," [thiefhe] says, quietly, in your voice. "But you will find that I am not hard to find." The bell on your [tail] chimes as you shift, and you are not entirely sure which of the three of you it is meant to comfort.` });

FS.scene("en_after_stay", { npc: "en",
    text: `"Good," says [thief], and takes your hand in your own old fingers, and holds it until the cord is warm between your wrists. Madame Ren inclines her head, and goes. In the quiet, [thiefhe] hums the note from the bell, and you find that your new throat knows how to answer it.` });

// CLEANSING. The offer is added to the healer's svc_uncurse by FS.sceneChoice below. This scene is the rite; swapBack runs after the text.
FS.sceneChoice("svc_uncurse", { text: "\"Can you undo a kitsune Gift?\" (120 coin)", cond: { coinGte: 120, thief: "en_gift" }, why: "You need 120 coin.", fx: [{ k: "coin", n: -120 }], next: "svc_en_cleanse" });

FS.scene("svc_en_cleanse", { fx: [{ k: "swapBack", scenario: "en_gift" }],
    text: `The healer looks at the red cord on your wrist and names it at once. "A Gift of the kitsune house." She rubs salt along the cord, rings a small bell three times, and claps three times, sharp and clear. On the third clap the world tips, and your own weight pours back into you, and the red cord falls loose. Somewhere across the sea, in a room with too many cushions, a plump kitsune opens her eyes in her own skin, and for a moment she is alone.` });
