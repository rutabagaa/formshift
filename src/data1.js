// ======================================================================
// DATA  (content tables: edit these, not the engine)
//   Prose tags (see ENGINE > prose()):  [he] [him] [his] [hers] [himself] [He]
//   [name] [height] [build] [race]  part nouns: [face] [covering] [hands] [legs]
//   [tail] [wings] [sex] [chest] [ass]
//   numbers: [cocklen] [cockgirth] [flare] [balls] [cockadj] [ballsadj] [cup] [bustadj] [vdepth] [vloose] [assadj]
//   [if tag]..[else]..[/if]  (nestable, [if !tag] negates)   [x]explicit[|]soft[/x]
//   Conditions: derived tags (taur winged tailed passing mixed monstrous
//   supernatural cock pussy male female flat breasts small large corrupt
//   byLust byHp), species tags (rat demon stag corvid human), or slot:id.
// ======================================================================
const GAME_VERSION = "0.7.0";
const SAVE_VERSION = 8;
const SAVE_KEY = "formshift_save_v3";   // v0.5 reset: older saves are ignored on purpose; v0.6 migrates 6 -> 7
// v0.6: curses are conditions, not cards (old curse ids that no longer exist are dropped on load)
const SETTINGS_KEY = "formshift_settings_v1";

const PRONOUNS = {
  he:   { he: "he",   him: "him",  his: "his",   hers: "his",    himself: "himself" },
  she:  { he: "she",  him: "her",  his: "her",   hers: "hers",   himself: "herself" },
  they: { he: "they", him: "them", his: "their", hers: "theirs", himself: "themself" }
};

// Slots in fixed description / transformation-priority order.
const SLOTS = ["head", "covering", "arms", "lowerBody", "tail", "wings", "genitals"];
const SPECIES_LABEL = { human: "human", rat: "rat-morph", demon: "demon", stag: "stag", corvid: "corvid-morph", goblin: "goblin", bull: "minotaur", otter: "otter-morph", fennec: "fennec-morph" };

// ---------------------------------------------------------------- NUMERIC BODY (inches)
// c.body stores only the *driving* numbers: cockLen, vagDepth, vagLoose 1-5, breasts (cup rating 0-19), ass 1-10.
// Everything proportional is DERIVED from them (see engine1 girthOf/ballOf/flareOf/bandOf/waistOf/hipsOf), so growth and
// shrinkage always keep sane ratios. Species set the ratios (GENITAL_SHAPE); torso build and height set the band.
// Changing genital species shifts the numbers by the difference between the species baselines, so growth you earned survives a TF.
const ENDOW_BASE = {
  human:  { cockLen: 6,   vagDepth: 6,   vagLoose: 2 },
  rat:    { cockLen: 4.5, vagDepth: 4.5, vagLoose: 1 },
  demon:  { cockLen: 8,   vagDepth: 7,   vagLoose: 2 },
  stag:   { cockLen: 11,  vagDepth: 9,   vagLoose: 3 },
  corvid: { cockLen: 3.5, vagDepth: 4,   vagLoose: 1 },
  goblin: { cockLen: 5,   vagDepth: 5,   vagLoose: 2 },
  bull:   { cockLen: 12,  vagDepth: 9,   vagLoose: 3 },
  otter:  { cockLen: 6,   vagDepth: 5.5, vagLoose: 2 },
  fennec: { cockLen: 5,   vagDepth: 5,   vagLoose: 1 }
};
// girth = thickness ACROSS (diameter, CoC-style) as a fraction of length: a 6" human cock is about 1.4" thick;
// ball = diameter as a fraction of length; flare = extra thickness multiplier at a
// flared/knotted/ridged tip or base (1 = none, shown as a separate measurement when above 1)
const GENITAL_SHAPE = {
  human:  { girth: 0.24, ball: 0.28, flare: 1,    flareName: "" },
  rat:    { girth: 0.2,  ball: 0.26, flare: 1,    flareName: "" },
  demon:  { girth: 0.23, ball: 0.28, flare: 1.2,  flareName: "ridge" },
  stag:   { girth: 0.2,  ball: 0.24, flare: 1.4,  flareName: "flare" },
  corvid: { girth: 0.19, ball: 0.25, flare: 1,    flareName: "" },
  goblin: { girth: 0.25, ball: 0.3,  flare: 1,    flareName: "" },
  bull:   { girth: 0.22, ball: 0.3,  flare: 1,    flareName: "" },
  otter:  { girth: 0.2,  ball: 0.26, flare: 1,    flareName: "" },
  fennec: { girth: 0.21, ball: 0.27, flare: 1.4,  flareName: "knot" }
};
const BAND_BY_BUILD = { lean: 32, wiry: 30, soft: 36, stocky: 38 };   // chest band (inches) at 5'7"
const BREAST_START = { m: 0, f: 3 };            // cup rating at creation (demon women get +2)
const ENDOW_LIMITS = { cockLen: [1, 30], vagDepth: [3, 24], vagLoose: [1, 5], breasts: [0, 19], ass: [1, 10] };
const CUPS = ["flat", "A", "B", "C", "D", "DD", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "Z"];
const ENDOW_NAMES = { cockLen: "cock length", vagDepth: "depth", vagLoose: "looseness", breasts: "breast size", ass: "ass" };
const LOOSE_WORDS = ["", "tight", "snug", "accommodating", "roomy", "cavernous"];
const ADJ = {   // [threshold, word] ascending: the first row whose threshold exceeds the number wins
  cock: [[4, "dainty"], [6, "modest"], [8, "healthy"], [10, "generous"], [13, "impressive"], [18, "monstrous"], [99, "frankly structural"]],
  ball: [[1.3, "tiny"], [2, "neat"], [3, "heavy"], [4.5, "swollen"], [7, "ridiculous"], [99, "wheelbarrow-grade"]],
  bust: [[1, "non-existent"], [3, "small"], [5, "modest"], [7, "generous"], [10, "heavy"], [14, "enormous"], [99, "absurd"]],
  ass:  [[2, "slim"], [4, "tidy"], [6, "round"], [8, "generous"], [99, "enormous"]]
};

