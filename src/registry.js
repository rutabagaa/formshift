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
const RUMOURS = {}, GAMES = {}, POOLS = {}, TAGS = {}, LORE = {}, CARDS = {}, CURSES = {}, ITEMS = {}, ENEMIES = {}, KINKS = {}, BAD_ENDS = {}, ISLANDS = {}, SCENES = {}, EVENTS = {}, NOTES = {}, FORMS = {}, NPCS = {}, DIALOGUE = {}, AREA_SETS = {};
const PARTS = {}; SLOT_IDS.forEach(s => { PARTS[s] = {}; });
const SPECIES_LABEL = {}, SPECIES_LABEL_F = {}, ENDOW_BASE = {}, GENITAL_SHAPE = {}, TF_PRIORITY = {}, SEA_HOURS = {};
const SHIP = {}, SEA = {}, TRAITS = {};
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
// FS.pool("cow", { need, form, cards: ["Moo", { card, need }], becomes: { Strike: "Hoof Stamp" }, revert }): form-gated cards a mutation can turn a deck card into (content/pools/).
FS.rumour = (id, def) => reg("rumour", RUMOURS, id, Object.assign({}, def));   // a notice-board rumour: { at: island, cond, text, lead, until, fx } (content/rumours/)
FS.game = (id, def) => reg("game", GAMES, id, Object.assign({ stakes: [] }, def, { id }));
FS.pool = (id, def) => reg("pool", POOLS, id, Object.assign({ cards: [] }, def));
// FS.item: a consumable with a `card` also makes its item card (named like the item): one copy joins your draw pile in a fight while you carry it (the Pack).
// An item with `equip` is gear: each copy is its own instance. equip.pool / equip.skill: the cards it can give (one at a time) and the default; equip.protect: a charm.
FS.item = (id, def) => {
  reg("item", ITEMS, id, def);
  if (def.card) { def.cardId = def.name; reg("card", CARDS, def.cardId, { item: id, replaces: def.card.replaces, tags: def.card.tags, cd: def.card.cd, exhaust: true, fx: def.card.fx, text: def.card.text + " Uses up the item." }); }
  return def;
};
FS.enemy = (id, def) => reg("enemy", ENEMIES, id, def);
FS.npc = (id, def) => reg("npc", NPCS, id, def);
// FS.dialogue("<npc id>", { <conversation id>: { start, nodes, cond, label, h, end }, ..., shared: { <node id>: node } }): one file per NPC (content/dialogue/<npc>.js). See docs/FORMATS.md.
FS.dialogue = (npcId, def) => reg("dialogue", DIALOGUE, npcId, def);
// FS.areas("<island id>", { <area id>: { name, desc, brief, danger, dangerLabel, links, encounters, services, events, dock, lock }, ... }): the island's sub-areas (content/areas/<island>.js).
// They REPLACE the island's own `areas` block. links: { other: true (no set time) | hours | { h, oneway } }; a move costs its set hours, else 0 (1 with the "slow" tag), two-way unless oneway. encounters: today's ambush list; its chance defaults by danger.
FS.areas = (islandId, def) => {
  const I = ISLANDS[islandId]; if (!I) throw new Error(`content: FS.areas("${islandId}") names an island that is not registered (${CUR_FILE})`);
  reg("areas", AREA_SETS, islandId, def); I.areas = {}; I.subAreas = true;
  Object.keys(def).forEach(a => { const A = Object.assign({}, def[a], { links: {} });
    if (A.encounters) { A.ambush = Object.assign({ chance: (DANGER[A.danger] || DANGER.safe).chance }, A.encounters); delete A.encounters; }
    if (A.dock) I.dock = a; I.areas[a] = A; });
  Object.keys(def).forEach(a => Object.keys(def[a].links || {}).forEach(b => { const L = def[a].links[b], h = typeof L === "number" ? L : L && typeof L.h === "number" ? L.h : null;
    I.areas[a].links[b] = h; if (!(L && L.oneway) && I.areas[b]) { if (!(a in I.areas[b].links)) I.areas[b].links[a] = h; } }));
};   // a non-combat NPC: name, fit / prefer / fitVag / fitAss, prejudice (see content/README.md). Enemies can carry the same fields.
FS.badEnd = (id, def) => reg("bad end", BAD_ENDS, id, def);
FS.island = (id, def) => reg("island", ISLANDS, id, def);
FS.note = (flag, def) => reg("note", NOTES, flag, def);                // a mark shown under "Where" once a unique event sets the flag
FS.scene = (id, def) => reg("scene", SCENES, id, def);
FS.form = (id, def) => reg("form", FORMS, id, def);
FS.trait = (id, def) => reg("trait", TRAITS, id, def);   // body traits (content/parts/traits.js): c.traits on a body, carried by it in a swap
FS.event = (id, def) => { reg("event", EVENTS, id, def); reg("scene", SCENES, "ev_" + id, def); return def; };   // events are scenes too
FS.kink = (id, def) => {   // a kink also makes its blocked "Fantasize" / "Fixate" card
  reg("kink", KINKS, id, def);
  reg("card", CARDS, def.card, { takeover: true, kink: id, level: 1, unplayable: true, fx: [], trig: [{ when: "handEnd", k: "selfLust", n: KINK_CARD_LUST }],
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
const ORGAN_TF = name => `Between your legs, a deep, warm, ticklish shift rolls through you as your sex remakes itself into a ${name}. You peek. It's a *really* good one.`;
FS.organ = (kind, id, def) => {
  if (!ORGANS[kind]) throw new Error(`content: organ "${id}" has unknown kind "${kind}" (${CUR_FILE}); kinds are ${ORGAN_KINDS.join(", ")}`);
  const tags = (def.tags || []).filter(t => !["cock", "pussy", "male", "female"].includes(t));
  return reg("organ " + kind, ORGANS[kind], id, Object.assign({ passives: [], cards: [], tf: ORGAN_TF(def.name || id) }, def, { tags }));
};
// Shorthand for a species' cock and pussy types (both get the species id). spec: { m: [name, noun, tags, desc], f: [...], cards, passives } (m / f optional).
FS.genitals = (sp, spec) => {
  [["m", "cock"], ["f", "pussy"]].forEach(([sx, kind]) => {
    if (!spec[sx]) return;
    const [name, noun, tags, desc] = spec[sx];
    FS.organ(kind, sp, Object.assign({ name, noun, species: sp, tags, desc, passives: spec.passives || [], cards: spec.cards || [] }, kind === "cock" && spec.swell ? { swell: spec.swell } : {}, spec.femMod ? { femMod: spec.femMod } : {}));   // swell: the ball swell trait (src/anatomy.js swellTick)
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
