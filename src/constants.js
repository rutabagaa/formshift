// ======================================================================
// DATA  (content tables: edit these, not the engine)
//   Prose tags (see ENGINE > prose()):  [he] [him] [his] [hers] [himself] [He]
//   [name] (perceived: the body's known name, else yours) [truename] (your own) [height] [build] [race]  part nouns: [face] [covering] [hands] [legs]
//   [tail] [wings] [horns] [sex] [chest] [ass]   colours: [cockcolor] [skincolor] [furcolor] (part `color` field, then GENITAL_COLORS, then DEFAULT_COLORS; c.colors overrides)
//   Scoped thief tags: [thief:<scenario>] [thiefhe:<scenario>] [Thiefhe:<scenario>] [thiefreal:<scenario>] (any thief tag takes :<scenario>), [if thief:<scenario>:<tag>]. Unscoped thief tags read the scene / fight / hunt's thief, else state.thiefKey
//   Fit (your cock area = length x girth, inches vs the scene NPC's fit / prefer data): [if fit:small|big|ok|prefer]  [if fit:<npc>:big]  fitvag / fitass the same.  Prejudice: [if prej]  [if prej:<reaction>]  [if prej:<npc>:<reaction|any>]  [prejtag] [prejreaction] (also [prejtag:<npc>])
//   Cond-object keys (choice cond etc.): fit: "ok" | ["small","ok"], fitVag, fitAss, prej: true | "wary", notPrej, npc: "<id>" (names the NPC for these keys).  `next` may be a branch list [{ cond, scene }, ..., "fallback"].  Scene / event keys npc, scenario set the scope.
//   Thief tags: [thief] [thiefreal] [thiefhe] [thiefhim] [thiefhis] [thiefhers] [thiefhimself], and [if thief:<tag or part id>] (the current swap thief, state.thieves[state.thiefKey])
//   Slots: head covering arms lowerBody tail wings horns (none by default) torso chest ass genitals. Horn parts: bull_horns demon_horns imp_horns antlers; [if horns] is true with any
//   body words (never numbers): [cockadj] [girthadj] [ballsadj] [ballobj] [cup] [bustadj] [assadj] [bellyadj] [hipsadj] [vdepth] [vloose] [aloose] [mouthadj] [size] [npcsize] ([cocklen] [cockgirth] [flare] [balls] are old names for the same words)
//   [if tag]..[else]..[/if]  (nestable, [if !tag] negates)   [x]explicit[|]soft[/x]   [pick]a[|]b[|]c[/pick] (random each render, nests with [if] and [x])
//   Time conds for [if]: morning afternoon evening night, day (morning or afternoon);  likesmen likeswomen (attractedTo, incl. imposed straight/gay);  scaled (scales covering, or reptile/dragon/kobold);  [if first]: first render of this text id (scene:<id>, area:<island>:<area>, arrive:<island>)
//   Conditions: derived tags (taur winged tailed tinycock bigcock passing mixed monstrous
//   supernatural cock pussy male female flat breasts small large corrupt
//   byLust byHp), species tags (rat demon stag corvid human), or slot:id.
// ======================================================================
const GAME_VERSION = "0.7.0";
const SAVE_VERSION = 48;   // the save format version; see MIGRATIONS in src/state.js
const SAVE_KEY = "formshift_save_v3";   // v0.5 reset: older saves are ignored on purpose; v0.6 migrates 6 -> 7
// v0.6: curses are conditions, not cards (old curse ids that no longer exist are dropped on load)
const SETTINGS_KEY = "formshift_settings_v1";

const PRONOUNS = {
  he:   { he: "he",   him: "him",  his: "his",   hers: "his",    himself: "himself" },
  she:  { he: "she",  him: "her",  his: "her",   hers: "hers",   himself: "herself" },
  they: { he: "they", him: "them", his: "their", hers: "theirs", himself: "themself" }
};

// Slots in fixed description / transformation-priority order.
const SLOTS = ["head", "covering", "arms", "lowerBody", "tail", "wings", "horns", "genitals"];

const BREAST_START = { m: 0, f: 3 };            // cup rating of a new female / herm body (a form may set bustF)
// ---- THE BODY MODEL (docs/BODY_SYSTEM.md; code in src/anatomy.js)
// Body numbers have floors only, never a cap (brandy t163u): words and fit scale with the number and the size category. Looseness (1-5) and tone (0-100) are scales, so they keep a top.
// Stretch may sit below 0: a body built tighter than the base hole (a small NPC).
const ENDOW_FLOORS = { len: 0.5, girth: 0.1, balls: 0.2, depth: 1, loose: 1, bust: 0, ass: 0, hips: 0, belly: 0, weight: 0, tone: 0, stretchV: -3, stretchA: -3, stretchM: -3 };
const ENDOW_TOPS = { loose: 5, tone: 100 };
const GIRTH_STEP = 0.15, BALL_STEP = 0.25, WEIGHT_STEP = 5, TONE_STEP = 5;   // grow fx: one n of girth (in), balls (in across), weight and tone (points)
// Frame: c.body.weight (fat, 0 skeletal .. 40 average .. 100+ morbid, no top) and c.body.tone (muscle 0-100). The build word is derived: the first rule that matches wins.
const BUILD_RULES = [{ id: "morbid", wGte: 100 }, { id: "obese", wGte: 80 }, { id: "fat", wGte: 65 }, { id: "stocky", wGte: 50, tGte: 60 }, { id: "chubby", wGte: 50 },
  { id: "muscular", wGte: 30, tGte: 65 }, { id: "soft", wGte: 30, tLt: 31 }, { id: "average", wGte: 30 }, { id: "wiry", tGte: 55 }, { id: "lean", wGte: 15 }, { id: "lithe" }];
// A spec's `build: "<id>"` is shorthand for these weight / tone numbers (each lands inside its own rule above).
const BUILD_PRESETS = { lithe: { weight: 10, tone: 40 }, lean: { weight: 25, tone: 45 }, wiry: { weight: 20, tone: 60 }, average: { weight: 40, tone: 45 }, soft: { weight: 40, tone: 20 },
  muscular: { weight: 40, tone: 75 }, stocky: { weight: 55, tone: 65 }, chubby: { weight: 55, tone: 30 }, fat: { weight: 70, tone: 25 }, obese: { weight: 85, tone: 15 }, morbid: { weight: 110, tone: 10 } };
const CHEST_RULES = [[0, "flat"], [4, "modest"], [Infinity, "full"]];   // the chest display part from the biggest breast row: the first row whose top (cups) is >= it
const CUPS = ["flat", "A", "B", "C", "D", "DD", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "Z"];
const LOOSE_WORDS = ["", "tight", "snug", "accommodating", "roomy", "cavernous"];
// The rear hole: organs.anus.loose 1 (tight) to 5. Sex scenes raise it (fx { k: "stretch", n }); it closes back up one step every ANAL_RECOVER_H hours, down to 1.
const ANAL_LIMITS = [1, 5];
const ANAL_RECOVER_H = 48;
const ANAL_WORDS = ["", "tight", "snug", "relaxed", "loose", "gaping"];

// ---- Size categories (Flexible Survival style). A body's category comes from its height (an NPC or enemy may set `size: "<id>"`); `mult` scales its ABSOLUTE
// measurements (cock, balls, depth, hole capacity) on the character sheet and in capacity checks. Prose never shows numbers: it says the category word.
// Body numbers (cockLen, vagDepth, ...) are "relative to the body": descriptor words ([cockadj], [bustadj]) read them unscaled.
const SIZES = [{ id: "tiny", mult: 0.55, maxCm: 125 }, { id: "small", mult: 0.8, maxCm: 155 }, { id: "average", mult: 1, maxCm: 190 },
  { id: "large", mult: 1.25, maxCm: 225 }, { id: "huge", mult: 1.6, maxCm: 290 }, { id: "giant", mult: 2.2, maxCm: 99999 }];