// ---------------------------------------------------------------- PARTS
// Each part: name, noun (used by [face] etc.), species (null = absent/neutral), tags, desc (prose template),
// passives [{id,text,mods,cond}], cards [], heightMod (cm), hpMod, tf (transformation beat).
// mods keys: energy, handSize, startBlock, openBlock, attackBonus, lustDealtPct, lustTakenPct, hpRegen, maxHp
const PARTS = {
  head: {
    human: { name: "human head", noun: "face", species: "human", tags: ["human"],
      desc: `Your face is human and unremarkable: [if female]fine-boned, with a mouth that has never once kept a secret[else]strong-browed, with a jaw that keeps a day's stubble and a stubborn dimple[/if], and eyes that track a room. Nobody would look twice at it.`,
      tf: `Your face rearranges itself with a wet, creaking ache and a rude little *pop*, until it's human again: flat, soft, and weirdly naked without the extra features.`,
      passives: [{ id: "cogent", text: "Cogent: +1 energy each turn while Corruption is under 20.", mods: { energy: 1 }, cond: { corrLt: 20 } }],
      cards: ["Analyze"] },
    elf: { name: "elf head", noun: "face", species: "human", tags: ["human", "elf"],
      desc: `Your face is fine-boned and angular, with long pointed ears that sit high on your skull and move a little when you're listening.`,
      tf: `Your ears draw out into long points and your face narrows. You are an elf again.`,
      passives: [{ id: "cogent", text: "Cogent: +1 energy each turn while Corruption is under 20.", mods: { energy: 1 }, cond: { corrLt: 20 } }],
      cards: ["Analyze"] },
    orc: { name: "orc head", noun: "face", species: "human", tags: ["human", "orc"],
      desc: `Your face is broad and heavy-browed, with a jutting jaw and two short lower tusks that rest against your upper lip.`,
      tf: `Your jaw pushes forward, your brow thickens, and two tusks grow up out of your lower teeth. You are an orc again.`,
      passives: [{ id: "tusks", text: "Tusked: your attacks deal +1 damage.", mods: { attackBonus: 1 } }],
      cards: [] },
    rat: { name: "rat muzzle", noun: "muzzle", species: "rat", tags: ["rat", "vermin"],
      desc: `A tapering rat's muzzle sits where your face used to be, whiskers twitching at every draught, nose wet and endlessly busy. Round, mobile ears swivel toward every drip in the plumbing, and behind your lips sit long yellow incisors that never stop growing and never stop itching to gnaw. You have, regrettably, started to enjoy chewing on things.`,
      tf: `Your nose stretches into a whiskered, twitchy muzzle with a moist *snnrrk*; your ears slide up your skull, and your front teeth lengthen until you have to gnaw something. Anything. The doorframe looks good.`,
      passives: [{ id: "nose", text: "Scavenger's Nose: heal 1 HP at the start of each of your turns.", mods: { hpRegen: 1 } }],
      cards: ["Quick Strike", "Wild Strike"] },
    demon: { name: "demon face", noun: "face", species: "demon", tags: ["demon", "horned"],
      desc: `A sleek feline face, sharp-chinned and a little smug, with slit-pupilled eyes that glow like furnace windows. Two backswept horns of dark bone curve from your brow, and your smile always shows a few more teeth than is polite, which you consider a feature.`,
      tf: `Heat pools behind your eyes. Your pupils slit, your canines sharpen, and two horns push up through your brow, hot as coals. You purr. You didn't mean to purr.`,
      passives: [{ id: "grace", text: "Infernal Grace: your lust attacks deal 20% more.", mods: { lustDealtPct: 20 } }],
      cards: ["Charm"] },
    stag: { name: "stag head", noun: "muzzle", species: "stag", tags: ["stag", "cervid", "horned"],
      desc: `A long, delicate deer's face looks back from every reflection: wide dark eyes, a damp black nose, big ears that flick independently of each other and betray everything you're thinking. Antlers branch above your brow like a bare winter tree, velvet-soft at the tines and extremely good at catching doorframes.`,
      tf: `Your face lengthens into a soft-nosed muzzle, your ears slide up and out, and a tender pressure on your brow blossoms into velvet-wrapped antlers. You immediately bump them on something.`,
      passives: [{ id: "antlers", text: "Antlered: your attacks deal +1 damage.", mods: { attackBonus: 1 } }],
      cards: ["Heavy Strike"] },
    corvid: { name: "corvid beak", noun: "beak", species: "corvid", tags: ["corvid", "avian"],
      desc: `A sharp black beak has taken over where your nose and mouth used to be, glossy as wet slate and very good at looking judgmental. Your eyes are small and bright and bead-like, and a crest of oil-dark feathers rises when you're excited, alarmed, or being complimented.`,
      tf: `Your lips harden and project into a glossy black beak with a series of rapid-fire *clicks*; your sight sharpens until you can count the rivets on a distant gantry and judge the person who installed them.`,
      passives: [{ id: "keen", text: "Keen-eyed: draw 1 extra card each turn.", mods: { handSize: 1 } }],
      cards: ["Light Strike"] }
  },
  covering: {
    human: { name: "bare skin", noun: "skin", species: "human", tags: ["human"],
      desc: `Smooth, hairless skin covers you from crown to heel, warm and unmarked, pale where clothes keep the sun off it and pink wherever you blush, which is a lot of places.`,
      tf: `Your fur recedes in prickling waves until only smooth, bare skin is left. Everything feels about forty percent more sensitive and one hundred percent more drafty.`, passives: [], cards: [] },
    orc: { name: "green skin", noun: "skin", species: "human", tags: ["human", "orc"],
      desc: `Thick green skin covers you from crown to heel, tough and a little rough, darker over your knuckles and shoulders and warm to the touch.`,
      tf: `Your skin darkens to green and thickens over your frame. You are an orc again.`, passives: [], cards: [] },
    rat: { name: "rat fur", noun: "fur", species: "rat", tags: ["rat", "furred"],
      desc: `Short, coarse grey-brown fur covers you from scalp to heel, paler and silkier on your belly and throat. It carries a damp, musky smell however often you scrub, and the smell has started to feel like yours.`,
      tf: `A coarse grey-brown fuzz erupts across your skin and thickens into short, greasy fur. You sniff your own shoulder. Honestly? Not bad.`,
      passives: [{ id: "gutter", text: "Gutter-hide: +1 block at the start of each turn.", mods: { startBlock: 1 } }], cards: [] },
    demon: { name: "ember fur", noun: "fur", species: "demon", tags: ["demon", "furred"],
      desc: `Short, plush fur the black of cold slag covers you, and along the ridges of your shoulders and flanks it glows a faint orange when your pulse is up, as if banked coals lived under your skin. You are, at all times, slightly warm to the touch, and people notice.`,
      tf: `Soot-black fur spreads over you, warm as a stove, and faint orange light pulses along your ribs every time you think a thought you'd rather not announce.`,
      passives: [{ id: "hot", text: "Hot-blooded: you take 15% more lust, but deal 10% more.", mods: { lustTakenPct: 15, lustDealtPct: 10 } }], cards: [] },
    stag: { name: "tawny hide", noun: "fur", species: "stag", tags: ["stag", "furred"],
      desc: `Thick tawny fur covers you, dappled with cream spots along your spine and flanks, plush at the throat and white at the belly. It is extremely pettable, and you have stopped pretending you mind.`,
      tf: `Tawny fur spills across your skin in a soft, spotted wave, thick as a winter coat. Somewhere, a stranger instantly wants to pet you.`,
      passives: [], cards: [] },
    corvid: { name: "black feathers", noun: "feathers", species: "corvid", tags: ["corvid", "feathered"],
      desc: `Close-lying black feathers cover you, glossy with a green-purple sheen under any light, and fade to soft grey down on your belly and thighs. They preen, ruffle, and give you away in a crowd.`,
      tf: `Your skin pimples and splits into quills, and black feathers fan out over you with an oily green shimmer. You ruffle them experimentally. It feels *amazing*.`,
      passives: [], cards: [] }
  },
  arms: {
    human: { name: "human arms", noun: "hands", species: "human", tags: ["human"],
      desc: `Your arms and hands are human: five fingers, short nails, and an opposable thumb that has always made you feel employable.`,
      tf: `Your arms narrow and your hands reshape into plain five-fingered ones. Opposable thumbs: welcome back.`, passives: [{ id: "practised", text: "Practised hands: your attacks deal +1 damage.", mods: { attackBonus: 1 } }], cards: [] },
    rat: { name: "rat paws", noun: "paws", species: "rat", tags: ["rat"],
      desc: `Your hands are quick, pink-palmed little paws, fingers long and dexterous, tipped with short dark claws that are great for picking locks and terrible for gloves.`,
      tf: `Your fingers lengthen, your palms go pink and pebbled, and little claws slide out of your fingertips with a satisfying *snick*.`, passives: [], cards: ["Feint"] },
    demon: { name: "clawed arms", noun: "claws", species: "demon", tags: ["demon"],
      desc: `Your forearms are corded and fur-backed, ending in long-fingered hands with black, retractable claws you can't help flexing when you're pleased, which is often when other people are about to be hurt.`,
      tf: `Your hands elongate into dark-furred, long-fingered claws; with a flick, black talons spring from the tips. You pose, for no reason, dramatically.`, passives: [], cards: ["Hard Strike", "Gamble"] },
    stag: { name: "slender arms", noun: "hands", species: "stag", tags: ["stag"],
      desc: `Your arms are slim and tawny, ending in graceful hands with blunt, hoof-hard nails and dark leathery palms that are strangely soft for something so hard-edged.`,
      tf: `Your arms slim and furred; your nails thicken and darken into blunt little hooves that click against everything you pick up.`, passives: [], cards: [] },
    corvid: { name: "feathered arms", noun: "hands", species: "corvid", tags: ["corvid"],
      desc: `Your arms are feathered to the wrist, with a ruffle of longer quills along the back of each forearm, and your hands are dry, scaled, and three-fingered, tipped with hooked black nails ideal for stealing things.`,
      tf: `Quills grow along your forearms; your hands dry and scale, losing a finger to the change. You try to count to ten and are mildly upset.`, passives: [], cards: [] }
  },
  lowerBody: {
    human: { name: "human legs", noun: "legs", species: "human", tags: ["human", "biped"], heightMod: 0,
      desc: `You stand on two sturdy human legs, plantigrade and unremarkable, which is more than can be said for what's between them.`,
      tf: `Your lower body shortens and settles onto two plain human legs with a tidy little *thunk*.`, passives: [{ id: "sure", text: "Sure-footed: +2 block at the start of each turn.", mods: { startBlock: 2 } }], cards: [] },
    rat: { name: "rat legs", noun: "legs", species: "rat", tags: ["rat", "biped", "nimble", "small"], heightMod: -20,
      desc: `You walk on digitigrade rat legs, a little hunched, thighs lean and springy, your feet long, bare-soled, and clawed. You always seem to be on your toes, about to bolt, or about to steal something.`,
      tf: `Your legs fold backward at the ankle, thin out, and stretch into the long, clawed feet of a rat. You drop six inches in height and gain, somehow, six inches of attitude.`,
      passives: [{ id: "skitter", text: "Skittering: start every combat with 4 block.", mods: { openBlock: 4 } }], cards: ["Sidestep"] },
    demon: { name: "demon legs", noun: "legs", species: "demon", tags: ["demon", "biped"], heightMod: 0,
      desc: `You walk on digitigrade, fur-covered legs that end in padded, clawed feet, with the silent, rolling gait of a cat that is absolutely about to do something to you.`,
      tf: `Your calves lengthen and your heels lift; fur and padded toes finish the change. Your walk turns into a strut without asking.`, passives: [], cards: ["Combo"] },
    stag: { name: "stag-taur body", noun: "legs", species: "stag", tags: ["stag", "taur", "hooved"], heightMod: 8,
      desc: `Below the waist you are not a biped at all: your human-shaped torso rises from the shoulders of a long, deep-chested stag's body with a barrel as broad as a cart, four slender, powerful legs ending in cloven hooves, and a lithe, muscled rump behind. Your hooves ring on stone, your weight makes boards complain, and you will never, ever fit in a rowboat.`,
      tf: `Your spine lengthens and your hips slide backward; with a wrenching, joyous heave you drop onto four legs and a deer's barrel, hooves clicking on the ground where your feet were. You take two experimental steps. Then you *gallop* two experimental steps.`,
      passives: [{ id: "fourfold", text: "Four-footed: +1 block at the start of each turn.", mods: { startBlock: 1 } }],
      cards: ["Press On", "Kick", "Charge", "Reckless Strike"] },
    corvid: { name: "taloned legs", noun: "legs", species: "corvid", tags: ["corvid", "biped"], heightMod: -4,
      desc: `Your thighs are feathered like trousers, and your lower legs are thin, scaled, and bird-jointed, ending in three-toed talons that click on the floor and announce you everywhere.`,
      tf: `Your shins thin and scale over; your feet split into clicking, three-toed talons. Walking quietly is no longer a thing you do.`, passives: [], cards: [] }
  },
  tail: {
    none: { name: "no tail", noun: "tail", species: null, tags: [], desc: ``, tf: `Your tail withdraws, shrinking until the last of it is gone. Your butt feels strangely underdressed.`, passives: [], cards: [] },
    rat: { name: "rat tail", noun: "tail", species: "rat", tags: ["rat", "tailed"],
      desc: `A long, naked, scaly rat's tail trails from the base of your spine, prehensile as a fifth finger and extremely prone to curling around things, including other people's ankles and, when unsupervised, other people's thighs.`,
      tf: `A tail pushes out at the base of your spine, scaled, bare, and eager to coil around the nearest thing. It finds your own leg. You pretend that didn't happen.`, passives: [], cards: [] },
    demon: { name: "spaded tail", noun: "tail", species: "demon", tags: ["demon", "tailed"],
      desc: `A long, whip-thin tail ending in a spade of dark leather swishes behind you, and it betrays your mood far more often than you'd like: up for interest, lashing for irritation, and curled in a very particular way for desire.`,
      tf: `A slender tail unfurls from your tailbone, ending in a smooth spade of dark leather that immediately starts pointing at things you want.`, passives: [], cards: [] },
    stag: { name: "short flag tail", noun: "tail", species: "stag", tags: ["stag", "tailed"],
      desc: `A short, white-edged tail flags above your rump, and flicks up when you are startled, curious, or interested, which means you are in no position to bluff at cards.`,
      tf: `A short, fluffy tail sprouts above your rump, white on its underside, and flicks up the instant you notice it.`, passives: [], cards: [] },
    corvid: { name: "tail feathers", noun: "tail", species: "corvid", tags: ["corvid", "tailed"],
      desc: `A fan of long black tail feathers sweeps behind you, rattling when you turn too fast and lifting, unmistakably, when you are happy to see someone.`,
      tf: `A fan of stiff tail feathers pushes out above your tailbone. You fan them. They fan back. This is a thing you have now.`, passives: [], cards: [] }
  },
  wings: {
    none: { name: "no wings", noun: "wings", species: null, tags: [], desc: ``, tf: `Your wings fold in on themselves and wither away, leaving two itchy spots you can't reach.`, passives: [], cards: [] },
    demon: { name: "leathern wings", noun: "wings", species: "demon", tags: ["demon", "winged"],
      desc: `Leathery, bat-fingered wings fold along your back, veined dark red and warm as a kettle. Spread, they cast a wide dark shape on the walls and lift you in short, heavy bursts that rattle windows and reputations.`,
      tf: `Your shoulder blades itch and then split; leathery, red-veined wings tear free and unfold with a wet *flap*, hot as a kettle.`,
      passives: [{ id: "mantle", text: "Mantle: +2 block at the start of each turn.", mods: { startBlock: 2 } }], cards: ["Guarded Strike"] },
    corvid: { name: "black wings", noun: "wings", species: "corvid", tags: ["corvid", "winged"],
      desc: `Broad black wings sweep from your shoulder blades, feathers glossy to the tips, and fan out whenever you're showing off. Spread, they will carry you light as a scrap of burnt paper over any rooftop.`,
      tf: `Your shoulder blades heave and sprout; black wings unfold, aching to be used, and immediately knock a lamp off a nearby table.`, passives: [], cards: ["Finisher"] }
  },
  torso: {
    lean:   { name: "lean build",   noun: "build", species: null, tags: [], hpMod: 0, desc: `Your build is lean and long-muscled, built for walking all day and being underestimated by anyone who doesn't.` },
    stocky: { name: "stocky build", noun: "build", species: null, tags: [], hpMod: 8, desc: `Your build is broad and stocky, with a thick neck, thick wrists, and a centre of gravity lower than most people's.` },
    soft:   { name: "soft build",   noun: "build", species: null, tags: [], hpMod: 2, desc: `Your build is soft and rounded, comfortable in the middle and gentle at the edges.` },
    wiry:   { name: "wiry build",   noun: "build", species: null, tags: [], hpMod: 3, desc: `Your build is wiry and tight, all tendon and sharp angles and a metabolism that treats dinner as a suggestion.` }
  },
  // chest ids follow the breast rating (flat 0 / modest 1-4 / full 5+); see syncChest()
  chest: {
    flat:   { name: "flat chest", noun: "chest", species: null, tags: ["flat"],
      desc: `Your chest is broad and flat, with small dark nipples [if furred]peeking out of the [covering][else]set in smooth [covering][/if] that tighten at the slightest breeze. It's a good chest. It just isn't a shelf.` },
    modest: { name: "modest breasts", noun: "chest", species: null, tags: ["breasts"],
      desc: `You carry a pair of [bustadj] [cup]-cup breasts, [if furred]hidden in a downy drift of [covering] around dark, sensitive nipples[else]topped with small, tight nipples[/if] that stiffen in any cold air and, frankly, most warm air too.` },
    full:   { name: "full breasts", noun: "chest", species: null, tags: ["breasts"],
      desc: `Your [bustadj] [cup]-cup breasts ride high and sway when you move, [if furred]the [covering] thinning to bare, flushing skin around big, swollen nipples[else]crowned with broad, dark nipples[/if] that tighten at a breath. They have their own weather system.` }
  },
  ass: {
    biped: { name: "ass", noun: "ass", species: null, tags: [],
      desc: `Behind you, your [assadj] ass is [if female]round and soft, a handful in anyone's grip and a topic of conversation in several taverns[else]firm and tight, a solid, spankable handful[/if].` },
    taur: { name: "taur rump", noun: "rump", species: null, tags: [],
      desc: `Behind your barrel, your rump is [assadj], broad and muscled, rounded by stag-haunch; your human hips are gone, replaced by a deer's sleek rear, and you carry it with the unselfconscious pride of an animal that has never needed a chair.` }
  },
  genitals: {}
};

