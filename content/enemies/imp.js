// The imp's moveset (it goes with his body: sign the Deal and these are yours). Lust magic with a Corruption kickback, a telegraphed Hellfire, contract tricks.
FS.card("Brimstone Kiss", { core: "Magical", tags: ["Hex", "Demon"], replaces: "Flirt", fx: [{ k: "lust", n: 12 }, { k: "corr", n: 1 }], text: "Apply 12 lust. The caster gains 1 Corruption." });
FS.card("Hellfire", { core: "Magical", tags: ["Hex", "Demon"], tele: true, cd: 3, fx: [{ k: "dmg", n: 18 }], text: "Deal 18 damage. Wound up a turn ahead. Cooldown 3." });
FS.card("Fine Print", { core: "Trick", tags: ["Demon"], replaces: "Guard", fx: [{ k: "block", n: 6 }, { k: "mental", n: 4 }], text: "Gain 6 block. Erode 4 Will." });
FS.enemy("imp", { drops: [{ id: "vial_demon", chance: 0.25 }, { id: "imp_tonic", chance: 0.35 }], name: "Imp", species: "demon", archetype: "contract-pusher", hp: 40, reason: "converter",
    body: { variant: "imp", sex: "m", pro: "he", corruption: 35, coin: 25 },
    heightRange: [61, 91],   // 2'0" to 3'0", rolled per imp
    // Each imp rolls one variant when it is drawn. It is kept on the body (so Look shows it) and the Deal swaps you into that exact body.
    // Bodies: content/variants/foes.js (imp = a demon variant; imp_hooved / imp_smooth build on it). Small wings only on Smooth (owner call).
    variants: [
      { id: "hooved", label: "Hooved", desc: `He stands on red-furred goat legs with hooves. He has no wings, a short cock, and a big pair of balls.`,
        variant: "imp_hooved", kinkTags: ["musky"] },
      { id: "smooth", label: "Smooth", desc: `He's smooth and red all over, with sharp clawed feet and small bat wings. His cock and balls are puny.`,
        variant: "imp_smooth", kinkTags: ["feet"] }
    ],
    tags: ["demon", "supernatural"], kinkTags: ["corrupting", "swallowable"], corruptionOnLoss: 22, lossCurse: null, lossTf: null, lossChoice: "lose_imp",
    lust: { max: 50, resist: 0.3, likes: [], dislikes: [], note: "Demon. Losing to it is a choice, and both choices cost Corruption." },
    desc: `A small red devil with short horns, a sharp-toothed grin, and a pen in one clawed hand. In the other he holds a contract that unrolls down to the floor and keeps going. He's already talking when he sees you: terms, rates, where you sign.`,
    mental: 30, weak: "hp", goal: "lust", moves: ["Brimstone Kiss", "Hellfire", "Fine Print", "Drain Will"],
    deck: ["Brimstone Kiss", "Brimstone Kiss", "Seduce", "Flirt", "Drain Will", "Fine Print", "Fine Print", "Hellfire", "Guard", "Strike"] });   // a stored deck: mostly lewd Hexes

FS.scene("win_imp", { text: `The imp sits down hard in the dirt with his contract crumpled under him and his pen snapped in half, and for about a second he stays quiet. [if npctag:hooved]His hooves paw at the ground and his tail whips from side to side.[else]His small wings flap once and give up.[/if] Then he rallies. "Okay! Okay, that's a no! Noted! Customer feedback!" He pats his pockets, comes up with a small leather purse, and holds it out at arm's length, ears flat to his head. "Take it, it's yours, call it a refund!" His eyes flick to your face, then to his ears, where a pair of little red studs wink in the light. "Not the earrings, though. Those are company property."`, choices: [{ text: "Take his purse", fx: [{ k: "coin", n: 10 }] }, { text: "Take the red studs from his ears", cond: { notItem: "demon_earrings" }, ifUnmet: "hide", fx: [{ k: "item", id: "demon_earrings" }] }, { text: "Feed on him", fx: [{ k: "corr", n: 6 }, { k: "tf", form: "demon", n: 1 }, { k: "lust", n: -20 }] }, { text: "Walk away" }] });