const SIZE_IDX = {}; SIZES.forEach((z, i) => { SIZE_IDX[z.id] = i; });
// ---- Capacity (inches across, at average size). Vagina: from looseness (vagLoose 1-5) + permanent stretch (body.stretchV) + a temporary gape (body.gapeV steps).
// Rear: a base + body.stretchA + the existing temporary gape (analLoose 1-5). Mouth/throat: a base + body.stretchM.
// An insertion of girth g (absolute inches; a flare counts FLARE_FIT of its width) FITS if g <= capacity, STRETCHES if g <= capacity x STRETCH_RATIO (only scenes that opt in
// to stretch allow it), else is TOO BIG. A stretch scene adds STRETCH_STEP per step to the permanent stretch (up to STRETCH_PERM_MAX) and a temporary gape that recovers.
const LOOSE_CAP = [0, 1.5, 2, 2.4, 2.9, 3.6], ANAL_CAP = 1.4, MOUTH_CAP = 2, GAPE_CAP = { vag: 0.2, ass: 0.25 };
// Pliability (src/body.js pliability): a multiplier on STRETCH_RATIO, so a hole stretches to capacity x STRETCH_RATIO x pliability before it is TOO BIG. PLIABLE.base is everyone's (NPCs too); a body adds capMods
// { pliable: N } (N = +N% of a point, from any part, species in SPECIES_CAPS, trait, curse, gear, status or flag) and perStep per STRETCH_STEP of permanent stretch (stretching in use loosens you for good).
// Gossip is not free: a CHOICE whose fx unlocks one of these islands (fx unlock on a scene / event / dialogue choice) costs this many coin (fx field cost overrides; island 0 or missing = free).
// The choice shows the price, is locked until you have it, and the fx takes it. Event-level fx and sea sightings stay free.
// Coin gains (fx coin with n > 0, unless exact: true) are scaled by mult and varied by +/- spread (uniform, seeded): the same event pays differently each time, so exploring beats farming one spot.
// exact: true is for stakes and fixed sums (gambling wins). Bounty and income payouts do not go through the fx.
const COIN_GAIN = { mult: 1.3, spread: 0.5 };
const UNLOCK_COST = { tsuzumi: 30, stangus: 45 };
const PLIABLE = { base: 1.35, perStep: 0.03, max: 3 };
const STRETCH_RATIO = 1.5, FLARE_FIT = 0.8, STRETCH_STEP = 0.12, GAPE_RECOVER_H = 48;
const HOLES = { vag: { name: "pussy", key: "stretchV" }, ass: { name: "rear", key: "stretchA" }, mouth: { name: "mouth", key: "stretchM" } };
const UNIT_NOTE = "settings.units: imperial (default) or metric; only the character sheet shows numbers";
// Levels (placeholder, gentle): XP to the next level is XP_BASE + XP_STEP per level above 1. Each level: +LEVEL_HP max HP and +1 to the next stat in LEVEL_STATS.
const XP_BASE = 30, XP_STEP = 15, LEVEL_MAX = 20, LEVEL_HP = 4;
const LEVEL_STATS = ["might", "will", "grace", "wit", "charm", "luck"], LEVEL_STAT_GAIN = 5;   // the order NPC level-ups (and old saves' automatic gains) walk; LEVEL_STAT_GAIN: one old automatic gain
// Level picks (PROVISIONAL numbers): each level-up is a choice, one big boost to one stat or a smaller boost to two. Picks live on the mind (c.levelPicks, newest last); levelDrain removes the newest.
const LEVEL_PICK_BIG = 10, LEVEL_PICK_SPREAD = 5;
const XP_WIN = 6, XP_PER_FOE_LEVEL = 4;   // a won fight (beaten, overcome or broken): XP_WIN + XP_PER_FOE_LEVEL x the foe's level
const XP_NPC_STAGE = 10;   // reaching a new (higher) relationship stage with someone
// Token XP for firsts (exploration, investigation, being nosy), each paid once per key for the whole run via gainXpOnce. Small on purpose.
const XP_FIRST = { talk: 5, area: 3, landmark: 5, found: 5, rumour: 3, island: 8, destination: 5 };
const CLIMAX_SCENE_DROP = 20;   // a scene fx that drops your Lust by this much or more counts as a climax (onClimax)
// FACTION_DESC: one line per faction, shown under its name in Standing.
const FACTION_DESC = { freeholders: "[placeholder] The free folk and traders of Port Perryn.", crown: "[placeholder] The Crown Maritime Company and its officers.", nuki: "[placeholder] Nuki and the staff of the Tsuzumi resort.", madame_ren: "[placeholder] Madame Ren and her circle.", oni: "[placeholder] The oni of the Tsuzumi swamp." };
// Factions with a reputation track (state.rep[id], fx { k: "rep", f, n }). Read by the Crown pardon cond repGte.
const FACTIONS = { freeholders: "Perryn Freeholders", crown: "Crown Maritime Company", nuki: "Nuki's House", madame_ren: "Madame Ren", oni: "The Oni" };   // nuki: Tsuzumi's resort, fronted by Nuki
// BOUNTY (per faction, rep's dark twin): coin on the head of a BODY (c.bounty[faction]; the poster's form in c.wantedAs[faction]), so it goes with the body in a swap.
// You are "wanted" while your body has a bounty and still looks like its poster. Never a run-ender: patrols, prison, an impounded ship.
// Crown patrols: in a town zone of a Crown port (urban only), or at sea (x BOUNTY_PATROL.sea), while wanted by the Crown with at least BOUNTY_PATROL.from, a draw may deal a patrol fight instead (chance per bounty coin, capped).
// Stat mods a body's main species gives (on top of the mind's own stats). A swap or a big enough TF changes them.
const SPECIES_STATS = { human: {}, elf: {}, goblin: { grace: 10, luck: 10, might: -10 }, fennec: { wit: 15, grace: 10, might: -15 }, gnoll: { might: 20, will: 5, wit: -15, charm: -10 },
  otter: { grace: 10, charm: 5, will: -5 }, bull: { might: 20, grace: -10, wit: -5 }, stag: { grace: 10, will: 5, charm: -5 }, demon: { charm: 15, will: -10, luck: 5 },
  rat: { luck: 15, grace: 5, might: -10 }, corvid: { wit: 10, luck: 10, might: -10 }, pig: { might: 10, will: 10, charm: -10 }, seal: { will: 5, charm: 5, grace: -10, luck: 5 }, eel: { grace: 15, wit: 5, might: -10 }, walrus: { might: 15, will: 10, grace: -15, charm: -5 }, werewolf: { might: 20, grace: 10, will: 5, wit: -10 }, oni: { might: 45, will: 15, wit: -25, grace: -25 }, canine: { will: 10, charm: 5 }, equine: { might: 15, grace: 5, wit: -10 } };