// ---- v0.7 species (placeholder prose: short and plain). Enemies use exactly the same part model as the player.
// goblin (small, green), bull (the minotaur), otter, fennec. Each also exists as a form, so a TF or a body swap can copy them.
(function () {
  const P = (slot, id, def) => { PARTS[slot][id] = Object.assign({ passives: [], cards: [] }, def); };
  P("head", "goblin", { name: "goblin head", noun: "face", species: "goblin", tags: ["goblin"], cards: ["Wild Strike"],
    desc: `Your face is small and sharp, with a long nose, big pointed ears and yellow eyes that never stop looking for something to steal.`,
    tf: `Your ears stretch out into big points and your nose lengthens. You have a goblin's face.` });
  P("covering", "goblin", { name: "green hide", noun: "skin", species: "goblin", tags: ["goblin"],
    desc: `Your skin is green and a little rough, darker over your knuckles and the tips of your ears.`,
    tf: `Your skin darkens to a rough green.` });
  P("arms", "goblin", { name: "goblin arms", noun: "hands", species: "goblin", tags: ["goblin"], cards: ["Quick Strike"],
    desc: `Your arms are thin and strong, with long fingers and sharp little nails.`,
    tf: `Your arms thin out and your fingers lengthen into a goblin's quick hands.` });
  P("lowerBody", "goblin", { name: "goblin legs", noun: "legs", species: "goblin", tags: ["goblin", "biped"], heightMod: -20,
    desc: `You stand on short, strong legs with wide flat feet.`,
    tf: `Your legs shorten and your feet go wide and flat. You lose a lot of height.`,
    passives: [{ id: "scurry", text: "Scurrying: start every combat with 2 block.", mods: { openBlock: 2 } }] });
  P("head", "bull", { name: "bull head", noun: "muzzle", species: "bull", tags: ["bull", "horned"], cards: ["Heavy Strike"],
    desc: `Your head is a bull's: a broad wet muzzle, a ring of dark skin around the nostrils, and two thick curved horns above your eyes.`,
    tf: `Your face pushes out into a bull's muzzle and two thick horns grow from your brow.`,
    passives: [{ id: "horns", text: "Horned: your attacks deal +1 damage.", mods: { attackBonus: 1 } }] });
  P("covering", "bull", { name: "bull hide", noun: "fur", species: "bull", tags: ["bull", "furred"],
    desc: `Short, coarse brown hide covers you, thick over the shoulders and neck.`,
    tf: `Coarse brown hide spreads over your skin.` });
  P("arms", "bull", { name: "heavy arms", noun: "hands", species: "bull", tags: ["bull"], cards: ["Hard Strike"],
    desc: `Your arms are thick and corded, ending in big hands with blunt nails.`,
    tf: `Your arms thicken and your hands go broad and blunt.` });
  P("lowerBody", "bull", { name: "bull legs", noun: "legs", species: "bull", tags: ["bull", "hooved", "biped"], heightMod: 20,
    desc: `You stand on thick legs that bend backward at the ankle and end in cloven hooves.`,
    tf: `Your legs thicken, your ankles lift, and your feet harden into cloven hooves. You gain height.`,
    passives: [{ id: "hoofed", text: "Hooved: +1 block at the start of each turn.", mods: { startBlock: 1 } }] });
  P("tail", "bull", { name: "bull tail", noun: "tail", species: "bull", tags: ["bull", "tailed"],
    desc: `A ropy tail with a tuft of black hair on the end swishes behind you.`,
    tf: `A ropy tail with a tuft at the end pushes out above your rump.` });
  P("head", "otter", { name: "otter head", noun: "muzzle", species: "otter", tags: ["otter"],
    desc: `Your face is a round, whiskered otter's face, with small round ears and bright dark eyes.`,
    tf: `Your face rounds out into a whiskered otter's muzzle.` });
  P("covering", "otter", { name: "wet fur", noun: "fur", species: "otter", tags: ["otter", "furred"],
    desc: `Dense brown fur covers you, always a little damp and smelling of salt.`,
    tf: `Dense brown fur grows in, already damp.` });
  P("arms", "otter", { name: "otter paws", noun: "paws", species: "otter", tags: ["otter"], cards: ["Feint"],
    desc: `Your hands are webbed paws with short claws and tough dark pads.`,
    tf: `Your hands web between the fingers and your palms go to dark pads.` });
  P("lowerBody", "otter", { name: "otter legs", noun: "legs", species: "otter", tags: ["otter", "biped"], heightMod: -8,
    desc: `You stand on short, strong legs with webbed feet.`,
    tf: `Your legs shorten and your feet web.`,
    passives: [{ id: "slippery", text: "Slippery: start every combat with 2 block.", mods: { openBlock: 2 } }] });
  P("tail", "otter", { name: "otter tail", noun: "tail", species: "otter", tags: ["otter", "tailed"],
    desc: `A thick, muscular tail, flat underneath, trails behind you.`,
    tf: `A thick, muscular tail grows out above your rump.` });
  P("head", "fennec", { name: "fennec head", noun: "muzzle", species: "fennec", tags: ["fennec", "furred"],
    desc: `Your face is a small fox's face with huge ears that turn toward every sound.`,
    tf: `Your face narrows into a small fox's muzzle and your ears grow huge.` });
  P("covering", "fennec", { name: "sand fur", noun: "fur", species: "fennec", tags: ["fennec", "furred"],
    desc: `Pale sand-coloured fur covers you, soft and thick.`,
    tf: `Soft, pale sand-coloured fur grows in.` });
  P("arms", "fennec", { name: "fennec paws", noun: "paws", species: "fennec", tags: ["fennec"], cards: ["Quick Strike"],
    desc: `Your hands are small padded paws with neat black claws.`,
    tf: `Your hands shrink into small padded paws.` });
  P("lowerBody", "fennec", { name: "fennec legs", noun: "legs", species: "fennec", tags: ["fennec", "biped"], heightMod: -10,
    desc: `You stand on light legs that bend backward at the ankle, with padded feet.`,
    tf: `Your legs go light and your feet pad out.`,
    passives: [{ id: "fleet", text: "Fleet: +1 block at the start of each turn.", mods: { startBlock: 1 } }] });
  P("tail", "fennec", { name: "fennec tail", noun: "tail", species: "fennec", tags: ["fennec", "tailed"],
    desc: `A bushy tail with a dark tip swings behind you.`,
    tf: `A bushy, dark-tipped tail grows out above your rump.` });
})();

