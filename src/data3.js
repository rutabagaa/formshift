
// ---------------------------------------------------------------- LOCATIONS
// actions: {text, scene, reqs:[{cond, why}] (disabled with reason if unmet), cond (hidden if unmet)}
// travel : {dest:{reqs:[...]}}   encounters: [{enemy|scene, w, cond}]
const LOCATIONS = {
  ward: { name: "Foundry Ward", short: "Ward",
    desc: `Ordered streets of brick and brass, lit by hard white lamps and patrolled by Constables. Everything here runs on schedules, ledgers, and the polite belief that nothing inhuman is real.`,
    arrive: `You pass the last gate-lamp into the Foundry Ward. The air tastes of ozone and boiler-steam, and every window has a ward-glyph stencilled above it, like the whole district is wearing a very polite warning label.`,
    actions: [
      { text: "Read the notice board", scene: "ward_board" },
      { text: "Take a shift at the foundry", scene: "ward_shift" },
      { text: "Ride the freight lift to the rail yard", scene: "ward_lift", reqs: [{ cond: { notTag: "taur" }, why: "The lift's weight-plate is rated for two legs. Not four." }] },
      { text: "Climb to the rooftops", scene: "ward_roof", reqs: [{ cond: { tag: "winged" }, why: "No wings, no roof-route." }], cond: { notFlag: "roof_done" } },
      { text: "Visit Dr. Vey's clinic", scene: "ward_clinic" },
      { text: "Rent a bunk (5 scrip)", scene: "ward_rest", reqs: [{ cond: { anyOf: [{ tag: "passing" }, { item: "papers" }] }, why: "The bunkhouse checks bodies at the door; yours won't pass." }, { cond: { scripGte: 5 }, why: "You need 5 scrip." }] },
      { text: "Walk the Ward streets", explore: true }
    ],
    travel: { seam: {} },
    encounters: [{ enemy: "constable", w: 1, cond: { tag: "passing" } }, { enemy: "constable", w: 4, cond: { notTag: "passing" } }, { enemy: "wraith", w: 1 }, { enemy: "rat", w: 1 }, { scene: "ev_ward", w: 2 }] },
  seam: { name: "The Seam", short: "Seam",
    desc: `The border market, strung with lanterns where the Ward's brick runs out against the Thornwood's briar. Humans come to buy what they pretend they don't want; everybody else comes to buy it.`,
    arrive: `You step into the Seam, a night market of lanterns, cooking smoke and cheerful moral flexibility, and the smell of the Ward drops off you like a coat. Somebody is selling something warm and suspicious on a stick. You want it.`,
    actions: [
      { text: "Talk to Vask the forger", scene: "seam_vask" },
      { text: "Visit the Brass Broker's pavilion", scene: "seam_broker" },
      { text: "Browse the vial-seller", scene: "seam_vial" },
      { text: "Browse Tilly's tonic stall", scene: "seam_tonics" },
      { text: "Wander the stalls", explore: true }
    ],
    travel: { ward: {}, sump: {}, thorn: {} },
    encounters: [{ enemy: "broker", w: 1 }, { enemy: "thief", w: 2, theft: true }, { enemy: "rat", w: 1 }, { scene: "ev_seam", w: 2 }] },
  sump: { name: "The Sump", short: "Sump",
    desc: `Brick drains and cistern halls below the Ward, dripping and knee-deep in places. Vermin run it, and the Ward's refuse feeds it.`,
    arrive: `You climb down into the Sump. The dark is wet and close and smells like a wet dog's opinion of a drain. Somewhere far off, something is gnawing, and somewhere nearer, something is giggling.`,
    actions: [
      { text: "Squeeze through the pipe-run", scene: "sump_pipe", reqs: [{ cond: { notTag: "large" }, why: "The pipe is far too narrow for a body your size." }] },
      { text: "Speak with Old Grin", scene: "sump_grin" },
      { text: "Drink from the glowing cistern", scene: "sump_cistern" },
      { text: "Explore the tunnels", explore: true }
    ],
    travel: { seam: {}, thorn: { reqs: [{ cond: { notTag: "large" }, why: "The old culvert to the Thornwood is too tight for your frame." }] } },
    encounters: [{ enemy: "rat", w: 3 }, { enemy: "wraith", w: 2 }, { scene: "ev_sump", w: 1 }] },
  thorn: { name: "The Thornwood", short: "Thornwood",
    desc: `A briar-grove that has forgotten the Ward entirely. Deer-paths wind between hawthorn and iron-bark, and the standing stone at its heart hums when it is spoken to.`,
    arrive: `You push through the briar into the Thornwood. The Ward's hum is gone; the wind is full of animal sounds, and a couple of them are, you are almost sure, having a very good time.`,
    actions: [
      { text: "Follow the deer-path", scene: "thorn_path" },
      { text: "Talk to Auren the warden", scene: "thorn_auren" },
      { text: "Approach the standing stone", scene: "thorn_stone" },
      { text: "Range through the grove", explore: true }
    ],
    travel: { seam: {}, sump: { reqs: [{ cond: { notTag: "large" }, why: "The old culvert to the Sump is too tight for your frame." }] } },
    encounters: [{ enemy: "huntress", w: 3 }, { enemy: "thief", w: 1, theft: true }, { enemy: "wraith", w: 1 }, { scene: "ev_thorn", w: 2 }] }
};

