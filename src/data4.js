
// ---------------------------------------------------------------- RELIEVE (out-of-combat lust relief)
// Body-aware, explicit. Composed in order: where + body + extras + climax + after.
// Never touches corruption (test-enforced). Goes through prose() with [x]explicit[|]soft[/x] support.
// Written to docs/STYLE.md and linted strictly against docs/banned_phrases.txt.
const RELIEVE = {
  where: {
    perryn: `You find a quiet corner out of sight on the planks and get your hand on yourself.`,
    stangus: `You find a hollow in the hay and get your hand on yourself.`,
    tsuzumi: `You find a screened corner away from the lanterns and get your hand on yourself.`,
    scalefall: `You find a warm ledge out of the wind and get your hand on yourself.`,
    sea: `You find a corner of the boat and get your hand on yourself.`
  },
  cock: {
    human: [
      `[x]You wrap your hand around your [cocklen] inch cock and stroke it from root to tip, thumb over the head on every upstroke. Your balls, [balls] inches across, pull up tight as you speed up.[|]You settle in and take care of yourself until the tension lets go.[/x]`,
      `[x]You spit in your palm and get it going, [cocklen] inches of cock in your fist, [cockgirth] inches thick. Long pulls, slow at first, then faster.[|]You take a few quiet minutes to ease the pressure.[/x]`
    ],
    rat: [
      `[x]Your rat-cock is [cocklen] inches of ridged, slick, twitching cock, and it jumps the moment you touch it. You work it fast and sloppy, [if tailed]tail lashing behind you, [/if]balls slapping your wrist.[|]You get things going quickly and finish quickly.[/x]`,
      `[x]You run your thumb up the underside of your rat-cock, over every ridge, and your whole body squirms. [if tailed]Your tail-tip flicks. [/if]You squeak, and keep going.[|]You work it out of your system in a fast, flustered rush.[/x]`
    ],
    demon: [
      `[x]Your demon cock is [cocklen] inches long with a ridge of barbs along the underside, and it runs hot in your hand. You stroke slowly against the barbs and each pass makes the shaft throb harder.[|]You take it slow and let the heat build until it breaks.[/x]`,
      `[x]You grip all [cocklen] inches of your barbed cock and squeeze. The barbs catch your palm and you grind down into the burn, hips rolling, until your balls draw up against you.[|]You spend a long hot minute taking the edge off.[/x]`
    ],
    stag: [
      `[x]Your stag-cock is [cocklen] inches long, [cockgirth] thick and flaring to [flare] across at the tip. You pump it steadily, hips rocking, balls swinging against your palm, and a grunt builds low in your chest.[|]You find a steady rhythm and work the old animal heat out of yourself.[/x]`,
      `[x]Your stag-cock comes out of its sheath thick and slick, [cocklen] inches of it. You stroke it in long pulls, the flare swelling under your thumb, and your breathing turns into low, heavy groans.[|]You take your time and burn the heat off in long, slow strokes.[/x]`
    ],
    corvid: [
      `[x]Your corvid cock is a [cocklen] inch curve of slick warmth, and it throbs and clicks in your fingers. You trace along the curve with one fingertip and your breath stutters.[|]You tease yourself with a bird's curiosity, and it works.[/x]`,
      `[x]Your curved corvid cock jumps when you touch it, [cocklen] inches of oversensitive nerve. You stroke it, tickle it, squeeze it, and it makes you chirp.[|]You take the edge off in a quick, jittery session.[/x]`
    ]
  },
  pussy: {
    human: [
      `[x]You slide a hand between your thighs and find yourself already wet. Two fingers go into your [vloose] pussy and curl at the [vdepth] inch depth you know by heart, while your thumb circles your clit.[|]You settle in and take care of yourself slowly, until the tension lets go.[/x]`,
      `[x]You stroke along your folds, wet and hot, and ease a finger in. Your pussy is [vloose] and [vdepth] inches deep, and it closes around the finger and holds on. Your hips lift into your hand.[|]You take a few quiet minutes to ease the pressure.[/x]`
    ],
    rat: [
      `[x]Your rat-pussy is hot, tight, and already slick. You push two fingers in and work them fast, [if tailed]tail curling, [/if]hips jerking, [vdepth] inches of tight channel clamping down on every thrust.[|]You get things going quickly and finish quickly.[/x]`,
      `[x]You reach down and your rat-pussy is soaked and twitching round your fingertips. You rub quick circles on your clit, [if tailed]tail lashing, [/if]and a thin whine builds in your throat until you bite your own knuckle to keep it down.[|]You work it out of your system in a fast, flustered rush.[/x]`
    ],
    demon: [
      `[x]Your demon pussy is flushed and hot to the touch, and it glows faintly orange between the folds. You work two fingers into the [vdepth] inches of [vloose] heat, and the glow brightens with every thrust.[|]You take it slow and let the heat build until it breaks.[/x]`,
      `[x]You stroke the slick, glowing lips of your demon pussy and steam curls off your fingers. You dip in to the knuckle, then deeper, [vdepth] inches of heat gripping you.[|]You spend a long hot minute taking the edge off.[/x]`
    ],
    stag: [
      `[x]Your stag-pussy is swollen and slick before you even touch it. You work it with long firm strokes, [vloose] and [vdepth] inches deep, hips rocking, and a low sound builds in you that is close to a bellow.[|]You find a steady rhythm and work the old animal heat out of yourself.[/x]`,
      `[x]You stroke the full, heavy folds of your stag-pussy, slick and swollen and impossible to ignore. Two fingers sink in, and the musk coming off you gets stronger.[|]You take your time and burn the heat off in long, slow strokes.[/x]`
    ],
    corvid: [
      `[x]Your corvid pussy is sleek, warm, and very sensitive. You slip a fingertip in, [vdepth] inches of [vloose] channel, and your whole body clicks and trembles. You rub slow circles and chitter.[|]You tease yourself with a bird's curiosity, and it works.[/x]`,
      `[x]You spread your corvid pussy with both hands and rub, press, and probe until you find the spot that makes you jerk and chirp.[|]You take the edge off in a quick, jittery session.[/x]`
    ]
  },
  extras: {
    taur_cock: `[x]Being a taur makes this a problem. You can't reach your own cock, so you rear up against a tree, hooves scraping, and get a hand under your barrel. A hoof slips. You swear and keep going.[|]Being a taur makes this awkward, and you improvise with a tree and some balance, but you get there.[/x]`,
    taur_pussy: `[x]Being a taur makes this a problem. Your hands can't reach, so you back up to a low branch and grind on it, hooves shuffling, tail flicked out of the way. It works.[|]Being a taur makes this awkward, and you improvise with a branch and some balance, but you get there.[/x]`,
    tail: `[x]Your [tail] curls up your thigh and joins in, pressing wherever it can reach.[|]Your [tail] flicks along with you.[/x]`,
    wings: `[x]Your [wings] flare out and shake. One wingtip drags down your side and you gasp.[|]Your [wings] twitch along with you.[/x]`,
    bust: `[x]With your other hand you squeeze one of your [cup] cup breasts and roll the nipple under your thumb until it goes hard.[|]You give your chest some attention while you're at it.[/x]`,
    flat: `[x]With your other hand you rub across your flat chest and pinch a nipple until you gasp.[|]You give your chest some attention while you're at it.[/x]`,
    bigcock: `[x]At [cocklen] inches it takes both hands to do the job right, and the head still bumps your chin.[|]There's a lot of you to take care of.[/x]`,
    smallcock: `[x]At [cocklen] inches there's not much to grip, but the head is sensitive and you tease it until your toes curl.[|]It's a small job and a sweet one.[/x]`,
    bigballs: `[x]Your balls are [balls] inches across and heavy, and your hand is slick with precum by the time you squeeze them.[|]There's a lot of tension to work out.[/x]`,
    deeppussy: `[x]Your pussy is [vdepth] inches deep, so you have to reach to find the spot. When you find it, you grab the ground.[|]It's a thorough job.[/x]`
  },
  climax: {
    cock: {
      human: `[x]You come with a groan, thick ropes of cum hitting the ground.[|]You finish with a long breath out.[/x]`,
      rat: `[x]You come with a squeak that echoes down the tunnel, jerking and spurting in sticky pulses.[|]You finish with a quick, high squeak.[/x]`,
      demon: `[x]You come with a roar. The glow flares, and hot cum spatters the stones and steams.[|]You finish with a low, warm shudder.[/x]`,
      stag: `[x]You come with a deep bugling groan, hips jerking, shot after heavy shot.[|]You finish with a long, low breath.[/x]`,
      corvid: `[x]You come with a loud caw, a thin spatter, and a full body flutter.[|]You finish with a startled chirp.[/x]`
    },
    pussy: {
      human: `[x]You come with a gasp, clenching around your fingers in long pulses.[|]You finish with a long breath out.[/x]`,
      rat: `[x]You come with a squeak that echoes down the tunnel, soaking your hand, heels kicking.[|]You finish with a quick, high squeak.[/x]`,
      demon: `[x]You come with a roar. The glow flares and wet heat floods your hand.[|]You finish with a low, warm shudder.[/x]`,
      stag: `[x]You come with a deep bugling groan, thighs shaking, soaking the ground under you.[|]You finish with a long, low breath.[/x]`,
      corvid: `[x]You come with a loud caw and a full body flutter, slick all down your hand.[|]You finish with a startled chirp.[/x]`
    }
  },
  after: [
    `You lie back and breathe. The edge is off.`,
    `You wipe your hand on the grass and lie there until your legs work again.`,
    `You stay put a few minutes with your eyes shut. When you stand up your head is quiet.`
  ],
  nothing: `You're not wound up right now. You give yourself a quick touch anyway, and it's pleasant.`,
  RELIEF: 60
};