// Genital parts are generated per species x sex. Adult prose, played for fun. Numbers come from c.body.
(function () {
  const G = {
    human_m: ["human cock", "cock", ["cock", "male", "human"], `Between your legs swings a [cockadj] human cock, [cocklen] inches long and [cockgirth] inches thick, uncut, veiny, and a bit of a show-off, with a head that peeks out of its hood whenever it catches a thought it likes. Underneath hang a pair of [ballsadj] [balls]-inch balls in a tight, wrinkly sack that has absolutely no sense of discretion.`],
    human_f: ["human pussy", "pussy", ["pussy", "female", "human"], `Between your thighs sits a human pussy, soft-lipped and [if furred]nested in a neat patch of [covering][else]neatly trimmed[/if], a wet pink cleft that runs [vdepth] inches deep and feels [vloose] around anything you invite in. Your clit pokes out the instant anyone so much as looks at it, and it has opinions about being looked at.`],
    rat_m:   ["rat cock", "cock", ["cock", "male", "rat"], `A slim, pink, ridged rat-cock slides out of its furry sheath when you're excited: [cocklen] inches of squirmy enthusiasm, [cockgirth] inches thick, glistening with a musky, clinging slick that makes everything it touches smell like you. Two [ballsadj] [balls]-inch balls ride behind it, twitchy and never, ever bored.`],
    rat_f:   ["rat pussy", "pussy", ["pussy", "female", "rat"], `Your pussy is a small, pink slit under a plume of grey fur, always a little damp, with [vdepth] inches of [vloose], eager channel behind it. It smells like you whether you like it or not, and the clit above is as sensitive as a whisker.`],
    demon_m: ["barbed demon cock", "cock", ["cock", "male", "demon"], `Your demon cock is a hot, tapered, deep-red [cockadj] [cocklen]-incher, [cockgirth] inches thick and finely barbed along the shaft for maximum regret in your partners. It lives in a plush black sheath, leaks warm, faintly glowing precum when you're flustered, and your [balls]-inch balls light up orange when you're really enjoying yourself.`],
    demon_f: ["demon pussy", "pussy", ["pussy", "female", "demon"], `Your demon pussy is a hot, plush, orange-lit cleft between dark-furred thighs, [vdepth] inches of velvety, [vloose] furnace that squeezes in slow pulses when you're watched. The clit above is bright and swollen and absolutely unashamed.`],
    stag_m:  ["stag cock", "cock", ["cock", "male", "stag"], `Your stag-cock slides out of its sheath when you're worked up: [cocklen] inches long and [cockgirth] thick, tapered, [cockadj], and flaring to [flare] inches across at the tip. Behind it hangs a heavy pair of [balls]-inch balls.`],
    stag_f:  ["doe pussy", "pussy", ["pussy", "female", "stag"], `Your doe's pussy is a plush, dark-lipped cleft with a clit that peeks out when you're excited, [vdepth] inches deep and [vloose], and it gives off a scent that makes the local stags lift their heads and begin making questionable decisions.`],
    corvid_m:["corvid cloaca (male)", "cloaca", ["cock", "male", "corvid"], `Your feathered cloaca hides under the down of your belly; when you're aroused, a short, glossy, spiralled cock [cocklen] inches long and [cockgirth] thick corkscrews out, followed by two [balls]-inch swellings no feather can hide.`],
    corvid_f:["corvid cloaca (female)", "cloaca", ["pussy", "female", "corvid"], `Your feathered cloaca sits under your tail feathers, a warm, wet, dark pink opening [vdepth] inches deep and [vloose] that clenches around anything curious, and you have gotten extremely good at pretending you don't notice.`],
    goblin_m: ["goblin cock", "cock", ["cock", "male", "goblin"], `You have a stubby green goblin cock, [cocklen] inches long and [cockgirth] inches thick, with a heavy pair of [balls]-inch balls under it.`],
    goblin_f: ["goblin pussy", "pussy", ["pussy", "female", "goblin"], `Your goblin pussy is green-lipped and always damp, [vdepth] inches deep and [vloose], and it wants attention all the time.`],
    bull_m:   ["bull cock", "cock", ["cock", "male", "bull"], `Your bull cock is [cocklen] inches long and [cockgirth] inches thick, over a heavy sack of [balls]-inch balls. It is always a little wet at the tip.`],
    bull_f:   ["cow pussy", "pussy", ["pussy", "female", "bull"], `Your cow pussy is dark-lipped and deep, [vdepth] inches and [vloose], and it smells strongly of you.`],
    otter_m:  ["otter cock", "cock", ["cock", "male", "otter"], `Your otter cock slides out of its furry sheath when you are excited: [cocklen] inches long and [cockgirth] inches thick, with [balls]-inch balls under it.`],
    otter_f:  ["otter pussy", "pussy", ["pussy", "female", "otter"], `Your otter pussy is a damp slit in dark fur, [vdepth] inches deep and [vloose].`],
    fennec_m: ["fennec cock", "cock", ["cock", "male", "fennec"], `Your fennec cock slides out of its sheath when you are worked up: [cocklen] inches long and [cockgirth] inches thick, swelling to [flare] inches across at the knot.`],
    fennec_f: ["fennec pussy", "pussy", ["pussy", "female", "fennec"], `Your fennec pussy is a small, neat slit in pale fur, [vdepth] inches deep and [vloose].`]
  };
  Object.keys(G).forEach(id => {
    const [name, noun, tags, desc] = G[id];
    const sp = id.split("_")[0];
    PARTS.genitals[id] = {
      name, noun, species: sp, tags, desc,
      tf: `Between your legs, a deep, warm, ticklish shift rolls through you as your sex remakes itself into a ${name}. You peek. It's a *really* good one.`,
      passives: sp === "demon" ? [{ id: "sensitive", text: "Hypersensitive: you take 20% more lust.", mods: { lustTakenPct: 20 } }] : [],
      cards: { rat: ["Tempt"], demon: ["Full Tease"], stag: ["Show Off"], corvid: ["Wink"], human: [], goblin: ["Wink"], bull: ["Show Off"], otter: ["Charm"], fennec: ["Wink"] }[sp]
    };
  });
})();
const TAUR_GENITAL_NOTE = `[if taur] On your taur frame it sits low and to the rear, slung beneath your barrel between your hind legs, which makes certain positions a logistics problem.[/if]`;

