// ======================================================================
// DATA  (content tables: edit these, not the engine)
//   Prose tags (see ENGINE > prose()):  [he] [him] [his] [hers] [himself] [He]
//   [name] [height] [build] [race]  part nouns: [face] [covering] [hands] [legs]
//   [tail] [wings] [sex] [chest] [ass]
//   [if tag]..[else]..[/if]  (nestable, [if !tag] negates)   [x]explicit[|]soft[/x]
//   Conditions: derived tags (taur winged tailed passing mixed monstrous
//   supernatural cock pussy male female flat breasts small large corrupt
//   byLust byHp), species tags (rat demon stag corvid human), or slot:id.
// ======================================================================
const GAME_VERSION = "0.2.0";
const SAVE_VERSION = 3;
const SAVE_KEY = "formshift_save_v2";
const SETTINGS_KEY = "formshift_settings_v1";

const PRONOUNS = {
  he:   { he: "he",   him: "him",  his: "his",   hers: "his",    himself: "himself" },
  she:  { he: "she",  him: "her",  his: "her",   hers: "hers",   himself: "herself" },
  they: { he: "they", him: "them", his: "their", hers: "theirs", himself: "themself" }
};

// Slots in fixed description / transformation-priority order.
const SLOTS = ["head", "covering", "arms", "lowerBody", "tail", "wings", "genitals"];
const SPECIES_LABEL = { human: "human", rat: "rat-morph", demon: "hellcat", stag: "stag", corvid: "corvid-morph" };

