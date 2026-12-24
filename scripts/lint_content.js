// Content lint: loads src/registry.js + src/constants.js + every content file in a bare VM (no DOM, no engine) and checks the result.
// Errors name the file, the kind and the id, e.g.  content/enemies/orc.js: enemy "orc": unknown species "orcc"
// Used by scripts/build.js (a failing lint stops the build); run on its own with: node scripts/lint_content.js
const vm = require("vm"), fs = require("fs"), path = require("path");

const TABLES = ["TF_POOLS", "BOUNTIES", "BOUNTY_POOLS", "WATERS", "WATERS_ORDER", "BOUNTY_OUTCOMES", "PREGNANCY", "SWAP_SCENARIOS", "SCENE_CHOICES", "WEATHER", "RUMOURS", "GAMES", "TRAITS", "FACTIONS", "ORIENTATIONS", "PRONOUNS", "DECK_TEMPLATES", "FOE_COPIES", "FOE_FILL", "CARD_POOLS", "CARD_RENAME", "FIGHT_GRANTS", "START_GEAR", "DECK_SIZE", "CORE_TAGS", "TAGS", "LORE", "LORE_AKA", "BASE_SPARE", "CARDS", "CURSES", "ITEMS", "ENEMIES", "KINKS", "BAD_ENDS", "ISLANDS", "SCENES", "EVENTS", "NOTES", "NPCS", "FORMS", "PARTS", "SPECIES_LABEL", "ENDOW_BASE", "GENITAL_SHAPE", "ORGANS", "SPECIES_ORGAN", "VARIANTS", "GOALS", "BUILD_PRESETS", "ORIENT_FEM",
  "TF_PRIORITY", "SEA_HOURS", "SHIP", "SEA", "RELIEVE", "SRC", "ORIGINS", "STATS", "TOD", "BASE_DECK", "TF_CURSES", "START_ISLAND", "SLOT_IDS", "STATUSES", "PIG_PIRATE_NAME", "WEEKDAYS", "DIALOGUE", "AREA_SETS", "ZONES", "AREA_ALIAS", "CREATE", "RANGE_FLAGS", "DANGER", "SPEECH_FILTERS"];
const RARITIES = ["common", "local", "timed", "unique", "fixed"], REASONS = ["none", "contagious", "converter"];
const SCENE_FX = ["depth", "dealRoll", "dealBuy", "dealRead", "dealCut", "copyBody", "applyKit", "levelPick", "levelDrain", "randomTf", "sellAt", "sell", "hunter", "bountyCur", "bountyAccept", "bountyComplete", "bountyAbandon", "bountyFight", "nights", "nightsRoll", "pregnant", "organ", "cap", "shipReport", "unlockNpc", "loseNpc", "learnName", "correctName", "bred", "stocksDecline", "stripClothes", "stocksReport", "trait", "untrait", "bounty", "clearBounty", "payBounty", "sentence", "escapeSentence", "prison", "stocksSwap", "income", "incomeSet", "incomeStop", "tamFund", "rep", "recruit", "deckFrom", "climax", "xp", "stretch", "capacity", "pro", "deckRoll", "cleanseCard", "gearSkill", "cowgirl", "roll", "rename", "badEnd", "learn", "lust", "mental", "coin", "stat", "pressure", "hp", "flag", "unflag", "combat", "healFull", "corr", "cleanse", "tf", "tfPart", "curse", "libido", "item", "kink", "unkink", "uncurse", "uncurseAll", "time", "moveTo", "swap", "swapBack", "rollFlag", "unlock", "grow", "record", "board", "status", "sizeThief", "returnInches", "debt", "discover", "rumour", "poster", "flagPart", "setGenitals", "hexGenitals", "dispelHex", "affection", "npcFlag", "npcPro", "npcAway", "talk", "clearDrain", "color", "plan"];
const CARD_FX = ["randomTf", "stuck", "unstick", "selfStat", "foeLust", "dmg", "block", "draw", "heal", "lust", "selfLust", "selfDmg", "pressure", "mental", "selfMental", "skip", "weaken", "expose", "corr", "tf", "tfPart", "grow", "cowgirl", "drain", "buff", "organ", "color"];
const CARD_KEYS = ["core", "needs", "stuck", "next", "text", "tags", "fx", "trig", "replaces", "cd", "tele", "keepOnSwap", "exhaust", "unplayable", "clear", "junk", "filler", "tf", "sp", "takeover", "level", "needAny", "needTag", "notTag", "kink", "item", "flavor", "dumbAs"];
const COND_KEYS = ["beak", "notBeak", "coinGteFlag", "repLt", "hasCard", "cardTag", "remote", "hunterPay", "bounty", "bountyOutcome", "waters", "pregnant", "eggs", "nights", "nightsDone", "thief", "extraChoices", "color", "notColor", "notPart", "fem", "prefers", "gender", "hasBalls", "cockType", "notCockType", "pussyType", "notPussyType", "build", "variant", "measure", "npcTag", "incomeActive", "notIncome", "presents", "hasCock", "hasPussy", "npcWants", "npcAway", "npcHere", "tamFundGte", "tamFundLt", "tamFundAfford", "part", "mutCard", "tag", "notTag", "tagAny", "corrGte", "corrLt", "willGte", "willLt", "lustGte", "lustLt", "coinGte", "spGte", "hasCurse", "item", "notItem", "statGte", "hasKink", "kink", "canSwap", "aboard", "libidoGte",
  "curse", "notCurse", "orient", "notOrient", "tod", "notTod", "dayGte", "visitedHoursGte", "depthGte", "depthLt", "depth", "flag", "notFlag", "enemyLustGte", "blocked", "notBlocked", "fit", "fitVag", "fitAss", "fits", "fitsStretch", "tooBig", "npcFits", "npcFitsStretch", "npcTooBig", "insert", "size", "sizeGte", "sizeLte", "biggerThanNpc", "smallerThanNpc", "sameSizeNpc", "gaped", "weather", "notWeather", "found", "rumour", "debtGte", "debtLt", "prej", "notPrej", "npc", "stage", "lustStage", "affectionGte", "affectionLt", "npcLustGte", "npcLustLt", "npcFlag", "notNpcFlag", "seen", "notSeen", "status", "notStatus", "anyOf", "allOf", "bountyGte", "bountyLt", "wanted", "notWanted", "bountyAfford", "repGte", "sentenced", "stocksPrisoner", "stocksOpen", "misnamed", "named", "notNamed", "npcKnowsName", "mainSpecies", "shipReported", "npcUnlocked", "npcLost", "not", "inHeat", "bred", "wearing", "notWearing", "plan", "planFlag", "understands"];
const ENEMY_KEYS = ["template", "fill", "hpScale", "meet", "level", "deck", "name", "species", "archetype", "hp", "reason", "body", "tags", "kinkTags", "corruptionOnLoss", "lossCurse", "lossCurseChance", "lossTf", "lossChoice", "lust", "desc", "moves", "mental", "weak", "goal", "heightRange", "variants", "grace", "luck", "unfleeable", "fit", "prefer", "fitVag", "preferVag", "fitAss", "preferAss", "prejudice", "lasting", "drops"];
const SIZE_IDS = ["tiny", "small", "average", "large", "huge", "giant"];   // keep in step with SIZES in src/constants.js
const BLURB_MAX = 60;   // event card line length
const EVENT_KEYS = ["once", "weather", "boost", "sea", "blurb", "warn", "r", "title", "h", "text", "fx", "choices", "cond", "at", "area", "time", "route", "cooldown", "w", "npc", "scenario", "lasts", "hours", "days", "unique", "sentence", "meets"];
const CHOICE_KEYS = ["bet", "xp", "text", "cond", "why", "fx", "next", "h", "check", "pass", "fail", "roll", "decline", "show", "ifUnmet", "gates"];
const BODY_FX = ["sizeThief", "setGenitals", "hexGenitals"];   // effects that change your body in a way a foe would need a TF reason for: a roll outcome using one must say reason: "contagious" or "converter"
const PART_KEYS = ["noTf", "femMod", "name", "noun", "hand", "foot", "feet", "flags", "words", "species", "tags", "desc", "tf", "passives", "cards", "heightMod", "hpMod", "shape", "color", "stats", "capMods", "plan", "planFlags", "notPlanFlags"];
const slug = s => s.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

function load(bundleParts) {   // bundleParts: [{file, text}]; returns {ctx, errors}
  const errors = [], ctx = vm.createContext({});
  for (const part of bundleParts) {
    try { vm.runInContext(part.text, ctx, { filename: part.file }); }
    catch (e) {
      const where = (e.stack || "").split("\n").find(l => l.includes(part.file)) || "";
      const m = /:(\d+)(?::\d+)?\)?$/.exec(where.trim());
      errors.push(`${part.file}${m ? ":" + m[1] : ""}: ${e.name === "SyntaxError" ? "syntax error: " : ""}${e.message}`);
      if (e.name === "SyntaxError" || /duplicate|is not defined|Cannot read/.test(e.message)) continue;
    }
  }
  return { ctx, errors };
}