// ---------------------------------------------------------------- TAKEOVER LOSS (shown when a fight ends by lust after deep takeover)
// Body-aware; goes through prose(). The enemy's own loss scene follows.
const TAKEOVER_LOSS = [
  `[x]You stopped reading your cards a while ago. Your hand is between your legs, [if cock]around your [cocklen] inch cock[/if][if pussy]rubbing at your wet pussy[/if], and your knees are already on the ground. You don't decide to finish. You just do.[|]Your hands move on their own, your knees give out, and you stop trying to fight.[/x]`,
  `[x]There is nothing in your head but the next stroke. You drop your weapon, sink to the floor, and work yourself in front of everyone[if taur], rump high and tail thrown aside[/if]. When you come, you say thank you.[|]You drop everything, sink to the floor, and give in.[/x]`,
  `[x]Every card you draw is another hand on you. [if breasts]You squeeze your breasts and moan.[/if] [if cock]Your cock is leaking onto your wrist.[/if] [if pussy]Your thighs are slick.[/if] You can't tell where the fight ended. You just know you lost.[|]Everything in your head turns to one thing, and you stop fighting it.[/x]`
];

// ---- v0.7 species (placeholder prose, short and plain)
(function () {
  const S = {
    goblin: ["goblin", "You grip your stubby goblin cock, [cocklen] inches of it, and work it fast, the way a goblin does everything.", "You come with a cackle, spurting all over your fist."],
    bull: ["bull", "You wrap a hand around your bull cock, [cocklen] inches long, and stroke it slow and heavy. It leaks onto your wrist.", "You come with a bellow, in thick, heavy ropes."],
    otter: ["otter", "Your otter cock slides out of its sheath into your paw, [cocklen] inches of it, and you work it with quick, wet strokes.", "You come with a chirp, hips twitching, and the fur at your belly gets sticky."],
    fennec: ["fennec", "Your fennec cock slides out of its sheath into your paw, [cocklen] inches of it, with the knot swelling at the base. You stroke it quick and hard.", "You come with a yip, knot swollen, spurting in pulses."]
  };
  const Q = {
    goblin: ["You rub your green goblin pussy with two fingers, then three, and it is already wet.", "You come with a cackle, clenching and soaking your hand."],
    bull: ["You push two fingers into your deep cow pussy and rub until your thighs shake.", "You come with a low moo, clenching hard around your fingers."],
    otter: ["You rub your damp otter pussy through the fur and slip two fingers in, [vdepth] inches deep.", "You come with a chirp, thighs shaking, soaking the fur."],
    fennec: ["You rub your small fennec pussy and slip a finger in, then two.", "You come with a yip, clenching hard, ears flat."]
  };
  Object.keys(S).forEach(sp => {
    RELIEVE.cock[sp] = ["[x]" + S[sp][1] + "[|]You take the edge off with a few quick strokes.[/x]"];
    RELIEVE.pussy[sp] = ["[x]" + Q[sp][0] + "[|]You take the edge off with a few quick touches.[/x]"];
    RELIEVE.climax.cock[sp] = "[x]" + S[sp][2] + "[|]You finish with a long breath out.[/x]";
    RELIEVE.climax.pussy[sp] = "[x]" + Q[sp][1] + "[|]You finish with a long breath out.[/x]";
  });
})();