const NUKI_DIRECT_REP = 0, NUKI_HALLS_REP = 5, NUKI_SUITES_REP = 20;   // Nuki's House rep: Nuki meets you in person from 0 (once rep is not negative); Gilded Halls opens at 5; Executive Suites at 20
const CROWN_PORTS = ["perryn"], BOUNTY_PATROL = { from: 200, per: 0.0004, max: 0.35, sea: 0.25 };   // max: the chance cap (0.35 from 875 coin)
// Prison: losing to a patrol or turning yourself in. PRISON_HOURS locked; serving clears the Crown bounty; a bounty of BOUNTY_IMPOUND or more also impounds your ship
// (flag ship_impounded: no sailing until you pay IMPOUND_FEE at the harbour office). A Crown rep of PARDON_REP buys a pardon there.
const PRISON_HOURS = 24, BOUNTY_IMPOUND = 500, IMPOUND_FEE = 600, PARDON_REP = 10;
// A stocks convict who runs off in your body takes your ship with SHIP_STEAL_CHANCE (flag ship_stolen). Back by beating them (a hunt win), or report it at
// the harbour office (SHIP_REPORT_FEE) and the Crown brings it in after SHIP_RECOVER_DAYS days.
const SHIP_STEAL_CHANCE = 0.65, SHIP_REPORT_FEE = 150, SHIP_RECOVER_DAYS = 3;
// Chartering passage from any dock (no ship needed): CHARTER_BASE + CHARTER_PER_H per sea hour; you wait CHARTER_WAIT_H hours for it to leave.
const CHARTER_BASE = 20, CHARTER_PER_H = 3, CHARTER_WAIT_H = 4;
// The Crown stocks (Southern Docks): the convict's sentence is STOCKS_HOURS and their bounty STOCKS_BOUNTY (yours if you take their body); escaping multiplies a bounty by ESCAPE_BOUNTY_X.
// Stints: none before day STOCKS_FROM_DAY; each lasts STOCKS_STINT_H hours, then a gap of STOCKS_GAP_DAYS [min, max] days; a random free convict each time.
const STOCKS_FROM_DAY = 5, STOCKS_STINT_H = 36, STOCKS_GAP_DAYS = [1, 3];
const STOCKS_HOURS = 12, STOCKS_BOUNTY = 400, ESCAPE_BOUNTY_X = 2;
// Tam's fund (the coin you have given him toward his own ship or a mana-engine): npcRec("otter_deckhand").fund, capped at TAM_FUND_GOAL.
// The loan outcome: Tam works his own ship and pays you TAM_LOAN_INCOME coin a day for good (an income stream, see INCOME in src/player.js).
// Tam's crew route (instead of the fund): offered once his affection reaches TAM_CREW_AFFECTION. His attraction gate (masc only) makes it masc-only for now.
const TAM_FUND_GOAL = 180, TAM_LOAN_INCOME = 5, TAM_CREW_AFFECTION = 30;
// Balls are described by comparison to an object (CoC style) in Appearance. The size lives in the backend as ballOf(c), the diameter of each ball in inches
// (organs.balls.size, in inches); Measurements still shows the number. [ballobj] is the plural noun below ("balls the size of [ballobj]").
// [max diameter in inches, objects]: the first row whose max exceeds the size wins. Writer: change the words freely.
const BALL_OBJECTS = [[0.8, "marbles"], [1.2, "grapes"], [1.7, "walnuts"], [2.2, "plums"], [2.7, "eggs"], [3.2, "apples"], [3.8, "oranges"], [4.8, "grapefruits"], [7, "cantaloupes"], [99, "beach balls"]];
const ADJ = {   // [threshold, word] ascending: the first row whose threshold exceeds the number wins
  // cock length in inches (CoC-ish scale). A row is [max length (exclusive), [words]]: [cockadj] picks one word at render (cosmetic random), the tier word is first in each list.
  // The word "monstrous" here is only prose: it is NOT the `monstrous` body tag (3+ non-human visible parts); no cond ever reads an adjective.
  cock: [[3, ["tiny", "wee", "diminutive"]], [5, ["small", "slight", "compact"]], [7, ["modest", "average", "respectable"]], [9, ["healthy", "solid", "sturdy"]], [13, ["huge", "hefty", "formidable"]],
    [18, ["massive", "hulking", "imposing"]], [30, ["enormous", "gargantuan", "colossal"]], [999, ["monstrous", "mammoth", "titanic"]]],
  ball: [[1.3, "tiny"], [2, "neat"], [3, "heavy"], [4.5, "swollen"], [7, "ridiculous"], [99, "wheelbarrow-grade"]],
  bust: [[1, "non-existent"], [3, "small"], [5, "modest"], [7, "generous"], [10, "heavy"], [14, "enormous"], [99, "absurd"]],
  ass:  [[2, "slim"], [4, "tidy"], [6, "round"], [8, "generous"], [99, "enormous"]],
  girth: [[1, "thin"], [1.35, "slim"], [1.8, "thick"], [2.4, "very thick"], [3.2, "fat"], [99, "outrageously thick"]],   // cock girth (inches across, unscaled)
  depth: [[4, "shallow"], [6.5, "moderately deep"], [9, "deep"], [13, "very deep"], [99, "bottomless"]],
  belly: [[1, "flat"], [3, "soft"], [5, "rounded"], [7, "big"], [9, "huge"], [99, "enormous"]],
  hips:  [[5, "narrow"], [8, "trim"], [11, "wide"], [99, "sweeping"]],               // hipsOf - waistOf, inches
  mouth: [[1.9, "small"], [2.3, "average"], [2.8, "wide"], [99, "stretched-wide"]]    // mouth capacity, unscaled
};



const TAUR_GENITAL_NOTE = `[if taur] On your taur frame it sits low and to the rear, slung beneath your barrel between your hind legs, which makes certain positions a logistics problem.[/if]`;

// ---------------------------------------------------------------- ORIGINS (soft defaults: just a starting body and stat lean; every part can be transformed away)
const ORIGINS = {
  human: { label: "human", art: "a human", height: 176, build: "lean",   head: "human", covering: "human", stats: { might: 18, grace: 18, wit: 18, will: 18, charm: 18, luck: 24 } },
  elf:   { label: "elf",   art: "an elf",   height: 180, build: "lean",   head: "elf",   covering: "human", stats: { might: 12, grace: 18, wit: 30, will: 30, charm: 18, luck: 18 } },
  orc:   { label: "orc",   art: "an orc",   height: 192, build: "stocky", head: "orc",   covering: "orc",   stats: { might: 30, grace: 24, wit: 12, will: 18, charm: 18, luck: 18 } }
};
// ---------------------------------------------------------------- OVERWORLD STATS (names are placeholders; see docs/LORE.md section 10)
const STATS = ["might", "grace", "wit", "will", "charm", "luck"];
const STAT_NAMES = { might: "Might", grace: "Grace", wit: "Wit", will: "Will", charm: "Charm", luck: "Luck" };
const STAT_USE = { might: "force, lifting, intimidation; Physical cards", grace: "climbing, sneaking, balance; Defence cards", wit: "reading, spotting tells, haggling; your hand size in a fight, Mental cards", will: "resisting pushes and deals; Hexes, and resisting Hexes and Mental cards", charm: "persuasion, seduction, bargaining; Lust cards", luck: "chance events" };
// Stats are on a ~0-100 scale. There is no hard cap in code: each character carries a default cap per stat (STAT_CAP_DEFAULT, stored in c.caps) that parts, species,
// curses, gear, statuses and flags can raise or lower (`capMods`, see statCap in src/player.js). The floor is 0. Other capped meters use the same table: "lust" (max Lust) and "libido".
// Old 1-10 values were converted as: base x6, additive modifiers x5 (STAT_STEP: one old +1), thresholds x6, DCs 10 x old - 20 (d100 + stat >= DC), level gain +5.
const STAT_CAP_DEFAULT = 100, STAT_STEP = 5, STAT_BASE_DEFAULT = 18, CHECK_DIE = 100;
const CAP_KEYS = ["might", "grace", "wit", "will", "charm", "luck", "lust", "libido"];
const SPECIES_CAPS = {   // cap changes while that species is most of the body (placeholders: a deep change reshapes what you can become)
  bull: { wit: -40, might: 30, lust: 30, libido: 30 },     // minotaur / bovine: duller, stronger, hotter
  gnoll: { wit: -25, might: 15 },
  demon: { lust: 25, will: -20 },
  naga: { pliable: 40 }                                    // a naga's body takes what a biped's could not
};
const FLAG_CAPS = { bimbo: { wit: -50, charm: 25, libido: 25 } };   // while the player has this flag (a bimbo effect would set it)
const ORIENTATIONS = { men: "men", women: "women", both: "men and women", neither: "nobody in particular" };
// ---------------------------------------------------------------- TIME (the clock only moves forward and never penalises you)
// Ashore event cards (src/world.js): hourly draw chance per area (an area's drawChance overrides), max random cards per area (cap overrides),
// hours a random card stays (an event's lasts overrides), and the most hours an area rolls when you come back after a long time.
const DRAW_CHANCE = 0.25, CARD_CAP = 4, EVENT_LASTS = 6, CARD_CATCHUP = 24;
const DRAW_MULT = 1.3, OPEN_CARDS = 2;   // DRAW_MULT scales every area's drawChance (default or set): more events are being added but limited by area, so the table was too often a single card; OPEN_CARDS: how many a never-seen place opens with
// Weekdays for fixed cards' days: day 1 (4 March) is a Wednesday.
const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"], START_WEEKDAY = 2;
const START_HOUR = 8;            // day 1 begins at 08:00
const TOD = [["night", 0, 5], ["morning", 5, 12], ["afternoon", 12, 18], ["evening", 18, 22], ["night", 22, 24]];
const START_DATE = { month: 2, day: 4 };   // 4 March; placeholder calendar (real month names)
const MONTHS = [["January", 31], ["February", 28], ["March", 31], ["April", 30], ["May", 31], ["June", 30], ["July", 31], ["August", 31], ["September", 30], ["October", 31], ["November", 30], ["December", 31]];
// ---------------------------------------------------------------- LIBIDO (CoC-style)
// Libido (0-100, 20 is the neutral start) governs how fast Lust ACCRUES. It is not a floor and it does not scale the lust a foe deals.
// Copied from Corruption of Champions (Kitteh6660/Corruption-of-Champions-Mod, master):
//   classes/classes/PlayerEvents.as, hourlyCheck():   dynStats("lus", player.lib * 0.04, "scale", false)   every hour out of combat
//     (no resistance scaling; the Lusty perk adds lib * 0.02 more, Well Adjusted halves it: not modelled here)
//   scenes that arouse you (e.g. Scenes/Dungeons/YourCabin.as, Scenes/Places/TelAdre/Heckel.as) give  base + player.lib / 10  lust
//   classes/classes/Monster.as, LustAura: 3 + int(player.lib / 20 + player.cor / 30)  per round (we have no aura enemy yet)
//   Player.as modStats(): lust gains from fights are scaled only by lustPercent() (resistance), never by libido.
// Here: LIB_HOURLY per Libido point per hour (all hours that pass outside combat: sleep, voyages, rest) and an fx flag {k:"lust", lib:true}
// that adds Libido / LIB_SCENE_DIV to a scene's lust gain. Lust still clamps to 0..100 (CoC's minLust floor is deliberately not copied).
const LIBIDO_BASE = 20;
const LIB_HOURLY = 0.04;
const LIB_SCENE_DIV = 10;
const OVERWRITE_CORR = 80;       // Corruption at or above this overwrites the original record (permanent)
const ORIENT_MULT = 0.2;         // attracted: lust dealt and taken x1.2; not attracted: x0.8