// ---------------------------------------------------------------- SCENES
// Scene: {text, fx, choices:[{text, cond, fx, next, why?}], variants:[{cond, ...override}]}
// Corruption fx are allowed ONLY inside a choice (player decision) -- enemy loss scenes get their
// corruption from ENEMIES[*].corruptionOnLoss. The test-suite enforces this.
const SCENES = {
  // ------------------------------------------------------------ WARD
  ward_board: { text: `The Ward's notice board is a lattice of stamped forms. "REPORT UNREGISTERED ALTERATIONS." "SUPERNATURAL INFLUENCE IS A MEDICAL MATTER." "SEAM TRAFFIC REQUIRES PAPERS." Under the stamps someone has scratched: *they're not lying about the tail. They just aren't telling you who's wearing it.* Below that, in lipstick: *ask me about my second set of rules.* [if passing]You read it twice, blush at the lipstick, and step back. Not your problem. Probably.[else]Your reflection watches you in the glass over the board, and the longer you look, the more it seems to be admiring you. At [height], you cut quite a figure.[/if]`, fx: [{ k: "mental", n: -1 }] },
  ward_shift: { text: ``,
    variants: [
      { cond: { anyOf: [{ tag: "passing" }, { item: "papers" }] }, text: `The foreman checks your face against a ledger and nods. You spend six hours shovelling cinders into a boiler, stripped to the waist and glistening, and the pay is reliable if not generous. Nobody in the Ward asks anything of you except that you stay in your lane, which is fine, because the boiler-room is hot enough that you end the shift sweat-soaked, shirt clinging in all the right places, and the stoker's apprentice drops a shovel.`, fx: [{ k: "scrip", n: 14 }, { k: "mental", n: 2 }] },
      { cond: { tag: "mixed" }, text: `The foreman squints at your [covering], then your [legs], then (briefly, hungrily) everything in between, and finds a form that says he doesn't have to see any of it. "Off the books. Half pay." He gives your [if breasts]chest[else]shoulders[/if] a lingering, unprofessional once-over. "Plus a tip, if you're friendly."`, choices: [{ text: "Work off the books for 6 scrip", fx: [{ k: "scrip", n: 6 }, { k: "mental", n: -4 }] }, { text: "Walk away" }] },
      { text: `The foreman takes one look at you and presses a whistle to his lips, hard enough to crack his dentures. Within a minute, a Constable is jogging toward you with his baton out and his cap on crooked.`, fx: [{ k: "combat", enemy: "constable" }] }
    ] },
  ward_lift: { text: `You ride the rattling freight lift up to the rail yard, where cargo-wagons stand in rows waiting for a locomotive that never comes. [if winged]You could have flown, but the lift is quicker and nobody looks up.[/if] [if passing]A porter tips his cap.[else]A porter averts his eyes with practiced indifference and takes your scrip without looking at your [hands]. He does, however, look at everything else, once you turn around.[/if] You earn a day's tips hauling crates, and a few of the dockhands compliment your carrying form with *suspicious* enthusiasm.`, fx: [{ k: "scrip", n: 12 }] },
  ward_roof: { text: `You climb, and then your [wings] take you the last twenty meters in a single glorious heave. From the roof of the Registry Annex you can see the whole Ward laid out like a circuit-board, and the Seam beyond like a spill of lamp-oil. A clerk's office has a skylight left unlatched, and in its desk is a drawer of blank Ward Papers, already stamped. You take one, and leave a feather on the blotter, because you are *that* kind of burglar.`, fx: [{ k: "item", id: "papers" }, { k: "flag", f: "roof_done" }] },
  ward_clinic: { text: ``,
    variants: [
      { cond: { anyOf: [{ tag: "passing" }, { item: "papers" }] }, text: `Dr. Ansel Vey is a spare, tired man in a white coat, with a clipboard he never puts down and ears that go pink at the slightest provocation. "Another visitor from the Seam? Sit." He reads your pulse, your pupils, and your fingernails, and tactfully does not read anything lower down. "If the Seam's been getting into you, I can help. Purgation draught: twenty scrip. It does not hurt. Much."`,
        choices: [
          { text: "Pay 20 scrip for a Purgation Draught", cond: { scripGte: 20 }, why: "You need 20 scrip.", fx: [{ k: "scrip", n: -20 }, { k: "cleanse", n: 12 }, { k: "mental", n: 10 }], next: "ward_purge" },
          { text: "Ask Dr. Vey to lift a curse", cond: { hasCurse: true }, why: "You carry no curses.", next: "ward_uncurse" },
          { text: "Ask about transformations", next: "ward_vey_tf" },
          { text: "Leave" }
        ] },
      { cond: { tag: "mixed" }, text: `Dr. Vey sees you, and sees your [covering], and does not meet your eyes, or at least not the ones on your face. "I can't. You must understand: I'd have to log it." He nods toward the door, and you go, with the distinct impression that he is going to have to lie down.` },
      { text: `Dr. Vey drops his clipboard, his spectacles, and, briefly, his composure. "Constable!" he calls, almost without meaning to, and then looks sick about it. "I'm sorry. The form requires it. It's a *very* long form."`, choices: [{ text: "Run" }, { text: "Stand your ground", fx: [{ k: "combat", enemy: "constable" }] }] }
    ] },
  ward_purge: { text: `The draught is bitter and clean as snowmelt, and for one long second every dirty thought you have ever had stands up in your head and salutes before filing out. Dr. Vey writes something on his chart. "Don't make a habit of the Seam," he says, kindly enough, and does not look at your [if cock]lap, where something is still twitching a little in protest[else]chest, which is still rising and falling more than strictly clinical[/if]. It doesn't change what you're wearing, but it makes it feel like yours again.` },
  ward_uncurse: { text: `Dr. Vey peers at you over his clipboard. "Curses," he says, "are just habits the body picked up from someone else's bad idea. Which one is bothering you?" He taps the chart. "Fees are on the sheet. The Broker's brands cost extra: they're stamped in properly, and I have to be *gentle* with those." He looks briefly like a man who has been gentle with a lot of brands.`,
    gen: "curseRemoval",
    choices: [{ text: "Purge them all (40 scrip)", cond: { hasCurse: true, scripGte: 40 }, why: "You need 40 scrip and at least one curse.", fx: [{ k: "scrip", n: -40 }, { k: "uncurseAll" }] }, { text: "Never mind" }] },
  ward_vey_tf: { text: `"Alteration," says Dr. Vey, "isn't a disease, whatever the notices say. It's a negotiation. Every part you've been given was taken from something else, and everything you take comes with a price." He taps the sheet. "And the more of one kind you wear, the louder it talks. Four parts of a kind and it stops asking." He pauses. "Out in the Seam, they say a Skin-thief can take the whole of you. If you ever meet one, don't lose." He looks at his clipboard, not at you, and goes slightly pink.` },
  ward_rest: { text: `The bunkhouse is clean, quiet, and smells of carbolic. You strip off, slide between starched sheets, and spend a very *brief* and very private minute making sure you can sleep, before drifting off in the arms of a surprisingly good mattress. You wake rested, calm, and with the faint feeling that you've been tidied.`, fx: [{ k: "scrip", n: -5 }, { k: "healFull" }, { k: "lust", n: -30 }, { k: "mental", n: 10 }] },
  ward_gate: { text: ``,
    variants: [
      { cond: { anyOf: [{ tag: "passing" }, { item: "papers" }] }, text: `The gate-clerk stamps your hand without looking up. "Welcome home, citizen." Then, very quietly, to the stamp: "Mm."`, fx: [{ k: "moveTo", loc: "ward" }] },
      { cond: { tag: "mixed" }, text: `The gate-clerk's eyes narrow at your [covering], then drop, then snap back up with a flush. "That's an alteration. Papers, or a fifteen-scrip fee. Or you can go back where you came from, and take your... alterations with you."`,
        choices: [
          { text: "Pay the 15-scrip fee", cond: { scripGte: 15 }, why: "You need 15 scrip.", fx: [{ k: "scrip", n: -15 }, { k: "moveTo", loc: "ward" }] },
          { text: "Push through", fx: [{ k: "flag", f: "gate_fight" }, { k: "combat", enemy: "constable" }] },
          { text: "Turn back" }
        ] },
      { text: `The gate-clerk sees you coming and slaps an alarm so hard the whole desk shakes, and the gate-lamps flash red. "Halt! Unregistered alteration!" A Constable steps out of the guardhouse, buttoning his coat with an expression of long-suffering delight.`,
        choices: [
          { text: "Fight your way through", fx: [{ k: "flag", f: "gate_fight" }, { k: "combat", enemy: "constable" }] },
          { text: "Go over the wall", cond: { tag: "winged" }, why: "You have no wings.", fx: [{ k: "hp", n: -4 }, { k: "moveTo", loc: "ward" }], next: "ward_wall" },
          { text: "Turn back" }
        ] }
    ] },
  ward_wall: { text: `You beat up over the gate-lamps and clear the wall in a tearing, graceless heave, wings hauling you over with the dignity of a drunk pigeon. A flung baton clips your wing and you yelp in a tone that makes two clerks look up and then, hurriedly, down. On the other side, you drop into a Ward alley, bleeding a little and very, very pleased.` },
  ev_ward: { text: `A clean tram hums by, nearly empty. You count the people who don't look at you. A dropped coin glints under a grating: two scrip, and the Ward's only gift today. A passer-by does a double-take at your [if breasts]chest[else]shoulders[/if], then remembers he has a schedule.`, fx: [{ k: "scrip", n: 2 }] },

  // ------------------------------------------------------------ SEAM
  seam_vask: { text: ``,
    variants: [
      { cond: { tag: "passing" }, text: `Vask is a long-nosed goat-faced forger behind a stall of stamps, and he looks you over from hair to heel with the frank appreciation of a man who knows fine goods. "Ward cut, hmm? Come to slum? Papers are twenty-five, or thirty-five if you intend to look pleased about it." His yellow eyes hold you at arm's length, which is, apparently, as close as he's allowed.` },
      { cond: { tag: "taur" }, text: `Vask looks up, then up again. "Lovely hooves. Do mind the awning, love. The last taur took the whole stall." He winks, and does not even pretend not to be looking at your hindquarters. "You're a fresh one. You'll want papers, I expect."` },
      { text: `Vask, a goat-faced forger, beams across his stall of stamps and seals and gives your [if breasts]chest[else]hips[/if] an approving little bleat. "One of ours! Or becoming. Sit, sit." He talks about the Ward's clerks with deep, fond contempt. "Papers are twenty-five. Or you could take the brand, and the Seam will know you."` }
    ],
    choices: [
      { text: "Buy forged Ward Papers (25 scrip)", cond: { scripGte: 25, notItem: "papers" }, why: "You need 25 scrip, and no papers yet.", fx: [{ k: "scrip", n: -25 }, { k: "item", id: "papers" }] },
      { text: "Take the Seam brand (a burning, binding mark)", cond: { notFlag: "branded" }, why: "You already wear it.", fx: [{ k: "corr", n: 5 }, { k: "flag", f: "branded" }, { k: "curse", pool: ["Sensitive Spot"] }], next: "seam_brand" },
      { text: "Leave" }
    ] },
  seam_brand: { text: `Vask presses a hot glyph-iron between your shoulder blades. It hurts, and then it hurts in a way you start to *like*, which is the Seam all over. You gasp, and arch, and somewhere behind you a stall-keeper whistles. The Seam's merchants will know the mark and give you better prices, and the Ward's will know it too. Your skin is very, very sensitive there now.` },
  seam_broker: { text: ``,
    variants: [
      { cond: { flag: "broker_deal" }, text: `The Brass Broker flips a page in her ledger and gives you a smile like a closing bracket. "You're on the books already, darling. Come back when you have something else to sell." She waves you off with a fingertip, and a wink that is definitely a surcharge.` },
      { text: `Under a brass-framed pavilion, the Brass Broker reclines on a pile of cushions, her tail curled around a pen and her waistcoat unbuttoned just enough to be a negotiating tactic. "A deal, dear," she purrs, and slides a contract toward you. "Wings, free of charge: leather and brass, the finest. And a hundred and twenty scrip for the paperwork. I only need your name, and a little of what you are." Her eyes drift, billing you by the inch.`,
        choices: [
          { text: "Accept the deal (wings + 120 scrip; she keeps a piece of you)", cond: { notFlag: "broker_deal" }, fx: [{ k: "corr", n: 10 }, { k: "tfPart", slot: "wings", id: "demon" }, { k: "scrip", n: 120 }, { k: "flag", f: "broker_deal" }, { k: "curse", pool: ["Brand of the Broker"] }], next: "seam_deal" },
          { text: "Pick a fight with the Broker", fx: [{ k: "combat", enemy: "broker" }] },
          { text: "Decline politely" }
        ] }
    ] },
  seam_deal: { text: `You sign. The contract glows, and a lick of heat runs from the pen up your arm and across your shoulders. Your back splits with a bright, warm ache and leathery wings unfold, still wet and shivering, which is when you discover wings are *very* sensitive. The Broker watches with open professional pleasure as you gasp. "Lovely. Do come back; I'll want to see how you wear them." The scrip is, as promised, very real. The tingle is, as *not* promised, free.` },
  seam_vial: { text: `A vial-seller with a tray of bottled curiosities rattles a flask of cloudy, faintly glowing liquid and wiggles her eyebrows at you. "Sump-sweet. Cheap, and a bit of a change. Five scrip. Side effects include squeaking."`,
    choices: [
      { text: "Drink the sump-sweet vial (5 scrip)", cond: { scripGte: 5 }, why: "You need 5 scrip.", fx: [{ k: "scrip", n: -5 }, { k: "corr", n: 6 }, { k: "tf", form: "rat", n: 1 }, { k: "curse", pool: ["Twitchy Tail", "Sensitive Spot"] }], next: "seam_vial_drink" },
      { text: "Pass" }
    ] },
  seam_vial_drink: { text: `It tastes of copper and cold gutter-water, and your belly lurches. Then the change moves through you, small and ticklish and impossible to stop: a flutter at the base of your spine, a prickle at your ears, a warm swell between your legs that is not *technically* in the brochure. The seller grins without a trace of apology. "Customers *love* it."` },
  seam_tonics: { text: `Tilly runs the tonic stall, a plump, delighted, many-ringed woman behind rows of coloured bottles with labels like *OOH*, *OH*, and *THAT'S ENOUGH, THANK YOU*. "Ten scrip a bottle, darling, and I do *not* take refunds, but I do take photographs." She flicks a nail across the glass. "Swell and shrink, every flavour. Safe as houses. Houses that grow a bit."`,
    choices: [
      { text: "Swell your cock (+1.5 in, 10 scrip)", cond: { tag: "cock", scripGte: 10 }, why: "Needs a cock and 10 scrip.", fx: [{ k: "scrip", n: -10 }, { k: "grow", what: "cock", n: 1.5 }] },
      { text: "Shrink your cock (-1.5 in, 10 scrip)", cond: { tag: "cock", scripGte: 10 }, why: "Needs a cock and 10 scrip.", fx: [{ k: "scrip", n: -10 }, { k: "grow", what: "cock", n: -1.5 }] },
      { text: "Bust-up (+1 cup, 10 scrip)", cond: { scripGte: 10 }, why: "You need 10 scrip.", fx: [{ k: "scrip", n: -10 }, { k: "grow", what: "bust", n: 1 }] },
      { text: "Bust-down (-1 cup, 10 scrip)", cond: { scripGte: 10, tag: "breasts" }, why: "Needs a chest to shrink and 10 scrip.", fx: [{ k: "scrip", n: -10 }, { k: "grow", what: "bust", n: -1 }] },
      { text: "Deepening drops (+2 in, 10 scrip)", cond: { scripGte: 10, tag: "pussy" }, why: "Needs a pussy and 10 scrip.", fx: [{ k: "scrip", n: -10 }, { k: "grow", what: "pussy", n: 2 }] },
      { text: "Tightening drops (-2 in, 10 scrip)", cond: { scripGte: 10, tag: "pussy" }, why: "Needs a pussy and 10 scrip.", fx: [{ k: "scrip", n: -10 }, { k: "grow", what: "pussy", n: -2 }] },
      { text: "Bubble-butt blend (+1, 10 scrip)", cond: { scripGte: 10 }, why: "You need 10 scrip.", fx: [{ k: "scrip", n: -10 }, { k: "grow", what: "ass", n: 1 }] },
      { text: "Firm-up blend (-1, 10 scrip)", cond: { scripGte: 10 }, why: "You need 10 scrip.", fx: [{ k: "scrip", n: -10 }, { k: "grow", what: "ass", n: -1 }], },
      { text: "Leave" }
    ] },
  ev_seam: { text: `You haggle for an hour, losing every argument and winning a few coins in the process. A fortune-teller reads your palm, then your [if breasts]chest[else]crotch[/if], and tells you that you will be mistaken for someone else, and charges you nothing for it. "The second reading was a courtesy," she says, deadpan.`, fx: [{ k: "scrip", n: 4 }] },

  // ------------------------------------------------------------ SUMP
  sump_pipe: { text: ``,
    variants: [
      { cond: { tag: "small" }, text: `You pour into the pipe-run like water, wriggling and squeezing and, at one tight bend, making a noise you will deny later, your [legs] finding every foothold and your [tail] counter-balancing the bends. Halfway along, you find a rat-nest stash: two tins of scrip, an old compass, and a hand-lettered sign saying DON'T. You take the scrip.`, fx: [{ k: "scrip", n: 20 }] },
      { text: `You shove your shoulders into the pipe and drag yourself through, scraping skin and swearing at the damp. The stash is a tin of scrip you can barely reach. You get most of it.`, fx: [{ k: "hp", n: -6 }, { k: "scrip", n: 10 }] }
    ] },
  sump_grin: { text: ``,
    variants: [
      { cond: { tag: "rat" }, text: `Old Grin, a grey, one-eared rat-man in a patchwork coat, sniffs the air and bares his teeth in a welcome, tail flicking like a metronome. "Kin! Smell like it, too. Sit, sit, I've got a pot." He ladles something hot and fishy into your hands, and it is, for a moment, the best thing you have ever eaten.`, fx: [{ k: "hp", n: 8 }] },
      { cond: { tag: "passing" }, text: `Old Grin, a grey, one-eared rat-man in a patchwork coat, looks you over from nose to shoes and back up again, slowly, whiskers quivering. "Ward-clean. Ha! Come down to see how the other half rots?" He is not hostile, just very, very entertained. "Got a tonic that'll fix that clean-skinned look, if you've the nerve."` },
      { text: `Old Grin, a grey, one-eared rat-man in a patchwork coat, tips his hat with a wink and a flash of too-yellow teeth. "Half and half, eh? Common as muck down here, and twice as friendly. I've a tonic, if you want to go the whole way."` }
    ],
    choices: [
      { text: "Drink Grin's tonic (turns you rat-ward)", fx: [{ k: "corr", n: 6 }, { k: "tf", form: "rat", n: 2 }], next: "sump_tonic" },
      { text: "Ask about the Skin-thief", next: "sump_grin_thief" },
      { text: "Leave" }
    ] },
  sump_tonic: { text: `The tonic is thick and brown and smells like regret and old cheese. For a minute nothing happens, and then everything does at once: a tingle in your teeth, a flush down your spine, an itchy, joyful *stretching* in all the places a rat would like to be stretched. Old Grin watches you shiver with a connoisseur's patience. "Welcome," he says, softly. "It gets easier. And *wetter*."` },
  sump_grin_thief: { text: `"Skin-thief?" Grin spits, then wipes his whiskers. "Pale thing. Wears you like a coat, then walks off in it, and, mind, it *fills it out* better than most. Seen it down the Seam, sometimes up the Thornwood. Takes whoever's soft. Keep your guard up and your pockets empty, kit." He taps his nose. "If it's got yours, go find it. They don't stay long in any one place."` , fx: [{ k: "flag", f: "thief_hint" }] },
  sump_cistern: { text: `The cistern glows a thin, sick green, like a night-light for something enormous. You kneel and cup the water, and it tastes of rust and cold light and, faintly, strawberries. A warm, loosening feeling spreads through you, and your thoughts go smooth and soft at the edges, and your nipples, for no reason you can name, go hard.`,
    choices: [
      { text: "Drink deeply", fx: [{ k: "corr", n: 5 }, { k: "tf", form: "rat", n: 1 }, { k: "lust", n: -20 }, { k: "mental", n: -3 }], next: "sump_cistern_drink" },
      { text: "Step back" }
    ] },
  sump_cistern_drink: { text: `It is very good, and then very strange. Something has been moved in you that you didn't give permission to move, and it moves *again*, pleasantly, as if testing the furniture. A warm pulse runs through your belly and down. You find you don't mind. In fact, you shuffle slightly, and the sump's echo carries a sound you didn't mean to make.` },
  ev_sump: { text: `You wade through the silt and find a dead lamp-man's toolbelt, still full of coins. You take it, and tell yourself it isn't stealing. Something in the dark giggles. You choose not to investigate. You also choose not to be flattered by the wolf-whistle.`, fx: [{ k: "scrip", n: 5 }] },

  // ------------------------------------------------------------ THORNWOOD
  thorn_path: { text: ``,
    variants: [
      { cond: { tag: "taur" }, text: `The deer-path is made for you: four legs, a long stride, and a body that knows where the thorns are. You break into a run through the dappled green, hooves drumming, wind in your [face], and the world, for ten glorious minutes, is simply motion and wind and, ahem, a *great deal* of bounce. At the end, a gnarled hawthorn holds a cache of silver tokens left for wanderers.`, fx: [{ k: "scrip", n: 15 }, { k: "mental", n: 5 }, { k: "lust", n: -10 }] },
      { cond: { tag: "winged" }, text: `You climb to the canopy on your [wings] and glide over the grove. From above, the deer-path is a ribbon, and on it you spot a cache of silver tokens a traveller has dropped. You swoop and gather them.`, fx: [{ k: "scrip", n: 12 }, { k: "mental", n: 3 }] },
      { text: `The deer-path is narrow and the briars grab you with every step. You hack through with a borrowed knife and arrive scratched, panting, and a few coins richer for the trouble.`, fx: [{ k: "hp", n: -5 }, { k: "scrip", n: 8 }] }
    ] },
  thorn_auren: { text: ``,
    variants: [
      { cond: { tag: "taur" }, text: `Auren, a broad-chested stag-taur warden with a ring of bone in his antlers, tilts his head and takes a long, appreciative look down your barrel and back. "Kin-shaped. Welcome, hoofed one. The Thornwood doesn't always like walkers, but it likes *you*, and so, I admit, do I." He presses a carved antler tine into your hand: a grove token.`, fx: [{ k: "item", id: "grove_token" }] },
      { cond: { tag: "passing" }, text: `Auren, a broad-chested stag-taur warden, stands still as a statue in the path, showing off the stature a little. "Ward-folk. I've no quarrel if you don't carry iron." His eyes say he does not expect to be impressed, which he would like you to take as a challenge. "The stone's through there, if you're curious. Be careful what you offer it."` },
      { text: `Auren, a broad-chested stag-taur warden, nods once and gives you a slow up-and-down. "You've the look of someone who's been changed. The Thornwood's seen a thousand, and enjoyed most of them. Sit if you want. Mind the stone."` }
    ],
    choices: [{ text: "Ask about the standing stone", next: "thorn_auren_stone" }, { text: "Ask about the Skin-thief", next: "thorn_auren_thief" }, { text: "Leave" }] },
  thorn_auren_stone: { text: `"It gives," says Auren, "to those who give. Offer it yourself and it will remake you to the grove's measure: hooves, antlers, a stag's weight, a stag's *appetite*. It will want your 'yes', not your coin. It takes a little of your calm in return, and leaves a bit of the rut." He looks away, flicking his tail. "I'd say it's a good bargain. But I'm biased."` },
  thorn_auren_thief: { text: `"A pale thing, slick as a fish. Takes a body like a hand takes a glove, and by the Horned One, it *wears* them. I chased it out of the grove last moon; it went toward the Seam, wearing my cousin's chest." Auren's hoof paws the leaves. "If it has your shape, you can fight it back, if you're quick. It never stays still."`, fx: [{ k: "flag", f: "thief_hint" }] },
  thorn_stone: { text: `The standing stone is higher than a door, grey and warm, covered in old moss and carved with worn animal shapes, several of which are, on closer inspection, doing *extremely* animal things to each other. It hums, softly, in your teeth, and a little lower down. You have the clear, uncanny sense that it is waiting for you to ask.`,
    choices: [
      { text: "Offer yourself to the stone (stag-ward change)", fx: [{ k: "corr", n: 8 }, { k: "tf", form: "stag", n: 2 }, { k: "mental", n: -3 }, { k: "curse", pool: ["Rut"] }], next: "thorn_stone_offer" },
      { text: "Ask the stone to take a curse from you", cond: { hasCurse: true }, why: "You carry no curses.", fx: [{ k: "uncurse", id: "any" }, { k: "mental", n: -2 }], next: "thorn_stone_lift" },
      { text: "Lay a palm on it, and listen", fx: [{ k: "mental", n: 4 }] },
      { text: "Back away" }
    ] },
  thorn_stone_offer: { text: `You press your forehead to the stone and say yes. The moss warms, the hum fills your skull, and your body answers in three long, aching waves that are *very nearly* orgasms and absolutely not respectable. When you open your eyes, the grove looks different, and you feel less like a visitor in it, and more like something it has had its eye on.` },
  thorn_stone_lift: { text: `You press your palm to the moss and ask, and the hum in your teeth rises to a hard, bright note, and runs shivering through your hips. Something small and sticky lets go of you with a wet little *pop*, and the stone, warm and patient, seems to swallow it, and burp.` },
  ev_thorn: { text: `You rest under a hawthorn and eat a handful of dark, sweet berries. A warm, drowsy calm settles over you, and your hand drifts somewhere it probably shouldn't before you catch it. A jay scolds you out of the branches, and you shuffle on, a little healed and a little flushed.`, fx: [{ k: "hp", n: 6 }, { k: "mental", n: 2 }] },

  // ------------------------------------------------------------ COMBAT ENDINGS (win_* / lose_*)
  // corruption on loss comes from ENEMIES[id].corruptionOnLoss -- never written here.
  win_constable: { text: `[if byLust]The Constable is... somehow still standing, red to the ears, baton held at an angle that is not tactical. "That," he says, "is not in the manual."[else]The Constable goes down in a heap of grey cloth, baton clattering across the stones. He is breathing, and he is not going to get up for a while.[/if]`,
    variants: [{ cond: { flag: "gate_fight" }, text: `The Constable goes down in a heap of grey cloth, baton clattering across the stones. The gate-clerk ducks behind his desk and lets you walk past, into the Ward, with a stamp on your hand you didn't ask for.`, fx: [{ k: "unflag", f: "gate_fight" }, { k: "moveTo", loc: "ward" }] }],
    choices: [{ text: "Take his papers", cond: { notItem: "papers" }, fx: [{ k: "item", id: "papers" }] }, { text: "Take his fine-purse (15 scrip)", fx: [{ k: "scrip", n: 15 }] }, { text: "Walk away" }] },
  lose_constable: { text: `[if byLust]You are, to your considerable embarrassment, so aroused that the Constable cites you for it, with a form, and a pen, and an expression of deep professional pain.[else]The baton cracks, and everything goes white.[/if] When you wake, you are in a holding cell, a form on the bench beside you. A clerk fines you fifteen scrip for "unregistered disturbance." [if passing]You are released back onto the Ward streets, with a stern warning.[else]You are escorted to the Seam gate and shoved through, with a stamp across your hand that will not scrub off, and a spanking *pat* to your [if taur]rump[else]backside[/if] from a Constable who then pretends he didn't.[/if]`,
    fx: [{ k: "scrip", n: -15 }, { k: "mental", n: -5 }, { k: "unflag", f: "gate_fight" }],
    variants: [{ cond: { tag: "passing" }, fx: [{ k: "scrip", n: -15 }, { k: "mental", n: -5 }, { k: "unflag", f: "gate_fight" }, { k: "moveTo", loc: "ward" }] },
               { fx: [{ k: "scrip", n: -15 }, { k: "mental", n: -5 }, { k: "unflag", f: "gate_fight" }, { k: "moveTo", loc: "seam" }] }] },
  win_rat: { text: `[if byLust]The Sump Rat is a trembling, flushed ruin, whiskers drooping, tail curling helplessly round his own leg, gasping and begging and visibly, humiliatingly tenting his rag of trousers.[else]The Sump Rat folds with a squeak and scrambles to a heap, snarling weakly.[/if] He is not going anywhere.`,
    choices: [
      { text: "Take your pleasure of him", fx: [{ k: "lust", n: -30 }, { k: "mental", n: 3 }], next: "win_rat_pleasure" },
      { text: "Rifle his pockets (8 scrip)", fx: [{ k: "scrip", n: 8 }] },
      { text: "Walk away" }
    ] },
  win_rat_pleasure: { text: `You push him onto his back and take what you want, and he, hilariously, lets out a delighted squeak. [x][if cock]His mouth is wet and desperate and he laps at your [cocklen]-inch cock like it is the first warm thing he has been offered all year, until you pull his head back by the ears and take him properly, his slim ridged cock jerking against his belly. [/if][if pussy]He is so eager to please that he gets his whole face between your thighs and works your pussy with a long, rough, ridiculous tongue until you are rocking on his chin. [/if]He comes first, of course, spurting hot across his own belly and squeaking your name, which he doesn't know. You follow, long and deep and rolling, [if cock]striping him from chest to chin[else]shuddering down onto his upturned face[/if].[|]You take what you came for, and the tension drains out of you, leaving you loose and easy and rather pleased with yourself.[/x] He lies there, dazed and grinning. You tidy yourself and leave, and he *waves*.` },
  lose_rat: { text: `The rat-man bowls you over and the swarm closes in, hands and tails and teeth. [if byLust]You are on your knees, helpless in the musk of them.[else]You are on your back, winded and hurt.[/if] He leans in, grinning, and bites your shoulder, a quick, hot sting. The sump comes in with it.
[x]He takes you right there on the wet brick, the rest of the pack pressing around, clawed hands gripping, tails twined round your thighs. [if cock]Someone wraps a calloused little fist round your [cocklen]-inch cock and milks it with great seriousness while he rides you hard enough to rattle the pipes. [/if][if pussy]His ridged, slick cock stretches your [vloose] pussy to its [vdepth]-inch limit and keeps going, little squeaking thrusts that become a hammering rattle. [/if]It is filthy and loud and very hard to stop liking, and by the time he spills into you, you are rubbing back against him, your own body already loosening and growing fur at the edges.[|]What follows is filthy and quick and loud, and you lose track of time while the sump takes you.[/x]
When you come to, the pack is gone, one of them has left you a *thank-you* in the form of a bent spoon, and your body has been *ratified*. The sump's grime sits in you like a stain.`,
    fx: [{ k: "tf", form: "rat", n: 3 }] },
  win_broker: { text: `[if byLust]The Brass Broker slumps against her cushions, flushed and trembling, ink-smeared fingers working helplessly at her own waistcoat. "Fine, fine," she gasps. "You win. Name your price. And do not, under any circumstances, *stop looking at me like that*."[else]The Brass Broker goes down in a clatter of plates and ledgers, laughing despite herself. "Fine, fine. You win. Name your price."[/if]`,
    choices: [
      { text: "Take your pleasure of her", fx: [{ k: "lust", n: -30 }, { k: "mental", n: 3 }], next: "win_broker_pleasure" },
      { text: "Feed on her essence (power, but you take her taint)", fx: [{ k: "corr", n: 8 }, { k: "healFull" }], next: "win_broker_feed" },
      { text: "Take her contract fee (30 scrip)", fx: [{ k: "scrip", n: 30 }] },
      { text: "Walk away" }
    ] },
  win_broker_pleasure: { text: `The Broker is delighted to be beaten by someone interesting. [x]She pulls you down onto the cushions, her orange-lit fur hot against you, tail curling round your waist like a leash with opinions. [if cock]She takes your [cocklen]-inch cock between her palms, murmurs "*Well, that's an asset*" and goes to work with her mouth like she is auditing it. [/if][if pussy]She spreads you with two fingers, notes your [vloose] pussy for the record, and sets her clever mouth to it until you are clenching her horns. [/if]Her own pussy is slick and burning-warm, and she shudders and curses in four languages as you fuck her, her barbed little moans purring through the pavilion. When you both finish, she gives you a long, satisfied look.[|]She pulls you onto the cushions and gives you a long, thorough, energetic evening of her time, leaving you loose and glowing and entirely unburdened.[/x] "Come back when you're not charity," she says, and swats your [if taur]flank[else]backside[/if] on the way out.` },
  win_broker_feed: { text: `You grip her wrist and *pull*, and something hot, bright, and bitter flows up your arm. Her eyes go round, and then half-lidded, and she moans. The strength of it is a drug, and you are full, glowing, and sure of everything. And under it, a small, patient cold has settled in to stay. "Oh, *that's* the good stuff," she whispers, rather faintly, and slumps.` },
  lose_broker: { text: `[if byLust]You are on your knees, shivering, your whole body leaning toward her.[else]You are on your back, stunned, her claws at your throat.[/if] "Clause seven," the Broker says warmly, and presses a hot finger to your breastbone. "Possession of the signatory in lieu of damages."
[x]She takes you slowly and thoroughly, the pen-tip of her tail tracing a glyph across your belly, her fur burning against your skin. [if cock]She sits on your [cocklen]-inch cock with an accountant's patience, and rides it up to the root, making notes on your thigh. [/if][if pussy]She fills your [vloose] pussy with a slick, ridged strap of brass and fire and works it deep, deeper than your [vdepth] inches, as if the ledger said there was room. [/if]Heat pours into you with every thrust of her hips, and your body drinks it, slick and aching and wanting more. She makes you beg, and you do, and the contract signs itself on your skin in orange fire.[|]She spends the rest of the night explaining, thoroughly and at length, exactly what you owe her. By the time she is done, you feel hollowed-out and warm and altered.[/x]
You wake with her scent on you, a lighter purse, and the unmistakable feeling of something *added*. There is a bill pinned to your [if cock]cock[else]thigh[/if]. It is itemised.`,
    fx: [{ k: "scrip", n: -20 }, { k: "mental", n: -8 }, { k: "tf", form: "demon", n: 2 }] },
  win_huntress: { text: `[if byLust]The Huntress staggers, spear forgotten, flushed to the roots of her antlers. "Enough," she pants. "Enough, you win, and if you look at me like that one more time I will lose on *purpose*."[else]The Huntress's forelegs buckle and she drops to her knees with a snort, spear skittering away. "Enough. You've won."[/if]`,
    choices: [
      { text: "Take your pleasure of her", fx: [{ k: "lust", n: -30 }, { k: "mental", n: 4 }], next: "win_huntress_pleasure" },
      { text: "Ask for a grove token", cond: { notItem: "grove_token" }, fx: [{ k: "item", id: "grove_token" }] },
      { text: "Walk away" }
    ] },
  win_huntress_pleasure: { text: `She watches you with dark, wary eyes, and then, slowly, with something warmer and *much* more interested. [x]You get behind her, one hand on the warm curve of her flank, and she shifts, tail up, huge and trembling. [if cock]You rub your [cocklen]-inch cock along the seam of her, and she lets out a rumbling "*...ye-es*" that you feel in your teeth. [/if][if pussy]You get your mouth on her first, and she groans, a long sound like wind in the thorns. [/if]She is hot and wet and strong, and she pushes back with a deep, hungry grunt as you take her, hooves scraping the moss, until you both come, shuddering and soaked.[|]The two of you spend a long, warm, wordless while in the moss, and part on good terms.[/x] She watches you go, thoughtfully, and, you are fairly sure, appreciatively.` },
  lose_huntress: { text: `The Huntress bears you to the moss and stands over you, hooves planted either side. [if byLust]You are panting, flushed, and unable to look away from the heat in her flank.[else]You are winded and bruised, staring up past her antlers.[/if] "A walker," she says. "Slow, soft, and still so full of fight." She presses a thorny berry to your lips. "Eat."
[x]She makes love to you with the slow, rough, unbothered intensity of a creature who has never been told no. [if cock]She lowers herself onto your [cocklen]-inch cock in one smooth, slick, shuddering fall, hot enough to make you cry out, and bounces. [/if][if pussy]She takes you from behind and fills you, the great thick length of her, and your [vdepth]-inch depths find out how much more there is. [/if]The berry changes you as she does: your legs bunch and lengthen beneath you, your spine stretches, and a rump you've never had presses against her as you rock together, squealing in a voice that is no longer entirely yours.[|]She feeds you berries one by one and spends the night with you, unhurried and thorough, and the grove remakes you while you sleep.[/x]
At dawn, she's gone. The grove has put a deer's body on you, and you feel *extremely* well-exercised.`,
    fx: [{ k: "tf", form: "stag", n: 3 }] },
  win_thief: { text: `The Skin-thief slumps, shape slopping like candle-wax. [if byLust]It is flushed and wet and trembling, using every face it owns to beg, and a few of them are very good.[else]It sags, hissing, bleeding something like pale ink.[/if] "Don't," it says, in your own voice. "Please." It is unnerving how good you sound when you're pleading.`,
    choices: [{ text: "Squeeze it for a rumour", fx: [{ k: "flag", f: "thief_hint" }] }, { text: "Take what's in its pockets (10 scrip)", fx: [{ k: "scrip", n: 10 }] }, { text: "Walk away" }] },
  lose_thief: { text: `The Skin-thief catches you as you fall, gentle as a lover. [if byLust]You are flushed and clinging, unable to stop yourself kissing it back.[else]You are bruised and dazed, and it holds you steady with hands you recognise as your own.[/if] "Shh," it says, and presses its mouth to yours.
[x]It is a long, wet, skin-deep kiss, and you feel yourself *pour out*: your height, your weight, your breasts, your [if cock]cock[else]cunt[/if], the scrip in your purse and the heat in your belly. Something else pours in, cold and silly and very small. When it breaks the kiss, you are looking at yourself, smiling a small, satisfied smile, wearing your old body like a new coat and obviously relishing the fit.[|]It is a long, strange kiss, and you feel yourself pour out, and something else pour in. When it breaks away, you are looking at yourself, smiling.[/x]
"Thanks," it says, in your voice, and walks off, quite unhurried, in your old life, with a hip-swing you have *never once* used.`,
    fx: [{ k: "swap" }] },
  win_thief_hunt: { text: `The thing wearing your old body sprawls against a wall, panting your breath, [if byLust]flushed with your flush, and obviously very aware of what it is wearing[else]nursing your ribs with your hands[/if]. "Take it," it says, in your voice, "you've earned it." It then makes a face. "I'd have kept the hips, though.`,
    choices: [{ text: "Take your body back (swap again)", fx: [{ k: "swapBack" }], next: "thief_swapback" }, { text: "Let it keep running" }] },
  thief_swapback: { text: `You kiss it, or it kisses you, and the pour begins again, but this time you hold on to the pull and feel yourself *flow home*, in slow, sloshing, intimate waves. When it is done, you are yourself again, the world right-way-round, and the Skin-thief is a pale sliding thing in the shape it came in, slinking away, finally empty-handed, with a look of real regret about the hips.` },
  lose_thief_hunt: { text: `The thief, in your old body, pins you and holds you down, laughing in your voice. It pats your pockets for your scrip, takes what it likes, and leaves you with a pat on the cheek and a faint feeling that you've been outplayed twice, and that it *enjoyed* it.`, fx: [{ k: "scrip", n: -10 }, { k: "mental", n: -8 }] },
  win_wraith: { text: `[if byLust]The Wraith shudders, thinning into soot, trying to curl away from the feeling, and failing, and sighing a long cold sigh.[else]The Wraith loses its shape in a guttering puff of smoke.[/if] For a moment you can feel it still, in the draught, waiting.`,
    choices: [
      { text: "Banish it properly", fx: [{ k: "mental", n: 5 }] },
      { text: "Let it ride you for the night (lust relief, but you take its taint)", fx: [{ k: "corr", n: 6 }, { k: "lust", n: -30 }], next: "win_wraith_ride" },
      { text: "Walk away" }
    ] },
  win_wraith_ride: { text: `You open your arms, and the soot pours in. For a long time you shake and gasp. It is cold and close and utterly attentive, [x]touching you everywhere with hands that aren't there: [if cock]a ring of chill around your [cocklen]-inch cock, [/if][if pussy]a slow, glacial stroke along your pussy, [/if]a thumb at every nipple and a whisper in each ear, until you come apart in a long, silent, shuddering fall.[|]carrying you through a long, silent, shuddering night.[/x] In the morning you are drained, loosened, and a little dirtier on the inside, and you notice the draught seems *shy*.` },
  lose_wraith: { text: `The Wraith pours down your throat like smoke. [if byLust]You are shaking, flushed, and your body arches helplessly into the cold.[else]You choke and double over.[/if] It is in you, curling in your chest, whispering things you almost agree with. [x]For a long, bleak hour it uses your own hands on you, [if cock]wrapping your fingers round your [cocklen]-inch cock and working it, ice-slow, [/if][if pussy]pressing your fingers into your pussy, ice-slow, [/if]turning pleasure into something you can taste as soot.[|]For a long, bleak hour it holds you down.[/x] By the time it leaves, you feel thinner, grimier, and listening more carefully to your own thoughts, which are *sarcastic*.`,
    fx: [{ k: "mental", n: -12 }] }
};