// ---------------------------------------------------------------- PARTS
// Each part: name, noun (used by [face] etc.), species (null = absent/neutral),
// tags, desc (prose template), passives [{id,text,mods,cond}], cards [], heightMod, hpMod, tf (transformation beat).
// mods keys: energy, handSize, startBlock, openBlock, attackBonus, lustDealtPct, lustTakenPct, hpRegen, maxHp
const PARTS = {
  head: {
    human: { name: "human head", noun: "face", species: "human", tags: ["human"],
      desc: `Your face is human and unremarkable: [if female]fine-boned, with a mouth that never quite keeps your secrets[else]strong-browed, with a jaw that keeps a day's stubble[/if], and eyes that track a room like a ledger. Nothing about it would catch a Constable's eye.`,
      tf: `Your face rearranges itself with a wet, creaking ache until it is human again: flat, soft, and strangely naked.`,
      passives: [{ id: "cogent", text: "Cogent: +1 energy each turn while Corruption is under 20.", mods: { energy: 1 }, cond: { corrLt: 20 } }],
      cards: ["Analyze"] },
    rat: { name: "rat muzzle", noun: "muzzle", species: "rat", tags: ["rat", "vermin"],
      desc: `A tapering rat's muzzle has replaced your face, whiskers twitching at every draught, nose wet and endlessly busy. Round, mobile ears sit high on your skull and swivel toward the sound of dripping water. Behind your lips, long yellow incisors never stop growing and never stop itching to gnaw.`,
      tf: `Your nose and jaw push forward into a damp, whiskered muzzle; your ears creep up your skull and your front teeth lengthen until you have to gnaw something.`,
      passives: [{ id: "nose", text: "Scavenger's Nose: heal 1 HP at the start of each of your turns.", mods: { hpRegen: 1 } }],
      cards: ["Gnaw"] },
    demon: { name: "hellcat face", noun: "face", species: "demon", tags: ["demon", "horned"],
      desc: `A sleek feline face, sharp-chinned and handsome, with slit-pupilled eyes that glow like furnace windows. Two backswept horns of dull, brass-veined bone curve from your brow, and your smile always shows a few more teeth than is polite.`,
      tf: `Heat pools behind your eyes. Your pupils slit, your canines sharpen, and two horns push up through your brow, hot and veined with something like brass.`,
      passives: [{ id: "grace", text: "Infernal Grace: your lust attacks deal 20% more.", mods: { lustDealtPct: 20 } }],
      cards: ["Purr"] },
    stag: { name: "stag head", noun: "muzzle", species: "stag", tags: ["stag", "cervid", "horned"],
      desc: `A long, delicate deer's face looks back from every reflection: wide dark eyes, a damp black nose, big ears that flick independently of one another. Antlers branch above your brow like a bare winter tree, velvet-soft at the tines.`,
      tf: `Your face lengthens into a soft-nosed muzzle, your ears slide upward and out, and a tender pressure on your brow blossoms into velvet-wrapped antlers.`,
      passives: [{ id: "antlers", text: "Antlered: your attacks deal +1 damage.", mods: { attackBonus: 1 } }],
      cards: ["Gore"] },
    corvid: { name: "corvid beak", noun: "beak", species: "corvid", tags: ["corvid", "avian"],
      desc: `A sharp black beak has grown where your nose and mouth used to be, glossy as wet slate. Your eyes are small and bright and bead-like, and a crest of oil-dark feathers rises when you are excited or alarmed.`,
      tf: `Your lips harden and project into a glossy black beak; your sight sharpens until you can count rivets on a distant gantry.`,
      passives: [{ id: "keen", text: "Keen-eyed: draw 1 extra card each turn.", mods: { handSize: 1 } }],
      cards: ["Peck"] }
  },
  covering: {
    human: { name: "bare skin", noun: "skin", species: "human", tags: ["human"],
      desc: `Smooth, hairless skin covers you from crown to heel, warm and unmarked, pale where the Ward's smog keeps the sun off it.`,
      tf: `Your fur recedes in prickling waves until only smooth, bare skin is left.`, passives: [], cards: [] },
    rat: { name: "rat fur", noun: "fur", species: "rat", tags: ["rat", "furred"],
      desc: `Short, coarse grey-brown fur covers you from scalp to heel, paler and finer on your belly and throat. It carries the sump's smell however often you scrub.`,
      tf: `A coarse grey-brown fuzz erupts across your skin and thickens into short, greasy fur.`,
      passives: [{ id: "gutter", text: "Gutter-hide: +1 block at the start of each turn.", mods: { startBlock: 1 } }], cards: [] },
    demon: { name: "ember fur", noun: "fur", species: "demon", tags: ["demon", "furred"],
      desc: `Short, plush fur the black of cold slag covers you, and along the ridges of your shoulders and flanks it glows faint orange when your pulse is up, as if banked coals lived under your skin.`,
      tf: `Soot-black fur spreads over you, warm as a stove, and faint orange light pulses along your ribs.`,
      passives: [{ id: "hot", text: "Hot-blooded: you take 15% more lust, but deal 10% more.", mods: { lustTakenPct: 15, lustDealtPct: 10 } }], cards: [] },
    stag: { name: "tawny hide", noun: "fur", species: "stag", tags: ["stag", "furred"],
      desc: `Thick tawny fur covers you, dappled with cream spots along your spine and flanks, plush at the throat and white at the belly.`,
      tf: `Tawny fur spills across your skin, dappled with cream along your spine and thick as a winter coat.`,
      passives: [{ id: "thick", text: "Thick hide: +1 block at the start of each turn.", mods: { startBlock: 1 } }], cards: [] },
    corvid: { name: "black feathers", noun: "feathers", species: "corvid", tags: ["corvid", "feathered"],
      desc: `Close-lying black feathers cover you, glossy with a green-purple sheen under light. They go down to a soft grey down against your bare belly and thighs.`,
      tf: `Your skin pimples and splits into quills, and black feathers fan out over you with an oily green shimmer.`,
      passives: [], cards: [] }
  },
  arms: {
    human: { name: "human arms", noun: "hands", species: "human", tags: ["human"],
      desc: `Your arms and hands are human: five fingers, short nails, and an opposable thumb that has always made you feel employable.`,
      tf: `Your arms narrow and your hands reshape into plain five-fingered human ones.`, passives: [], cards: [] },
    rat: { name: "rat paws", noun: "paws", species: "rat", tags: ["rat"],
      desc: `Your hands are quick, pink-palmed little paws, fingers long and dexterous, tipped with short dark claws that are good for picking locks and bad for gloves.`,
      tf: `Your fingers lengthen, your palms go pink and pebbled, and small claws slide out of your fingertips.`, passives: [], cards: ["Dirty Trick"] },
    demon: { name: "clawed arms", noun: "claws", species: "demon", tags: ["demon"],
      desc: `Your forearms are corded and fur-backed, ending in long-fingered hands with black, retractable claws that you cannot help flexing when you are pleased.`,
      tf: `Your hands elongate into dark-furred, long-fingered claws; with a flick, black talons spring from the tips.`, passives: [], cards: ["Rake"] },
    stag: { name: "slender arms", noun: "hands", species: "stag", tags: ["stag"],
      desc: `Your arms are slim and tawny, ending in graceful hands with blunt, hoof-hard nails and dark, leathery palms.`,
      tf: `Your arms slim and furred; your nails thicken and darken into blunt little hooves.`, passives: [], cards: [] },
    corvid: { name: "feathered arms", noun: "hands", species: "corvid", tags: ["corvid"],
      desc: `Your arms are feathered to the wrist, with a ruffle of longer quills along the back of each forearm, and your hands are dry, scaled, and three-fingered, tipped with hooked black nails.`,
      tf: `Quills grow along your forearms; your hands dry and scale, losing a finger to the change.`, passives: [], cards: [] }
  },
  lowerBody: {
    human: { name: "human legs", noun: "legs", species: "human", tags: ["human", "biped"], heightMod: 0,
      desc: `You stand on two sturdy human legs, plantigrade and unremarkable.`,
      tf: `Your lower body shortens and settles onto two plain human legs.`, passives: [], cards: [] },
    rat: { name: "rat legs", noun: "legs", species: "rat", tags: ["rat", "biped", "nimble", "small"], heightMod: -20,
      desc: `You walk on digitigrade rat legs, a little hunched, thighs lean and springy and your feet long, bare-soled, and clawed. You always seem to be on your toes, about to bolt.`,
      tf: `Your legs fold backward at the ankle, thin out, and stretch into the long, clawed feet of a rat.`,
      passives: [{ id: "skitter", text: "Skittering: start every combat with 4 block.", mods: { openBlock: 4 } }], cards: ["Skitter"] },
    demon: { name: "hellcat legs", noun: "legs", species: "demon", tags: ["demon", "biped"], heightMod: 0,
      desc: `You walk on digitigrade, fur-covered legs that end in padded, clawed feet, with the silent, rolling gait of a stalking cat.`,
      tf: `Your calves lengthen and your heels lift; fur and padded toes finish the change.`, passives: [], cards: ["Pounce"] },
    stag: { name: "stag-taur body", noun: "legs", species: "stag", tags: ["stag", "taur", "hooved"], heightMod: 8,
      desc: `Below the waist you are not a biped at all: your human-shaped torso rises from the shoulders of a long, deep-chested stag's body, with a barrel as broad as a cart, four slender, powerful legs ending in cloven hooves, and a lithe, muscled rump behind. Your hooves ring on stone and your weight makes boards complain.`,
      tf: `Your spine lengthens and your hips slide backward; with a wrenching, joyous heave you drop onto four legs and a deer's barrel, hooves clicking on the ground where your feet were.`,
      passives: [{ id: "fourfold", text: "Four-footed: +2 block at the start of each turn.", mods: { startBlock: 2 } }],
      cards: ["Trample", "Hoof Kick", "Charge"] },
    corvid: { name: "taloned legs", noun: "legs", species: "corvid", tags: ["corvid", "biped"], heightMod: -4,
      desc: `Your thighs are feathered like trousers, and your lower legs are thin, scaled, and bird-jointed, ending in three-toed talons that click on the floor.`,
      tf: `Your shins thin and scale over; your feet split into clicking, three-toed talons.`, passives: [], cards: [] }
  },
  tail: {
    none: { name: "no tail", noun: "tail", species: null, tags: [], desc: ``, tf: `Your tail withdraws, shrinking until the last of it is gone.`, passives: [], cards: [] },
    rat: { name: "rat tail", noun: "tail", species: "rat", tags: ["rat", "tailed"],
      desc: `A long, naked, scaly rat's tail trails from the base of your spine, as prehensile as a fifth finger and very much given to curling around things.`,
      tf: `A tail pushes out at the base of your spine, scaled, bare, and eager to coil.`, passives: [], cards: [] },
    demon: { name: "spaded tail", noun: "tail", species: "demon", tags: ["demon", "tailed"],
      desc: `A long, whip-thin tail ending in a spade of dark leather swishes behind you, and it betrays your mood far more often than you'd like.`,
      tf: `A slender tail unfurls from your tailbone, ending in a smooth spade of dark leather.`, passives: [], cards: [] },
    stag: { name: "short flag tail", noun: "tail", species: "stag", tags: ["stag", "tailed"],
      desc: `A short, white-edged tail flags above your rump, and flicks up when you are startled or aroused.`,
      tf: `A short, fluffy tail sprouts above your rump, white on its underside.`, passives: [], cards: [] },
    corvid: { name: "tail feathers", noun: "tail", species: "corvid", tags: ["corvid", "tailed"],
      desc: `A fan of long black tail feathers sweeps behind you, rattling when you turn too fast.`,
      tf: `A fan of stiff tail feathers pushes out above your tailbone.`, passives: [], cards: [] }
  },
  wings: {
    none: { name: "no wings", noun: "wings", species: null, tags: [], desc: ``, tf: `Your wings fold in on themselves and wither away.`, passives: [], cards: [] },
    demon: { name: "leathern wings", noun: "wings", species: "demon", tags: ["demon", "winged"],
      desc: `Leathery, bat-fingered wings fold along your back, veined like old brass and warm as a kettle. Spread, they cast a wide dark shape across the walls and lift you in short, heavy bursts.`,
      tf: `Your shoulder blades itch and then split; leathery, brass-veined wings tear free and unfold.`,
      passives: [{ id: "mantle", text: "Mantle: +2 block at the start of each turn.", mods: { startBlock: 2 } }], cards: ["Wingbeat"] },
    corvid: { name: "black wings", noun: "wings", species: "corvid", tags: ["corvid", "winged"],
      desc: `Broad black wings sweep from your shoulder blades, feathers glossy to the tips. Spread, they will carry you light as a scrap of burnt paper over a rooftop.`,
      tf: `Your shoulder blades heave and sprout; black wings unfold, aching to be used.`, passives: [], cards: ["Dive"] }
  },
  torso: {
    lean:   { name: "lean build",   noun: "build", species: null, tags: [], hpMod: 0, desc: `Your build is lean and long-muscled, built for walking all day.` },
    stocky: { name: "stocky build", noun: "build", species: null, tags: [], hpMod: 8, desc: `Your build is broad and stocky, with a thick neck, thick wrists, and a centre of gravity lower than most people's.` },
    soft:   { name: "soft build",   noun: "build", species: null, tags: [], hpMod: 2, desc: `Your build is soft and rounded, comfortable in the middle and gentle at the edges.` },
    wiry:   { name: "wiry build",   noun: "build", species: null, tags: [], hpMod: 3, desc: `Your build is wiry and tight, all tendon and sharp angles.` }
  },
  chest: {
    flat:   { name: "flat chest", noun: "chest", species: null, tags: ["flat"],
      desc: `Your chest is broad and flat, with small, dark nipples [if furred]peeking through the [covering][else]set in smooth [covering][/if] and a firm sternum you can feel under your palm.` },
    modest: { name: "modest breasts", noun: "chest", species: null, tags: ["breasts"],
      desc: `You have a pair of modest, high breasts, soft and firm at once, [if furred]hidden in a downy drift of [covering] around dark, sensitive nipples[else]topped with small, tight nipples that stiffen in any cold air[/if].` },
    full:   { name: "full breasts", noun: "chest", species: null, tags: ["breasts"],
      desc: `You carry heavy, full breasts that sway when you move, [if furred]the [covering] thinning to bare, flushing skin around swollen nipples[else]crowned with broad, dark nipples that tighten at a breath[/if].` }
  },
  ass: {
    biped: { name: "ass", noun: "ass", species: null, tags: [],
      desc: `Behind you, your ass is [if female]round and soft, a handful in anyone's grip[else]firm and tight, well-muscled from walking[/if].` },
    taur: { name: "taur rump", noun: "rump", species: null, tags: [],
      desc: `Behind your barrel, your rump is broad and muscled, rounded by stag-haunch; your human hips are gone, replaced by a deer's sleek rear, and you carry it with the unselfconscious pride of an animal that has never needed a chair.` }
  },
  genitals: {}
};