// ---------------------------------------------------------------- COMBAT (one card a turn; v0.10 persistent decks, see src/deck.js and docs/FORMATS.md "Cards and movesets")
// Every deck is a stored list of DECK_SIZE card instances. A new run starts from BASE_DECK plus your equipped item cards (the Pistol takes a Strike).
// Decks: a generic foe's deck is generated at spawn from its species template plus its kit (its `moves`); named foes with a `deck` keep that one (src/deck.js genDeck).
// Template cards and part `cards` are the entries a mutation or a TF deck step can turn a card into while their need holds.
const BASE_DECK = ["Strike", "Strike", "Strike", "Strike", "Strike", "Guard", "Guard", "Guard", "Flirt", "Focus"];   // 10 cards, players and foes alike
const BASE_SPARE = ["Strike", "Guard"];
const DECK_SIZE = 10;
// Mutation chances, rolled per mutable deck card: on gaining a part (its species' and its own cards) and at max Lust or a broken will (any eligible card). No daily roll any more.
// An unlucky break can rewrite most of a deck. Events can roll too: fx { k: "deckRoll", chance }.
const MUT_GAIN = 0.12, MUT_TICK = 0.04, MUT_BREAK = 0.35;
const MUT_COPY_MAX = 1;   // a mutation never adds a card the deck already holds this many of
const CARD_CLEANSE_COST = 15;   // the healer, per mutated card (a lock accessory's cards can't be cleansed while it is worn)
const GEAR_SKILL_COST = 20;     // the Port Perryn gunsmith: change which card from its pool an item gives
// Fight-only granted cards (FS.grant, content/cards/grants.js): never stored, they end with the fight. While `cond` holds the card takes a `over` card (id or list), else a baseline
// Strike / Guard. Re-checked after every card, so they come and go as Mental, Lust, curses and parts change. `src` is the label shown on the card. Docs: docs/COMBAT.md.
const FIGHT_GRANTS = [];
// TF deck steps (docs/COMBAT.md §8): each step of a TF toward a species is a deck step instead of a body step with this chance (while the body still has steps left).
// A deck step swaps a card for one from that species' template pool. TF_DECK_COPIES: the most copies of one card a deck step will give.
const TF_DECK_SHARE = 0.2, TF_DECK_COPIES = 3;
// A species gives a few cards, not a deck: a generated foe gets TPL_FOE_CARDS template cards and the rest from its kit (its moves, repeated to fill); a TF toward a species stops adding
// deck cards at TPL_PLAYER_MAX. A body already fully the species gets a TF_NUDGE stat nudge per TF step instead (best of that species' SPECIES_STATS), up to TF_NUDGE_MAX per species.
// The rescue (the Feathered Stranger, content/scenes/stranger.js; src/player.js badEnd): on ANY bad end she comes if you can pay. The first rescue is free; after that it costs
// RESCUE_BASE x 2^(uses - 1) coin, no cap. state.rescue = { uses, lastUsed (day) }; uses drops by 1 per in-game day since lastUsed (floor 0). A bad end can name its own lead-in scene (`rescue`).
const RESCUE_BASE = 50, RESCUE_SCENE = "stranger_rescue";
// Generated foe decks: at most FOE_COPIES of one card; slots the kit and template can't fill come from a shared pool (enemy field fill, else FOE_FILL by the kit's commonest core).
const FOE_COPIES = 3, FOE_FILL = { Physical: "brute", Trick: "flirt", Magical: "lustcast", Strategy: "quick", Status: "quick", Item: "quick" };
// Intents: the foe's next move shows as size words, not numbers. A total at or over the first number is "big", over the second "HUGE" (words in UI_STRINGS.intent).
const INTENT_BANDS = { dmg: [10, 18], lust: [10, 18], mental: [4, 6] };
// Fatigue (anti-stall, "exhaustion" in the design notes): from turn FATIGUE_TURN both sides lose FATIGUE_DMG HP a turn, +FATIGUE_STEP each turn after, and FATIGUE_DRAIN of each FATIGUE_STATS stat for the fight.
const FATIGUE_TURN = 10, FATIGUE_DMG = 2, FATIGUE_STEP = 1, FATIGUE_DRAIN = 2, FATIGUE_STATS = ["might", "grace"];
const TPL_FOE_CARDS = 3, TPL_PLAYER_MAX = 4, TF_NUDGE = 1, TF_NUDGE_MAX = 4;
// Renamed cards: old name -> new name. Saves are fixed by renameCards (src/state.js); add a MIGRATIONS step calling it whenever this grows. Retired cards revert to what they replaced.
const CARD_RENAME = {
  "Hard Strike": "Haymaker",
  "Heavy Strike": "Overhead",
  "Wild Strike": "Wild Swing",
  "Reckless Strike": "Headlong",
  "Light Strike": "Jab",
  "Swarm Poke": "Quick Strike",
  "Grog Bottle": "Hip Flask",
  "Guarded Strike": "Shield Bash",
  "Lustful Strike": "Wicked Grope",
  "Placeholder Clinging Hex": "Heat Sigil",
  "Placeholder Witch's Swat": "Flipper Smack",
  "Placeholder Net Throw": "Snare Net",
  "Placeholder Big Shot": "Bounty Shot",
  "Mud Wallow": "Wallow",
  "Hyena Laugh": "Cackle",
  "Demon Tease": "Infernal Invitation",
  "Hog Slam": "Body Slam",
  "Belly Bump": "Body Slam",
  "Chode Slap": "Wicked Grope",
  "Hoof Stamp": "Stomp",
  "Rat Tease": "Tease",
  "Swarm Scurry": "Scurry",
  "Gutter Bite": "Gnaw",
  "Combo": "Wicked Grope",
  "Antler Catch": "Feint",
  "Rut Display": "Charm",
  "Beak Pick": "Peck",
  "Ear Flick": "Sidestep",
  "Nasty Flask": "Lust Draught",
  "Carrion Grin": "Tease",
  "River Twist": "Guard",
  "Otter Slide": "Guard",
  "Truffle Snuff": "Tease",
  "Blubber Wall": "Brace",
  "Slick Slide": "Sidestep",
  "Seal Bark": "Fine Print",
  "Haul Out": "Brace",
  "Tusk Charge": "Tusk Jab",
  "Tusk Bellow": "Roar",
  "Hard Hit": "Haymaker",
  "Wild Flail": "Wild Swing",
  "Gnoll Haymaker": "Haymaker",
  "Wink": "Tease",
  "Tempt": "Tease",
  "Press On": "Shield Bash",
  "Bull Bellow": "Roar" };
