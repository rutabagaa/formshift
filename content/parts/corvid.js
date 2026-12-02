// The corvid species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "corvid", { name: "corvid beak", noun: "beak", species: "corvid", tags: ["corvid", "avian"],
      desc: `A sharp black beak has taken over where your nose and mouth used to be, glossy as wet slate and very good at looking judgmental. Your eyes are small and bright and bead-like, and a crest of oil-dark feathers rises when you're excited, alarmed, or being complimented.`,
      tf: `Your lips harden and project into a glossy black beak with a series of rapid-fire *clicks*; your sight sharpens until you can count the rivets on a distant gantry and judge the person who installed them.`,
      passives: [{ id: "keen", text: "Keen-eyed: draw 1 extra card each turn.", mods: { handSize: 1 } }],
      cards: ["Light Strike"] });

FS.part("covering", "corvid", { name: "black feathers", noun: "feathers", color: "black", species: "corvid", tags: ["corvid", "feathered"],
      desc: `Close-lying black feathers cover you, glossy with a green-purple sheen under any light, and fade to soft grey down on your belly and thighs. They preen, ruffle, and give you away in a crowd.`,
      tf: `Your skin pimples and splits into quills, and black feathers fan out over you with an oily green shimmer. You ruffle them experimentally. It feels *amazing*.`,
      passives: [], cards: [] });

FS.part("arms", "corvid", { name: "feathered arms", noun: "hands", species: "corvid", tags: ["corvid"],
      desc: `Your arms are feathered to the wrist, with a ruffle of longer quills along the back of each forearm, and your hands are dry, scaled, and three-fingered, tipped with hooked black nails ideal for stealing things.`,
      tf: `Quills grow along your forearms; your hands dry and scale, losing a finger to the change. You try to count to ten and are mildly upset.`, passives: [], cards: [] });

FS.part("lowerBody", "corvid", { name: "taloned legs", noun: "legs", species: "corvid", tags: ["corvid", "biped"], heightMod: -4,
      desc: `Your thighs are feathered like trousers, and your lower legs are thin, scaled, and bird-jointed, ending in three-toed talons that click on the floor and announce you everywhere.`,
      tf: `Your shins thin and scale over; your feet split into clicking, three-toed talons. Walking quietly is no longer a thing you do.`, passives: [], cards: [] });

FS.part("tail", "corvid", { name: "tail feathers", noun: "tail", species: "corvid", tags: ["corvid", "tailed"],
      desc: `A fan of long black tail feathers sweeps behind you, rattling when you turn too fast and lifting, unmistakably, when you are happy to see someone.`,
      tf: `A fan of stiff tail feathers pushes out above your tailbone. You fan them. They fan back. This is a thing you have now.`, passives: [], cards: [] });

FS.part("wings", "corvid", { name: "black wings", noun: "wings", species: "corvid", tags: ["corvid", "winged"],
      desc: `Broad black wings sweep from your shoulder blades, feathers glossy to the tips, and fan out whenever you're showing off. Spread, they will carry you light as a scrap of burnt paper over any rooftop.`,
      tf: `Your shoulder blades heave and sprout; black wings unfold, aching to be used, and immediately knock a lamp off a nearby table.`, passives: [], cards: ["Finisher"] });

FS.genitals("corvid", {
  m: ["corvid cloaca (male)", "cloaca", ["cock", "male", "corvid"], `Your feathered cloaca hides under the down of your belly; when you're aroused, a glossy, spiralled cock, [cockadj] and [girthadj], corkscrews out[if balls], followed by [ballcount] balls the size of [ballobj] that no feather can hide[/if].`],
  f: ["corvid cloaca (female)", "cloaca", ["pussy", "female", "corvid"], `Your feathered cloaca sits under your tail feathers, a warm, wet, dark pink opening [vdepth] and [vloose] that clenches around anything curious, and you have gotten extremely good at pretending you don't notice.`],
  cards: ["Wink"]
});

FS.species("corvid", {
  label: "corvid-morph",
  endow: {"cockLen":3.5,"vagDepth":4,"vagLoose":1},
  shape: {"girth":0.19,"ball":0.25,"flare":1,"flareName":""},
  tfPriority: ["wings","arms","head","covering","tail","lowerBody","horns","genitals"],
  form: { name: "Corvid-morph", species: "corvid", height: 172, build: "wiry",
            parts: { head: "corvid", covering: "corvid", arms: "corvid", lowerBody: "corvid", tail: "corvid", wings: "corvid" },
            desc: "Black-feathered and winged." },
  relieve: {
    cock: [
      "[x]You perch yourself somewhere out of the wind and trace your [cock], [cockadj] and [girthadj], with one careful [hand]; it jumps at the touch, oversensitive, and your breath stutters.[if balls] Your [balls] draw up tight.[/if][|]You tease yourself with a bird's curiosity, and it works.[/x]",
      "[x]You stroke, tickle and squeeze, quick and jittery, until the whole length of it twitches and you chirp.[if cock:corvid] It curves in your grip, and you click and tremble.[/if][if balls] Your [ballsadj] balls, the size of [ballobj], tighten against you.[/if][|]You take the edge off in a quick, jittery session.[/x]"
    ],
    pussy: [
      "[x]You slip your [hand] between your thighs and find your [pussy] sleek, warm, and very sensitive; it is [vloose] and [vdepth], and your whole body clicks and trembles as you rub slow circles.[|]You tease yourself with a bird's curiosity, and it works.[/x]",
      "[x]You spread yourself and rub, press, and probe until you find the spot that makes you jerk and chirp, your [covering:adj] [covering] ruffling out.[|]You take the edge off in a quick, jittery session.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound], a thin spatter, and a full body flutter.[|]You finish with a startled chirp.[/x]",
    climaxPussy: "[x]You cum with a [sound] and a full body flutter, slick all down your [hand].[|]You finish with a startled chirp.[/x]"
  }
});
