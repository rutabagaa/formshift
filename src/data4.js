
// ---------------------------------------------------------------- RELIEVE (out-of-combat lust relief)
// Body-aware, playful, explicit. Composed in order: where + body + extras + climax + after.
// Never touches corruption (test-enforced). All text goes through prose() with [x]explicit[|]soft[/x] support.
const RELIEVE = {
  where: {
    ward: `You duck into a quiet alley behind the foundry, check twice for Constables, and then, because you are a responsible adult who pays its taxes, take matters into your own hands.`,
    seam: `You slip behind a stack of lantern-crates at the edge of the Seam market, where the only witnesses are a sleeping dog and a very nosy moth, and give yourself a few minutes of private attention.`,
    sump: `You find a dry-ish ledge in the Sump, brush off a cheerful cockroach, and decide that nobody in the dark is going to judge you for what you are about to do. (Something somewhere approves, wetly.)`,
    thorn: `You find a mossy hollow under a hawthorn, a place that looks designed for lying around and thinking about nothing in particular, and start thinking about something *very* particular.`
  },
  cock: {
    human: [
      `[x]You wrap a hand round your [cocklen]-inch cock, [cockadj], and stroke slowly from root to tip, thumbing the head on every upstroke. Your balls, [ballsadj], tighten and roll in their sac as the pace builds.[|]You settle in and take care of yourself, nice and slow, until the knot of tension in you starts to unwind.[/x]`,
      `[x]You give your [cocklen]-inch cock a few loving squeezes, spit in your palm, and start working it in long, deliberate pulls, the girth of it ([cockgirth] inches around) just filling your fist. Every stroke wrings a hot little shiver out of you.[|]You take a few quiet minutes to ease the pressure, humming a little to yourself.[/x]`
    ],
    rat: [
      `[x]Your rat-cock is [cocklen] inches of ridged, slick, twitchy enthusiasm, and the moment you touch it, it bobs in your grip like it has been waiting all day. You jerk it fast and sloppy, the way it likes, [if tailed]your [tail] lashing behind you and [/if]your [ballsadj] balls slapping your fist.[|]You get things going quickly, a little squeaky, a little greedy, and a lot relieved.[/x]`,
      `[x]Your ridged rat-cock, [cocklen] inches of it, pulses in your hand. You rub your thumb up the underside along the ridges and your whole body squirms, [if tailed]tail-tip flicking, [/if]a high little *eep* escaping before you can stop it.[|]You squeak a little, and work out the tension in a fast, flustered rush.[/x]`
    ],
    demon: [
      `[x]Your demon cock is [cocklen] inches of ridged, barbed, hot-as-a-forge flesh, [cockadj], and a faint orange glow pulses along the length of it as you grip it. You stroke yourself into the glow, slowly, and every pulse sends heat radiating through your bones.[|]You indulge a little heat, giving yourself a slow, warm, glowing release.[/x]`,
      `[x]You grip the whole [cocklen]-inch length of your barbed, brass-veined demon cock and squeeze, and heat crawls up your spine as the little barbs catch your palm. You grind down slowly, savouring the burn, until the glow runs up the shaft in time with your pulse.[|]You spend a long, hot minute taking the edge off.[/x]`
    ],
    stag: [
      `[x]Your stag-cock is [cocklen] inches long and [cockgirth] around, [cockadj], with a flared ring at the base that swells as you stroke. You pump it steadily, hips rocking, the swing of your [ballsadj] balls against your palm and a low, rutting grunt building in your chest.[|]You settle into a steady rhythm and let the old animal heat burn itself out.[/x]`,
      `[x]Your stag-cock is thick, hot, and [cocklen] inches of proud musky meat. You work it in long strokes and the base starts to swell, the whole thing getting heavier and harder, and a thick, low groan escapes you.[|]You take your time and burn off the heat in long, slow strokes.[/x]`
    ],
    corvid: [
      `[x]Your corvid cock is a [cocklen]-inch curve of slick, slightly alien warmth, [cockadj], and when you handle it, it throbs and *clicks* in your grip. You tease along the curve with a fingertip, shuddering, a quiet chitter escaping you.[|]You tease and tinker with yourself with a bird's curiosity, and it feels very good.[/x]`,
      `[x]Your sleek, curved corvid cock jumps when you touch it, [cocklen] inches of shiny, twitchy sensitivity. You pet it, tickle it, stroke it, and a faint chirp escapes you.[|]You take the edge off with a bright, fluttering, over-sensitive session.[/x]`
    ]
  },
  pussy: {
    human: [
      `[x]You slip a hand between your thighs and find yourself already slick. Two fingers glide into your [vloose] pussy, curling at the [vdepth]-inch depth you know by heart, while your thumb circles your clit in lazy, steady loops.[|]You settle in and take care of yourself slowly, until the knot of tension in you starts to unwind.[/x]`,
      `[x]You stroke yourself through your folds, wet and hot, and tease a finger in at the pace of a held breath. Your pussy, [vloose] and [vdepth] inches deep, closes round it with a soft, grabby squeeze, and your hips lift into your hand.[|]You take a few quiet minutes to ease the pressure, humming a little to yourself.[/x]`
    ],
    rat: [
      `[x]Your rat-pussy is hot, quick, and *embarrassingly* eager. You press your fingers in and [if tailed]your tail curls, tip tapping the ground, [/if]while you work them in and out of your [vloose], [vdepth]-inch depths, at a fast, giggly, squeaky pace you couldn't slow if you tried.[|]You get things going quickly, a little squeaky, a little greedy, and a lot relieved.[/x]`,
      `[x]You slip a hand down and your rat-pussy is already soaked, twitching round every fingertip. You rub quick circles, [if tailed]your [tail] lashing, [/if]a thin whining squeak building in your throat until you bite your own knuckle to stop it.[|]You squeak a little, and work out the tension in a fast, flustered rush.[/x]`
    ],
    demon: [
      `[x]Your demon pussy is flushed and burning-warm, a faint orange glow pulsing in the folds as you touch yourself. You work two fingers into your [vloose], [vdepth]-inch heat, and the glow brightens with every thrust, hot enough to make your toes curl.[|]You indulge a little heat, giving yourself a slow, warm, glowing release.[/x]`,
      `[x]You stroke the hot, slick, glowing lips of your demon pussy, and smoke curls between your fingers. A shiver rolls up your spine as you dip in, [vdepth] inches deep, hot as a kiln and soft as velvet.[|]You spend a long, hot minute taking the edge off.[/x]`
    ],
    stag: [
      `[x]Your doe-hot pussy flushes and clenches as you reach down. You work it with long, firm strokes, [vloose] and [vdepth] inches deep, hips rocking, a low, throaty sound building in you that is almost a bellow.[|]You settle into a steady rhythm and let the old animal heat burn itself out.[/x]`,
      `[x]You stroke along the full, heavy folds of your stag-pussy, which are slick, swollen, and impossible to ignore. Two fingers sink in, and a deep, musky heat floods your whole lower body.[|]You take your time and burn off the heat in long, slow strokes.[/x]`
    ],
    corvid: [
      `[x]Your corvid pussy is sleek and warm and bizarrely sensitive. You slip a fingertip in, [vloose] and [vdepth] inches deep, and your whole body clicks and shivers, a quiet chitter slipping out as you rub in slow bright circles.[|]You tease and tinker with yourself with a bird's curiosity, and it feels very good.[/x]`,
      `[x]You explore your sleek corvid pussy with both hands, spreading, rubbing, and prodding at the *very* sensitive places until you jerk and flutter with a startled little chirp.[|]You take the edge off with a bright, fluttering, over-sensitive session.[/x]`
    ]
  },
  extras: {
    taur_cock: `[x]Being a taur makes things... awkward. You can't reach your own cock without a contortion that would make a yoga instructor weep, so you rear half up against a tree, hooves scraping, and finally get a hand under your barrel to the right spot. A hoof slips. You swear. It is the least sexy ballet in the world, and, somehow, it still works.[|]Being a taur makes this awkward, and you have to improvise with a tree and some creative balance, but you get there.[/x]`,
    taur_pussy: `[x]Being a taur makes things... awkward. Your hands can't quite reach, so you back up against a convenient low branch and grind on it, hooves shuffling and tail flicking out of the way. It is not elegant. It is, however, very effective.[|]Being a taur makes this awkward, and you have to improvise with a branch and some creative balance, but you get there.[/x]`,
    tail: `[x]Your [tail] gets involved without being asked, wrapping lazily up your thigh and teasing wherever it can reach.[|]Your [tail] flicks along, joining in.[/x]`,
    wings: `[x]Your [wings] shiver and half-unfurl, every tiny feather sensitive to the tension, and one wingtip drags down your side, making you gasp.[|]Your [wings] twitch along with you.[/x]`,
    bust: `[x]With your other hand you cup your [cup]-cup breasts, [bustadj], thumbing a nipple until it hardens and the heavy weight of them quivers in your palm.[|]You give your chest some attention while you're at it.[/x]`,
    flat: `[x]With your other hand you rub across your flat chest, finding your nipples and pinching them until you gasp.[|]You give your chest some attention while you're at it.[/x]`,
    bigcock: `[x]At [cocklen] inches, it takes both hands to do the job properly, and the head still bobs at your chin. You have to admit: it's a lot of cock.[|]There's quite a lot of you to take care of.[/x]`,
    smallcock: `[x]At just [cocklen] inches, it's a little hard to get a real grip, but what it lacks in length it makes up in sensitivity, and you tease the tiny head until your toes curl.[|]It's a small job, and a sweet one.[/x]`,
    bigballs: `[x]Your balls, [balls] inches each, are practically sloshing, and your hand is soon sloppy with leaked pre as you squeeze them.[|]There's a lot of tension to work out.[/x]`,
    deeppussy: `[x]Your pussy is a deep one, [vdepth] inches, and you have to reach properly to find the sweet spot, which, once found, has you clutching at the ground.[|]It's a thorough job.[/x]`
  },
  climax: {
    cock: {
      human: `[x]You come with a shuddering groan, painting the ground in thick, hot ropes.[|]You finish with a shuddering sigh.[/x]`,
      rat: `[x]You come with a squeak that echoes right down the tunnel, jerking and spurting in sticky, runny spasms.[|]You finish with a quick, high squeak.[/x]`,
      demon: `[x]You come with a roar, and the glow flares and spatters hot and heavy, a little cloud of steam rising off the stones.[|]You finish with a low, warm shudder.[/x]`,
      stag: `[x]You come with a deep, bugling groan, hips jerking, hot and heavy and many-pulsed, a huge rutting mess.[|]You finish with a long, low breath.[/x]`,
      corvid: `[x]You come with a bright, startled *caw*, a thin glossy spatter, and a full-body flutter.[|]You finish with a startled little chirp.[/x]`
    },
    pussy: {
      human: `[x]You come with a gasp, clenching around your fingers in long, pulsing waves.[|]You finish with a shuddering sigh.[/x]`,
      rat: `[x]You come with a squeak that echoes right down the tunnel, soaking your hand and kicking your heels.[|]You finish with a quick, high squeak.[/x]`,
      demon: `[x]You come with a roar, the glow flaring, wet heat flooding your hand.[|]You finish with a low, warm shudder.[/x]`,
      stag: `[x]You come with a deep, bugling groan, thighs shaking, soaking the ground beneath you.[|]You finish with a long, low breath.[/x]`,
      corvid: `[x]You come with a bright, startled *caw*, a full-body flutter, and a flood of slick warmth.[|]You finish with a startled little chirp.[/x]`
    }
  },
  after: [
    `You flop back, panting, and the lust bleeds out of you, leaving you loose-limbed, clear-headed and grinning at the sky.`,
    `You lie there for a minute, blissfully empty-headed, then mop up and straighten your clothes, feeling like a brand-new person. A brand-new person with slightly sticky fingers.`,
    `For a few precious minutes, you feel lighter than air. Your thoughts are your own again.`
  ],
  nothing: `You're not particularly wound up right now, but you give yourself a quick, friendly once-over anyway. It's pleasant, if not strictly necessary.`,
  RELIEF: 60
};