// Hand size from Wit: 3 + Wit/HAND_WIT_DIV (18), then mods.handSize. Mental under 15: one fewer. Wit under HAND_WIT_LOW (9): one fewer. Held to 1..5.
const HAND_BASE = 3, HAND_WIT_DIV = 18, HAND_MIN = 1, HAND_MAX = 5, HAND_WIT_LOW = 9;
const DRAIN_STATUS_HOURS = 8;   // a lingering cap cut after a loss lasts this many hours unless rest or a tonic clears it
// Mental merged into Will (v0.26). In a fight a "mental" effect drains the target's Will for the fight by n (v0.29: card numbers are Will itself; fight drains clear afterwards);
// a fighter whose Will was eroded and sits at WILL_BREAK or lower loses (cause "mental"). Out of a fight, "mental" fx move c.strain (Will lost until restored: n x MENTAL_TO_WILL).
// Will 0 out of a fight is the Hollow bad end. Stats add to cards a little: +1 per STAT_CARD_DIV points of the card's stat (the tag table, content/tags/). Numbers PROVISIONAL.
const WILL_BREAK = 3, MENTAL_TO_WILL = 0.25, WILL_LOSS_STRAIN = 1.25, WILL_LOW = 4;   // WILL_LOW: under it, one card fewer in hand and compulsions bite (was Mental under 15)
const CORE_TAGS = ["Physical", "Magical", "Item", "Trick", "Strategy", "Status"];   // every card has exactly one core (shown on its face); its tags are sub-tags (hover). docs/COMBAT.md
const CRIT_SCALE = 0.135, CRIT_DIV = 20, CRIT_CAP = 0.48, CRIT_MULT = 1.5;   // Luck crit chance = min(CRIT_CAP, CRIT_SCALE * ln(1 + Luck / CRIT_DIV)); a crit multiplies the hit by CRIT_MULT
const STAT_CARD_DIV = 20;   // +1 per 20 points of the card's stat (old: per 4 on the 1-10 scale)
const PASS_BLOCK = 3;          // passing your turn (no card) braces you for this much block
const SCALE_CAP = 4;           // "+1 per <species> part" bonuses stop at +4 (a full-blooded foe is not 7 stronger)
const TONIC_VIALS = ["vial_seal", "vial_otter", "vial_rat", "vial_goblin"];   // Perryn tonic stall rotating vial of the day
const TONIC_VIAL_COST = 15;
const FOE_DROP_CHANCE = 0.25;  // default chance a beaten foe drops its species vial (or custom drops entry)
const EXPOSE_MULT = 1.5;       // Analyze-style "expose": the next hit on the foe's weak track lands x1.5
const TF_PRESSURE_THRESHOLD = 3;   // pressure needed to convert one more part
const ATTUNE_PARTS = 4;           // visible parts of one species that make you 'attuned' (double TF pressure)
const SPECIES_KIN = { walrus: ["seal"], werewolf: ["dog"] };  // once you have a unique part of the key, these species' parts also count toward it (walrus reuses seal body parts)
const MAX_CURSES = 8;             // persistent curses carried at once (the St. Angus herd can stack several)
const HEIGHT_STEP = 8, HEIGHT_MIN = 60;   // no top: past giant only the words change
const GOAL_CHANCE = 0.5;   // a goal step's chance in item mode when it sets none (src/goals.js)
const GOAL_FAILSAFE = { fx: [{ k: "hp", n: 5 }, { k: "lust", n: 3 }] };   // an item goal that changed nothing (CoC: a small heal and some lust); a goal may set its own or false
// Goal-form size steps (src/goals.js sizeSteps): every species / variant goal form targets height, weight, tone, hips and ass.
// Targets: the form / variant height; weight / tone from its build preset (+ frame); hips / ass from its frame, else TF_SIZE_FRAME_DEFAULT.
const TF_SIZE_FRAME_DEFAULT = { hips: 5, ass: 5 };
const TF_SIZE_STEP = { height: [4, 10], weight: [3, 7], tone: [3, 7], hips: [1, 2], ass: [1, 2] };   // per size step: random magnitude toward the target (height cm, the rest points / rating), never past it
const TF_SIZE_CHANCE = 0.9;   // item mode: roll chance of a size step (GOAL_CHANCE is 0.5)   // item mode: roll chance of a size step (GOAL_CHANCE is 0.5)
   // pick mode: weight of each open size step against 1 per candidate part step (tuned so size lands about when parts finish)
// Exploding TF slots (src/goals.js runGoal): each use has a PART slot and a separate SIZE slot. A slot makes its base change(s), then each success
// has TF_EXPLODE_CHANCE to chain one more change, up to TF_EXPLODE_CAP changes per slot (a rare long chain). Tuned so a full TF finishes in about 10 uses.
const TF_EXPLODE_CHANCE = 0.5, TF_EXPLODE_CAP = 5;
const TF_SIZE_BASE = 3;
const TF_ORGAN_STEP = { cock: [0.5, 1.5], girth: [0.1, 0.3], balls: [0.15, 0.4], pussy: [0.5, 1.5], bust: [2, 4] };   // organ size steps: cock length / pussy depth (in), girth, balls, breast cups
const TF_ORGAN_FAR = 0.5;   // an organ size step moves at least this share of the remaining distance   // size changes the size slot starts with
const TF_SIZE_FAR = { height: 0.4, weight: 0.4, tone: 0.4, hips: 0.5, ass: 0.5 };   // a size step moves at least this share of the remaining distance (bigger jumps when far)
const TF_STEP_MAX = 3;   // PACE: the most base part changes one TF use starts with (the part slot); exploding rolls can add more, and size changes have their own slot (src/goals.js)
// TF thresholds: the first time your body meets the condition (via a transformation), you gain the curse (once per run).
// v0.6: only one is left, so curses stay rare.
const TF_CURSES = [
  { id: "needy", when: { spGte: ["demon", 3] }, pool: ["Needy"] }
];
const LUST_PER_TURN_CAP = 24;  // incoming lust per foe card
const TAKEOVER_STEP = 15;           // Lust per takeover level (levels 0-6; level 6 = lust 90+)
const TAKEOVER_MAX = 6;


// ---------------------------------------------------------------- KINKS (v0.7)
// Imposed conditions (curses, events, TF, demons). While you carry one, "Fantasize" blocked cards (unplayable, like lust takeover) enter your
// hand, more often as Lust climbs. The card's line is generated from the foe you are fighting: the first of KINKS[id].tags (in order) that the
// foe's kinkTags has picks the line. No matching tag = no card at all (there is no fallback line). Straight / gay are different: they pick the line by the
// foe's sex vs. yours and fixate on the matching body parts with real measurements.  Lines are short placeholder prose, no dialogue.
// Line tags: [race] [his] [him] [hands] [covering] [chest] [cockadj] [girthadj] [cup] [height] (a size word) and [if cock]..[else]..[/if].
const MAX_KINKS = 3;
const KINK_REMOVE_COST = 25;
const KINK_CARD_LUST = 3;


// ======================================================================
// WORLD DATA (v0.5): islands, event deck, scenes. ALL PROSE HERE IS PLACEHOLDER: short and plain on purpose.
// The owner is writing the real tone with us, line by line. Do not add NPC dialogue (only Nuki's three canon lines, in docs/LORE.md).
// ======================================================================

