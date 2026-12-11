// ======================================================================
// REGISTRY: content files (content/**) register themselves through these calls. The build concatenates the content in a fixed order,
// so a content file is just a statement like  FS.enemy("orc", { ... });  See content/README.md for a template of every kind.
// The engine reads the tables below (CARDS, ENEMIES, ...) exactly as before; only the way they are filled has changed.
// ======================================================================
const FS = {};                    // the public API object; ui.js fills in the rest and exposes it as window.FS
let CUR_FILE = "(unknown file)";  // set by the build before each content file runs, so errors can name the file
const SRC = {};                   // "enemy:orc" -> "content/enemies/orc.js"
// Part slots. The first seven are stored on a body (c.parts); torso / chest / ass are DISPLAY parts derived from the frame and breasts (build word, chest, rump).
// Genitals are organs, not parts: FS.organ below (docs/BODY_SYSTEM.md).
const SLOT_IDS = ["head", "covering", "arms", "lowerBody", "tail", "wings", "horns", "torso", "chest", "ass"];
const ORGAN_KINDS = ["cock", "pussy", "balls", "breasts"];
const ORGANS = {}; ORGAN_KINDS.forEach(k => { ORGANS[k] = {}; });
const VARIANTS = {}, GOALS = {};
const RUMOURS = {}, GAMES = {}, DECK_TEMPLATES = {}, CARD_POOLS = {}, TAGS = {}, LORE = {}, CARDS = {}, CURSES = {}, ITEMS = {}, ENEMIES = {}, KINKS = {}, BAD_ENDS = {}, ISLANDS = {}, SCENES = {}, EVENTS = {}, NOTES = {}, FORMS = {}, NPCS = {}, DIALOGUE = {}, AREA_SETS = {};
const PARTS = {}; SLOT_IDS.forEach(s => { PARTS[s] = {}; });
const SPECIES_LABEL = {}, SPECIES_LABEL_F = {}, ENDOW_BASE = {}, GENITAL_SHAPE = {}, TF_PRIORITY = {}, SEA_HOURS = {};
const SHIP = {}, SEA = {}, TRAITS = {};
const FLAGS = {}, PART_FLAGS = {};   // part flags (FS.flag / FS.partFlags, content/parts/_flag_words.js, _flags.js): docs/BODY_SYSTEM.md "Part words"
const CREATE = { sex: {}, background: {}, prompt: {} };   // character creation options (FS.createOpt, content/creation/)
function reg(kind, table, id, def) {
  if (typeof id !== "string" || !id) throw new Error(`content: ${kind} needs a string id (${CUR_FILE})`);
  if (!def || typeof def !== "object") throw new Error(`content: ${kind} "${id}" needs an object (${CUR_FILE})`);
  if (Object.prototype.hasOwnProperty.call(table, id)) throw new Error(`content: duplicate ${kind} "${id}" in ${CUR_FILE} (first defined in ${SRC[kind + ":" + id]})`);
  table[id] = def; SRC[kind + ":" + id] = CUR_FILE; return def;
}
FS.card = (id, def) => reg("card", CARDS, id, def);
// FS.tag("Hex", { text, stat, scaleSp, per, cap }): a card / curse / status keyword with its short rules line (content/tags/). stat: the stat that adds +1 per STAT_CARD_DIV;
// scaleSp / per / cap: +1 per `per` parts of that species the caster has, up to `cap`. The engine reads a few tags by name (Hex, Potion, Mental, Physical); see docs/FORMATS.md.
FS.tag = (id, def) => reg("tag", TAGS, id, def);
// FS.lore("St. Angus", { text, aka: ["Angus"] }): a glossary entry. Any prose or UI text can mark it as {{St. Angus}} or {{St. Angus|shown words}} (content/lore/).
FS.lore = (id, def) => { reg("lore", LORE, id, def); (def.aka || []).forEach(a => { LORE_AKA[a.toLowerCase()] = id; }); LORE_AKA[id.toLowerCase()] = id; return def; };
const LORE_AKA = {};
FS.curse = (id, def) => reg("curse", CURSES, id, def);
// FS.template("pig", { body, pools: { Physical: ["Body Slam", "@heavy", { card, w, need }] }, weights: { Physical: 5 }, size, becomes, need, taint, sticky }): what a species deck wants to be (content/templates/, docs/COMBAT.md).
// FS.cardPool("heavy", { cards: [...] }): a shared list a template pool names as "@heavy".
FS.rumour = (id, def) => reg("rumour", RUMOURS, id, Object.assign({}, def));   // a notice-board rumour: { at: island, cond, text, lead, until, fx } (content/rumours/)
FS.game = (id, def) => reg("game", GAMES, id, Object.assign({ stakes: [] }, def, { id }));
FS.template = (id, def) => reg("template", DECK_TEMPLATES, id, Object.assign({ pools: {}, weights: {} }, def));
FS.cardPool = (id, def) => reg("card pool", CARD_POOLS, id, Object.assign({ cards: [] }, def));
// FS.item: a consumable with a `card` also makes its item card (named like the item): one copy joins your draw pile in a fight while you carry it (the Pack).
// An item with `equip` is gear: each copy is its own instance. equip.pool / equip.skill: the cards it can give (one at a time) and the default; equip.protect: a charm.
FS.item = (id, def) => {
  reg("item", ITEMS, id, def);
  if (def.card) { def.cardId = def.name; reg("card", CARDS, def.cardId, { item: id, core: def.card.core || "Item", replaces: def.card.replaces, tags: def.card.tags, cd: def.card.cd, exhaust: true, fx: def.card.fx, text: def.card.text + " Uses up the item." }); }
  return def;
};
FS.enemy = (id, def) => reg("enemy", ENEMIES, id, def);
FS.npc = (id, def) => reg("npc", NPCS, id, def);
// FS.dialogue("<npc id>", { <conversation id>: { start, nodes, cond, label, h, end }, ..., shared: { <node id>: node } }): one file per NPC (content/dialogue/<npc>.js). See docs/FORMATS.md.
FS.dialogue = (npcId, def) => reg("dialogue", DIALOGUE, npcId, def);
// FS.areas("<island id>", { <area id>: { name, desc, brief, danger, dangerLabel, links, encounters, services, events, dock, lock }, ... }): the island's sub-areas (content/areas/<island>.js).
// They REPLACE the island's own `areas` block. links: { other: true (no set time) | hours | { h, oneway } }; a move costs its set hours, else 0 (1 with the "slow" tag), two-way unless oneway. encounters: today's ambush list; its chance defaults by danger.
const ZONES = {}, AREA_ALIAS = {};   // ZONES: "island:area" -> def (FS.zone); AREA_ALIAS: island -> { old area id: area id } (built by FS.finish; migrations and old event / NPC area ids use it)
function prepArea(I, a, def) {   // an area def -> the runtime area: links wait for FS.finish (linkSpec); encounters become ambush (its chance defaults by danger level at runtime: ambushChance)
  const A = Object.assign({}, def, { links: {}, linkSpec: def.links || {} });
  if (A.encounters) { A.ambush = Object.assign({}, A.encounters); delete A.encounters; }
  if (A.dock) I.dock = a; I.areas[a] = A; return A;
}
// FS.areas("<island id>", { <area id>: {...}, ... }): a whole island's sub-areas in one file (content/areas/<island>.js). They REPLACE the island's own `areas` block. Fields: docs/FORMATS.md.
FS.areas = (islandId, def) => {
  const I = ISLANDS[islandId]; if (!I) throw new Error(`content: FS.areas("${islandId}") names an island that is not registered (${CUR_FILE})`);
  reg("areas", AREA_SETS, islandId, def); I.areas = {}; I.subAreas = true;
  Object.keys(def).forEach(a => prepArea(I, a, def[a]));
};
// FS.zone("<island id>", "<area id>", { name, desc?, danger?, links, encounters?, services?, dock?, lock?, aliases?, absorbs?, air?, accost?, kind?, ... }): ONE area, the way to add a place (content/zones/<island>.js).
// aliases: old area ids that now mean this zone (events / NPCs / saves that named them still work). absorbs: aliases + merges that old area's services / flavour / links into this one (and drops it).
FS.zone = (islandId, id, def) => {
  const I = ISLANDS[islandId]; if (!I) throw new Error(`content: FS.zone("${islandId}", "${id}") names an island that is not registered (${CUR_FILE})`);
  reg("zone", ZONES, islandId + ":" + id, def); if (I.areas[id]) throw new Error(`content: zone "${islandId}:${id}" is already an area of that island (${CUR_FILE})`);
  I.subAreas = true; prepArea(I, id, def);
};
// FS.finish(): runs once after all content (the build appends it). Resolves aliases / absorbs, merges, remaps old area ids in links, events and NPC schedules, and builds the symmetric links.
// FS.flag(id, { adj: [...], nouns: { covering: [...], head: [...] } }): one shared part FLAG and its ONE global word pool (content/parts/_flag_words.js). adj: adjectives
// [slot:adj] may draw; nouns: alternative nouns [slot:word] may draw, per slot (only covering and head use them). Parts list flags; a flag with no line that needs it does not belong.
FS.flag = (id, def) => reg("flag", FLAGS, id, Object.assign({ adj: [], nouns: {} }, def));
// FS.partFlags({ "head:gnoll": ["muzzled"], ... }): a flags map for parts whose own file is not edited (or for a quick retrofit). A part may also list `flags: [..]` inline; the two merge.
FS.partFlags = map => Object.keys(map).forEach(k => { PART_FLAGS[k] = (PART_FLAGS[k] || []).concat(map[k]); });
// FS.voice("gnoll", { speech: ["*huff*"], climax: ["huff", "cackle"] }): a species' noise block. speech: feral speech noises (src/dialogue.js); climax: what [sound] draws (SPECIES_NOISE).
FS.voice = (sp, def) => { SPECIES_NOISE[sp] = Object.assign(SPECIES_NOISE[sp] || {}, def); };
// FS.grant(id, { card, cond, over, src }): a card that joins your hand and deck for the FIGHT while `cond` holds (never stored); see FIGHT_GRANTS in constants.js and docs/COMBAT.md.
FS.grant = (id, def) => { if (FIGHT_GRANTS.some(g => g.id === id)) throw new Error(`content: duplicate grant "${id}" (${CUR_FILE})`); FIGHT_GRANTS.push(Object.assign({ id }, def)); return def; };
FS.finish = () => {
  Object.keys(PART_FLAGS).forEach(k => { const [sl, id] = k.split(":"); if (!(PARTS[sl] && PARTS[sl][id])) throw new Error(`content: partFlags "${k}" names no part`); });
  SLOT_IDS.forEach(sl => Object.keys(PARTS[sl]).forEach(id => [].concat(PARTS[sl][id].flags || [], PART_FLAGS[sl + ":" + id] || []).forEach(f => { if (!FLAGS[f]) throw new Error(`content: part ${sl}:${id} has unknown flag "${f}" (flags: ${Object.keys(FLAGS).join(", ")})`); })));
  const canon = (isl, a) => (AREA_ALIAS[isl] && AREA_ALIAS[isl][a]) || a;
  Object.keys(ISLANDS).forEach(isl => {
    const I = ISLANDS[isl], al = AREA_ALIAS[isl] = {}, ids = Object.keys(I.areas);
    ids.forEach(z => { const Z = I.areas[z]; (Z.aliases || []).concat(Z.absorbs || []).forEach(o => { al[o] = z; }); });
    ids.forEach(z => { const Z = I.areas[z]; if (!Z) return;
      (Z.absorbs || []).forEach(o => { const O = I.areas[o]; if (!O) return;
        ["desc", "brief", "drawChance", "cap", "hub", "dangerLabel", "ambush"].forEach(k => { if (Z[k] == null && O[k] != null) Z[k] = O[k]; });
        if (O.flavour) Z.flavour = (Z.flavour || []).concat(O.flavour);
        if (O.services) Z.services = (Z.services || []).concat(O.services);
        if (O.dock) { Z.dock = true; I.dock = z; }
        Object.keys(O.linkSpec || {}).forEach(b => { if (!(b in Z.linkSpec)) Z.linkSpec[b] = O.linkSpec[b]; });
        delete I.areas[o]; }); });
    const R = a => al[a] || a;
    if (I.dock) I.dock = R(I.dock);
    Object.keys(I.areas).forEach(z => { const A = I.areas[z], spec = {};
      Object.keys(A.linkSpec || {}).forEach(b => { const t = R(b); if (t !== z && !(t in spec)) spec[t] = A.linkSpec[b]; }); A.linkSpec = spec;
      if (A.discover && A.discover.from) A.discover.from = A.discover.from.map(R).filter((x, i, arr) => arr.indexOf(x) === i);
      if (A.desc == null) A.desc = `[placeholder: describe ${A.name}]`;
      A.links = {}; A.linkMeta = {}; });
    if (I.subAreas) Object.keys(I.areas).forEach(a => { const S = I.areas[a].linkSpec || {};   // links: true | hours | { h, oneway, trek, climb }; two-way unless oneway; trek defaults to the island's travel: "trek"
      Object.keys(S).forEach(b => { if (!I.areas[b]) return; const L = S[b], obj = !!L && typeof L === "object", h = typeof L === "number" ? L : obj && typeof L.h === "number" ? L.h : null, trek = obj && L.trek != null ? !!L.trek : I.travel === "trek";
        const put = (x, y) => { if (!(y in I.areas[x].links)) { I.areas[x].links[y] = h; if (trek || (obj && L.climb)) I.areas[x].linkMeta[y] = Object.assign({}, trek ? { trek: true } : {}, (obj && L.climb) ? { climb: true } : {}); } };
        put(a, b); if (!(obj && L.oneway)) put(b, a); }); });
    (I.services || []).forEach(s => { if (s.area) s.area = R(s.area); });
  });
  Object.keys(EVENTS).forEach(id => { const e = EVENTS[id]; if (e.at && e.area && ISLANDS[e.at]) e.area = canon(e.at, e.area); });
  Object.keys(NPCS).forEach(id => ((NPCS[id].schedule) || []).forEach(s => { if (s.at) { const [l, a] = s.at.split(":"); if (ISLANDS[l]) s.at = l + ":" + canon(l, a); } }));
};
// (FS.npc: a non-combat NPC: name, fit / prefer / fitVag / fitAss, prejudice; see content/README.md. Enemies can carry the same fields.)
// FS.createOpt(kind, id, def): a character-creation option (kind: sex | background | prompt); see content/creation/presets.js.
FS.createOpt = (kind, id, def) => { if (!CREATE[kind]) throw new Error(`content: createOpt "${id}" has unknown kind "${kind}" (${CUR_FILE}); kinds are ${Object.keys(CREATE).join(", ")}`); return reg("createOpt " + kind, CREATE[kind], id, def); };
FS.badEnd = (id, def) => reg("bad end", BAD_ENDS, id, def);
// FS.sceneChoice(sceneId, choice): add a conditional option to an existing scene (a service, a menu) from any file. `choice` is a normal choice ({ text, cond, ifUnmet, why, fx, next }).
// It is listed before the scene's last unconditional "leave" choice (no cond / fx / next), else at the end. Used by allChoices (src/scenes.js); scene must exist at lint time.
const SCENE_CHOICES = {};
FS.sceneChoice = (sceneId, choice) => { (SCENE_CHOICES[sceneId] = SCENE_CHOICES[sceneId] || []).push(choice); return choice; };
// FS.bounty(id, { target, reward, issuer, poster, leads, outcomes, ... }): a hunt contract on the bounty board (docs/WORLD.md "Bounties"; src/bounty.js). Content: content/bounties/.
const BOUNTIES = {};
FS.bounty = (id, def) => reg("bounty", BOUNTIES, id, def);
// FS.bountyPool(id, { targets, rewards, issuers, leadZones, poster, hint, found, ... }): a generator the board rolls from (docs/WORLD.md "Bounties"; src/bounty.js).
const BOUNTY_POOLS = {};
// FS.tfPool(id, { cond?, entries: [{ w, cond?, fx } | { w, gen } | { w, pool }] }): a weighted random-TF pool for fx randomTf (docs/BODY_SYSTEM.md §19; src/tfrandom.js).
const TF_POOLS = {};
FS.tfPool = (id, def) => reg("tf pool", TF_POOLS, id, Object.assign({ entries: [] }, def));
FS.bountyPool = (id, def) => reg("bounty pool", BOUNTY_POOLS, id, def);
FS.island = (id, def) => reg("island", ISLANDS, id, Object.assign({ areas: {} }, def));   // areas: inline (old flat style) or none, with the zones in content/zones/
FS.note = (flag, def) => reg("note", NOTES, flag, def);                // a mark shown under "Where" once a unique event sets the flag
FS.scene = (id, def) => reg("scene", SCENES, id, def);
FS.form = (id, def) => reg("form", FORMS, id, def);
FS.trait = (id, def) => reg("trait", TRAITS, id, def);   // body traits (content/parts/traits.js): c.traits on a body, carried by it in a swap
FS.event = (id, def) => { reg("event", EVENTS, id, def); reg("scene", SCENES, "ev_" + id, def); return def; };   // events are scenes too
FS.kink = (id, def) => {   // a kink also makes its blocked "Fantasize" / "Fixate" card
  reg("kink", KINKS, id, def);
  reg("card", CARDS, def.card, { core: "Status", takeover: true, kink: id, level: 1, unplayable: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: KINK_CARD_LUST }],
    text: `Unplayable. At end of turn, if in hand: Gain ${KINK_CARD_LUST} lust.` });
  return def;
};
FS.part = (slot, id, def) => {
  if (!PARTS[slot]) throw new Error(`content: part "${id}" has unknown slot "${slot}" (${CUR_FILE}); slots are ${SLOT_IDS.join(", ")}`);
  return reg("part " + slot, PARTS[slot], id, Object.assign({ passives: [], cards: [] }, def));
};
// FS.organ(kind, id, def): an organ TYPE (kind: cock | pussy | balls | breasts). def: { name, noun, species, tags, desc, tf, color, shape (cock: { girth, ball, flare,
// flareName }), cards, passives }. A body's organs point at a type by id (c.organs.cocks[i].type). The engine adds cock / pussy / male / female / herm itself,
// so an organ's tags carry only its own flavour (its species, "vulpine", "pierced").
const ORGAN_TF = name => `Between your legs, a deep, warm, ticklish shift rolls through you as your sex remakes itself into [a:${name}]. You peek. It's a *really* good one.`;
FS.organ = (kind, id, def) => {
  if (!ORGANS[kind]) throw new Error(`content: organ "${id}" has unknown kind "${kind}" (${CUR_FILE}); kinds are ${ORGAN_KINDS.join(", ")}`);
  const tags = (def.tags || []).filter(t => !["cock", "pussy", "male", "female"].includes(t));
  return reg("organ " + kind, ORGANS[kind], id, Object.assign({ passives: [], cards: [], tf: ORGAN_TF(def.name || id) }, def, { tags }));
};
// Shorthand for a species' cock and pussy types (both get the species id).
// spec: { m, f, cards, passives }: m / f optional, each `[name, noun, tags, desc, tf?]` or `{ name, noun, tags, desc, tf? }`.
// Optional `tf` (cock and pussy): used when that organ type-changes; if omitted, ORGAN_TF (via [a:name]) is the default. Run through prose().
FS.genitals = (sp, spec) => {
  [["m", "cock"], ["f", "pussy"]].forEach(([sx, kind]) => {
    if (!spec[sx]) return;
    const e = spec[sx], obj = !Array.isArray(e);
    const name = obj ? e.name : e[0], noun = obj ? e.noun : e[1], tags = obj ? e.tags : e[2], desc = obj ? e.desc : e[3], tf = obj ? e.tf : e[4];
    FS.organ(kind, sp, Object.assign({ name, noun, species: sp, tags, desc, passives: spec.passives || [], cards: spec.cards || [] }, tf ? { tf } : {}, kind === "cock" && spec.swell ? { swell: spec.swell } : {}, spec.femMod ? { femMod: spec.femMod } : {}));   // swell: the ball swell trait (src/anatomy.js swellTick)
  });
};
// FS.variant(id, def): a named body = a base (a form id or another variant id) + overrides, in the body-spec shape makeCreature reads
// (parts, build / frame, organs, height, size, colors, traits, capMods, bodyStats, label, race, sex...). NPCs, foes and goals point at it. docs/BODY_SYSTEM.md
FS.variant = (id, def) => { if (!def.base) throw new Error(`content: variant "${id}" needs a base (a form or variant id) (${CUR_FILE})`); return reg("variant", VARIANTS, id, def); };
// FS.goal(id, def): a TF goal (src/goals.js): { template, limit, steps, failsafe, onComplete, overdose }. docs/BODY_SYSTEM.md
FS.goal = (id, def) => reg("goal", GOALS, id, def);
// A species: label, body-number baselines, genital shape, TF slot priority, the matching Form preset and its out-of-combat relief text.
//   label, labelF (female name, optional), labelTaurF / labelTaur (taur names, optional)
//   relieve: { cock: [prose, ...], pussy: [prose, ...], climaxCock: prose, climaxPussy: prose }
FS.species = (id, def) => {
  CUR_SPECIES.push(id); SRC["species:" + id] = CUR_FILE;
  if (def.label) SPECIES_LABEL[id] = def.label;
  if (def.labelF) SPECIES_LABEL_F[id] = def.labelF;   // the name for a female body of this species (minotaur / cow-girl); else label
  if (def.endow) ENDOW_BASE[id] = def.endow;
  if (def.shape) GENITAL_SHAPE[id] = def.shape;
  if (def.tfPriority) TF_PRIORITY[id] = def.tfPriority;
  if (def.organs) SPECIES_ORGAN[id] = def.organs;   // { cock, pussy }: the organ type ids this species' bodies take, when they are not the species id itself (horse -> equine)
  if (def.form) FS.form(id, def.form);
  if (def.relieve) {
    const r = def.relieve; RELIEVE.cock[id] = r.cock; RELIEVE.pussy[id] = r.pussy; RELIEVE.climax.cock[id] = r.climaxCock; RELIEVE.climax.pussy[id] = r.climaxPussy;
  }
};
const CUR_SPECIES = [], SPECIES_ORGAN = {};
FS.relieveWhere = (id, text) => { RELIEVE.where[id] = text; };    // the "where do you go" line for an island or the sea
FS.ship = def => Object.assign(SHIP, def);
FS.sea = def => Object.assign(SEA, def);                          // the open sea: its name, description and boarding-ambush list
FS.seaHours = pairs => Object.assign(SEA_HOURS, pairs);           // sailing hours between islands, keys like "perryn-stangus"