// The Deal is offered with chance IMP_DEAL_CHANCE each time you lose to an imp (rolled when this scene opens), until you sign it (flag imp_deal_signed, set on signing, not on offering).
// Declining (the other choice) just means it can turn up again after a later imp fight. Signing swaps you into that imp's body and deck, and he takes your name (state.thieves.imp, see content/README.md).
FS.scene("lose_imp", { text: `You go down on your knees, and the imp walks a slow circle around you, tapping his pen on the rolled-up contract under his arm. [x][if npctag:hooved]His hooves click on the boards, and his big balls swing with every step, with a short, eager cock standing out above them.[else]His clawed feet scratch the boards and his small wings buzz, and he holds his tiny cock out in front of him, proud of it.[/if][|]His feet click on the boards, and he looks very pleased with himself.[/x]

"All right, customer, here's how this goes." He stops in front of your face and plants his fists on his hips. "You hit a representative of the company, so there's a service charge. Standard rate. Open up, lick, swallow, and I stamp the receipt." He grins until every sharp little tooth is showing. "No paperwork. No waiting. See? I'm ready already."`, fx: [{ k: "mental", n: -4 }, { k: "rollFlag", f: "imp_deal_offered", chance: IMP_DEAL_CHANCE }],
    choices: [
      { text: "Suck him off", gates: [{ cond: { notBeak: true }, ifUnmet: "show", why: "Your beak gets in the way." }], fx: [{ k: "tf", form: "demon", n: 1 }, { k: "curse", pool: ["Demon's Brand"] }, { k: "libido", n: 10 }, { k: "lust", n: -20 }], next: "imp_suck" }, // lint-ok: beak
      { text: "Sign the Deal (you feel like this might be a very bad idea...)", gates: [{ cond: { flag: "imp_deal_offered", notFlag: "imp_deal_signed" }, ifUnmet: "hide" }, { cond: { canSwap: "imp" }, ifUnmet: "show", why: "Something is already wearing your old body, or body swaps are off in your content settings." }], fx: [{ k: "flag", f: "imp_deal_signed" }, { k: "swap", by: "imp", named: true }], next: "imp_deal" }
    ] });

FS.scene("imp_suck", { text: `[x]"That's it, that's the way, hands behind your back." He steps in close and pushes his cock between your lips. It's [if npctag:hooved]short[else]tiny[/if] and hot, and it tastes of struck matches. He plants a hand on the top of your head and rocks his hips, chattering the whole time. "Tongue. Use the tongue. Ooh, that's good, that's a five-star tongue, I'm putting that in the brochure." [if npctag:hooved]His heavy balls slap against your chin on every thrust, wet and hot, *plap, plap, plap*.[else]His tiny balls bump your chin, and every time he bottoms out he yelps.[/if] You wrap your lips round the base and suck, and he stops talking mid-word.

His tail goes rigid. "Oh, yes, here it comes, hold on to something!" He goes up on his toes and cums in your mouth, hot and thin, and you swallow because there's nowhere else for it to go. He keeps pumping, shaking, until he's done, and then he slaps his own thigh.[|]You get on with it. He talks the whole time, he's very pleased with your tongue, and he cums with a yell and slaps his own thigh.[/x]

Something warm settles under your skin, a small hot weight like a stamp pressed down with a thumb, and you know without looking that it's a seal. The taste of matches and ink sits on your tongue and doesn't leave.

"Service complete!" He snaps the contract open and initials something at the bottom. "Pleasure doing business! Come back any time."` });

FS.scene("imp_deal", { text: `The pen is hotter than a pen should be, and the ink is dry on the line before you've finished your name. The contract gives one bright shiver, and the imp's grin goes wide, and the boards tilt under you and the whole world lurches up and away.

When it stops, everything is enormous. The boards are as wide as a road, the sky is a long way up, and your own hands are small and red and black-clawed in front of your face. [x][if hooved]Your legs are short and furred and bend backward, and your hooves clack when you shift your weight. Between them a [cockadj] cock hangs over a pair of [ballsadj] balls that bump your thighs.[else]Your feet are clawed, and your wings give a startled little flap. Below them you've got a [cockadj] cock and a pair of [ballsadj] balls.[/if][|]Your legs are short, your feet are strange, and everything below your waist has changed.[/x]

Above you, your old body is stretching: arms up, spine cracking, a long happy groan in a voice that used to be yours. "Legs!" the imp yells. "Look at these legs! I can see over the *tables*!" He finds your old purse and weighs it in one hand, then grins down at you. "Thanks for the upgrade, customer. Mind how you go. You're a lot easier to step on than you were." He walks off whistling, wearing your face.` });