// Genital parts are generated per species x sex so every body has frank adult copy.
// Adult prose only; hidden entirely when the explicit-text setting is off.
(function () {
  const G = {
    human_m: ["human man's cock", "cock", ["cock", "male", "human"], `Between your legs hangs a human cock of average-to-generous length, thick-veined and uncut, over a heavy, tight-skinned scrotum that draws up when you are cold or excited.`],
    human_f: ["human woman's pussy", "pussy", ["pussy", "female", "human"], `Between your thighs is a human pussy, soft-lipped and neatly furred, a pink, wet cleft above a small, eager clit that is quick to swell when touched.`],
    rat_m:   ["rat's cock", "cock", ["cock", "male", "rat"], `Your cock is a slim, pink, ridged rat's cock that emerges from a furred sheath when you are aroused, slick with a musky, clinging wetness; behind it hang two tight, mobile balls.`],
    rat_f:   ["rat's pussy", "pussy", ["pussy", "female", "rat"], `Your pussy is a small, pink, furless slit tucked under a plume of grey fur, always a little damp, with a clit as sensitive as a whisker and a musk you can't wash out.`],
    demon_m: ["barbed hellcat cock", "cock", ["cock", "male", "demon"], `Your cock is a thick, tapered, feline thing, deep red and finely barbed along the shaft, that jerks and leaks heat when you are touched; a soft sheath of black fur cradles it, and your balls glow faintly orange when you are aroused.`],
    demon_f: ["hellcat pussy", "pussy", ["pussy", "female", "demon"], `Your pussy is a hot, plush, orange-lit cleft between dark-furred thighs, lips plump and always a little parted, with a clit that pulses when you are watched.`],
    stag_m:  ["stag's cock", "cock", ["cock", "male", "stag"], `Your cock is a long, tapering, deep-pink stag's cock that slides from a velvety sheath when you are aroused, rubbery and flared at the tip, followed by a heavy pair of balls.`],
    stag_f:  ["doe's pussy", "pussy", ["pussy", "female", "stag"], `Your pussy is a plush, dark-lipped doe's cleft, warm and lightly furred, with a clit that peeks out when you are excited, and a scent that makes stags lift their heads.`],
    corvid_m:["corvid cloaca (male)", "cloaca", ["cock", "male", "corvid"], `You have a feathered cloaca, hidden under the down of your belly, from which a short, spiralled cock extends when aroused, glossy and dark.`],
    corvid_f:["corvid cloaca (female)", "cloaca", ["pussy", "female", "corvid"], `You have a feathered cloaca under your tail feathers, a warm, wet, dark pink opening that clenches when touched, and you have gotten very good at keeping quiet about it.`]
  };
  Object.keys(G).forEach(id => {
    const [name, noun, tags, desc] = G[id];
    const sp = id.split("_")[0];
    PARTS.genitals[id] = {
      name, noun, species: sp, tags, desc,
      tf: `Between your legs, you feel the shift as your sex remakes itself as ${name}.`,
      passives: sp === "demon" ? [{ id: "sensitive", text: "Hypersensitive: you take 20% more lust.", mods: { lustTakenPct: 20 } }] : [],
      cards: { rat: ["Musk"], demon: ["Infernal Embrace"], stag: ["Rut Display"], corvid: ["Preen"], human: [] }[sp]
    };
  });
})();
const TAUR_GENITAL_NOTE = `[if taur] On your taur frame it sits low and to the rear, slung beneath your barrel between your hind legs.[/if]`;