// ---------------------------------------------------------------- THE SHIP and THE SEA (v0.7)
// Your ship is a location: you board it at an island's dock area and sail from it. It is a hub stub for now (sleep, look at yourself, sail,
// placeholder slots for later content, like a camp or a ship's deck). Sailing is a voyage in two legs with a sea event hand between them.
const TRAVEL = { eventChance: 0.85 };   // most voyages deal a sea hand (tests set it to 0 or 1)
const START_ISLAND = "perryn";
const START_GEAR = ["pistol", "travel_clothes", "travel_trousers", "smallclothes"];
// Clothing slots (item equip.slot: upper, lower, under, or acc = the first free accessory slot). Mudge's body sheds them (trait strips).
const CLOTH_SLOTS = ["upper", "lower", "under", "acc1", "acc2", "acc3"];   // gear a new run starts with, equipped
// Lower-body plans (docs/BODY_SYSTEM.md "Body plans"): one field, biped | taur | naga | feral.
// The plan comes from the lowerBody part's `plan` (and a legacy "taur" tag), or from fx { k: "plan", to }.
// Flags are the playable restrictions; a part may add planFlags (e.g. grip) or drop some with notPlanFlags.
const BODY_PLANS = {
  biped: { flags: [] },
  taur:  { flags: ["noPants", "noBoots", "awkwardSit", "noClimb", "quadruped", "noSwimFast"] },
  naga:  { flags: ["noPants", "noBoots", "awkwardSit", "noClimb", "slither", "swimFast"] },
  feral: { flags: ["noPants", "noBoots", "awkwardSit", "noHands", "noClimb", "quadruped", "noSwimFast"] }
};
const PLAN_IDS = Object.keys(BODY_PLANS);
const PLAN_FLAGS = ["noPants", "noBoots", "noSit", "awkwardSit", "noHands", "grip", "noClimb", "noSwimFast", "swimFast", "quadruped", "slither"];
const PLAN_FLAG_SET = new Set(PLAN_FLAGS);
// Swap scenarios (thief slots) used by content, besides enemy ids and stocks_<npc>: en_gift (En's Gift), merrin_trick (Merrin), kind_wreck (Rhess). Lint accepts these in canSwap / swap fx.
const SWAP_SCENARIOS = ["en_gift", "merrin_trick", "kind_wreck"];
// Swap scenarios whose swap takes the MIND too (docs/BODY_SYSTEM.md "Swap names"): only then does the name at the top of the sheet follow the body. Default: none, so the sheet keeps your true name
// while NPCs still call you by the body's name (until corrected). fx swap { mindTaken: true } sets it for one swap.
const SWAP_MIND_TAKEN = [];
// Pregnancy (docs/BODY_SYSTEM.md "Pregnancy"): c.preg = { kind: "live" | "eggs", by, hours, stage } lives on the BODY (a swap key), so it travels with the body.
// hours = how long the timeline runs (PLACEHOLDER numbers). stages: `at` = fraction of the timeline; `belly` = the [belly] tag while in that stage; `look` = a Look line; `log` = shown once on entering the stage
// (your own body only). `scene` = the placeholder event fired when the timeline ends (your own body: queued; a stolen body: th.flags.pregDone = kind). Stage belly / look / log filled by Writer (swap drafts).
const PREGNANCY = {
  live: { hours: 336, scene: "preg_birth", stages: [
    { at: 0, id: "early", belly: "a small, tight roundness",
      look: "There is [belly] low on you, easy to miss until your [hand] finds it.",
      log: "" },
    { at: 0.3, id: "showing", belly: "a rounded belly",
      look: "You carry [belly] now, warm and plain to see. [if tailed]Your [tail] has learned to make room for it.[/if] [if winged]Your [wings] sit a little higher when you stand.[/if]",
      log: "Your belly has begun to show, a soft curve you cannot quite hide." },
    { at: 0.6, id: "round", belly: "a heavy, round belly",
      look: "You sit with [belly] filling your lap, tight and restless, and something turns in it when you breathe. [if breasts]Your [chest] sits high and tender above it.[/if]",
      log: "Your belly is heavy now, and something moves in it." },
    { at: 0.85, id: "heavy", belly: "a very heavy belly",
      look: "You carry [belly], hanging low and huge, and your [legs] stand a little apart to make room for it. You keep a [hand] under it when you walk. [if breasts]Your [chest] is full and sore against the top of it.[/if]",
      log: "You are very near your time; your belly is low and heavy, and it will not be long." } ] },
  eggs: { hours: 168, scene: "preg_lay", stages: [
    { at: 0, id: "early", belly: "a small, tight roundness",
      look: "There is [belly] low on you, a close, clustered weight rather than a single swell.",
      log: "" },
    { at: 0.4, id: "full", belly: "a belly full of eggs",
      look: "You carry [belly], firm and smooth, and the shapes of them sit close together under your [hand]. [if tailed]Your [tail] rides a little high to clear the new curve.[/if] [if winged]Your [wings] shift when you stoop.[/if]",
      log: "The eggs have grown; your belly is round and firm with them." },
    { at: 0.8, id: "heavy", belly: "a belly heavy with eggs",
      look: "You carry [belly], tight, low, packed and ready, and when you press gently with your [hands] you can feel each one. [if breasts]Your [chest] is tender above the weight of them.[/if]",
      log: "The eggs are ready; you will have to lay them soon." } ] }
};
// OPEN OCEAN (docs/WORLD.md "Open ocean"): the "sea" island (content/islands/sea.js) has one zone per waters tier. THE one place that maps tiers, zones and islands:
//   zone = the sea island's zone for that tier; islands = the islands TAGGED with the tier (list, or "*" = every island not named in another tier). A harbour sails out to the zone of its own island's tier;
//   from a zone you sail to islands of that tier, or move to the next zone by its link (outer_reaches and distant_tides are locked by the boat upgrade flags on the zones). A voyage between islands is the higher of its two tiers.
const WATERS = {
  inner:   { zone: "inner_waters",  islands: ["perryn", "tsuzumi", "scalefall", "stangus"] },
  outer:   { zone: "outer_reaches", islands: ["jungle", "desert"] },
  distant: { zone: "distant_tides", islands: "*" }
};
const WATERS_ORDER = ["inner", "outer", "distant"];
const SEA_ENTER_H = 2, SEA_ZONE_H = 4;   // hours: a harbour out to its sea zone; a sea zone to an island (placeholder numbers)
const seaHours = (a, b) => ((a === "sea" || b === "sea") ? SEA_ZONE_H : 0) || SEA_HOURS[a + "-" + b] || SEA_HOURS[b + "-" + a] || 8;
// Bounties (src/bounty.js). Default outcome numbers (a FS.bounty `outcomes` entry overrides any of them): turnin pays `reward` and rep with the issuer; bribe pays a share of the reward and costs issuer rep,
// gives rep with the target's side (`side`); release is free, costs issuer rep and gives side rep. PLACEHOLDER numbers.
const BOUNTY_MAX_ACTIVE = 3;
const BOUNTY_OUTCOMES = { turnin: { issuerRep: 5, sideRep: 0 }, bribe: { coinPct: 0.5, issuerRep: -3, sideRep: 2 }, release: { coinPct: 0, issuerRep: -2, sideRep: 3 } };
const BOUNTY_POOL_DAYS = 5, BOUNTY_POOL_OPEN = 2;   // default refresh and how many a pool posts at a time
const BOUNTY_DANGER_REWARD = { safe: 0.75, rough: 1, dangerous: 1.5 };   // a rolled reward is scaled by the last lead zone's danger