function check(ctx) {
  const errors = [];
  let T; try { T = vm.runInContext("({" + TABLES.join(",") + "})", ctx); } catch (e) { return ["could not read the content tables: " + e.message]; }
  const file = (kind, id) => T.SRC[kind + ":" + id] || "(generated)";
  const E = (kind, id, msg) => errors.push(`${file(kind, id)}: ${kind} "${id}": ${msg}`);
  const warnings = [], W = (kind, id, msg) => warnings.push(`${file(kind, id)}: ${kind} "${id}": ${msg}`);   // cross-reference findings that may be legit: reported, never fail the build
  // every tag a body can carry: part tags, species ids, and the tags derive() adds (src/body.js); byLust / byHp are hasTag() specials
  const knownTags = new Set(["passing", "supernatural", "mixed", "monstrous", "large", "small", "tiny", "corrupt", "bigcock", "tinycock", "bigbust", "bigass", "masc", "femme", "andro", "swelling", "male", "female", "herm", "neuter", "cock", "pussy", "balls", "multicock", "multi", "multirow", "slow", "byLust", "byHp", "byMental", "bySubmit", "naked", "topless", "bare_below"]);
  Object.keys(T.PARTS).forEach(s => Object.keys(T.PARTS[s]).forEach(p => (T.PARTS[s][p].tags || []).concat(T.PARTS[s][p].species || []).forEach(x => knownTags.add(x))));
  Object.keys(T.SPECIES_LABEL).forEach(x => knownTags.add(x));
  Object.keys(T.ORGANS || {}).forEach(k => Object.keys(T.ORGANS[k]).forEach(o => (T.ORGANS[k][o].tags || []).forEach(x => knownTags.add(x))));   // organ type tags
  Object.keys(T.CURSES).forEach(id => (T.CURSES[id].bodyTags || []).forEach(x => knownTags.add(x)));   // lasting effects and worn gear read as tags (src/wear.js)
  Object.keys(T.ITEMS).forEach(id => ((T.ITEMS[id].equip || {}).tags || []).forEach(x => knownTags.add(x)));
  Object.keys(T.TRAITS || {}).forEach(x => { knownTags.add(x); ((T.TRAITS[x] || {}).tags || []).forEach(t => knownTags.add(t)); });   // body traits read as tags ([if stank])
  const npcOk = id => has(T.NPCS, id) || has(T.ENEMIES, id);
  const tagRef = (kind, id, tg, where) => {   // a body tag, or "slot:part id"
    if (typeof tg !== "string") return;
    if (/^(rain|fog|storm|overcast|clear|fits|fitsstretch|toobig|npcfits|npcfitsstretch|npctoobig|size|sizegte|sizelte|npcsize|gaped|insert|bigger_than_npc|smaller_than_npc|same_size_npc|much_bigger_than_npc|much_smaller_than_npc|blocked|npctag)(:|$)/.test(tg)) return;   // engine conds (Phase A, src/prose.js condTrue), including [if blocked:cock|pussy|relieve]
    if (tg.indexOf(":") > 0) { const [s, pid] = tg.split(":"); if (!(T.PARTS[s] && T.PARTS[s][pid])) W(kind, id, `${where}: tag "${tg}" names part ${s}.${pid}, which does not exist`); }
    else if (!knownTags.has(tg)) W(kind, id, `${where}: tag "${tg}" is not carried by any part or derived by the engine`);
  };
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const sceneOk = id => has(T.SCENES, id);
  // `next` is a scene id or a branch list [{ cond, scene }, ..., "fallback"]; nextIds returns every scene it names (or null for a malformed one)
  const nextIds = n => Array.isArray(n) ? n.map(e => (typeof e === "string" ? e : isObj(e) && typeof e.scene === "string" ? e.scene : null)) : [n];
  const nextOk = (n, kind, id, w) => { if (Array.isArray(n)) { if (!n.length) E(kind, id, `${w}: a next list cannot be empty`); n.forEach(e => { if (isObj(e) && e.cond) walkCond(kind, id, e.cond, w + " next"); if (isObj(e)) Object.keys(e).forEach(k => { if (!["cond", "scene"].includes(k)) E(kind, id, `${w}: next entry has unknown field "${k}"`); }); });
      if (n.length && !(typeof n[n.length - 1] === "string" || (isObj(n[n.length - 1]) && !n[n.length - 1].cond))) E(kind, id, `${w}: the last entry of a next list needs to be a fallback (a plain scene id)`); }
    return nextIds(n).every(x => x && sceneOk(x)); };
  const unknownKeys = (kind, id, o, allowed) => Object.keys(o).forEach(k => { if (!allowed.includes(k)) E(kind, id, `unknown field "${k}" (allowed: ${allowed.join(", ")})`); });
  const species = Object.keys(T.SPECIES_LABEL), slots = ["head", "covering", "arms", "lowerBody", "tail", "wings"];

  // ---- cross-reference walker for conditions and effects (scenes, events, islands, ship, sea, curses, cards)
  function walkCond(kind, id, c, where) {
    if (!isObj(c)) { E(kind, id, `${where}: a cond must be an object`); return; }
    Object.keys(c).forEach(k => { if (!COND_KEYS.includes(k)) E(kind, id, `${where}: unknown cond key "${k}"`); });
    if (c.item && !has(T.ITEMS, c.item)) E(kind, id, `${where}: cond item "${c.item}" does not exist`);
    if (c.notItem && !has(T.ITEMS, c.notItem)) E(kind, id, `${where}: cond notItem "${c.notItem}" does not exist`);
    [c.curse, c.notCurse].forEach(x => { if (x && !has(T.CURSES, x)) E(kind, id, `${where}: cond curse "${x}" does not exist`); });
    [].concat(c.hasCard || []).forEach(x => { if (!has(T.CARDS, x)) E(kind, id, `${where}: cond hasCard "${x}" is not a card`); });
    [].concat(c.cardTag || []).forEach(x => { if (!T.CORE_TAGS.includes(x) && !has(T.TAGS, x)) E(kind, id, `${where}: cond cardTag "${x}" is not a core tag or a registered tag`); });
    if (c.kink && !has(T.KINKS, c.kink)) E(kind, id, `${where}: cond kink "${c.kink}" does not exist`);
    if (c.spGte && !species.includes(c.spGte[0])) E(kind, id, `${where}: cond spGte names unknown species "${c.spGte[0]}"`);
    if (c.statGte) Object.keys(c.statGte).forEach(s => { if (!T.STATS.includes(s)) E(kind, id, `${where}: cond statGte unknown stat "${s}"`); });
    ["tag", "notTag", "tagAny"].forEach(k => { if (c[k] != null) [].concat(c[k]).forEach(tg => tagRef(kind, id, tg, `${where}: cond ${k}`)); });
    if (typeof c.canSwap === "string" && !has(T.ENEMIES, c.canSwap) && !T.SWAP_SCENARIOS.includes(c.canSwap) && !/^stocks_/.test(c.canSwap)) W(kind, id, `${where}: cond canSwap "${c.canSwap}" is not a swap scenario (an enemy id, stocks_<npc>, or SWAP_SCENARIOS in src/constants.js)`);
    if (c.bounty && !(isObj(c.bounty) && (c.bounty.id == null || has(T.BOUNTIES, c.bounty.id)))) E(kind, id, `${where}: cond bounty needs { id?, state } with a bounty id (FS.bounty)`);
    if (c.bounty && c.bounty.state != null && ![].concat(c.bounty.state).every(x => ["open", "active", "done", "turnin", "bribe", "release"].includes(x))) E(kind, id, `${where}: cond bounty state is open, active, done, turnin, bribe or release`);
    if (c.bountyOutcome != null && !has(T.BOUNTY_OUTCOMES, c.bountyOutcome)) E(kind, id, `${where}: cond bountyOutcome is turnin, bribe or release`);
    if (c.waters != null && ![].concat(c.waters).every(x => has(T.WATERS, x))) E(kind, id, `${where}: cond waters is one of ${Object.keys(T.WATERS).join(", ")} (WATERS in src/constants.js)`);
    if (c.pregnant != null && ![true, false, "eggs", "live"].includes(c.pregnant)) E(kind, id, `${where}: cond pregnant is true, false, "live" or "eggs"`);
    if (c.nights && !(isObj(c.nights) && typeof c.nights.id === "string" && ["gte", "gt", "lt", "eq"].some(k => typeof c.nights[k] === "number"))) E(kind, id, `${where}: cond nights needs { id, gte | gt | lt | eq }`);
    if (c.nightsDone != null && typeof c.nightsDone !== "string") E(kind, id, `${where}: cond nightsDone is a counter id`);
    if (c.extraChoices != null && !has(T.SCENES, c.extraChoices)) E(kind, id, `${where}: cond extraChoices "${c.extraChoices}" is not a scene`);
    if (typeof c.thief === "string" && !has(T.ENEMIES, c.thief) && !T.SWAP_SCENARIOS.includes(c.thief) && !/^stocks_/.test(c.thief) && !has(T.NPCS, c.thief)) W(kind, id, `${where}: cond thief "${c.thief}" is not a swap scenario`);
    [].concat(c.status || [], c.notStatus || []).forEach(s => { if (!has(T.STATUSES, s)) E(kind, id, `${where}: cond status "${s}" does not exist (STATUSES in src/constants.js)`); });
    if (c.npc && (c.stage || c.lustStage)) { const d = T.NPCS[c.npc] || T.ENEMIES[c.npc] || {}; [].concat(c.stage || []).forEach(s => { if (!(d.stages || []).some(x => x.id === s)) W(kind, id, `${where}: npc "${c.npc}" has no stage "${s}"`); }); [].concat(c.lustStage || []).forEach(s => { if (!(d.lustStages || []).some(x => x.id === s)) W(kind, id, `${where}: npc "${c.npc}" has no lust stage "${s}"`); }); }
    if (c.npc && !has(T.NPCS, c.npc) && !has(T.ENEMIES, c.npc)) E(kind, id, `${where}: cond npc "${c.npc}" is not an npc or enemy`);
    ["fits", "fitsStretch", "tooBig", "npcFits", "npcFitsStretch", "npcTooBig", "gaped"].forEach(k => { if (c[k]) [].concat(c[k]).forEach(h => { if (!["vag", "ass", "mouth"].includes(h)) E(kind, id, `${where}: cond ${k} "${h}" must be vag, ass or mouth`); }); });
    ["size", "sizeGte", "sizeLte"].forEach(k => { if (c[k]) [].concat(c[k]).forEach(z => { if (!SIZE_IDS.includes(z)) E(kind, id, `${where}: cond ${k} "${z}" must be one of ${SIZE_IDS.join(", ")}`); }); });
    ["fit", "fitVag", "fitAss"].forEach(k => { if (c[k]) [].concat(c[k]).forEach(w => { if (!["small", "big", "ok", "prefer"].includes(w)) E(kind, id, `${where}: cond ${k} "${w}" must be small, big, ok or prefer`); }); });
    (c.anyOf || []).concat(c.allOf || [], c.not ? [c.not] : []).forEach(x => walkCond(kind, id, x, where));
  }
  function walkFx(kind, id, fx, where, cardFx) {
    if (!Array.isArray(fx)) { E(kind, id, `${where}: fx must be a list`); return; }
    fx.forEach((f, i) => {
      const w = `${where} fx[${i}]`;
      if (!isObj(f) || typeof f.k !== "string") { E(kind, id, `${w}: each effect needs a "k" (kind)`); return; }
      if (f.cond) walkCond(kind, id, f.cond, w);
      if (!(cardFx ? CARD_FX : SCENE_FX).includes(f.k)) { E(kind, id, `${w}: unknown effect kind "${f.k}"`); return; }
      if ((f.k === "capacity" || (f.k === "stretch" && f.hole)) && !["vag", "ass", "mouth"].includes(f.hole)) E(kind, id, `${w}: ${f.k} hole "${f.hole}" must be vag, ass or mouth`);
      if ((f.k === "tf" || f.k === "pressure") && !(f.k === "pressure" && (f.form === "foe" || f.form === "self")) && !(f.k === "tf" && f.form === "random") && !goalId(f.goal || f.form)) E(kind, id, `${w}: ${f.k} ${f.goal ? "goal" : "form"} "${f.goal || f.form}" is not a form, variant or goal`);
      if (f.k === "swap") { if (f.npc != null && !has(T.NPCS, f.npc)) E(kind, id, `${w}: swap npc "${f.npc}" is not an NPC`); if (f.by != null && !has(T.ENEMIES, f.by)) E(kind, id, `${w}: swap by "${f.by}" is not an enemy id`);
        if (f.scenario != null && !has(T.ENEMIES, f.scenario) && !T.SWAP_SCENARIOS.includes(f.scenario) && !/^stocks_/.test(f.scenario)) W(kind, id, `${w}: swap scenario "${f.scenario}" is not an enemy id or one of SWAP_SCENARIOS (src/constants.js)`); if (f.npc == null && f.by == null) W(kind, id, `${w}: swap needs { npc } (an NPC's body) or { by } (an enemy id)`); }
      if ((f.k === "bountyAccept" || f.k === "bountyAbandon" || f.k === "bountyFight" || f.k === "bountyCur") && f.id != null && !has(T.BOUNTIES, f.id)) E(kind, id, `${w}: ${f.k} bounty "${f.id}" does not exist (FS.bounty)`);
      if (f.k === "bountyCur" && f.id == null) E(kind, id, `${w}: bountyCur needs an id`);
      if (f.k === "bountyComplete" && !has(T.BOUNTY_OUTCOMES, f.outcome)) E(kind, id, `${w}: bountyComplete outcome must be turnin, bribe or release`);
      if (f.k === "pregnant" && f.kind !== "none" && !has(T.PREGNANCY, f.kind)) E(kind, id, `${w}: pregnant kind "${f.kind}" must be "live", "eggs" or "none" (PREGNANCY in src/constants.js)`);
      if ((f.k === "nights" || f.k === "nightsRoll") && typeof f.id !== "string") E(kind, id, `${w}: ${f.k} needs an id`);
      if (f.k === "nightsRoll" && !(Number.isInteger(f.min) && Number.isInteger(f.max) && f.max >= f.min)) E(kind, id, `${w}: nightsRoll needs integer { min, max }`);
      if (f.k === "organ") organFxCheck(f, m => E(kind, id, `${w}: organ ${m}`));
      if (f.k === "randomTf" && f.pool != null && ![].concat(f.pool).every(x => has(T.TF_POOLS, x))) E(kind, id, `${w}: randomTf pool "${f.pool}" is not a tf pool (FS.tfPool)`);
      if (f.k === "stuck" && !(has(T.CARDS, f.card) && T.CARDS[f.card].stuck)) E(kind, id, `${w}: stuck card "${f.card}" needs to be a card with stuck: true`);
      if (f.k === "hunter" && !["meet", "fight", "pay", "gone"].includes(f.act)) E(kind, id, `${w}: hunter act must be meet, fight, pay or gone`);
      if (f.k === "tfPart" && !(T.PARTS[f.slot] && T.PARTS[f.slot][f.id])) E(kind, id, `${w}: tfPart part "${f.slot}.${f.id}" does not exist`);
      if (f.k === "curse") (f.pool || (f.id ? [f.id] : [])).forEach(c => { if (!has(T.CURSES, c)) E(kind, id, `${w}: curse "${c}" does not exist`); });
      if (f.k === "copyBody") { const t = ["npc", "variant", "enemy"].filter(x => f[x] != null); if (t.length > 1) E(kind, id, `${w}: copyBody takes one target (npc, variant or enemy), or none for the foe`);
        if (f.npc && !has(T.NPCS, f.npc)) E(kind, id, `${w}: copyBody npc "${f.npc}" does not exist`); if (f.variant && !has(T.VARIANTS, f.variant)) E(kind, id, `${w}: copyBody variant "${f.variant}" does not exist`); if (f.enemy && !has(T.ENEMIES, f.enemy)) E(kind, id, `${w}: copyBody enemy "${f.enemy}" does not exist`); }
      if (f.k === "uncurse" && f.id && f.id !== "any" && !has(T.CURSES, f.id)) E(kind, id, `${w}: uncurse "${f.id}" does not exist`);
      if ((f.k === "kink" || f.k === "unkink") && f.id && !has(T.KINKS, f.id) && !["random", "any"].includes(f.id)) E(kind, id, `${w}: kink "${f.id}" does not exist`);
      if (f.k === "learn" && !has(T.CARDS, f.card)) E(kind, id, `${w}: learn card "${f.card}" does not exist`);
      if (f.k === "item" && !has(T.ITEMS, f.id)) E(kind, id, `${w}: item "${f.id}" does not exist`);
      if (f.k === "discover") { const I2 = T.ISLANDS[f.island || ""]; if (f.island && !I2) E(kind, id, `${w}: discover island "${f.island}" does not exist`); else if (!f.island && !Object.values(T.ISLANDS).some(X => X.areas[f.area])) E(kind, id, `${w}: discover area "${f.area}" is not an area of any island`); else if (I2 && !I2.areas[f.area]) E(kind, id, `${w}: "${f.area}" is not an area of ${f.island}`); }
      if (f.k === "rumour" && !has(T.RUMOURS, f.id)) E(kind, id, `${w}: rumour "${f.id}" does not exist`);
      if (f.k === "unlock" && !(f.f && has(T.ISLANDS, f.island) && T.ISLANDS[f.island].lock && T.ISLANDS[f.island].lock.cond.flag === f.f)) E(kind, id, `${w}: unlock needs { f, island } where f is the flag in that island's lock cond`);
      if (f.k === "status" && !has(T.STATUSES, f.id)) E(kind, id, `${w}: status "${f.id}" does not exist (STATUSES in src/constants.js)`);
      if (f.k === "setGenitals" && f.sex != null && f.sex !== "m" && f.sex !== "f") E(kind, id, `${w}: setGenitals sex must be "m" or "f"`);
      if (f.k === "setGenitals" && !["cock", "pussy"].every(kd => has(T.ORGANS[kd], f.set))) E(kind, id, `${w}: setGenitals "${f.set}" needs a cock and a pussy type of that id (FS.organ / FS.genitals)`);
      if (f.k === "hexGenitals") { if (f.part != null) E(kind, id, `${w}: hexGenitals uses { cock: { type, len, girth }, balls, pussy } now, not part`); if (f.cock && !has(T.ORGANS.cock, f.cock.type)) E(kind, id, `${w}: hexGenitals cock type "${f.cock.type}" does not exist`); [].concat(f.curse || []).forEach(k => { if (!has(T.CURSES, k)) E(kind, id, `${w}: hexGenitals curse "${k}" does not exist`); }); if (f.orient && !has(T.ORIENTATIONS, f.orient)) E(kind, id, `${w}: hexGenitals orient "${f.orient}" is not an orientation`); }
      if (f.k === "deckFrom" && !(has(T.ENEMIES, f.enemy) && T.ENEMIES[f.enemy].deck)) E(kind, id, `${w}: deckFrom enemy "${f.enemy}" needs a stored deck`);
      if (f.k === "applyKit" && !has(T.ENEMIES, f.id)) E(kind, id, `${w}: applyKit enemy "${f.id}" does not exist`);
      if (f.k === "income" && (typeof f.id !== "string" || typeof f.perDay !== "number" || typeof f.src !== "string")) E(kind, id, `${w}: income needs id, perDay (a number) and src (who pays)`);
      if ((f.k === "incomeSet" || f.k === "incomeStop") && typeof f.id !== "string") E(kind, id, `${w}: ${f.k} needs an id`);
      if (f.k === "tamFund" && !(f.n === "rest" || f.n > 0)) E(kind, id, `${w}: tamFund n must be a number above 0 or "rest"`);
      if (f.k === "rep" && !has(T.FACTIONS, f.f)) E(kind, id, `${w}: rep faction "${f.f}" is not in FACTIONS`);
      if (f.k === "recruit" && !has(T.NPCS, f.npc)) E(kind, id, `${w}: recruit npc "${f.npc}" does not exist`);
      if (f.k === "xp" && !(f.n > 0)) E(kind, id, `${w}: xp needs n > 0`);
      if (["tf", "cowgirl", "grow"].includes(f.k) && typeof f.n === "number" && Math.abs(f.n) > 2) W(kind, id, `${w}: ${f.k} n ${f.n}: the pace is 1-2 elements per change (the engine holds tf / cowgirl to TF_STEP_MAX)`);
      if (f.k === "badEnd" && !has(T.BAD_ENDS, f.id)) E(kind, id, `${w}: badEnd "${f.id}" does not exist`);
      if (f.k === "rename" && !(Array.isArray(f.names) && f.names.length && f.names.every(n => typeof n === "string"))) E(kind, id, `${w}: rename needs names: [a list of names]`);
      if (f.k === "roll") { if (!Array.isArray(f.list) || !f.list.length) E(kind, id, `${w}: roll needs a list of outcomes`); else f.list.forEach((o, j) => { const ow = `${w} outcome ${j + 1} ("${o.id}")`;
        if (typeof o.id !== "string" || typeof o.w !== "number") E(kind, id, `${ow}: needs an id and a weight w`);
        Object.keys(o).forEach(k => { if (!["id", "w", "cond", "unique", "reason", "text", "fx", "next", "xp"].includes(k)) E(kind, id, `${ow}: unknown field "${k}"`); });
        if (o.cond) walkCond(kind, id, o.cond, ow); if (o.fx) walkFx(kind, id, o.fx, ow); }); }
      if (f.k === "combat" && !has(T.ENEMIES, f.enemy)) E(kind, id, `${w}: combat enemy "${f.enemy}" does not exist`);
      if (f.k === "swap" && f.by && !has(T.ENEMIES, f.by)) E(kind, id, `${w}: swap by "${f.by}" is not an enemy`);
      if (f.k === "talk" && !(T.DIALOGUE[f.npc] && f.conv !== "shared" && T.DIALOGUE[f.npc][f.conv])) E(kind, id, `${w}: talk needs { npc, conv } naming a conversation in content/dialogue/${f.npc}.js`);
      if (["affection", "npcFlag", "npcPro", "npcAway"].includes(f.k) || (f.k === "lust" && f.npc)) { if (typeof f.npc === "string" && !has(T.NPCS, f.npc) && !has(T.ENEMIES, f.npc)) E(kind, id, `${w}: ${f.k} npc "${f.npc}" does not exist`); }
      if (f.k === "affection" && typeof f.n !== "number") E(kind, id, `${w}: affection needs a number n`);
      if (f.k === "npcFlag" && !f.f) E(kind, id, `${w}: npcFlag needs f (the flag name)`);
      if (f.k === "npcPro" && f.pro != null && !["he", "she", "they"].includes(f.pro)) E(kind, id, `${w}: npcPro pro must be he, she, they or null`);
      if (f.k === "moveTo" && !has(T.ISLANDS, f.loc)) E(kind, id, `${w}: moveTo island "${f.loc}" does not exist`);
      if (f.k === "stat" && !T.STATS.includes(f.s)) E(kind, id, `${w}: stat "${f.s}" does not exist`);
      if ((f.k === "drain" || f.k === "buff" || f.k === "selfStat") && !T.STATS.includes(f.s)) E(kind, id, `${w}: ${f.k} stat "${f.s}" does not exist`);
      if (["lust", "mental", "coin", "hp", "corr", "libido", "time"].includes(f.k) && typeof f.n !== "number" && !(f.k === "coin" && f.flag)) E(kind, id, `${w}: "${f.k}" needs a number n`);
    });
  }
  function walkChoices(kind, id, list, where) {
    if (!Array.isArray(list)) { E(kind, id, `${where}: choices must be a list`); return; }
    list.forEach((ch, i) => {
      const w = `${where} choice ${i + 1}`;
      if (!isObj(ch) || typeof ch.text !== "string" || !ch.text) { E(kind, id, `${w}: needs a text`); return; }
      unknownKeys(kind, id, ch, CHOICE_KEYS);
      if (ch.cond) walkCond(kind, id, ch.cond, w);
      if (ch.show) E(kind, id, `${w}: \`show\` is retired: use cond + ifUnmet: "hide"`);
      if (ch.ifUnmet && !["show", "hide"].includes(ch.ifUnmet)) E(kind, id, `${w}: ifUnmet must be "show" or "hide"`);
      if (ch.ifUnmet && !ch.cond) W(kind, id, `${w}: ifUnmet without a cond`);
      (ch.gates || []).forEach((g, gi) => { if (!g.cond) E(kind, id, `${w} gate ${gi}: no cond`); else walkCond(kind, id, g.cond, w + " gate " + gi);
        if (g.ifUnmet && !["show", "hide"].includes(g.ifUnmet)) E(kind, id, `${w} gate ${gi}: ifUnmet must be "show" or "hide"`); }); if (ch.fx) walkFx(kind, id, ch.fx, w);
      if (ch.next && !nextOk(ch.next, kind, id, w)) E(kind, id, `${w} ("${ch.text.slice(0, 30)}"): next scene "${JSON.stringify(ch.next)}" does not exist`);
      if (ch.roll) {
        if (!Array.isArray(ch.roll) || !ch.roll.length) E(kind, id, `${w}: roll must be a list of outcomes`);
        else { const seen = []; ch.roll.forEach((o, j) => { const ow = `${w} roll outcome ${j + 1} ("${o.id}")`;
          if (!o.id || seen.includes(o.id)) E(kind, id, `${ow}: needs a unique id`); seen.push(o.id);
          if (typeof o.w !== "number" || !(o.w > 0)) E(kind, id, `${ow}: needs a weight w above 0`); if (typeof o.text !== "string" && !o.next) E(kind, id, `${ow}: needs a text (or a next scene)`);
          Object.keys(o).forEach(k => { if (!["id", "w", "cond", "unique", "reason", "text", "fx", "next", "xp"].includes(k)) E(kind, id, `${ow}: unknown field "${k}"`); });
          if (o.cond) walkCond(kind, id, o.cond, ow); if (o.fx) walkFx(kind, id, o.fx, ow); if (o.next && !nextOk(o.next, kind, id, ow)) E(kind, id, `${ow}: next scene "${JSON.stringify(o.next)}" does not exist`);
          if (o.reason && !["contagious", "converter"].includes(o.reason)) E(kind, id, `${ow}: reason must be contagious or converter`);
          if ((o.fx || []).some(f => BODY_FX.includes(f.k)) && !o.reason) E(kind, id, `${ow}: it changes your body, so it needs reason: "contagious" or "converter"`); }); }
      }
      if (ch.check) { if (!T.STATS.includes(ch.check.stat) || typeof ch.check.dc !== "number") E(kind, id, `${w}: check needs {stat, dc}`); if (!ch.pass || !ch.fail) E(kind, id, `${w}: a check needs both pass and fail`); }
      ["pass", "fail"].forEach(b => { if (ch[b]) { if (typeof ch[b].text !== "string") E(kind, id, `${w}: ${b} needs a text`); if (ch[b].fx) walkFx(kind, id, ch[b].fx, `${w} ${b}`); if (ch[b].next && !nextOk(ch[b].next, kind, id, `${w} ${b}`)) E(kind, id, `${w} ${b}: next scene "${JSON.stringify(ch[b].next)}" does not exist`); } });
    });
  }
  function walkScene(kind, id, s) {
    if (typeof s.text !== "string" && !s.gen && !s.variants) E(kind, id, "needs a text");
    if (s.cond) walkCond(kind, id, s.cond, "scene"); if (s.fx) walkFx(kind, id, s.fx, "scene"); if (s.choices) walkChoices(kind, id, s.choices, "scene");
    (s.variants || []).forEach((v, i) => { if (v.cond) walkCond(kind, id, v.cond, `variant ${i + 1}`); if (v.fx) walkFx(kind, id, v.fx, `variant ${i + 1}`); if (v.choices) walkChoices(kind, id, v.choices, `variant ${i + 1}`); });
  }
  function walkAmbush(kind, id, A, where) {
    if (!A) return;
    if (A.chance != null && (typeof A.chance !== "number" || A.chance < 0 || A.chance > 1)) E(kind, id, `${where}: ambush chance must be 0 to 1 (or omitted: the danger level sets it)`);
    if (A.chance == null && kind === "sea") E(kind, id, `${where}: the sea ambush needs a chance`);
    if (!Array.isArray(A.list) || !A.list.length) { E(kind, id, `${where}: ambush needs a list`); return; }
    A.list.forEach((x, i) => {
      if (!has(T.ENEMIES, x.enemy)) E(kind, id, `${where}: ambush entry ${i + 1} names unknown enemy "${x.enemy}"`);
      if (typeof x.w !== "number") E(kind, id, `${where}: ambush entry ${i + 1} needs a weight w`);
      if (x.cond) walkCond(kind, id, x.cond, `${where} ambush ${i + 1}`);
      if (x.escape) { if (!x.escape.text) E(kind, id, `${where}: ambush ${i + 1} escape needs text`); if (x.escape.cond) walkCond(kind, id, x.escape.cond, `${where} escape ${i + 1}`); if (x.escape.fx) walkFx(kind, id, x.escape.fx, `${where} escape ${i + 1}`); }
    });
  }

  // ---- cards
  Object.keys(T.CARDS).forEach(id => { const c = T.CARDS[id];
    unknownKeys("card", id, c, CARD_KEYS); if (typeof c.text !== "string" || !c.text) E("card", id, "needs a text");
    [].concat(c.replaces || []).forEach(r => { if (!has(T.CARDS, r)) E("card", id, `replaces "${r}", which is not a card`); });
    if (c.cd != null && !(Number.isInteger(c.cd) && c.cd > 0)) E("card", id, "cd must be a whole number of turns (1+)");
    if (c.tele && !c.cd) W("card", id, "a tele (wound-up) card usually has a cd too");
    if (!Array.isArray(c.fx)) E("card", id, "needs an fx list"); else walkFx("card", id, c.fx.concat(c.trig || []), "card", true);
    if (c.tf && !c.fx.some(f => f.k === "pressure")) E("card", id, "a tf card should carry a pressure effect");
    if (c.needs) walkCond("card", id, c.needs, "needs");
    if (c.next) { const N = c.next; Object.keys(N).forEach(k => { if (!["hand", "only", "fallback", "add", "addItems"].includes(k)) E("card", id, `next: unknown field "${k}"`); });
      [].concat(N.hand || [], N.add || [], N.fallback || []).forEach(x => { if (!has(T.CARDS, x)) E("card", id, `next names unknown card "${x}"`); }); }
    if (!T.CORE_TAGS.includes(c.core)) E("card", id, `needs core: one of ${T.CORE_TAGS.join(", ")} (docs/COMBAT.md)`);
    (c.tags || []).forEach(t => { if (typeof t !== "string" || !t) E("card", id, "tags must be non-empty strings"); });   // sub-tags are open; only the ones a mechanic reads must be in the tag table (checked below)
  });
  T.BASE_SPARE.forEach(id => { if (!T.BASE_DECK.includes(id)) errors.push(`src/constants.js: BASE_SPARE names "${id}", which is not in BASE_DECK`); });
  Object.keys(T.TAGS).forEach(id => { const g = T.TAGS[id]; unknownKeys("tag", id, g, ["text", "boosts", "stat", "overrides", "resist", "plusNoBlock", "plusWillBelow", "scaleSp", "per", "cap"]);
    if (typeof g.text !== "string" || !g.text) E("tag", id, "needs a text (its rules line)");
    (g.boosts || []).forEach(k => { if (!["dmg", "lust", "mental", "block"].includes(k)) E("tag", id, `boosts "${k}": use dmg, lust, mental or block`); });
    [g.stat, g.resist].forEach(st => { if (st && !T.STATS.includes(st)) E("tag", id, `stat "${st}" is not a stat`); });
    if (g.scaleSp && !species.includes(g.scaleSp)) E("tag", id, `scaleSp "${g.scaleSp}" is not a species`); });
  Object.keys(T.LORE).forEach(id => { if (typeof T.LORE[id].text !== "string" || !T.LORE[id].text) E("lore", id, "needs a text"); unknownKeys("lore", id, T.LORE[id], ["text", "aka"]); });
  // every {{lore}} mark in any content text must name a glossary entry (by name or aka)
  const loreRefs = (kind, id, o) => { const j = JSON.stringify(o) || ""; (j.match(/\{\{[^}]+\}\}/g) || []).forEach(m => { const k = m.slice(2, -2).split("|")[0].trim().toLowerCase(); if (!has(T.LORE_AKA, k)) E(kind, id, `lore mark ${m} names no FS.lore entry`); }); };
  [["scene", T.SCENES], ["card", T.CARDS], ["curse", T.CURSES], ["enemy", T.ENEMIES], ["island", T.ISLANDS], ["item", T.ITEMS], ["bad end", T.BAD_ENDS], ["npc", T.NPCS], ["dialogue", T.DIALOGUE]].forEach(([k, tb]) => Object.keys(tb).forEach(id => loreRefs(k, id, tb[id])));
  T.BASE_DECK.forEach(id => { if (!has(T.CARDS, id)) errors.push(`src/constants.js: BASE_DECK names unknown card "${id}"`); });
  T.START_GEAR.forEach(id => { if (!has(T.ITEMS, id) || !T.ITEMS[id].equip) errors.push(`src/constants.js: START_GEAR names "${id}", which is not gear`); });
  T.FIGHT_GRANTS.forEach(f => { if (!has(T.CARDS, f.card)) errors.push(`grant "${f.id}" names unknown card "${f.card}"`); [].concat(f.over || []).forEach(o => { if (!has(T.CARDS, o)) errors.push(`grant "${f.id}": over "${o}" is not a card`); }); if (!f.cond) errors.push(`grant "${f.id}" needs a cond`); });
  if (T.BASE_DECK.length !== T.DECK_SIZE) errors.push(`src/constants.js: BASE_DECK has ${T.BASE_DECK.length} cards, DECK_SIZE is ${T.DECK_SIZE}`);
  // ---- templates (docs/COMBAT.md §12) and shared card pools
  Object.keys(T.CARD_POOLS).forEach(id => { const P = T.CARD_POOLS[id]; unknownKeys("card pool", id, P, ["cards", "note"]);
    (P.cards || []).forEach(x => { const c = typeof x === "string" ? x : x.card; if (!has(T.CARDS, c)) E("card pool", id, `card "${c}" does not exist`); }); });
  Object.keys(T.DECK_TEMPLATES).forEach(id => { const P = T.DECK_TEMPLATES[id], e = m => E("template", id, m);
    unknownKeys("template", id, P, ["body", "need", "pools", "weights", "size", "becomes", "taint", "sticky", "note"]);
    if (P.body && !has(T.FORMS, P.body)) e(`body "${P.body}" is not a form`);
    if (!P.body && !P.need) e("needs a body (a form) or a need (a cond)");
    if (P.need) walkCond("template", id, P.need, "need");
    Object.keys(P.pools || {}).forEach(pn => { if (!Array.isArray(P.pools[pn]) || !P.pools[pn].length) e(`pool "${pn}" must be a non-empty list`);
      (P.pools[pn] || []).forEach(x => { if (typeof x === "string" && x[0] === "@") { if (!has(T.CARD_POOLS, x.slice(1))) e(`pool "${pn}": "${x}" is not a card pool`); return; }
        const c = typeof x === "string" ? x : x && x.card; if (!has(T.CARDS, c)) e(`pool "${pn}": card "${c}" does not exist`); if (x && x.need) walkCond("template", id, x.need, c + " need"); }); });
    Object.keys(P.weights || {}).forEach(k => { if (!(P.pools || {})[k]) e(`weights "${k}" names no pool`); if (!(P.weights[k] >= 0)) e(`weights "${k}" must be a number`); });
    Object.keys(P.becomes || {}).forEach(k => { if (!has(T.CARDS, k) || !has(T.CARDS, P.becomes[k])) e(`becomes ${k} -> ${P.becomes[k]}: unknown card`); }); });
  Object.keys(T.CARD_RENAME).forEach(k => { if (has(T.CARDS, k)) errors.push(`src/constants.js: CARD_RENAME "${k}" is still a card name`); if (!has(T.CARDS, T.CARD_RENAME[k])) errors.push(`src/constants.js: CARD_RENAME -> "${T.CARD_RENAME[k]}" is not a card`); });
  // ---- curses, items, bad ends
  Object.keys(T.CURSES).forEach(id => { const c = T.CURSES[id]; if (typeof c.text !== "string") E("curse", id, "needs a text");
    if (c.spread) { if (!(c.spread.chance > 0) || !Array.isArray(c.spread.stages) || !c.spread.stages.length) E("curse", id, "spread needs a chance and stages");
      (c.spread.stages || []).forEach((st, i) => { if (typeof st.text !== "string") E("curse", id, `spread stage ${i}: needs a text`);
        (st.fx || []).forEach(f => { if (!SCENE_FX.includes(f.k)) E("curse", id, `spread stage ${i}: unknown effect kind "${f.k}"`);
          if (f.k === "tfPart" && !(T.PARTS[f.slot] && T.PARTS[f.slot][f.id])) E("curse", id, `spread stage ${i}: part ${f.slot}/${f.id} does not exist`);
          if (f.k === "deckFrom" && !(T.ENEMIES[f.enemy] && T.ENEMIES[f.enemy].deck)) E("curse", id, `spread stage ${i}: deckFrom enemy "${f.enemy}" needs a stored deck`);
          if (f.k === "pro" && !T.PRONOUNS[f.pro]) E("curse", id, `spread stage ${i}: pronouns "${f.pro}" do not exist`);
          if (f.k === "kink" && !has(T.KINKS, f.id)) E("curse", id, `spread stage ${i}: kink "${f.id}" does not exist`); }); }); }
    (c.tags || []).forEach(t => { if (!has(T.TAGS, t)) E("curse", id, `tag "${t}" is not in the tag table (content/tags/)`); });
    (c.locks || []).forEach(sl => { if (!T.SLOT_IDS.includes(sl) && sl !== "genitals") E("curse", id, `locks slot "${sl}" is not a slot`); });
    if (c.lockSp && !species.includes(c.lockSp)) E("curse", id, `lockSp "${c.lockSp}" is not a species`);
    if (c.lockForm && !species.includes(c.lockForm)) E("curse", id, `lockForm "${c.lockForm}" is not a species`);
    [].concat(c.mutate || []).forEach(x => { if (!has(T.CARDS, x)) E("curse", id, `mutate card "${x}" does not exist`); });
    if (c.noLeave && !has(T.ISLANDS, c.noLeave)) E("curse", id, `noLeave "${c.noLeave}" is not an island`);
    ((c.cards || [])).forEach(x => { if (!has(T.CARDS, x)) E("curse", id, `card "${x}" does not exist`); });
    lintWear("curse", id, c, false);
    if (c.onLustGain && (typeof c.onLustGain.chance !== "number" || typeof c.onLustGain.text !== "string")) E("curse", id, "onLustGain needs { chance, needs, text }");
    if (c.dispel && (typeof c.dispel.coin !== "number" || !has(T.ITEMS, c.dispel.item) || typeof c.dispel.why !== "string")) E("curse", id, "dispel needs { coin, item (an item id), why }"); if (c.removeCost != null && typeof c.removeCost !== "number") E("curse", id, "removeCost must be a number"); });
  // lasting effects and gear (src/wear.js): shared fields
  function lintWear(kind, id, d, gear) {
    const ACTS = ["relieve", "cock", "pussy"], hole = h => ["vag", "ass", "mouth"].includes(h);
    if (d.femMod != null && typeof d.femMod !== "number") E(kind, id, "femMod must be a number (added to the femininity score)");
    (d.blocks || []).forEach(a => { if (!ACTS.includes(a)) E(kind, id, `blocks "${a}" must be one of ${ACTS.join(", ")}`); });
    if (d.needTag != null && typeof d.needTag !== "string") E(kind, id, "needTag must be one tag name");
    if (d.until) walkCond(kind, id, d.until, "until");
    if (d.days != null && !(d.days > 0)) E(kind, id, "days must be a number above 0");
    (d.daily || []).forEach((f, i) => { if (!["grow", "capacity", "corr", "libido", "lust", "mental"].includes(f.k)) E(kind, id, `daily[${i}]: unknown kind "${f.k}" (grow, capacity, corr, libido, lust, mental)`); if (f.k === "capacity" && !hole(f.hole)) E(kind, id, `daily[${i}]: hole must be vag, ass or mouth`); });
    if (d.tick) { if (!(d.tick.every > 0)) E(kind, id, "tick needs every (hours)"); if (d.tick.pressure && !has(T.FORMS, d.tick.pressure.form)) E(kind, id, `tick pressure form "${d.tick.pressure.form}" does not exist`); }
    if (gear) { const F = d.fit; if (F) { [F.sizeMin, F.sizeMax].forEach(z => { if (z && !SIZE_IDS.includes(z)) E(kind, id, `fit size "${z}" must be one of ${SIZE_IDS.join(", ")}`); }); }
      if (d.cursed) { if (!d.cursed.release) E(kind, id, "cursed needs a release cond"); else walkCond(kind, id, d.cursed.release, "cursed.release"); if (d.cursed.consume && d.cursed.consume.item && !has(T.ITEMS, d.cursed.consume.item)) E(kind, id, `cursed consume item "${d.cursed.consume.item}" does not exist`); }
      if (d.slot && !["upper", "lower", "under", "acc"].includes(d.slot)) E(kind, id, `slot "${d.slot}" must be upper, lower, under or acc`); } }
  T.TF_CURSES.forEach(t => (t.pool || []).forEach(c => { if (!has(T.CURSES, c)) errors.push(`src/constants.js: TF_CURSES names unknown curse "${c}"`); }));
  Object.keys(T.TF_POOLS).forEach(id => { const P = T.TF_POOLS[id]; unknownKeys("tf pool", id, P, ["entries", "cond"]); if (P.cond) walkCond("tf pool", id, P.cond, "cond");
    (P.entries || []).forEach((e, i) => { const w = `entry ${i + 1}`; if (typeof e.w !== "number") E("tf pool", id, `${w}: needs a weight w`); if (e.cond) walkCond("tf pool", id, e.cond, w);
      if (e.gen != null && !["parts", "organs", "grow", "forms"].includes(e.gen)) E("tf pool", id, `${w}: gen must be parts, organs, grow or forms`);
      if (e.pool != null && !has(T.TF_POOLS, e.pool)) E("tf pool", id, `${w}: pool "${e.pool}" is not a tf pool`);
      if (e.fx) walkFx("tf pool", id, e.fx, w); else if (e.gen == null && e.pool == null) E("tf pool", id, `${w}: needs fx, gen or pool`); }); });
  Object.keys(T.SCENES).forEach(id => { const V = T.SCENES[id].sell; if (V == null) return; if (!isObj(V)) { E("scene", id, "sell must be an object { mult?, kinds?, ids?, cond? }"); return; }
    unknownKeys("scene", id, V, ["mult", "kinds", "ids", "cond"]); (V.ids || []).forEach(x => { if (!has(T.ITEMS, x)) E("scene", id, `sell ids: item "${x}" does not exist`); }); if (V.cond) walkCond("scene", id, V.cond, "sell cond"); });
  Object.keys(T.ITEMS).forEach(id => { const c = T.ITEMS[id]; if (!c.name || !c.text) E("item", id, "needs a name and a text");
    unknownKeys("item", id, c, ["name", "text", "use", "card", "cardId", "equip", "value", "rarity", "kind", "noSell"]);
    if (c.rarity != null && !["common", "uncommon", "rare", "unique"].includes(c.rarity)) E("item", id, "rarity must be common, uncommon, rare or unique");
    if (c.equip) { if (c.card || c.use) E("item", id, "gear (equip) can't also be a consumable (card / use)");
      if (!c.equip.protect && typeof c.equip.wear !== "string" && (!Array.isArray(c.equip.pool) || !c.equip.pool.length)) E("item", id, "equip needs a pool of cards (or protect: true, or wear: its description line)");
      (c.equip.pool || []).forEach(x => { if (!has(T.CARDS, x)) E("item", id, `equip pool card "${x}" does not exist`); });
      lintWear("item", id, c.equip, true);
      if (c.equip.skill && !(c.equip.pool || []).includes(c.equip.skill)) E("item", id, `equip skill "${c.equip.skill}" is not in its pool`); }
    if (c.use) walkFx("item", id, c.use, "use");
    if (c.card && (!Array.isArray(c.card.fx) || !c.card.fx.length || typeof c.card.text !== "string")) E("item", id, "card needs { fx, text } (the in-combat effect; replaces is optional)"); });
  Object.keys(T.BAD_ENDS).forEach(id => { const c = T.BAD_ENDS[id]; if (!c.title || !c.text) E("bad end", id, "needs a title and a text"); if (c.rescue && !has(T.SCENES, c.rescue)) E("bad end", id, `rescue scene "${c.rescue}" does not exist`); if (c.more && !has(T.SCENES, c.more)) E("bad end", id, `continuation scene "${c.more}" does not exist`); });
  // ---- kinks
  Object.keys(T.KINKS).forEach(id => { const k = T.KINKS[id];
    ["name", "card", "text"].forEach(f => { if (typeof k[f] !== "string" || !k[f]) E("kink", id, `needs a ${f}`); });
    if ("fallback" in k) E("kink", id, "no fallback line: a kink card only appears against a foe with a matching tag");
    if (!isObj(k.lines)) { E("kink", id, "needs a lines object"); return; }
    if (k.orient) ["m", "f"].forEach(s => { if (!k.lines[s]) E("kink", id, `an orientation kink needs a line for sex "${s}"`); });
    else { if (!Array.isArray(k.tags) || !k.tags.length) E("kink", id, "needs a tags list"); (k.tags || []).forEach(tg => { if (!k.lines[tg]) E("kink", id, `tag "${tg}" has no line in lines`); }); }
    Object.keys(k.lines).forEach(tg => { if (!k.orient && !(k.tags || []).includes(tg)) E("kink", id, `line "${tg}" is not in tags, so it can never be chosen`); });
  });
  // body-spec helpers (variants, NPC / foe bodies, goals): docs/BODY_SYSTEM.md
  function goalId(x) { return !!x && (has(T.FORMS, x) || has(T.VARIANTS, x) || has(T.GOALS, x)); }
  function organFxCheck(f, e) {
    if (!["cock", "pussy", "balls", "breasts"].includes(f.what)) { e(`what "${f.what}" must be cock, pussy, balls or breasts`); return; }
    if (f.op && !["add", "remove", "type", "swell", "set"].includes(f.op)) e(`op "${f.op}" must be add, remove, type, set or swell (swell only on balls)`);
    if (f.type && (f.what === "cock" || f.what === "pussy") && !has(T.ORGANS[f.what], f.type)) e(`${f.what} type "${f.type}" does not exist`);
  }
  const GENDER_WORDS = ["male", "female", "herm", "neuter"];
  function genderCheck(g, e) {
    if (typeof g === "string") { if (!GENDER_WORDS.includes(g)) e(`gender "${g}" must be ${GENDER_WORDS.join(", ")} or an object`); return; }
    Object.keys(g).forEach(k => { if (!["if", "cocks", "pussy", "balls", "breastRows", "cockType", "pussyType", "chance"].includes(k)) e(`gender.${k} is not a known key`); });
    if (g.cockType && !has(T.ORGANS.cock, g.cockType)) e(`gender cockType "${g.cockType}" does not exist`); if (g.pussyType && !has(T.ORGANS.pussy, g.pussyType)) e(`gender pussyType "${g.pussyType}" does not exist`);
    if (g.if) walkCond("goal", "(gender)", g.if, "gender if");
  }
  function bodySpecCheck(b, e) {
    if (b.gender != null) genderCheck(b.gender, e);
    if (b.fem != null && typeof b.fem !== "number") e("fem must be a number (-100..100 offset)");
    if (b.variant != null && !has(T.VARIANTS, b.variant)) e(`variant "${b.variant}" does not exist`);
    if (b.form != null && !has(T.FORMS, b.form)) e(`form "${b.form}" is not a form`);
    if (b.sex != null && !["m", "f", "herm", "neuter"].includes(b.sex)) e(`sex "${b.sex}" must be m, f, herm or neuter`);
    if (b.build != null && !T.BUILD_PRESETS[b.build]) e(`build "${b.build}" is not a build (BUILD_PRESETS)`);
    if (b.size != null && !SIZE_IDS.includes(b.size)) e(`size "${b.size}" must be one of ${SIZE_IDS.join(", ")}`);
    ["torso", "nums", "genitals", "numbers"].forEach(k => { if (b[k] != null) e(`${k} is the old body shape: use build / frame / organs (docs/BODY_SYSTEM.md)`); });
    Object.keys(b.parts || {}).forEach(s => { if (!(T.PARTS[s] && T.PARTS[s][b.parts[s]]) || ["torso", "chest", "ass"].includes(s)) e(`parts.${s} "${b.parts[s]}" is not a visible part`); });
    const O = b.organs || {};
    [].concat(O.cocks || [], O.cock || []).forEach(k => { if (k && k.type && !has(T.ORGANS.cock, k.type)) e(`organs cock type "${k.type}" does not exist`); });
    if (O.pussy && O.pussy.type && !has(T.ORGANS.pussy, O.pussy.type)) e(`organs pussy type "${O.pussy.type}" does not exist`);
    Object.keys(O).forEach(k => { if (!["cocks", "cock", "balls", "pussy", "breasts", "breastRows", "anus"].includes(k)) e(`organs.${k} is not a known key`); });
  }
  // ---- species, parts, forms, genitals, relief text
  Object.keys(T.PARTS).forEach(slot => Object.keys(T.PARTS[slot]).forEach(id => { const p = T.PARTS[slot][id], k = "part " + slot;
    const e = (m) => errors.push(`${T.SRC[k + ":" + id] || "(generated)"}: part ${slot}.${id}: ${m}`);
    ["name", "noun", "desc"].forEach(f => { if (typeof p[f] !== "string") e(`needs a ${f}`); });
    if (p.desc === "" && !(id === "none")) e("empty desc"); if (typeof p.tf !== "string" && id !== "genitals") { /* genitals get a generated tf */ }
    if (!Array.isArray(p.tags)) e("needs a tags list"); if (p.species !== null && !species.includes(p.species)) e(`unknown species "${p.species}" (register it with FS.species in content/parts/)`);
    Object.keys(p).forEach(f => { if (!PART_KEYS.includes(f)) e(`unknown field "${f}"`); });
    if (p.plan && !(T.PLAN_IDS || ["biped","taur","naga","feral"]).includes(p.plan)) e(`plan "${p.plan}" is not a known plan (biped, taur, naga, feral)`);
    (p.cards || []).forEach(c => { if (!has(T.CARDS, c)) e(`card "${c}" does not exist`); });
    (p.passives || []).forEach(x => { if (!x.id || !x.text) e("a passive needs id and text"); });
  }));
  species.forEach(sp => {
    const e = (m) => errors.push(`${T.SRC["species:" + sp] || "(unknown)"}: species "${sp}": ${m}`);
    if (!T.ENDOW_BASE[sp]) e("needs endow {cockLen, vagDepth, vagLoose}"); else ["cockLen", "vagDepth", "vagLoose"].forEach(f => { if (typeof T.ENDOW_BASE[sp][f] !== "number") e(`endow.${f} must be a number`); });
    if (!T.GENITAL_SHAPE[sp]) e("needs shape {girth, ball, flare, flareName}"); else ["girth", "ball", "flare"].forEach(f => { if (typeof T.GENITAL_SHAPE[sp][f] !== "number") e(`shape.${f} must be a number`); });
    if (!T.TF_PRIORITY[sp]) e("needs tfPriority (the order slots transform in)"); else T.TF_PRIORITY[sp].filter(s => s !== "genitals").forEach(s => { if (!T.PARTS[s]) e(`tfPriority names unknown slot "${s}"`); });
    if (T.FORMS[sp] && T.FORMS[sp].noTf) return;   // an NPC-only body with no genitals (the crab): no organ types or relief text needed
    ["cock", "pussy"].forEach(kd => { const t = (T.SPECIES_ORGAN[sp] || {})[kd] || sp; if (!T.ORGANS[kd][t]) e(`needs a ${kd} type "${t}" (FS.genitals, or FS.species organs: { ${kd}: "<existing type>" })`); });
    const R = T.RELIEVE;
    if (!(R.cock[sp] && R.cock[sp].length) || !(R.pussy[sp] && R.pussy[sp].length)) e("needs relieve.cock and relieve.pussy text"); if (!R.climax.cock[sp] || !R.climax.pussy[sp]) e("needs relieve.climaxCock and relieve.climaxPussy");
  });
  Object.keys(T.FORMS).forEach(id => { const f = T.FORMS[id]; const e = m => errors.push(`${T.SRC["form:" + id] || "(unknown)"}: form "${id}": ${m}`);
    if (!species.includes(f.species)) e(`unknown species "${f.species}"`); if (typeof f.height !== "number") e("needs a numeric height"); if (f.build != null && !T.BUILD_PRESETS[f.build]) e(`unknown build "${f.build}" (BUILD_PRESETS)`); if (f.torso != null) e("torso: is now build:");
    if (f.gender != null) genderCheck(f.gender, e);
    if (f.dimorph != null) e("dimorph is removed: dimorphism is trait-driven (docs/BODY_SYSTEM.md). Grant a mane or crest with a goal step or { k: \"trait\" }");
    if (f.parts && f.parts.horns != null && !(T.PARTS.horns && T.PARTS.horns[f.parts.horns])) e(`parts.horns "${f.parts.horns}" is not a horns part`);
    slots.forEach(s => { if (!(T.PARTS[s] && T.PARTS[s][f.parts && f.parts[s]])) e(`parts.${s} "${f.parts && f.parts[s]}" is not a part of slot ${s}`); });
  });
  Object.keys(T.ORIGINS).forEach(id => { const o = T.ORIGINS[id]; ["head", "covering"].forEach(s => { if (!T.PARTS[s][o[s]]) errors.push(`src/constants.js: origin "${id}": ${s} "${o[s]}" is not a part`); }); if (!T.BUILD_PRESETS[o.build]) errors.push(`src/constants.js: origin "${id}": unknown build`); });
  // ---- organs, variants, goals (docs/BODY_SYSTEM.md)
  Object.keys(T.ORGANS).forEach(kd => Object.keys(T.ORGANS[kd]).forEach(oid => { const o = T.ORGANS[kd][oid], e = m => errors.push(`${T.SRC["organ:" + kd + ":" + oid] || T.SRC["organ:" + oid] || "(content)"}: ${kd} type "${oid}": ${m}`);
    ["name", "noun", "desc"].forEach(f => { if (typeof o[f] !== "string" || !o[f]) e(`needs a ${f}`); }); if (o.species != null && !species.includes(o.species)) e(`unknown species "${o.species}"`);
    (o.cards || []).forEach(c => { if (!has(T.CARDS, c)) e(`card "${c}" does not exist`); }); }));
  Object.keys(T.VARIANTS).forEach(vid => { const v = T.VARIANTS[vid], e = m => E("variant", vid, m), seen = new Set([vid]);
    let b = v.base; while (b && has(T.VARIANTS, b) && !seen.has(b)) { seen.add(b); b = T.VARIANTS[b].base; }
    if (seen.has(b)) e(`base chain loops at "${b}"`); else if (!has(T.FORMS, b)) e(`base "${v.base}" is not a form or variant`);
    bodySpecCheck(Object.assign({}, v, { base: undefined }), e); });
  const STEP_KS = ["set", "organ", "grow", "color", "fx", "text"], GROW_WHATS = ["cock", "girth", "balls", "bust", "rows", "pussy", "loose", "ass", "hips", "belly", "weight", "tone", "height", "cocks", "anal"];
  Object.keys(T.GOALS).forEach(gid => { const g = T.GOALS[gid], e = m => E("goal", gid, m);
    if (g.template && !goalId(g.template)) e(`template "${g.template}" is not a form or variant`);
    if (g.gender != null) genderCheck(g.gender, e);
    (g.steps || []).forEach((st, i) => { const w = `step ${i + 1}${st.id ? ` (${st.id})` : ""}`, ks = STEP_KS.filter(k => st[k] != null);
      if (!ks.length) { e(`${w}: needs one of ${STEP_KS.join(", ")}`); return; }
      if (st.set) [].concat(st.set.id || [], (st.set.pick || []).map(o => o.id)).forEach(x => { if (st.set.slot === "torso" ? !T.BUILD_PRESETS[x] : !(T.PARTS[st.set.slot] && T.PARTS[st.set.slot][x])) e(`${w}: ${st.set.slot} "${x}" is not a part / build`); });
      if (st.organ) organFxCheck(st.organ, m => e(`${w}: ${m}`));
      if (st.grow && !GROW_WHATS.includes(st.grow.what)) e(`${w}: grow what "${st.grow.what}" is unknown (${GROW_WHATS.join(", ")})`);
      if (st.color && !["skin", "fur", "hair", "eyes", "cock"].includes(st.color.what)) e(`${w}: color what "${st.color.what}" is unknown`);
      if (st.if) walkCond("goal", gid, st.if, w + " if"); });
    ["onComplete", "overdose"].forEach(h => { if (g[h] && g[h].cond) walkCond("goal", gid, g[h].cond, h); if (g[h] && g[h].badEnd && !has(T.BAD_ENDS, g[h].badEnd)) e(`${h}: bad end "${g[h].badEnd}" does not exist`); }); });
  // ---- enemies (and their scenes)
  Object.keys(T.ENEMIES).forEach(id => { const en = T.ENEMIES[id]; const e = m => E("enemy", id, m);
    if (!isObj(en)) return; unknownKeys("enemy", id, en, ENEMY_KEYS);
    ["name", "species", "archetype", "desc"].forEach(f => { if (typeof en[f] !== "string" || !en[f]) e(`needs a ${f}`); });
    if (!has(T.SPECIES_LABEL, en.species)) e(`unknown species "${en.species}" (known: ${species.join(", ")})`);
    if (!(en.hp > 0)) e("needs hp above 0");
    if (!REASONS.includes(en.reason)) e(`reason must be one of ${REASONS.join(", ")} (why a loss may change you; see docs/COMBAT_AUDIT.md)`);
    if (!isObj(en.body)) e("needs a body spec, e.g. { form: \"orc\", sex: \"m\", pro: \"he\", height: 190 }");
    else bodySpecCheck(en.body, e);
    (en.variants || []).forEach(v => { if (v.variant && !has(T.VARIANTS, v.variant)) e(`variants entry "${v.id}": body variant "${v.variant}" does not exist`); });
    if (!Array.isArray(en.tags) || !Array.isArray(en.kinkTags)) e("needs tags and kinkTags lists");
    if (!isObj(en.lust) || typeof en.lust.max !== "number" || typeof en.lust.resist !== "number" || !Array.isArray(en.lust.likes) || !Array.isArray(en.lust.dislikes)) e("lust needs { max, resist, likes[], dislikes[] }");
    if (en.fill && !has(T.CARD_POOLS, en.fill)) e(`fill names unknown card pool "${en.fill}"`);
    if (Array.isArray(en.deck)) en.deck.forEach(x => { if (en.deck.filter(y => y === x).length > T.FOE_COPIES) e(`deck has more than ${T.FOE_COPIES} copies of "${x}"`); });
    if (en.deck && (!Array.isArray(en.deck) || en.deck.length !== T.DECK_SIZE || en.deck.some(x => !has(T.CARDS, x)))) e(`deck must list ${T.DECK_SIZE} known cards`);
    if (en.template && !has(T.DECK_TEMPLATES, en.template)) e(`template "${en.template}" is not a deck template`);
    if (!Array.isArray(en.moves) || !en.moves.length) e("needs moves (its kit: signature cards; with its species template they make its deck)"); else en.moves.forEach(m => { if (!has(T.CARDS, m)) e(`move "${m}" is not a card`); });
    if (en.weak && !["hp", "lust", "mental"].includes(en.weak)) e("weak must be hp, lust or mental"); if (en.goal && !["hp", "lust", "mental"].includes(en.goal)) e("goal must be hp, lust or mental");
    if (en.goal === "mental" && !en.moves.some(m => T.CARDS[m] && T.CARDS[m].fx.some(f => f.k === "mental"))) e('goal "mental" needs at least one move that erodes Mental');
    if (en.heightRange && !(Array.isArray(en.heightRange) && en.heightRange.length === 2 && en.heightRange[0] <= en.heightRange[1])) e("heightRange must be [lo, hi] in cm");
    (en.variants || []).forEach((v, i) => { const w = `variant ${i + 1} ("${v.id}")`; if (!v.id || !v.label || typeof v.desc !== "string") e(`${w} needs id, label and desc`);
      Object.keys(v.parts || {}).forEach(s => { if (!(T.PARTS[s] && T.PARTS[s][v.parts[s]])) e(`${w}: part ${s} "${v.parts[s]}" does not exist`); }); });
    if (en.lossTf && !goalId(en.lossTf.goal || en.lossTf.form)) e(`lossTf "${en.lossTf.goal || en.lossTf.form}" is not a form, variant or goal`);
    (Array.isArray(en.lossCurse) ? en.lossCurse : en.lossCurse ? [en.lossCurse] : []).forEach(c => { if (!has(T.CURSES, c)) e(`lossCurse "${c}" does not exist`); });
    if (en.lossChoice && !sceneOk(en.lossChoice)) e(`lossChoice scene "${en.lossChoice}" does not exist`);
    if ((en.lossTf || en.corruptionOnLoss || en.lossChoice) && en.reason === "none") e('a loss that transforms or corrupts you needs a reason other than "none"');
    ["win_", "lose_"].forEach(pre => { if (!sceneOk(pre + id)) e(`needs a scene "${pre}${id}" (put FS.scene("${pre}${id}", ...) in the same file)`); });
    const lose = T.SCENES["lose_" + id]; if (lose && en.reason === "none" && /"k":"(tf|tfPart|pressure|swap)"/.test(JSON.stringify(lose))) e('its loss scene transforms or swaps you, so its reason cannot be "none"');
    if (path.basename(file("enemy", id), ".js") !== id) e(`file name must match the id (found ${file("enemy", id)})`);
  });
  // ---- npcs (non-combat) and the fit / prejudice data both npcs and enemies may carry
  const fitCheck = (kind, id, d) => {
    const e = m => E(kind, id, m);
    ["fit", "prefer", "fitVag", "preferVag", "fitAss", "preferAss"].forEach(k => { const r = d[k]; if (r == null) return;
      if (!isObj(r) || Object.keys(r).some(x => !["min", "max"].includes(x)) || (r.min == null && r.max == null) || [r.min, r.max].some(x => x != null && typeof x !== "number")) e(`${k} must be { min, max } (cock area in inches: length x girth; either may be left out)`);
      else if (r.min != null && r.max != null && r.min > r.max) e(`${k}: min is above max`); });
    if (d.prejudice != null) { if (!isObj(d.prejudice)) e("prejudice must be { <tag>: <reaction> }");
      else Object.keys(d.prejudice).forEach(tg => { if (!knownTags.has(tg)) e(`prejudice tag "${tg}" is not a known body or species tag`); if (typeof d.prejudice[tg] !== "string" || !d.prejudice[tg]) e(`prejudice "${tg}" needs a reaction word`); }); }
  };
  Object.keys(T.ENEMIES).forEach(id => fitCheck("enemy", id, T.ENEMIES[id]));
  // size and nums (NPC and enemy): a size category id; nums are absolute inches
  const sizeCheck = (kind, id, d) => { if (d.size != null && !SIZE_IDS.includes(d.size)) E(kind, id, `size "${d.size}" must be one of ${SIZE_IDS.join(", ")}`);
    if (d.nums || d.sex || d.height || d.build) E(kind, id, "nums / sex / height / build live in the body spec now (docs/BODY_SYSTEM.md)"); };
  Object.keys(T.ENEMIES).forEach(id => sizeCheck("enemy", id, T.ENEMIES[id])); Object.keys(T.NPCS).forEach(id => { sizeCheck("npc", id, T.NPCS[id]); if (T.NPCS[id].body) bodySpecCheck(T.NPCS[id].body, m => E("npc", id, "body: " + m)); });
  Object.keys(T.NPCS).forEach(id => { const n = T.NPCS[id]; unknownKeys("npc", id, n, ["name", "note", "fit", "prefer", "fitVag", "preferVag", "fitAss", "preferAss", "prejudice", "prefers", "intro", "pro", "body", "affection", "lust", "stages", "lustStages", "likes", "dislikes", "schedule", "crew", "attracted", "enemy", "trueName", "knownFlag", "unknownName", "stubbornName", "nameFixedSay", "nameStubbornSay", "deck", "stocksDays", "mutPool", "unlock", "desc", "faction", "level", "look", "smell", "compare", "understands"]);
    if (n.enemy && !has(T.ENEMIES, n.enemy)) E("npc", id, `enemy "${n.enemy}" does not exist`);
    if (n.attracted) walkCond("npc", id, n.attracted, "attracted");
    if (n.prefers != null && !(typeof n.prefers === "string" ? has(T.ORIENT_FEM, n.prefers) : isObj(n.prefers))) E("npc", id, `prefers must be a lean word (${Object.keys(T.ORIENT_FEM).join(", ")}) or a { gte, lte } range`);
    if (n.crew != null && !["now", "future"].includes(n.crew)) E("npc", id, 'crew must be "now" (can be recruited) or "future"');
    if (n.pro != null && !["he", "she", "they", "auto"].includes(n.pro)) E("npc", id, 'pro must be "he", "she", "they" or "auto" (from the body)');
    if (n.body && !n.body.form && !n.body.variant) E("npc", id, "body needs a variant or a form (docs/BODY_SYSTEM.md)");
    ["affection", "lust"].forEach(k => { if (n[k] != null && (!isObj(n[k]) || Object.keys(n[k]).some(x => !["start", "min", "max"].includes(x)))) E("npc", id, `${k} must be { start, min, max }`); });
    ["stages", "lustStages"].forEach(k => { if (n[k] == null) return; if (!Array.isArray(n[k])) { E("npc", id, `${k} must be a list`); return; } const seen = [];
      n[k].forEach((s, i) => { if (!s.id || seen.includes(s.id)) E("npc", id, `${k}[${i}] needs a unique id`); seen.push(s.id); if (s.at != null && typeof s.at !== "number") E("npc", id, `${k} "${s.id}": at must be a number`);
        Object.keys(s).forEach(x => { if (!["id", "at", "cond", "sticky"].includes(x)) E("npc", id, `${k} "${s.id}": unknown field "${x}"`); }); if (s.cond) walkCond("npc", id, s.cond, `${k} "${s.id}"`); }); });
    ["likes", "dislikes"].forEach(k => { if (n[k] == null) return; if (!isObj(n[k])) { E("npc", id, `${k} must be { tag: number }`); return; } Object.keys(n[k]).forEach(tg => { if (typeof n[k][tg] !== "number") E("npc", id, `${k} "${tg}" needs a number`); if (!knownTags.has(tg)) W("npc", id, `${k} tag "${tg}" is not a known body or species tag`); }); });
    if (n.schedule != null) { if (!Array.isArray(n.schedule)) E("npc", id, "schedule must be a list"); else n.schedule.forEach((e, i) => { const w = `schedule[${i}]`;
      Object.keys(e).forEach(x => { if (!["at", "tod", "cond", "away"].includes(x)) E("npc", id, `${w}: unknown field "${x}"`); });
      if (e.away) { if (e.at) E("npc", id, `${w}: an away entry has no at`); }
      else { const [isl, ar] = String(e.at || "").split(":"); if (!(T.ISLANDS[isl] && T.ISLANDS[isl].areas[ar])) E("npc", id, `${w}: at "${e.at}" must be "<island>:<area>" naming a real area`); }
      if (e.tod) [].concat(e.tod).forEach(x => { if (!T.TOD.some(r => r[0] === x)) E("npc", id, `${w}: tod "${x}" is not a time of day`); });
      if (e.cond) walkCond("npc", id, e.cond, w); }); } if (typeof n.name !== "string" || !n.name) E("npc", id, "needs a name"); fitCheck("npc", id, n);
    if (has(T.ENEMIES, id)) E("npc", id, "is also an enemy id"); if (path.basename(file("npc", id), ".js") !== id) E("npc", id, `file name must match the id (found ${file("npc", id)})`); });
  Object.keys(T.SCENES).forEach(id => { const s = T.SCENES[id]; if (s.npc && !has(T.NPCS, s.npc) && !has(T.ENEMIES, s.npc)) E(/^ev_/.test(id) ? "event" : "scene", id.replace(/^ev_/, ""), `npc "${s.npc}" is not an npc or enemy`); if (s.scenario && !has(T.ENEMIES, s.scenario)) E("scene", id, `scenario "${s.scenario}" is not a swap scenario (an enemy id)`); });
  // ---- bounties (src/bounty.js) and open-ocean waters (WATERS in src/constants.js)
  Object.keys(T.BOUNTIES).forEach(id => { const B = T.BOUNTIES[id], e = m => E("bounty", id, m);
    unknownKeys("bounty", id, B, ["target", "reward", "issuer", "side", "title", "poster", "accept", "here", "leads", "confront", "outcomes", "cond"]);
    if (!(has(T.NPCS, B.target) || has(T.ENEMIES, B.target))) e(`target "${B.target}" is not an npc or enemy id`);
    if (has(T.NPCS, B.target) && !T.NPCS[B.target].body) e(`target npc "${B.target}" has no body`);
    if (typeof B.reward !== "number" || B.reward < 0) e("reward must be a number of coin");
    ["issuer", "side"].forEach(k => { if (B[k] != null && !has(T.FACTIONS, B[k])) e(`${k} "${B[k]}" is not a faction (FACTIONS in src/constants.js)`); });
    if (!B.issuer) e("needs an issuer (a faction id)");
    if (typeof B.poster !== "string" || !B.poster) e("needs a poster text");
    if (B.confront != null && !["fight", "talk"].includes(B.confront)) e('confront is "fight" or "talk"');
    if (!Array.isArray(B.leads) || !B.leads.length) e("needs leads: [ \"island\" | \"island:zone\" | { at, cond, hint, found } ], the last one is where the target is");
    else { B.leads.forEach((L, i) => { const x = typeof L === "string" ? { at: L } : L, w = `lead ${i + 1}`;
        if (!isObj(x)) { e(`${w}: a place string or an object`); return; } Object.keys(x).forEach(k => { if (!["at", "cond", "hint", "found"].includes(k)) e(`${w}: unknown field "${k}"`); });
        if (x.at != null) { const [isl, zn] = String(x.at).split(":"); if (!has(T.ISLANDS, isl) || (zn && !T.ISLANDS[isl].areas[zn])) e(`${w}: at "${x.at}" must be "<island>" or "<island>:<zone>" naming a real place`); }
        else if (i === B.leads.length - 1) e("the last lead needs an at (the target's place)");
        if (x.cond) walkCond("bounty", id, x.cond, w); }); }
    if (B.cond) walkCond("bounty", id, B.cond, "cond");
    if (B.outcomes != null) { if (!isObj(B.outcomes)) e("outcomes is { turnin, bribe, release }, each an object (or false)"); else Object.keys(B.outcomes).forEach(k => { if (!has(T.BOUNTY_OUTCOMES, k)) e(`outcomes: "${k}" is not turnin, bribe or release`);
        else if (B.outcomes[k] && isObj(B.outcomes[k])) { Object.keys(B.outcomes[k]).forEach(x => { if (!["coin", "coinPct", "issuerRep", "sideRep", "text", "fx"].includes(x)) e(`outcomes.${k}: unknown field "${x}"`); }); if (B.outcomes[k].fx) walkFx("bounty", id, B.outcomes[k].fx, `outcomes.${k}`); } }); }
    if (B.side && !B.outcomes) { /* defaults apply */ } });
  Object.keys(T.BOUNTY_POOLS).forEach(id => { const P = T.BOUNTY_POOLS[id], e = m => E("bounty pool", id, m);
    unknownKeys("bounty pool", id, P, ["targets", "rewards", "issuers", "side", "leadZones", "leads", "poster", "hint", "found", "here", "accept", "title", "confront", "outcomes", "open", "refresh", "cond"]);
    if (!Array.isArray(P.targets) || !P.targets.length) e("needs targets: enemy / npc ids, or { id | enemy | npc | species, names }");
    else P.targets.forEach((t, i) => { const w = `target ${i + 1}`;
      if (typeof t === "string") { if (!has(T.NPCS, t) && !has(T.ENEMIES, t)) e(`${w}: "${t}" is not an npc or enemy id`); }
      else if (!isObj(t)) e(`${w}: an id or { id | enemy | npc | species, names }`);
      else { Object.keys(t).forEach(k => { if (!["id", "enemy", "npc", "species", "names", "namePool"].includes(k)) e(`${w}: unknown field "${k}"`); });
        const tid = t.id || t.enemy || t.npc; if (tid && !has(T.NPCS, tid) && !has(T.ENEMIES, tid)) e(`${w}: "${tid}" is not an npc or enemy id`);
        if (!tid && !t.species) e(`${w}: needs id, enemy, npc or species`);
        const names = t.names || t.namePool; if (names != null && !(Array.isArray(names) && names.every(x => typeof x === "string"))) e(`${w}: names is a list of strings`); } });
    if (!isObj(P.rewards) || typeof P.rewards.min !== "number" || typeof P.rewards.max !== "number" || P.rewards.max < P.rewards.min) e("rewards needs { min, max }");
    if (!Array.isArray(P.issuers) || !P.issuers.length || P.issuers.some(f => !has(T.FACTIONS, f))) e("issuers is a list of faction ids");
    if (P.side != null && [].concat(P.side).some(f => !has(T.FACTIONS, f))) e("side is a faction id or a list of them");
    if (!Array.isArray(P.leadZones) || !P.leadZones.length) e("needs leadZones: island, island:zone, { tier, kind? } or { island, kind? }");
    else P.leadZones.forEach((z, i) => { const w = `leadZones ${i + 1}`;
      if (typeof z === "string") { const [isl, zn] = z.split(":"); if (!has(T.ISLANDS, isl) || (zn && !T.ISLANDS[isl].areas[zn])) e(`${w}: "${z}" is not a real place`); }
      else if (!isObj(z) || (z.tier == null && z.island == null)) e(`${w}: a place string, { tier } or { island }`);
      else { if (z.tier != null && !has(T.WATERS, z.tier)) e(`${w}: tier "${z.tier}" is not in WATERS`); if (z.island != null && !has(T.ISLANDS, z.island)) e(`${w}: island "${z.island}" does not exist`); } });
    if (P.leads != null && !(isObj(P.leads) && (P.leads.min == null || Number.isInteger(P.leads.min)) && (P.leads.max == null || Number.isInteger(P.leads.max)))) e("leads is { min?, max? }");
    ["poster", "hint", "found", "here", "accept", "title"].forEach(k => { if (P[k] == null) return; const L = Array.isArray(P[k]) ? P[k] : [P[k]]; if (!L.every(x => typeof x === "string")) e(`${k} is a string or a list of strings`); });
    if (P.confront != null && !["fight", "talk"].includes(P.confront)) e('confront is "fight" or "talk"');
    if (P.open != null && !(Number.isInteger(P.open) && P.open >= 1)) e("open is how many this pool posts at a time");
    if (P.refresh != null && !(Number.isInteger(P.refresh) && P.refresh >= 1)) e("refresh is a number of days");
    if (P.outcomes != null) { if (!isObj(P.outcomes)) e("outcomes is { turnin, bribe, release }"); else Object.keys(P.outcomes).forEach(k => { if (!has(T.BOUNTY_OUTCOMES, k)) e(`outcomes: "${k}" is not turnin, bribe or release`); }); }
  });
  Object.keys(T.WATERS).forEach(t => { const W = T.WATERS[t], sea = T.ISLANDS.sea; if (!sea || !sea.sea || !sea.areas[W.zone]) E("island", "sea", `WATERS.${t}: zone "${W.zone}" is not a zone of the sea island (island flag sea: true)`);
    if (W.islands !== "*") (W.islands || []).forEach(i => { if (!has(T.ISLANDS, i)) E("island", "sea", `WATERS.${t}: island "${i}" does not exist`); }); });
  // ---- scenes and events
  Object.keys(T.SCENES).forEach(id => { if (/^ev_/.test(id) && has(T.EVENTS, id.slice(3))) return; walkScene("scene", id, T.SCENES[id]); });
  Object.keys(T.SCENE_CHOICES).forEach(sid => { if (!has(T.SCENES, sid)) E("scene", sid, `FS.sceneChoice targets a scene that does not exist`); else walkChoices("scene", sid, T.SCENE_CHOICES[sid], "FS.sceneChoice"); });   // choices added to a scene from another file
  // gambling tables (content/games/*.js): { name, tier, chance, stat, statPer, streak, win, lose, again, stakes: [{ id, text, coin, pay, chance, cond, win: { text, fx, next }, lose: {...} }] }
  Object.keys(T.GAMES).forEach(id => { const g = T.GAMES[id];
    if (typeof g.chance !== "number" || g.chance <= 0 || g.chance >= 1) E("game", id, "chance must be between 0 and 1");
    if (!Array.isArray(g.stakes) || !g.stakes.length) E("game", id, "needs stakes");
    if (g.stat && !has(T.STATS, g.stat) && !["might", "will", "grace", "wit", "charm", "luck"].includes(g.stat)) E("game", id, `stat "${g.stat}" is not a stat`);
    (g.stakes || []).forEach((st, i) => { const w = `stake ${i + 1} ("${st.id}")`; if (!st.id || !st.text) E("game", id, `${w}: needs id and text`);
      if (st.cond) walkCond("game", id, st.cond, w);
      ["win", "lose"].forEach(k => { const o = st[k]; if (o) { if (o.fx) walkFx("game", id, o.fx, `${w} ${k}`); if (o.next && !has(T.SCENES, o.next)) E("game", id, `${w} ${k}: next scene "${o.next}" does not exist`); } });
      if (!st.coin && !st.lose) E("game", id, `${w}: a stake with no coin needs a lose outcome`); });
    if (g.again && !has(T.SCENES, g.again)) E("game", id, `again scene "${g.again}" does not exist`); });
  Object.keys(T.SCENES).forEach(id => { const s = T.SCENES[id]; if (s.game && !has(T.GAMES, s.game)) E("scene", id, `game "${s.game}" does not exist`); });
  Object.keys(T.EVENTS).forEach(id => { const ev = T.EVENTS[id]; const e = m => E("event", id, m);
    unknownKeys("event", id, ev, EVENT_KEYS); if (typeof ev.blurb !== "string" || !ev.blurb) W("event", id, "needs a blurb: the one-line card description (the scene text holds the detail)"); else if (ev.blurb.length > BLURB_MAX || /\n/.test(ev.blurb)) W("event", id, `blurb is ${ev.blurb.length} chars: keep the card line to one short sentence (${BLURB_MAX} max); put the detail in the scene`);
    if (ev.warn != null && !["tf", "badend", "kink"].includes(ev.warn)) e(`warn must be tf, badend or kink`); if (!RARITIES.includes(ev.r)) e(`r must be one of ${RARITIES.join(", ")}`); if (typeof ev.title !== "string" || !ev.title) e("needs a title"); if (typeof ev.h !== "number") e("needs h (hours it takes)"); if (ev.cooldown != null && !(ev.cooldown > 0)) e("cooldown must be a number of hours above 0");
    if (ev.at === "sentence" && !["stocks", "prison"].includes(ev.sentence)) e('a sentence card needs sentence: "stocks" or "prison"');
    if (Array.isArray(ev.at)) { if (ev.area) e("an event with an island list can't set area"); ev.at.forEach(a => { if (!has(T.ISLANDS, a)) e(`at "${a}" is not an island`); }); }
    else if (ev.at !== "sea" && ev.at !== "sentence" && ev.at && !has(T.ISLANDS, ev.at)) e(`at "${ev.at}" is not an island (or "sea", "sentence")`);
    if (ev.r !== "common" && !ev.at) e('a non-common event needs "at" (an island id, or "sea")');
    if (ev.at && ev.at !== "sea" && !Array.isArray(ev.at) && ev.area) [].concat(ev.area).forEach(a => { if (!(T.ISLANDS[ev.at] && T.ISLANDS[ev.at].areas[a])) e(`area "${a}" is not an area of ${ev.at}`); });
    if (ev.r === "timed") { const tods = T.TOD.map(x => x[0]); if (!Array.isArray(ev.time) || !ev.time.length) e("a timed event needs a time list"); else ev.time.forEach(t => { if (!tods.includes(t)) e(`time "${t}" is not one of ${[...new Set(tods)].join(", ")}`); }); }
    if (ev.lasts != null && !(ev.lasts > 0)) e("lasts must be a number of hours above 0");
    if (ev.r === "fixed") { const H = ev.hours || {};
      if (!(Number.isInteger(H.from) && Number.isInteger(H.to) && H.from >= 0 && H.from < 24 && H.to >= 0 && H.to <= 24 && H.from !== H.to)) e("a fixed event needs hours: { from, to } (whole hours 0-24; to below from runs past midnight)");
      if (!ev.at || ev.at === "sea") e("a fixed event needs at (an island id)"); if (ev.time) e("a fixed event uses hours, not time");
      if (ev.days && !(Array.isArray(ev.days) && ev.days.every(d => T.WEEKDAYS.includes(d)))) e(`days must be a list of ${T.WEEKDAYS.join(", ")}`); if (ev.lasts != null) e("lasts is for random cards; a fixed card stays for its hours"); }
    else if (ev.hours || ev.days) e('hours and days are only for r: "fixed" events');
    if (ev.route) ev.route.forEach(r => { if (!has(T.ISLANDS, r)) e(`route island "${r}" does not exist`); });
    walkScene("event", id, ev);
    const f = file("event", id), base = path.basename(f, ".js"); if (base !== id) e(`file name must match the id (found ${f})`);
    const dir = path.basename(path.dirname(f)); const want = ev.at === "sea" ? "sea_events" : Array.isArray(ev.at) ? "shared" : ev.at || "common"; if (dir !== want) e(`belongs in ${ev.at === "sea" ? "content/sea_events/" : "content/events/" + want + "/"} (found in ${f})`);
  });
  // ---- islands, ship, sea
  Object.keys(T.ISLANDS).forEach(id => { const I = T.ISLANDS[id]; const e = m => E("island", id, m);
    if (!I.name || !I.short) e("needs name and short"); if (!isObj(I.areas) || !Object.keys(I.areas).length) { e("needs areas"); return; }
    if (!I.dock || !I.areas[I.dock]) e(`dock "${I.dock}" must be one of its areas (${Object.keys(I.areas).join(", ")})`);
    Object.keys(I.areas).forEach(a => { const A = I.areas[a]; if (!A.name || typeof A.desc !== "string") e(`area "${a}" needs name and desc`); walkAmbush("island", id, A.ambush, `area ${a}`); if (a === I.dock && A.ambush && !I.sea) e(`the dock area "${a}" should not ambush`); });
    (I.services || []).forEach((s, i) => { if (s.scene && !sceneOk(s.scene)) e(`service ${i + 1} scene "${s.scene}" does not exist`); if (s.cond) walkCond("island", id, s.cond, `service ${i + 1}`); });
    Object.keys(I.areas).forEach(a => (I.areas[a].services || []).forEach((s, i) => { if (s.scene && !sceneOk(s.scene)) e(`area "${a}" service ${i + 1} scene "${s.scene}" does not exist`); if (s.cond) walkCond("island", id, s.cond, `area "${a}" service ${i + 1}`); }));
    if (I.lock && I.lock.cond) walkCond("island", id, I.lock.cond, "lock");
    if (I.range != null && !(Number.isInteger(I.range) && I.range >= 0 && I.range <= T.RANGE_FLAGS.length)) e(`range must be a whole number 0 to ${T.RANGE_FLAGS.length}`);
    if (I.travel != null && !["sail", "trek", "plane"].includes(I.travel)) e('travel must be "sail", "trek" or "plane"');
    (I.access || []).forEach((r, i) => { if (!r.cond || !r.why) e(`access ${i + 1} needs { cond, why }`); else walkCond("island", id, r.cond, `access ${i + 1}`); });
    if (path.basename(file("island", id), ".js") !== id) e(`file name must match the id (found ${file("island", id)})`);
    if (typeof T.RELIEVE.where[id] !== "string") e(`needs FS.relieveWhere("${id}", ...) in its file`);
  });
  if (!has(T.ISLANDS, T.START_ISLAND)) errors.push(`src/constants.js: START_ISLAND "${T.START_ISLAND}" is not an island`);
  Object.keys(T.NOTES).forEach(f => { const n = T.NOTES[f]; if (!has(T.ISLANDS, n.at) || !n.text) E("note", f, 'needs {at: <island id>, text}'); });
  Object.keys(T.SEA_HOURS).forEach(k => k.split("-").forEach(i => { if (!has(T.ISLANDS, i)) errors.push(`content/ship.js: seaHours key "${k}" names unknown island "${i}"`); }));
  const ids = Object.keys(T.ISLANDS);
  // sailing hours between islands are optional (an unlisted pair sails in the default 8h): list a pair in FS.seaHours only when it should differ. Keys are checked above.
  walkAmbush("sea", "sea", T.SEA.ambush, "the open sea");
  if (!Array.isArray(T.SHIP.slots) || !T.SHIP.slots.length) errors.push("content/ship.js: FS.ship needs slots");
  ["board", "leave", "cast", "desc"].forEach(f => { if (typeof T.SHIP[f] !== "string") errors.push(`content/ship.js: FS.ship needs "${f}" text`); });
  // ---- per-folder filename checks for simple one-per-file kinds
  const simple = [["kink", Object.keys(T.KINKS), id => id], ["item", Object.keys(T.ITEMS), id => id], ["bad end", Object.keys(T.BAD_ENDS), id => id], ["curse", Object.keys(T.CURSES), slug]];
  simple.forEach(([kind, ids, fn]) => ids.forEach(id => { const f = file(kind, id); if (path.basename(f, ".js") !== fn(id)) E(kind, id, `file name must be "${fn(id)}.js" (found ${f})`); }));
  species.forEach(sp => { const f = T.SRC["species:" + sp]; if (f && path.basename(f, ".js") !== sp) errors.push(`${f}: species "${sp}" must live in content/parts/${sp}.js`); });
  Object.keys(T.ISLANDS).forEach(isl => Object.keys(T.ISLANDS[isl].areas).forEach(a => { const A = T.ISLANDS[isl].areas[a];   // card draw settings (any island)
    if (A.drawChance != null && !(A.drawChance >= 0 && A.drawChance <= 1)) E("island", isl, `area "${a}": drawChance must be between 0 and 1`);
    if (A.cap != null && !(Number.isInteger(A.cap) && A.cap >= 0)) E("island", isl, `area "${a}": cap must be a whole number`); }));
  // ---- places (Phase D): landmarks, flavour, weather, rumours
  Object.keys(T.ISLANDS).forEach(isl => { const I = T.ISLANDS[isl];
    Object.keys(I.weather || {}).forEach(w => { if (!has(T.WEATHER, w)) E("island", isl, `weather "${w}" is not one of ${Object.keys(T.WEATHER).join(", ")}`); });
    const flav = (A, w) => (A.flavour || []).forEach((f, i) => { if (typeof f === "string") return; if (!isObj(f) || typeof f.text !== "string") E("island", isl, `${w}: flavour ${i + 1} must be a string or { text, tod, weather, cond }`); else { if (f.cond) walkCond("island", isl, f.cond, `${w} flavour ${i + 1}`); [].concat(f.weather || []).forEach(x => { if (!has(T.WEATHER, x)) E("island", isl, `${w}: flavour weather "${x}" unknown`); }); } });
    flav(I, "island");
    Object.keys(I.areas).forEach(a => { const A = I.areas[a], w = `area "${a}"`; flav(A, w);
      if (A.landmark) { if (!A.discover && !JSON.stringify([T.SCENES, T.RUMOURS]).includes(`"discover"`)) W("island", isl, `${w}: landmark with no discover rule`);
        if (A.discover) { (A.discover.from || []).forEach(f => { if (!I.areas[f]) E("island", isl, `${w}: discover.from "${f}" is not an area`); }); if (A.discover.cond) walkCond("island", isl, A.discover.cond, `${w} discover`); } }
      if (A.discover && !A.landmark) E("island", isl, `${w}: discover needs landmark: true`);
      if (A.landmark && A.dock) E("island", isl, `${w}: the dock cannot be a landmark`); }); });
  Object.keys(T.RUMOURS).forEach(id => { const R = T.RUMOURS[id];
    if (typeof R.text !== "string") E("rumour", id, "needs a text"); if (!R.title) E("rumour", id, "needs a title (the line on the board)"); if (R.at && !has(T.ISLANDS, R.at)) E("rumour", id, `at "${R.at}" is not an island`);
    if (R.cond) walkCond("rumour", id, R.cond, "cond"); if (R.until) walkCond("rumour", id, R.until, "until"); if (R.fx) walkFx("rumour", id, R.fx, "fx");
    Object.keys(R).forEach(k => { if (!["title", "text", "at", "cond", "fx", "lead", "until"].includes(k)) E("rumour", id, `unknown field "${k}"`); }); });
  // ---- sub-areas (FS.areas: content/areas/<island>.js)
  const AREA_KEYS = ["name", "desc", "brief", "danger", "dangerLabel", "links", "encounters", "services", "events", "dock", "lock", "drawChance", "cap", "landmark", "discover", "found", "travelH", "hub", "flavour"];
  Object.keys(T.AREA_SETS).forEach(isl => { const set = T.AREA_SETS[isl], e = m => E("areas", isl, m);
    if (!has(T.ISLANDS, isl)) { e("is not an island"); return; }
    if (path.basename(file("areas", isl), ".js") !== isl) e(`file name must be "${isl}.js" (found ${file("areas", isl)})`);
    const docks = Object.keys(set).filter(a => set[a].dock); if (docks.length !== 1) e(`exactly one sub-area needs dock: true (found ${docks.length})`);
    Object.keys(set).forEach(a => { const A = set[a], w = `sub-area "${a}"`;
      Object.keys(A).forEach(k => { if (!AREA_KEYS.includes(k)) e(`${w}: unknown field "${k}" (allowed: ${AREA_KEYS.join(", ")})`); });
      if (!A.name || typeof A.desc !== "string") e(`${w} needs name and desc`); if (A.brief != null && typeof A.brief !== "string") e(`${w}: brief must be text`);
      if (A.danger != null && !has(T.DANGER, A.danger)) e(`${w}: danger must be one of ${Object.keys(T.DANGER).join(", ")}`);
      Object.keys(A.links || {}).forEach(b => { const L = A.links[b]; if (!has(set, b)) e(`${w}: link to "${b}", which is not a sub-area of ${isl}`); if (!(L === true || typeof L === "number" || (isObj(L) && Object.keys(L).every(x => ["h", "oneway"].includes(x))))) e(`${w}: link "${b}" must be true, hours, or { h, oneway }`); });
      (A.services || []).forEach((s, i) => { if (s.scene && !sceneOk(s.scene)) e(`${w}: service ${i + 1} scene "${s.scene}" does not exist`); (s.reqs || []).forEach(r => walkCond("areas", isl, r.cond, `${w} service ${i + 1}`)); });
      (A.events || []).forEach(ev => { if (!has(T.EVENTS, ev)) e(`${w}: event "${ev}" does not exist`); else if (T.EVENTS[ev].at !== isl) e(`${w}: event "${ev}" is not at ${isl}`); });
      if (A.lock) { if (!isObj(A.lock) || !A.lock.cond) e(`${w}: lock needs { cond, why }`); else walkCond("areas", isl, A.lock.cond, `${w} lock`); }
      if (A.dock && A.encounters) e(`${w}: the dock sub-area should not have encounters`); });
    const I = T.ISLANDS[isl], reach = new Set([I.dock]), q = [I.dock]; while (q.length) { const a = q.shift(); Object.keys((I.areas[a] || {}).links || {}).forEach(b => { if (!reach.has(b)) { reach.add(b); q.push(b); } }); }
    Object.keys(set).forEach(a => { if (!reach.has((T.AREA_ALIAS[isl] || {})[a] || a) && !set[a].landmark) W("areas", isl, `sub-area "${a}" cannot be reached on foot from the dock`); });
  });
  // ---- zones (FS.zone: content/zones/<island>.js): one area each; the same fields as sub-areas plus aliases / absorbs / air / accost / kind
  const ZONE_KEYS = AREA_KEYS.concat(["aliases", "absorbs", "air", "accost", "kind", "delve", "inDelve"]), LEVELS = Object.keys(T.DANGER);
  Object.keys(T.ZONES).forEach(key => { const [isl, a] = key.split(":"), Z = T.ZONES[key], w = `zone "${a}"`, e = m => E("zone", key, m), I = T.ISLANDS[isl], AL = (T.AREA_ALIAS[isl] || {});
    if (path.basename(file("zone", key), ".js") !== isl) e(`file name must be "${isl}.js" (found ${file("zone", key)})`);
    Object.keys(Z).forEach(k => { if (!ZONE_KEYS.includes(k)) e(`${w}: unknown field "${k}" (allowed: ${ZONE_KEYS.join(", ")})`); });
    if (!Z.name) e(`${w} needs a name`);
    const dng = Z.danger; if (dng != null) { if (typeof dng === "string") { if (!LEVELS.includes(dng)) e(`${w}: danger must be one of ${LEVELS.join(", ")}`); }
      else { if (dng.base != null && !LEVELS.includes(dng.base)) e(`${w}: danger.base must be one of ${LEVELS.join(", ")}`); (dng.when || []).forEach((x, i) => { if (!LEVELS.includes(x.level)) e(`${w}: danger.when ${i + 1} level must be one of ${LEVELS.join(", ")}`); walkCond("zone", key, x.cond, `${w} danger.when ${i + 1}`); }); } }
    Object.keys(Z.links || {}).forEach(b => { const L = Z.links[b]; if (!has(I.areas, b) && !AL[b]) e(`${w}: link to "${b}", which is not a zone of ${isl}`); if (!(L === true || typeof L === "number" || (isObj(L) && Object.keys(L).every(x => ["h", "oneway", "trek"].includes(x))))) e(`${w}: link "${b}" must be true, hours, or { h, oneway, trek }`); });
    if (Z.lock) { if (!isObj(Z.lock) || !Z.lock.cond) e(`${w}: lock needs { cond, why }`); else walkCond("zone", key, Z.lock.cond, `${w} lock`); }
    if (Z.air) { if (Z.air.cond) walkCond("zone", key, Z.air.cond, `${w} air`); if (Z.air.free) walkCond("zone", key, Z.air.free, `${w} air.free`); }
    if (Z.delve) { const D = Z.delve; if (!isObj(D)) e(`${w}: delve must be { max, labels?, retreat?, lockExit?, noAdvance?, deeperText?, shallowerText?, retreatText? }`);
      else { Object.keys(D).forEach(k => { if (!["max", "labels", "retreat", "lockExit", "noAdvance", "deeperText", "shallowerText", "retreatText"].includes(k)) e(`${w}: delve has unknown field "${k}"`); });
        if (!(Number.isInteger(D.max) && D.max >= 1)) e(`${w}: delve.max must be a whole number >= 1`);
        if (D.labels && (!Array.isArray(D.labels) || D.labels.length !== D.max + 1)) e(`${w}: delve.labels needs max + 1 names (depth 0 .. max)`); } }
    if (Z.inDelve) [].concat(Z.inDelve).forEach(d => { if (!I.areas[d] || !I.areas[d].delve) e(`${w}: inDelve "${d}" is not a delve zone of ${isl}`); });
    if (Z.accost) { if (typeof Z.accost.chance !== "number" || !sceneOk(Z.accost.scene)) e(`${w}: accost needs { chance: 0 to 1, scene: <scene id> }`); if (Z.accost.cond) walkCond("zone", key, Z.accost.cond, `${w} accost`); }
    (Z.services || []).forEach((s, i) => { if (s.scene && !sceneOk(s.scene)) e(`${w}: service ${i + 1} scene "${s.scene}" does not exist`); (s.reqs || []).forEach(r => walkCond("zone", key, r.cond, `${w} service ${i + 1}`)); });
    if (Z.dock && Z.encounters && !(T.ISLANDS[isl] || {}).sea) e(`${w}: the dock zone should not have encounters`); });
  Object.keys(T.ISLANDS).forEach(isl => { const I = T.ISLANDS[isl]; if (!I.subAreas || !I.dock || !I.areas[I.dock]) return;   // every non-landmark zone reachable on foot from the dock (or by air)
    const reach = new Set([I.dock]), q = [I.dock]; while (q.length) { const a = q.shift(); Object.keys(I.areas[a].links || {}).forEach(b => { if (!reach.has(b)) { reach.add(b); q.push(b); } }); }
    Object.keys(I.areas).forEach(a => { const A = I.areas[a]; if (!reach.has(a) && !A.landmark && !A.air && !(A.lock && A.lock.hidden)) W("island", isl, `zone "${a}" cannot be reached on foot from the dock`); }); });
  Object.keys(T.EVENTS).forEach(id => { const ev = T.EVENTS[id]; if (ev.area && ev.at && T.ISLANDS[ev.at]) [].concat(ev.area).forEach(a => { if (!T.ISLANDS[ev.at].areas[a]) E("event", id, `area "${a}" is not an area of ${ev.at}`); }); });
  // ---- dialogue (FS.dialogue: content/dialogue/<npc>.js)
  const NODE_KEYS = ["narr", "say", "again", "alt", "choices", "fx", "interject"], DCH_KEYS = ["id", "text", "alt", "cond", "ifUnmet", "gates", "why", "once", "check", "pass", "fail", "next", "back", "fx", "filter"];
  Object.keys(T.DIALOGUE).forEach(npc => { const D = T.DIALOGUE[npc], e = m => E("dialogue", npc, m);
    if (!npcOk(npc)) e("is not an npc (FS.npc) or enemy id");
    if (path.basename(file("dialogue", npc), ".js") !== npc) e(`file name must be "${npc}.js" (found ${file("dialogue", npc)})`);
    const shared = D.shared || {};
    Object.keys(D).filter(k => k !== "shared").forEach(cv => { const C = D[cv], nodes = C.nodes || {}, nodeOk = x => x === "end" || has(nodes, x) || has(shared, x);
      Object.keys(C).forEach(k => { if (!["start", "nodes", "cond", "label", "h", "end", "talk"].includes(k)) e(`conversation "${cv}": unknown field "${k}"`); });
      if (!has(nodes, C.start) && !has(shared, C.start)) e(`conversation "${cv}": start node "${C.start}" does not exist`);
      if (C.cond) walkCond("dialogue", npc, C.cond, `conversation "${cv}"`);
      if (C.end) { if (C.end.fx) walkFx("dialogue", npc, C.end.fx, `conversation "${cv}" end`); if (C.end.next && !sceneOk(C.end.next)) e(`conversation "${cv}": end.next scene "${C.end.next}" does not exist`); }
      const allNodes = Object.assign({}, shared, nodes);
      Object.keys(allNodes).forEach(nid => { const n = allNodes[nid], w = `${cv}.${nid}`;
        Object.keys(n).forEach(k => { if (!NODE_KEYS.includes(k)) e(`node ${w}: unknown field "${k}" (allowed: ${NODE_KEYS.join(", ")})`); });
        if (typeof n.say !== "string" && !(n.alt || []).length) e(`node ${w} needs a say line`);
        if (n.fx) walkFx("dialogue", npc, n.fx, `node ${w}`);
        (n.alt || []).forEach((a, i) => { if (!a.cond || typeof a.say !== "string") e(`node ${w}: alt ${i + 1} needs { cond, say }`); else walkCond("dialogue", npc, a.cond, `node ${w} alt ${i + 1}`); });
        const chs = (n.choices || []).map(ch => ({ ch, w: `node ${w} choice "${(ch.text || "").slice(0, 30)}"` })).concat((n.interject || []).filter(x => x.choice).map(x => ({ ch: x.choice, w: `node ${w} interject choice` })));
        (n.interject || []).forEach((x, i) => { Object.keys(x).forEach(k => { if (!["cond", "say", "who", "choice"].includes(k)) e(`node ${w}: interject ${i + 1} unknown field "${k}"`); }); if (x.cond) walkCond("dialogue", npc, x.cond, `node ${w} interject ${i + 1}`); });
        chs.forEach(({ ch, w: cw }) => {
          Object.keys(ch).forEach(k => { if (!DCH_KEYS.includes(k)) e(`${cw}: unknown field "${k}" (allowed: ${DCH_KEYS.join(", ")})`); });
          if (typeof ch.text !== "string" || !ch.text) e(`${cw}: needs a text`);
          if (ch.cond) walkCond("dialogue", npc, ch.cond, cw); (ch.gates || []).forEach(g => g.cond && walkCond("dialogue", npc, g.cond, cw));
          if (ch.ifUnmet && !["show", "hide"].includes(ch.ifUnmet)) E("dialogue", npc, `${cw}: ifUnmet must be "show" or "hide"`); if (ch.fx) walkFx("dialogue", npc, ch.fx, cw);
          (ch.alt || []).forEach((a, i) => { if (!a.cond || typeof a.text !== "string") e(`${cw}: alt ${i + 1} needs { cond, text }`); else walkCond("dialogue", npc, a.cond, cw); });
          if (ch.check) { const k = ch.check; if (!T.STATS.includes(k.stat) || typeof k.dc !== "number") e(`${cw}: check needs { stat, dc }`); Object.keys(k).forEach(x => { if (!["stat", "dc", "mods", "red"].includes(x)) e(`${cw}: check has unknown field "${x}"`); });
            Object.keys(k.mods || {}).forEach(tg => { if (typeof k.mods[tg] !== "number") e(`${cw}: mods "${tg}" needs a number`); if (!knownTags.has(tg)) W("dialogue", npc, `${cw}: mods tag "${tg}" is not a known body or species tag`); });
            ["pass", "fail"].forEach(b => { if (!ch[b] || !nodeOk(ch[b])) e(`${cw}: a check needs ${b} naming a node (or "end"); "${ch[b]}" does not exist`); }); }
          else if (ch.back) { if (!nodeOk(ch.back) || ch.back === "end") e(`${cw}: back "${ch.back}" is not a node`); }
          else if (Array.isArray(ch.next)) { ch.next.forEach(x => { const nn = typeof x === "string" ? x : x && x.node; if (!nodeOk(nn)) e(`${cw}: next branch "${nn}" is not a node`); if (isObj(x) && x.cond) walkCond("dialogue", npc, x.cond, cw); }); }
          else if (!ch.next || !nodeOk(ch.next)) e(`${cw}: next "${ch.next}" is not a node of "${cv}", a shared node, or "end"`);
          if (ch.once != null && ch.once !== true && ch.once !== "hide") e(`${cw}: once must be true or "hide"`);
        });
      });
    });
  });
  T.SPEECH_FILTERS.forEach(f => { if (!["stammer", "bimbo", "feral", "drunk", "goblin", "fennec", "gnoll", "seal", "eel", "walrus", "panda"].includes(f.rule)) errors.push(`src/constants.js: SPEECH_FILTERS "${f.id}": unknown rule "${f.rule}"`); });
  // ---- prose cross-references (warnings): [if ...] conds and scoped tags in every content string
  const PROSE_WORDS = new Set(["first", "likesmen", "likeswomen", "scaled", "day", "morning", "afternoon", "evening", "night", "prej", "firstvisit", "likes", "dislikes", "formchanged", "prejfirst"]);
  const FIT_WORDS = ["small", "big", "ok", "prefer"];
  const scanProse = (kind, id, s, where) => {
    if (typeof s !== "string") return;
    let m; const reIf = /\[if !?([^\]\s]+)\]/g, reTok = /\[(\w+):(\w+)\]/g;
    while ((m = reIf.exec(s))) { const c = m[1], p = c.split(":");
      if (PROSE_WORDS.has(c) || c === "wants" || (["flag", "wants", "species", "firsttalk", "wanted", "bounty", "stocks", "knowsname", "named", "wearing"].includes(p[0]) && p.length === 2) || ["misnamed", "knowsname", "named", "inheat", "bred"].includes(c) || c === "wanted" || c === "bounty" || (p[0] === "flag" && p.length === 3) || c === "firsttalk") continue;   // [if flag:<flag>]
      if (p[0] === "thief") { if (p.length >= 3 && !has(T.ENEMIES, p[1])) W(kind, id, `${where}: [if ${c}]: "${p[1]}" is not a swap scenario`); const x = p[p.length - 1]; if (!knownTags.has(x) && !Object.keys(T.PARTS).some(sl => has(T.PARTS[sl], x))) W(kind, id, `${where}: [if ${c}]: "${x}" is neither a body tag nor a part id`); continue; }
      if (["fit", "fitvag", "fitass"].includes(p[0])) { if (!FIT_WORDS.includes(p[p.length - 1])) W(kind, id, `${where}: [if ${c}]: the last part must be ${FIT_WORDS.join(", ")}`); if (p.length >= 3 && !npcOk(p[1])) W(kind, id, `${where}: [if ${c}]: npc "${p[1]}" does not exist`); continue; }
      if (["stage", "lust", "npcflag", "seen"].includes(p[0]) && p.length >= 2) { if (p.length >= 3 && !npcOk(p[1])) W(kind, id, `${where}: [if ${c}]: npc "${p[1]}" does not exist`);
        if (p.length >= 3 && (p[0] === "stage" || p[0] === "lust")) { const d = T.NPCS[p[1]] || T.ENEMIES[p[1]] || {}; if (!((p[0] === "stage" ? d.stages : d.lustStages) || []).some(x => x.id === p[2])) W(kind, id, `${where}: [if ${c}]: npc "${p[1]}" has no such stage`); }
        continue; }
      if (["likes", "dislikes", "formchanged", "prejfirst"].includes(p[0])) { if (p.length >= 2 && !npcOk(p[1])) W(kind, id, `${where}: [if ${c}]: npc "${p[1]}" does not exist`); continue; }
      if (p[0] === "prej") { if (p.length >= 3 && !npcOk(p[1])) W(kind, id, `${where}: [if ${c}]: npc "${p[1]}" does not exist`); continue; }
      tagRef(kind, id, c, `${where}: [if ${c}]`); }
    while ((m = reTok.exec(s))) { const tk = m[1].toLowerCase();
      if (/^thief/.test(tk) && !has(T.ENEMIES, m[2])) W(kind, id, `${where}: [${m[1]}:${m[2]}]: "${m[2]}" is not a swap scenario`);
      if (/^(npc(name|he|him|his|hers|himself)|liketag|disliketag)$/.test(tk) && !npcOk(m[2])) W(kind, id, `${where}: [${m[1]}:${m[2]}]: npc "${m[2]}" does not exist`);
      if ((tk === "prejtag" || tk === "prejreaction") && !npcOk(m[2])) W(kind, id, `${where}: [${m[1]}:${m[2]}]: npc "${m[2]}" does not exist`); }
  };
  const walkStrings = (kind, id, o, where) => { if (typeof o === "string") scanProse(kind, id, o, where); else if (Array.isArray(o)) o.forEach(x => walkStrings(kind, id, x, where)); else if (isObj(o)) Object.keys(o).forEach(k => walkStrings(kind, id, o[k], where)); };
  Object.keys(T.SCENES).forEach(id => { if (/^ev_/.test(id) && has(T.EVENTS, id.slice(3))) return; walkStrings("scene", id, T.SCENES[id], "text"); });
  Object.keys(T.EVENTS).forEach(id => walkStrings("event", id, T.EVENTS[id], "text"));
  Object.keys(T.ENEMIES).forEach(id => walkStrings("enemy", id, T.ENEMIES[id], "text"));
  Object.keys(T.ISLANDS).forEach(id => walkStrings("island", id, T.ISLANDS[id], "text"));
  Object.keys(T.DIALOGUE).forEach(id => walkStrings("dialogue", id, T.DIALOGUE[id], "text"));
  Object.keys(T.NPCS).forEach(id => walkStrings("npc", id, T.NPCS[id], "text"));
  Object.keys(T.PARTS).forEach(s => Object.keys(T.PARTS[s]).forEach(pid => scanProse("part " + s, pid, T.PARTS[s][pid].desc, "desc")));
  // ---- generic: raw strings that look like unresolved or forbidden prose
  // sub-tags a mechanic reads (cardBonus_<Tag>, lustTakenTag_<Tag> mods anywhere) must be in the tag table (content/tags/), so a typo fails here
  { const seen = new Set(); (JSON.stringify([T.CURSES, T.ITEMS, T.PARTS, T.TRAITS, T.STATUSES, T.KINKS]).match(/"(?:cardBonus|lustTakenTag)_(\w+)"/g) || []).forEach(m => { const t = m.slice(1, -1).split("_").slice(1).join("_"); if (!seen.has(t) && !has(T.TAGS, t)) errors.push(`a mod reads card sub-tag "${t}", which is not in the tag table (content/tags/)`); seen.add(t); }); }
  const emDash = JSON.stringify([T.CARDS, T.ENEMIES, T.EVENTS, T.SCENES, T.KINKS, T.DIALOGUE, T.NPCS, T.AREA_SETS]).includes("\u2014"); if (emDash) errors.push("content contains an em dash (see docs/STYLE.md)");
  errors.warnings = warnings;
  return errors;
}

// returns the error list; its .warnings property lists the cross-reference warnings (which never fail the build)
function lintParts(partsList) { const { ctx, errors } = load(partsList); if (errors.length) { errors.warnings = []; return errors; } return check(ctx); }
module.exports = { lintParts };

if (require.main === module) {   // standalone: node scripts/lint_content.js
  const { collect } = require("./build.js");
  const errors = lintParts(collect().lintParts);
  if (errors.warnings.length) console.warn("content lint: " + errors.warnings.length + " warning(s)\n  " + errors.warnings.join("\n  "));
  if (errors.length) { console.error("content lint: " + errors.length + " problem(s)\n  " + errors.join("\n  ")); process.exit(1); } else console.log("content lint: ok");
}