// ---------------------------------------------------------------- FORMS (presets of parts)
const FORMS = {
  human:  { name: "Human",        species: "human",  height: 176, torso: "lean",
            parts: { head: "human", covering: "human", arms: "human", lowerBody: "human", tail: "none", wings: "none" },
            desc: "Baseline Ward citizen. Fits the city's systems." },
  rat:    { name: "Sump rat-morph", species: "rat",  height: 168, torso: "wiry",
            parts: { head: "rat", covering: "rat", arms: "rat", lowerBody: "rat", tail: "rat", wings: "none" },
            desc: "Small, quick, filthy, and unwelcome in any clean street." },
  demon:  { name: "Hellcat",      species: "demon",  height: 182, torso: "lean",
            parts: { head: "demon", covering: "demon", arms: "demon", lowerBody: "demon", tail: "demon", wings: "demon" },
            desc: "Brass-veined and furnace-warm; the Seam's brokers wear it well." },
  stag:   { name: "Stag-taur",    species: "stag",   height: 170, torso: "stocky",
            parts: { head: "stag", covering: "stag", arms: "stag", lowerBody: "stag", tail: "stag", wings: "none" },
            desc: "Four-legged, antlered, and far too much animal for a human lift." },
  corvid: { name: "Corvid-morph", species: "corvid", height: 172, torso: "wiry",
            parts: { head: "corvid", covering: "corvid", arms: "corvid", lowerBody: "corvid", tail: "corvid", wings: "corvid" },
            desc: "Black-feathered and winged: the rooftops are yours." }
};
// transformation priority (which slot changes first when partially transformed toward a form)
const TF_PRIORITY = { stag: ["lowerBody", "head", "covering", "tail", "arms", "genitals"], rat: ["tail", "head", "covering", "arms", "lowerBody", "genitals"],
  demon: ["wings", "head", "tail", "covering", "arms", "lowerBody", "genitals"], corvid: ["wings", "arms", "head", "covering", "tail", "lowerBody", "genitals"], human: ["head", "covering", "arms", "lowerBody", "tail", "wings", "genitals"] };