// ---------------------------------------------------------------- RELIEVE (out-of-combat lust relief)
// Body-aware, explicit. Composed in order: where + body + extras + climax + after.
// Never touches corruption (test-enforced). Goes through prose() with [x]explicit[|]soft[/x] support.
// Written to docs/STYLE.md and linted strictly against docs/banned_phrases.txt.
const RELIEVE = {
  where: {},   // per island: FS.relieveWhere (content/islands/*.js)
  cock: {}, pussy: {},   // per species: FS.species({ relieve }) (content/parts/*.js)
  extras: {
    taur_cock: `[x]Being a taur makes this a problem. You can't reach your own [sex], so you rear up against a tree, [feet] scraping, and get a [hand] under your barrel. A [foot] slips. You swear and keep going.[|]Being a taur makes this awkward, and you improvise with a tree and some balance, but you get there.[/x]`,
    taur_pussy: `[x]Being a taur makes this a problem. Your [hands] can't reach, so you back up to a low branch and grind on it, [feet] shuffling[if tailed], [tail] flicked out of the way[/if]. It works.[|]Being a taur makes this awkward, and you improvise with a branch and some balance, but you get there.[/x]`,
    tail: `[x]Your [tail] curls up your thigh and joins in, pressing wherever it can reach.[|]Your [tail] flicks along with you.[/x]`,
    wings: `[x]Your [wings] flare out and shake. One wingtip drags down your side and you gasp.[|]Your [wings] twitch along with you.[/x]`,
    bust: `[x][if breasts]With your other [hand] you squeeze one of your [cup] cup breasts and roll a nipple until it goes hard.[/if][|]You give your chest some attention while you're at it.[/x]`,
    flat: `[x]With your other [hand] you rub across your flat chest and pinch a nipple until you gasp.[|]You give your chest some attention while you're at it.[/x]`,
    bigcock: `[x]It is [cockadj], and it takes both [hands] to do the job right, and the head still bumps your chin.[|]There's a lot of you to take care of.[/x]`,
    smallcock: `[x]It is [cockadj], so there's not much to grip, but the head is sensitive and you tease it until you shiver.[|]It's a small job and a sweet one.[/x]`,
    bigballs: `[x][if balls]Your [balls] are the size of [ballobj], and your [hand] is slick with precum by the time you squeeze them.[/if][|]There's a lot of tension to work out.[/x]`,
    deeppussy: `[x]Your [pussy] is [vdepth], so you have to reach to find the spot. When you find it, you grab the ground.[|]It's a thorough job.[/x]`
  },
  climax: { cock: {}, pussy: {} },
  climaxDefault: { cock: "You cum with a [sound], all over your [hand].", pussy: "You cum with a [sound], thighs clamped tight on your [hand]." },   // placeholder: used when the dominant species has no climax line
  after: [
    `You lie back and breathe. The edge is off.`,
    `You wipe your [hand] on the grass and lie there until your legs work again.`,
    `You stay put a few minutes with your eyes shut. When you stand up your head is quiet.`
  ],
  nothing: `You're not wound up right now. You give yourself a quick touch anyway, and it's pleasant.`,
  RELIEF: 60
};

// ---------------------------------------------------------------- TAKEOVER LOSS (shown when a fight ends by lust after deep takeover)
// Body-aware; goes through prose(). The enemy's own loss scene follows.
const TAKEOVER_LOSS = [
  `[x]You stopped reading your cards a while ago. Your hand is between your legs, [if cock]around your [cockadj] cock[/if][if pussy]rubbing at your wet pussy[/if], and your knees are already on the ground. You don't decide to finish. You just do.[|]Your hands move on their own, your knees give out, and you stop trying to fight.[/x]`,
  `[x]There is nothing in your head but the next stroke. You drop your weapon, sink to the floor, and work yourself in front of everyone[if taur], rump high and tail thrown aside[/if]. When you cum, you say thank you.[|]You drop everything, sink to the floor, and give in.[/x]`,
  `[x]Every card you draw is another hand on you. [if breasts]You squeeze your breasts and moan.[/if] [if cock]Your cock is leaking onto your wrist.[/if] [if pussy]Your thighs are slick.[/if] You can't tell where the fight ended. You just know you lost.[|]Everything in your head turns to one thing, and you stop fighting it.[/x]`
];


// The pig pirate has no name yet: every file that needs it uses this one constant, so the writer swaps it in one place.
// The big orc who takes your inches at the Gloryhole is Rughar. His name is never shown on screen: he is "an orc, broad as a door, with a gold ring on one tusk".
const SIZE_ORC_NAME = "Rughar";
const PIG_PIRATE_NAME = "Cap'n Grunt";   // round brackets on purpose: it is used inside [placeholder: ...] text, where square brackets would read as a prose tag

// Masturbating needs Lust of at least this fraction of your max Lust (a percentage, because max Lust can change later; maxLust(c) in engine1.js).
const MASTURBATE_MIN_PCT = 0.3, LUST_MAX = 100;
// Fleeing a fight: your Grace + Luck + d100 against the foe's (enemy def grace / luck, default below) + d100; ties go to the foe. Enemy flag `unfleeable: true` (or fx combat unfleeable) turns it off.
const FLEE_FOE_STAT = 18;
const BET_STAT_MID = 30, BET_STAT_PER = 0.0033;   // gambling: chance moves BET_STAT_PER per point of the table's stat above BET_STAT_MID (old: 0.02 per point over 5)
// Colours (docs/BODY_SYSTEM.md): c.colors = { skin, fur, hair, eyes, cock } overrides; else the part's `color`, then GENITAL_COLORS (cock), then DEFAULT_COLORS.
// Read with colorOf(c, what); change with the `color` fx. "fur" is the covering colour (fur, feathers or scales).
const GENITAL_COLORS = { pig: "pink", human: "pink", fennec: "red", stag: "dark", demon: "red", goblin: "green", otter: "pink", seal: "grey", eel: "dark", walrus: "pink", rat: "pink", bull: "dark pink", corvid: "pink" };
const DEFAULT_COLORS = { cock: "pink", skin: "pale", fur: "brown", hair: "dark", eyes: "brown" };
const COLOR_KEYS = Object.keys(DEFAULT_COLORS);
// Femininity score, -100 (masc) to +100 (fem), DERIVED from the body (femOf, src/anatomy.js; docs/BODY_SYSTEM.md): the sum of
//   organs (cock, pussy, balls), the biggest breast row, hips / ass / tone, every `femMod` on a part, organ type, trait, curse or worn gear / clothing (equip.femMod); presentation is read from what you have, never the other way round.
//   plus the body's stored `c.fem` offset (hormones, effects, a variant's tuning), clamped to +-100. Positive = feminine.
const FEM = { cock: -20, pussy: 20, balls: -5, bustPer: 6, bustMax: 60, bustFlat: -15, hipsPer: 4, hipsBase: 3, assPer: 2, assBase: 3, tonePer: -0.25, toneBase: 45 };
// Words by score: the first row whose top is above the score. `[presentationadj]` uses all seven, `[presentation]` the three (masculine / androgynous / feminine split at +-FEM_THRESHOLD).
const FEM_WORDS = [[-60, "strongly masculine"], [-25, "masculine"], [-8, "mildly masculine"], [8, "androgynous"], [25, "mildly feminine"], [60, "feminine"], [Infinity, "strongly feminine"]];
const FEM_THRESHOLD = 20, FEM_WORD3 = { m: "masculine", n: "androgynous", f: "feminine" };
// Attraction as a range on the other body's score (orientation "men" is into masc-reading bodies, "women" into fem-reading ones; the overlap near 0 is both). null = anything.
// The old "m" / "f" checks map to a typical score (FEM_OF_SEX). An NPC's `prefers` takes one of these words or an explicit { gte, lte } range.
const ORIENT_FEM = { men: { lte: 10 }, women: { gte: -10 }, both: null, masc: { lte: 10 }, fem: { gte: -10 }, andro: { gte: -30, lte: 30 } };
const FEM_OF_SEX = { m: -50, f: 50 };
// Under 4'0" (121.9 cm) you are "tiny": the Gloryhole is out of reach, and events may call out your size.
const TINY_CM = 122;
// The Imp's Deal: after losing to an imp, the Deal is offered with this chance (rolled each time), until you sign it (flag imp_deal_signed).
const IMP_DEAL_CHANCE = 0.35;
// Placeholder imp names: signing the Deal gives you one of these (seeded pick), and the imp takes yours.
const IMP_NAMES = ["Snik", "Grubbit", "Pellick", "Vexle", "Murk", "Tibbet", "Zibble", "Crumb"];
// Beg (lust takeover card): chance that it also raises the foe's lust, and by how much (a basic lust card, Flirt, is 4).
const BEG_FOE_CHANCE = 0.5, BEG_FOE_LUST = 5;