// ---------------------------------------------------------------- FORMS (presets of parts)
const FORMS = {
  human:  { name: "Human",        species: "human",  height: 176, torso: "lean",
            parts: { head: "human", covering: "human", arms: "human", lowerBody: "human", tail: "none", wings: "none" },
            desc: "Baseline human. The default body." },
  rat:    { name: "Rat-morph", species: "rat",  height: 168, torso: "wiry",
            parts: { head: "rat", covering: "rat", arms: "rat", lowerBody: "rat", tail: "rat", wings: "none" },
            desc: "Small, quick and musky." },
  demon:  { name: "Demon",        species: "demon",  height: 182, torso: "lean",
            parts: { head: "demon", covering: "demon", arms: "demon", lowerBody: "demon", tail: "demon", wings: "demon" },
            desc: "Horned, winged and warm to the touch." },
  stag:   { name: "Stag-taur",    species: "stag",   height: 170, torso: "stocky",
            parts: { head: "stag", covering: "stag", arms: "stag", lowerBody: "stag", tail: "stag", wings: "none" },
            desc: "Four-legged, antlered, and far too much animal for a human boat." },
  corvid: { name: "Corvid-morph", species: "corvid", height: 172, torso: "wiry",
            parts: { head: "corvid", covering: "corvid", arms: "corvid", lowerBody: "corvid", tail: "corvid", wings: "corvid" },
            desc: "Black-feathered and winged." },
  goblin: { name: "Goblin", species: "goblin", height: 144, torso: "wiry",
            parts: { head: "goblin", covering: "goblin", arms: "goblin", lowerBody: "goblin", tail: "none", wings: "none" },
            desc: "Small, green and pushy." },
  bull:   { name: "Minotaur", species: "bull", height: 195, torso: "stocky",
            parts: { head: "bull", covering: "bull", arms: "bull", lowerBody: "bull", tail: "bull", wings: "none" },
            desc: "Huge, horned and rutting." },
  otter:  { name: "Otter-morph", species: "otter", height: 168, torso: "soft",
            parts: { head: "otter", covering: "otter", arms: "otter", lowerBody: "otter", tail: "otter", wings: "none" },
            desc: "Sleek, wet and salty." },
  fennec: { name: "Fennec-morph", species: "fennec", height: 158, torso: "lean",
            parts: { head: "fennec", covering: "fennec", arms: "fennec", lowerBody: "fennec", tail: "fennec", wings: "none" },
            desc: "Small, quick and big-eared." }
};
// ---------------------------------------------------------------- ORIGINS (soft defaults: just a starting body and stat lean; every part can be transformed away)
const ORIGINS = {
  human: { label: "human", art: "a human", height: 176, torso: "lean",   head: "human", covering: "human", stats: { might: 3, grace: 3, wit: 3, will: 3, charm: 3, luck: 4 } },
  elf:   { label: "elf",   art: "an elf",   height: 180, torso: "lean",   head: "elf",   covering: "human", stats: { might: 2, grace: 3, wit: 5, will: 5, charm: 3, luck: 3 } },
  orc:   { label: "orc",   art: "an orc",   height: 192, torso: "stocky", head: "orc",   covering: "orc",   stats: { might: 5, grace: 4, wit: 2, will: 3, charm: 3, luck: 3 } }
};
// ---------------------------------------------------------------- OVERWORLD STATS (names are placeholders; see docs/LORE.md section 10)
const STATS = ["might", "grace", "wit", "will", "charm", "luck"];
const STAT_NAMES = { might: "Might", grace: "Grace", wit: "Wit", will: "Will", charm: "Charm", luck: "Luck" };
const STAT_USE = { might: "force, lifting, intimidation", grace: "climbing, sneaking, balance", wit: "reading, spotting tells, haggling", will: "resisting pushes and deals", charm: "persuasion, seduction, bargaining", luck: "chance events" };
const STAT_MAX = 10;
const ORIENTATIONS = { men: "men", women: "women", both: "men and women", neither: "nobody in particular" };
// ---------------------------------------------------------------- TIME (the clock only moves forward and never penalises you)
const START_HOUR = 8;            // day 1 begins at 08:00
const TOD = [["night", 0, 5], ["morning", 5, 12], ["afternoon", 12, 18], ["evening", 18, 22], ["night", 22, 24]];
const START_DATE = { month: 2, day: 4 };   // 4 March; placeholder calendar (real month names)
const MONTHS = [["January", 31], ["February", 28], ["March", 31], ["April", 30], ["May", 31], ["June", 30], ["July", 31], ["August", 31], ["September", 30], ["October", 31], ["November", 30], ["December", 31]];
// ---------------------------------------------------------------- LIBIDO (CoC-style)
// Libido (0-100, 20 is the neutral start) sets a floor under Lust (rest and relief cannot take you below it) and raises the lust you take.
const LIBIDO_BASE = 20;
const libidoFloor = l => Math.floor(Math.max(0, (l == null ? LIBIDO_BASE : l) - LIBIDO_BASE) / 2);
const libidoMult = l => 1 + Math.max(0, (l == null ? LIBIDO_BASE : l) - LIBIDO_BASE) / 200;
const OVERWRITE_CORR = 80;       // Corruption at or above this overwrites the original record (permanent)
const ORIENT_MULT = 0.2;         // attracted: lust dealt and taken x1.2; not attracted: x0.8
// transformation priority (which slot changes first when partially transformed toward a form)
const TF_PRIORITY = { stag: ["lowerBody", "head", "covering", "tail", "arms", "genitals"], rat: ["tail", "head", "covering", "arms", "lowerBody", "genitals"],
  demon: ["wings", "head", "tail", "covering", "arms", "lowerBody", "genitals"], corvid: ["wings", "arms", "head", "covering", "tail", "lowerBody", "genitals"], human: ["head", "covering", "arms", "lowerBody", "tail", "wings", "genitals"],
  goblin: ["head", "covering", "arms", "lowerBody", "tail", "wings", "genitals"], bull: ["lowerBody", "head", "tail", "covering", "arms", "wings", "genitals"],
  otter: ["tail", "head", "covering", "arms", "lowerBody", "wings", "genitals"], fennec: ["tail", "head", "covering", "arms", "lowerBody", "wings", "genitals"] };