// Item cards: an item you carry that has a `card` puts ONE copy in your deck (it replaces card.replaces, else a spare Throb). Playing it uses one up.

// Timed statuses (applied with the fx { k: "status", id }). hours: how long it lasts. stats: stat modifiers while it lasts.
// autoChoice: chance that an event-start scene picks a random non-Decline choice for you (and logs it).
const STATUSES = {
  drunk: { name: "Drunk", hours: 4, stats: { charm: 5, wit: -10 }, capMods: { wit: -20 }, autoChoice: 0.15, text: "Charm +5, Wit -10, and now and then a choice makes itself." },
  weak_knees: { name: "Weak knees", hours: 2, stats: { might: -5, grace: -5 }, text: "Might -5, Grace -5." },
  // Lingering cap cuts after a fight loss (hours and capMods can be overridden per instance). Cleared by rest, a tonic, or time.
  drain_wit: { name: "Scattered", hours: 8, drain: true, capMods: { wit: -15 }, text: "Your Wit cap is cut until this lifts (rest, a tonic, or time)." },
  drain_will: { name: "Shaken", hours: 8, drain: true, capMods: { will: -15 }, text: "Your Will cap is cut until this lifts (rest, a tonic, or time)." },
  drain_might: { name: "Enfeebled", hours: 8, drain: true, capMods: { might: -15 }, text: "Your Might cap is cut until this lifts (rest, a tonic, or time)." },
  drain_grace: { name: "Unsteady", hours: 8, drain: true, capMods: { grace: -15 }, text: "Your Grace cap is cut until this lifts (rest, a tonic, or time)." },
  drain_charm: { name: "Humbled", hours: 8, drain: true, capMods: { charm: -15 }, text: "Your Charm cap is cut until this lifts (rest, a tonic, or time)." },
  drain_luck: { name: "Jinxed", hours: 8, drain: true, capMods: { luck: -15 }, text: "Your Luck cap is cut until this lifts (rest, a tonic, or time)." }
};

// ---------------------------------------------------------------- NPCs, sub-areas, dialogue (docs/FORMATS.md). Writer's defaults: every number here is easy to change.
const NPC_TRACKS = { affection: { start: 0, min: -100, max: 100 }, lust: { start: 0, min: 0, max: 100 } };   // an NPC's own `affection` / `lust` fields override these
const EVEN_SAFE_CHANCE = 0.25;   // ambush chance for evenSafe entries while their place is safe (0)
const DANGER = { safe: { chance: 0, label: "Safe" }, rough: { chance: 0.25, label: "Rough" }, dangerous: { chance: 0.45, label: "Dangerous" } };   // sub-area danger: default encounter chance and label
// ---- Island reach (docs/FORMATS.md "Islands and zones"). `range`: the tier an island needs (0 at the start; 1 after the first core upgrade, 2 after the second, 3 maxed). The upgrades are PLACEHOLDER flags a ship system will set.
// `access`: [{ cond, why }] extra requirements (e.g. hull_reinforced for Scalefall). `travel`: "sail" (default), "trek" (zone links are treks), "plane" (needs the sea_plane flag). `noCharter`: no passage on other people's boats.
const RANGE_FLAGS = ["core_upgrade_1", "core_upgrade_2", "core_upgrade_3"];
const RANGE_WHY = "[placeholder: your ship's core cannot make that crossing yet]", PLANE_WHY = "[placeholder: that island is only reached by sea-plane]";
const TREK = { h: 6, hp: 3, text: "[placeholder] The crossing is long and dry, and it takes it out of you." };   // a trek link: hours (unless the link sets them) and a small HP drain; later: fewer choices, stat drain
const EXILE = { bounty: 1500, island: "glacea", area: "prison" };   // PLACEHOLDER threshold: a Crown bounty this big sends you to Glacea's prison instead of Perryn's cells
const STAGE_RATCHET = true;   // true: NPC stages at or above 0 never drop once reached (only negative stages can take over); false: stages follow the value both ways
const TALK_HOURS = 1;   // a conversation costs this many hours unless the conversation sets h
// Speech filters rewrite the player's dialogue lines (the original is shown struck through). First match wins; a hand-written choice `alt` always beats them.
// Only quoted (spoken) choice labels are filtered, inside the quotes. rule: stammer | bimbo | drunk | goblin | fennec | gnoll | feral (src/dialogue.js). The species voices and feral scale with how many visible parts are non-human.
// The three convict species have their own voices (cond mainSpecies); any other mostly-beast body gets feral, with its species' noises (SPECIES_NOISE). Plain humans: none.
// Places (Phase D, src/places.js): weather is derived from place and time. Weights are per kind; an island field weather: { rain: 4 } overrides entries.
const WEATHER = { clear: "clear", overcast: "overcast", rain: "rain", fog: "fog", storm: "storm" };
const WEATHER_DEFAULT = { clear: 5, overcast: 3, rain: 2, fog: 1, storm: 0.5 }, WEATHER_BLOCK_H = 6;
const EXPLORE_HOURS = 2, EXPLORE_FIND = 0.55, EXPLORE_PITY = 2;   // an explore finds a landmark 55% of the time, and always after 2 misses in the same place
const LANDMARK_TRAVEL_H = 1;   // hours to walk to a found landmark directly (area field travelH overrides)
const FLAVOUR_CHANCE = 0.18, BOARD_MAX = 4;   // a quiet wait or rest logs an ambient line ~18% of the time; the notice board posts at most 4 unread rumours a day
const CARD_PITY = 2;   // an area with an empty table rolls its draw chance x this (so waiting is not a dead end); a brand-new area always opens with one card if any is eligible
const AUTO_LAND = true;   // arriving on your own ship puts you on the dock, not aboard (Board your ship is one click away)
// Gambling (Phase C, content/games/): the odds are shown in words, never numbers. A table's chance is its base + a stat bonus + a streak bonus (see betChance in src/scenes.js).
const ODDS_WORDS = [[0.2, "long odds"], [0.36, "against you"], [0.46, "a little against you"], [0.54, "close to even"], [0.64, "in your favour"], [1, "good odds"]];
const BET_MIN = 0.08, BET_MAX = 0.92;   // no bet is ever a sure thing, or hopeless
const NUKI_DEBT_CAP = 150;   // the high table will not seat you while you owe Nuki this much or more
const SPEECH_FILTERS = [
  { id: "stammer", cond: { curse: "Hair Trigger" }, rule: "stammer" },
  { id: "drunk", cond: { status: "drunk" }, rule: "drunk" },
  { id: "bimbo", cond: { flag: "bimbo" }, rule: "bimbo" },   // no bimbo curse exists yet: the flag stands in for it
  { id: "goblin", cond: { mainSpecies: "goblin" }, rule: "goblin" },
  { id: "fennec", cond: { mainSpecies: "fennec" }, rule: "fennec" },
  { id: "gnoll", cond: { mainSpecies: "gnoll" }, rule: "gnoll" },
  { id: "seal", cond: { mainSpecies: "seal" }, rule: "seal" },
  { id: "eel", cond: { mainSpecies: "eel" }, rule: "eel" },
  { id: "walrus", cond: { mainSpecies: "walrus" }, rule: "walrus" },
  { id: "panda", cond: { mainSpecies: "panda", not: { understands: "panda" } }, rule: "panda" },   // panda form: a foreign tongue; skipped if the listener understands panda
  { id: "feral", cond: { tag: "monstrous" }, rule: "feral" }
];
// Species noise blocks, one per species id (mainSpecies): speech = feral speech noises (dialogue.js), climax = what [sound] draws in relief / sex prose. `_` is the fallback for both.
// Add or extend with FS.voice (content/parts/_voices.js); a species with no block uses `_`.
const SPECIES_NOISE = { _: { speech: ["*grr*", "*huff*"], climax: ["gasp", "groan", "shudder", "moan"] } };
const voiceOf = (sp, kind) => ((SPECIES_NOISE[sp] || {})[kind] || SPECIES_NOISE._[kind]);
