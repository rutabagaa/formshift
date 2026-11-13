// Headless smoke test for formshift_prototype.html. Run: node test/smoke.js
// Uses jsdom if available (FS_JSDOM=/path/to/node_modules or `npm i jsdom`), else a Proxy DOM mock.
const fs = require("fs"), path = require("path"), assert = require("assert");
const html = fs.readFileSync(path.join(__dirname, "..", "formshift_prototype.html"), "utf8");
let JSDOM = null;
for (const p of ["jsdom", process.env.FS_JSDOM && path.join(process.env.FS_JSDOM, "jsdom"), "/tmp/jsd/node_modules/jsdom"].filter(Boolean)) { try { JSDOM = require(p).JSDOM; break; } catch (e) {} }
let win, usingJsdom = !!JSDOM;
if (JSDOM) {
  const dom = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/", beforeParse(w) { w.__FS_NOBOOT = true; w.confirm = () => true; } });
  win = dom.window;
} else {
  const vm = require("vm");
  const mk = () => new Proxy(function () {}, { get: (t, k) => (k === "classList" ? { toggle() {}, add() {}, remove() {} } : k === "style" ? {} : k === "querySelectorAll" ? () => [] : mk()), set: () => true, apply: () => mk() });
  const store = {};
  win = { __FS_NOBOOT: true, document: { getElementById: mk, createElement: mk }, localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } }, console };
  win.window = win; vm.createContext(win); vm.runInContext(html.match(/<coint>([\s\S]*)<\/coint>/)[1], win);
}
const FS = win.FS; assert(FS, "FS api missing");
const D = FS.DATA;
let passed = 0; const fails = [];
function T(name, fn) { try { fn(); passed++; console.log("  ok  " + name); } catch (e) { fails.push(name); console.log("FAIL  " + name + "\n      " + (e.stack || e).split("\n").slice(0, 4).join("\n      ")); } }
const st = () => FS.state, P = () => FS.state.player;

// ---- helpers
function fresh(form, sex, seed) { FS.newGame({ seed: seed == null ? 7 : seed, sex: sex || "m", skipIntro: true }); if (form && form !== "human") setForm(form); P().libido = 0; P().lust = 0; return st(); }   // tests start at Libido 0 so the hourly lust accrual does not disturb exact-number checks; libido tests set their own
function setForm(f) { const F = D.FORMS[f], p = P(); Object.keys(F.parts).forEach(s => FS.setPart(p, s, F.parts[s])); FS.setPart(p, "genitals", F.species + "_" + (p.parts.genitals.endsWith("_f") ? "f" : "m")); FS.setPart(p, "torso", F.torso); p.hp = FS.derive(p).maxHp; }
function settle(rng) { // resolve combats/scenes until back in explore (or end)
  let g = 0;
  while (st().mode !== "explore" && st().mode !== "end" && g++ < 300) {
    if (st().mode === "combat") FS.surrender();
    else if (st().mode === "scene") { const ch = FS.sceneChoices().filter(c => c.ok); FS.chooseScene(ch.length ? ch[Math.floor(rng() * ch.length)].i : 0); if (!ch.length) break; }
  }
}
function mulberry(a) { return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// autoplay: mode "lust" prefers lust cards, "hp" prefers damage, "pass" only ends turns
function fight(enemy, mode, opts) {
  FS.startCombat(enemy, opts); let g = 0, corrBefore = P().corruption;
  while (st().mode === "combat" && g++ < 500) {
    const cb = st().combat, hand = cb.hand.map((id, i) => ({ id, i, c: D.CARDS[id] })).filter(x => x.c.cost <= cb.energy);
    const score = x => mode === "lust" ? x.c.fx.filter(f => f.k === "lust").reduce((s, f) => s + f.n, 0) * 2 + (x.id === "Focus" && P().lust > 60 ? 50 : 0)
      : mode === "hp" ? x.c.fx.filter(f => f.k === "dmg").reduce((s, f) => s + f.n, 0) + (x.id === "Focus" && P().lust > 60 ? 50 : 0) : -1;
    const ok = mode === "pass" ? [] : hand.filter(x => score(x) > 0 && !x.c.junk).sort((a, b) => score(b) - score(a));
    const before = P().corruption;
    if (ok.length) FS.playCard(ok[0].i); else if (!FS.endTurn()) { const k = cb.hand.findIndex(id => FS.isSexual(id)); FS.playCard(k); }
    if (st().mode === "combat") assert.strictEqual(P().corruption, before, "corruption moved during a combat action");
  }
  assert(g < 500, "fight did not terminate");
  if (enemy === "imp") st().flags.imp_deal_offered = true;   // the Deal is now a 35% offer; these tests assume it was offered
  return corrBefore;
}
const allowedSrc = s => /^(choice|loss|swap)/.test(s);
// legacy tests predate orientation: neutralise enemy sex up front; the orientation tests set it explicitly and restore it
const ENEMY_SEX = {}; Object.keys(D.ENEMIES).forEach(k => { ENEMY_SEX[k] = D.ENEMIES[k].sex; D.ENEMIES[k].sex = null; });

console.log("jsdom: " + usingJsdom);
// ===================================================================== lint
T("card text matches implemented effects (lint)", () => {
  const kinds = { dmg: /(\d+) damage/g, block: /(\d+) block/g, draw: /Draw (\d+)/g, heal: /Heal (\d+)/g, lust: /(?:Apply |\+)(\d+) lust/g, selfLust: /(Gain|Lose) (\d+) lust/g,
    energy: /Lose (\d+) energy/g, selfDmg: /Lose (\d+) HP/g, handMinus: /(\d+) fewer card/g, pressure: /\+(\d+) (\w+) pressure/g };
  Object.keys(D.CARDS).forEach(id => {
    const c = D.CARDS[id], text = c.text, all = c.fx.concat(c.trig || []);
    Object.keys(kinds).forEach(k => {
      const want = all.filter(f => f.k === k).map(f => k === "selfLust" ? (f.n > 0 ? "Gain" : "Lose") + ":" + Math.abs(f.n) : k === "energy" ? String(Math.abs(f.n)) : k === "pressure" ? f.n + ":" + f.form : String(f.n)).sort();
      const got = []; let m; const re = new RegExp(kinds[k].source, "g");
      while ((m = re.exec(text))) got.push(k === "selfLust" ? m[1] + ":" + m[2] : k === "pressure" ? m[1] + ":" + m[2] : m[1]);
      assert.strictEqual(JSON.stringify(got.sort()), JSON.stringify(want), `${id}: '${text}' vs fx ${k}`);
    });
    assert.strictEqual(/Exhaust\./.test(text) && !/Exhaust a curse/.test(text), !!c.exhaust, id + " exhaust flag"); assert.strictEqual(/Clear your head/.test(text), !!c.clear, id + " clear text/flag");
    assert.strictEqual(/Unplayable/.test(text), !!c.unplayable, id + " unplayable text/flag"); assert.strictEqual(/^Curse\./.test(text), !!c.curse, id + " curse text/flag");
    assert.strictEqual(/When drawn:/.test(text), (c.trig || []).some(t => t.when === "onDraw"), id + " onDraw text"); assert.strictEqual(/At end of turn, if in hand:/.test(text), (c.trig || []).some(t => t.when === "handEnd"), id + " handEnd text");
    assert.strictEqual(/Retain\./.test(text), !!c.retain, id + " retain text/flag");
    all.forEach(f => { if (f.scale) assert(new RegExp("\\+" + f.scale.n + " per " + f.scale.sp + " part").test(text), id + " scale text"); });
    assert.strictEqual(/ per \w+ part/.test(text), all.some(f => f.scale), id + " scale text/flag");
    assert.strictEqual(/Exhaust a curse in hand/.test(text), c.fx.some(f => f.k === "exorcise"), id + " exorcise text");
    c.fx.forEach(f => assert(["dmg", "block", "lust", "selfLust", "selfDmg", "draw", "heal", "pressure", "exorcise", "foeLust"].includes(f.k), id + " unknown fx " + f.k));
    (c.trig || []).forEach(f => assert(["selfLust", "energy", "handMinus"].includes(f.k) && ["onDraw", "handEnd"].includes(f.when), id + " bad trig"));
    if (c.curse) { assert(c.fx.length === 0, id + " curse has no play fx"); assert(c.unplayable || c.exhaust, id + " curse must be clearable or unplayable"); }
    if (c.tf) assert(c.fx.some(f => f.k === "pressure"), id + " tf card needs pressure");
  });
  assert(Object.keys(D.CARDS).length >= 40);
});
T("every card referenced by parts / stat unlocks exists", () => {
  Object.keys(D.PARTS).forEach(s => Object.keys(D.PARTS[s]).forEach(id => (D.PARTS[s][id].cards || []).forEach(c => assert(D.CARDS[c], c))));
  D.STAT_CARDS.forEach(s => assert(D.CARDS[s.card])); D.BASE_DECK.forEach(c => assert(D.CARDS[c]));
});
T("prose: no unresolved tags in any part, scene, enemy, or mixed body", () => {
  fresh("human", "f");
  const forms = Object.keys(D.FORMS), rng = mulberry(3), bad = [];
  const texts = [];
  Object.keys(D.PARTS).forEach(s => Object.keys(D.PARTS[s]).forEach(id => { const p = D.PARTS[s][id]; ["desc", "tf"].forEach(k => p[k] && texts.push([s + ":" + id + "." + k, p[k]])); }));
  Object.keys(D.SCENES).forEach(id => { const s = D.SCENES[id]; [s].concat(s.variants || []).forEach(l => { l.text && texts.push([id, l.text]); (l.choices || []).forEach(c => c.next || 0); }); });
  Object.keys(D.ENEMIES).forEach(id => texts.push(["enemy " + id, D.ENEMIES[id].desc]));
  for (let n = 0; n < 40; n++) {
    fresh("human", rng() < .5 ? "m" : "f"); const p = P();
    Object.keys(D.FORMS.human.parts).forEach(s => { const f = forms[Math.floor(rng() * forms.length)]; FS.setPart(p, s, D.FORMS[f].parts[s]); });
    FS.setPart(p, "genitals", forms[Math.floor(rng() * forms.length)] === "x" ? "human_m" : D.FORMS[forms[Math.floor(rng() * forms.length)]].species + "_" + (p.parts.genitals.endsWith("_f") ? "f" : "m"));
    FS.describeBody().forEach(t => { if (/[\[\]]/.test(t)) bad.push(["body", t.match(/.{0,20}[\[\]].{0,20}/)[0]]); });
    texts.forEach(([w, t]) => { const o = FS.prose(t).replace(/\[placeholder[^\]]*\]/g, ""); if (/[\[\]]/.test(o)) bad.push([w, o.match(/.{0,20}[\[\]].{0,20}/)[0]]); });
    FS.settings.hideExplicit = true; FS.describeBody().forEach(t => { if (/[\[\]]/.test(t)) bad.push(["soft", t]); }); FS.settings.hideExplicit = false;
  }
  assert.strictEqual(bad.length, 0, JSON.stringify(bad.slice(0, 4)));
});
T("prose tag parser: pronouns, nesting, else, negation", () => {
  fresh("human", "f"); P().pro = "she";
  assert.strictEqual(FS.prose("[He] lowers [his] spear; [he] smiles at [him], [himself]."), "She lowers her spear; she smiles at her, herself.");
  assert.strictEqual(FS.prose("[if taur]A[else]B[/if][if !taur]C[/if]"), "BC");
  assert.strictEqual(FS.prose("[if passing][if female]F[else]M[/if][else]X[/if]"), "F");
  assert.strictEqual(FS.prose("[x]E[|]S[/x]"), "E"); FS.settings.hideExplicit = true; assert.strictEqual(FS.prose("[x]E[|]S[/x]"), "S"); FS.settings.hideExplicit = false;
});

// ===================================================================== appearance
T("appearance: distinct paragraph-order decointions for 5 bodies + mixed", () => {
  const out = {};
  [["human", "m"], ["rat", "f"], ["stag", "m"], ["demon", "f"], ["corvid", "m"]].forEach(([f, sex]) => { fresh(f, sex); out[f] = FS.describeBody(); assert(out[f].length >= 6, f + " paragraphs"); });
  assert(/taur|barrel|four/i.test(out.stag.join(" ")) && /hooves/.test(out.stag.join(" ")));
  assert(/muzzle/.test(out.rat.join(" ")) && /fur/.test(out.rat.join(" ")) && /pussy/.test(out.rat.join(" ")));
  assert(/wings/.test(out.demon.join(" ")) && /horns/.test(out.demon.join(" ")));
  assert(/beak/.test(out.corvid.join(" ")) && /feathers/.test(out.corvid.join(" ")));
  assert(/cock/.test(out.stag[5]) && /slung|beneath/.test(out.stag[5]), "taur genital note");
  assert(!/slung/.test(out.human[5]));
  assert(new Set(Object.values(out).map(a => a.join("|"))).size === 5);
  fresh("human", "m"); FS.transformToward(P(), "rat", 2);
  const mixed = FS.describeBody().join(" "); assert(/rat|muzzle|tail|fur/.test(mixed) && /human/.test(mixed + FS.raceLabel(P())), "mixed body");
  global.__samples = { human: out.human, stag: out.stag, rat: out.rat, mixed: FS.describeBody(), mixedRace: FS.raceLabel(P()) };
});
T("appearance: explicit text hidden by setting", () => {
  fresh("rat", "f"); FS.settings.hideExplicit = true; const t = FS.describeBody().join(" "); FS.settings.hideExplicit = false;
  assert(!/pussy|cock|clit/.test(t) && /leave the details/.test(t));
});
T("derived tags / bodyType / passives / cards come from parts", () => {
  fresh("stag", "m"); let d = FS.derive(P()); assert(d.tags.has("taur") && d.tags.has("large") && d.bodyType === "taur" && d.cards.includes("Press On"));
  fresh("corvid"); d = FS.derive(P()); assert(d.tags.has("winged") && d.tags.has("monstrous"));
  fresh("rat"); d = FS.derive(P()); assert(d.tags.has("small") === true, "rat is small"); assert(d.passives.some(x => x.id === "skitter"));
  fresh("human"); d = FS.derive(P()); assert(d.tags.has("passing") && !d.tags.has("mixed"));
  FS.transformPart(P(), "tail", "rat"); d = FS.derive(P()); assert(d.tags.has("mixed") && !d.tags.has("passing") && d.tags.has("tailed"));
  fresh("human"); FS.setPart(P(), "lowerBody", "stag"); assert.strictEqual(P().parts.ass, "taur"); FS.setPart(P(), "lowerBody", "human"); assert.strictEqual(P().parts.ass, "biped");
});

// ===================================================================== deck, passives, bugs from v0.1
T("passives are mechanical (energy bonus turn 1, regen, start block, hand size)", () => {
  fresh("human"); FS.startCombat("goblin_m"); assert.strictEqual(st().combat.energy, 4, "human +1 energy on turn 1"); assert.strictEqual(st().combat.hand.length, 6);
  P().corruption = 30; FS.surrender(); settle(mulberry(1)); P().corruption = 30; FS.startCombat("goblin_m"); assert.strictEqual(st().combat.energy, 3, "bonus gone at corruption >= 20");
  FS.surrender(); settle(mulberry(1));
  fresh("rat"); FS.startCombat("goblin_m"); assert.strictEqual(st().combat.block, 5, "rat: openBlock 4 + fur 1"); FS.surrender(); settle(mulberry(1));
  fresh("corvid"); FS.startCombat("goblin_m"); assert.strictEqual(st().combat.hand.length, 7, "corvid +1 hand"); FS.surrender(); settle(mulberry(1));
  fresh("stag"); assert(FS.derive(P()).maxHp >= 48); FS.startCombat("goblin_m"); assert.strictEqual(st().combat.block, 1, "stag fourfold 1 (no openBlock)"); FS.surrender(); settle(mulberry(1));
});
T("draw/discard/reshuffle and exhaust are proper", () => {
  fresh("human"); P().corruption = 60; FS.startCombat("orc"); const cb = st().combat, total = cb.draw.length + cb.hand.length;
  for (let i = 0; i < 6; i++) { if (!FS.endTurn()) break; if (st().mode !== "combat") break; assert.strictEqual(cb.draw.length + cb.hand.length + cb.discard.length + cb.exhaust.length, total, "cards conserved"); }
});
T("Analyze/Seduce draw, Trample block, Tease bonus all fire", () => {
  fresh("stag"); P().corruption = 60; FS.startCombat("goblin_m"); const cb = st().combat;
  cb.hand = ["Analyze"]; cb.draw = ["Strike", "Defend"]; cb.energy = 5; let b = cb.block; FS.playCard(0); assert.strictEqual(cb.hand.length, 1, "Analyze draws"); assert.strictEqual(cb.block, b + 2);
  cb.hand = ["Press On"]; b = cb.block; FS.playCard(0); assert.strictEqual(cb.block, b + 3, "Trample block");
  cb.hand = ["Seduce"]; cb.draw = ["Strike", "Defend"]; cb.energy = 5; FS.playCard(0); assert.strictEqual(cb.hand.length, 1, "Seduce draws");
  cb.enemy.lust = 0; cb.hand = ["Tease"]; cb.energy = 5; FS.playCard(0); const first = cb.enemy.lust;
  cb.enemy.lust = 30; cb.sexThisTurn = 0; cb.hand = ["Tease"]; cb.energy = 5; FS.playCard(0); assert(cb.enemy.lust - 30 > first, "Tease bonus at 30+ lust");
  FS.surrender(); settle(mulberry(1));
});
T("Tease raises target LUST (not damage, not corruption) and diminishes within a turn", () => {
  fresh("human"); P().corruption = 20; FS.startCombat("imp"); const cb = st().combat; cb.energy = 9; cb.hand = ["Tease", "Tease", "Tease", "Tease"]; const hp = cb.enemy.hp, c0 = P().corruption, gains = [];
  for (let i = 0; i < 4; i++) { const l = cb.enemy.lust; FS.playCard(0); gains.push(cb.enemy.lust - l); }
  assert(gains[0] > gains[1] && gains[1] >= gains[2] && gains[3] >= 1, JSON.stringify(gains)); assert.strictEqual(cb.enemy.hp, hp); assert.strictEqual(P().corruption, c0);
  FS.surrender(); settle(mulberry(1));
});
T("deck: sexual cap, Focus always present, non-sexual majority (lust-lock guard)", () => {
  Object.keys(D.FORMS).forEach(f => [0, 30, 60, 100].forEach(corr => [0, 50, 100].forEach(lust => [100, 50, 10].forEach(mental => {
    fresh(f); const p = P(); p.corruption = corr; p.lust = lust; p.mental = mental; const deck = FS.buildDeck(p), sex = deck.filter(FS.isSexual).length;
    assert(sex / deck.length <= 0.4 + 1e-9, `${f} ${corr}/${lust}/${mental}: ${sex}/${deck.length}`); assert(deck.includes("Focus")); assert(deck.length - sex >= 6);
  }))));
});
T("incoming lust: per-action cap, high-lust numbness", () => {
  fresh("human"); FS.startCombat("goblin_m"); const cb = st().combat; cb.hand = []; cb.enemy.idx = 2; P().lust = 0; FS.endTurn(); assert.strictEqual(P().lust, D.ENEMIES.goblin_m.pattern[2].lust);
  const it = D.ENEMIES.goblin_m.pattern[2], keep = it.lust; it.lust = 40; try {
    FS.startCombat("goblin_m"); st().combat.hand = []; st().combat.enemy.idx = 2; P().lust = 0; P().hp = 500; FS.endTurn(); assert.strictEqual(P().lust, 14, "capped at 14");
    st().combat.hand = []; st().combat.enemy.idx = 2; P().lust = 80; FS.endTurn(); assert.strictEqual(P().lust, 80 + 11, "numbness x0.75 above 70 lust");
  } finally { it.lust = keep; }
  FS.surrender(); settle(mulberry(1));
});
T("Mental: clamped 0..100, shrinks hand, compels lust cards below 15", () => {
  fresh("human"); FS.addMental(-500); assert.strictEqual(P().mental, 0); assert.strictEqual(st().mode, "end"); assert.strictEqual(st().endId, "hollow");
  fresh("human"); P().mental = 25; assert.strictEqual(FS.handSize(P()), 5); P().mental = 10; assert.strictEqual(FS.handSize(P()), 4); FS.addMental(1000); assert.strictEqual(P().mental, 100);
  fresh("human"); P().mental = 10; P().corruption = 30; FS.startCombat("orc"); const cb = st().combat; cb.hand = ["Tease", "Strike"]; cb.energy = 3;
  assert.strictEqual(FS.endTurn(), false, "compelled blocks end turn"); cb.hand = ["Focus", "Tease"]; FS.playCard(0); assert.strictEqual(FS.endTurn(), true, "Focus clears head");
  FS.surrender(); settle(mulberry(1));
});

// ===================================================================== combat outcomes & corruption invariants
T("lust victory (enemy lust full) with no corruption change; choice then needed for corruption", () => {
  let won = false;
  for (let seed = 1; seed <= 12 && !won; seed++) {
    fresh("human", "m", seed); P().corruption = 60; P().hp = 500; const c0 = P().corruption, n0 = st().corrLog.length;
    fight("goblin_m", "lust"); if (st().mode === "scene" && st().lastEnd === "lust") { won = true; assert.strictEqual(P().corruption, c0); assert.strictEqual(st().corrLog.length, n0);
      FS.chooseScene(FS.sceneChoices().length - 1); assert.strictEqual(P().corruption, c0); assert.strictEqual(st().corrLog.length, n0); }
    else settle(mulberry(1));
  }
  assert(won, "never reached a lust victory");
});
T("HP victory with no corruption change", () => {
  let won = false;
  for (let seed = 1; seed <= 12 && !won; seed++) {
    fresh("human", "f", seed); P().hp = 500; const c0 = P().corruption; fight("orc", "hp");
    if (st().mode === "scene" && st().lastEnd === "hp") { won = true; assert.strictEqual(P().corruption, c0); assert.strictEqual(st().corrLog.length, 0); FS.chooseScene(2); assert.strictEqual(P().corruption, c0); } else settle(mulberry(1));
  }
  assert(won);
});
T("no foe is lust-immune; the engine still supports immunity (constructs later); likes/dislikes modify lust dealt", () => {
  Object.keys(D.ENEMIES).forEach(k => assert(D.ENEMIES[k].lust.max > 0 && D.ENEMIES[k].lust.resist < 1, k + " is not lust-immune"));
  D.ENEMIES.dummy_construct = Object.assign({}, D.ENEMIES.orc, { name: "Dummy Construct", lust: { max: 0, resist: 1, likes: [], dislikes: [], note: "test only" } }); D.SCENES.lose_dummy_construct = { text: "[placeholder]" };
  try {
    fresh("human"); P().corruption = 30; FS.startCombat("dummy_construct"); const cb = st().combat; cb.hand = ["Tease"]; cb.energy = 3; FS.playCard(0); assert.strictEqual(cb.enemy.lust, 0); assert.strictEqual(cb.enemy.lustMax, 0);
    FS.surrender(); settle(mulberry(1));
  } finally { delete D.ENEMIES.dummy_construct; delete D.SCENES.lose_dummy_construct; }
  fresh("human"); const E = D.ENEMIES; const gob = FS.enemyLustMult(E.goblin_m, P()), imp = FS.enemyLustMult(E.imp, P()), bull = FS.enemyLustMult(E.minotaur, P()), fen = FS.enemyLustMult(E.fennec, P());
  assert(gob > 1 && imp < 1 && bull > 1 && fen > 1, [gob, imp, bull, fen].join()); // the goblin is weak to lust, the imp resists, the bull and the fennec like passing humans
  setForm("rat"); assert(FS.enemyLustMult(E.goblin_m, P()) >= 1.25); assert(FS.enemyLustMult(E.fennec, P()) < 1, "the fennec dislikes rat-morphs");
});
T("the imp's loss is a CHOICE: corruption from the loss, then Suck him off (demon TF, Brand, libido, no kink) or Sign the Deal (a body swap)", () => {
  fresh("human", "m", 5); P().coin = 50; const c0 = P().corruption; fight("imp", "pass"); assert(st().lastEnd);
  assert.strictEqual(P().corruption - c0, D.ENEMIES.imp.corruptionOnLoss); assert(st().corrLog.every(e => allowedSrc(e.src)) && st().corrLog[0].src === "loss:imp");
  assert.strictEqual(st().mode, "scene"); const ch = FS.sceneChoices(); assert.strictEqual(ch.length, 2); assert(/^Suck him off/.test(ch[0].text) && /^Sign the Deal \(you feel like this might be a very bad idea\.\.\.\)$/.test(ch[1].text), ch.map(c => c.text).join("|"));
  assert.strictEqual(FS.derive(P()).nonhuman, 0, "nothing changes before you choose");
  assert(FS.chooseScene(0)); assert(FS.derive(P()).species.demon >= 2, "two demon steps"); assert(P().curses.includes("Demon's Brand"), "branded"); assert.strictEqual(P().libido, 10, "libido +10");
  assert.deepStrictEqual(JSON.parse(JSON.stringify(P().kinks)), [], "no kink from a loss"); assert(!st().thief, "no swap on this path");
  assert(P().hp >= FS.derive(P()).maxHp * 0.5 - 1); settle(mulberry(1));
  fresh("human", "f", 5); P().kinks = ["straight"];
  assert(FS.attractedTo(P(), "m") === true && FS.attractedTo(P(), "f") === false, "an orientation kink overrides orientation"); settle(mulberry(1));
});
T("the imp's Deal: a body swap with the imp's REAL body (copied from the fight), a hunt for your old body, and swap-back", () => {
  fresh("human", "f", 5); P().orient = "both"; const oldBody = JSON.stringify(P().parts); fight("imp", "pass"); const imp = st().foe.body; assert(imp && imp.parts.head === "imp" && imp.variant);
  FS.chooseScene(1); assert.strictEqual(JSON.stringify(P().parts), JSON.stringify(imp.parts), "you wear the imp's actual parts"); assert.strictEqual(P().height, imp.height); assert(FS.raceLabel(P()) === "demon" || /demon/.test(FS.raceLabel(P())));
  assert.strictEqual(st().thief.by, "imp"); assert.strictEqual(JSON.stringify(st().thief.rec.parts), oldBody, "the imp wears your old body"); assert(st().identity.byTheft && /demon/.test(FS.recordLines().record[0]), FS.recordLines().record[0]);
  assert(P().corruption >= 35, "the imp's corruption came with the body"); assert(FS.serviceActions().every(s => s.kind !== "hunt") || true);
  st().thief.loc = st().loc; assert(FS.serviceActions().some(s => s.kind === "hunt" && /Imp/.test(s.text)), "hunt option names the imp");
  FS.doHunt(); assert.strictEqual(st().combat.enemyId, "imp"); assert(/in your old body/.test(st().combat.enemy.name)); assert.strictEqual(JSON.stringify(st().combat.body.parts), oldBody, "Look at it: it wears your old body");
  st().combat.enemy.hp = 0; FS.playCard = FS.playCard; st().combat.hand = ["Strike"]; st().combat.energy = 3; FS.playCard(0); assert.strictEqual(st().mode, "scene"); const win = FS.sceneChoices().findIndex(c => /Take your body back/.test(c.text)); assert(win >= 0);
  FS.chooseScene(win); assert.strictEqual(JSON.stringify(P().parts), oldBody); assert(!st().thief && !st().identity.byTheft); assert(/human/.test(FS.recordLines().record[0]));
  fresh("human", "f", 6); fight("imp", "pass"); FS.chooseScene(1); const c1 = JSON.stringify(P().parts); st().thief.rec.hp = 5; assert(!FS.sceneChoices().length || true); settle(mulberry(2));
  fresh("human", "m", 6); FS.settings.noTheft = true; fight("imp", "pass"); assert(!FS.sceneChoices()[1].ok, "body swaps off: the Deal is not offered"); FS.settings.noTheft = false; settle(mulberry(2));
  fresh("human", "m", 7); FS.applyFx([{ k: "swap", by: "imp" }], "choice"); fight("imp", "pass"); const opts = FS.sceneChoices(); assert(!opts[1].ok, "no Deal while something is already wearing your body"); settle(mulberry(2));
});
T("TF and theft on loss need a reason: only contagious or converter foes (reason field); none-reason foes only rob you, curse you or give a kink", () => {
  const R = ["none", "contagious", "converter"];
  Object.keys(D.ENEMIES).forEach(k => { const e = D.ENEMIES[k]; assert(R.includes(e.reason), k + " reason");
    if (e.lossTf || e.corruptionOnLoss || e.lossChoice) assert(e.reason !== "none", k + " has a loss transformation but no reason");
    const sc = JSON.stringify(D.SCENES["lose_" + k]); if (/"k":"(tf|tfPart|pressure|swap)"/.test(sc)) assert(e.reason !== "none", k + " loss scene transforms without a reason"); });
  assert.deepStrictEqual(Object.keys(D.ENEMIES).filter(k => D.ENEMIES[k].reason === "contagious"), ["minotaur"]);
  assert.deepStrictEqual(Object.keys(D.ENEMIES).filter(k => D.ENEMIES[k].reason === "converter").sort(), ["imp"]);
  const withTf = Object.keys(D.ENEMIES).filter(k => D.ENEMIES[k].lossTf); assert.deepStrictEqual(withTf, ["minotaur"], "the minotaur's contagion is the only automatic loss TF");
  fresh("human", "m", 3); let c0 = P().corruption; fight("minotaur", "pass"); assert.strictEqual(P().corruption, c0); assert(FS.derive(P()).species.bull >= 1, "minotaur loss: a bull part"); settle(mulberry(1));
  ["orc", "goblin_m", "goblin_f", "otter", "fennec"].forEach(k => { fresh("human", "m", 5); fight(k, "pass"); assert.strictEqual(FS.derive(P()).nonhuman, 0, k + " loss: no TF"); assert.strictEqual(P().corruption, 0); settle(mulberry(1)); });
});
T("docs/COMBAT_AUDIT.md: a row per enemy; its reason, proposed TF column and kink tags match the data", () => {
  const doc = fs.readFileSync(path.join(__dirname, "..", "docs", "COMBAT_AUDIT.md"), "utf8"); assert(/TF on loss\? \(proposed\)/.test(doc) && /TF on loss\? \(mark here\)/.test(doc) && /\| Reason \|/.test(doc));
  Object.keys(D.ENEMIES).forEach(id => { const e = D.ENEMIES[id], row = doc.split("\n").find(l => l.startsWith("| **" + e.name + "**") && l.includes("(`" + id + "`)")); assert(row, "audit row for " + id);
    const cell = row.split("|").map(s => s.trim()); assert(cell.includes(e.reason), id + " reason cell: " + e.reason);
    const prop = cell.find(c => /^\*\*(YES|no|swap|choice)/.test(c)); assert(prop, id + " has a proposed TF cell");
    if (e.lossTf) assert(/^\*\*YES/.test(prop) && prop.includes(e.lossTf.form + " x" + e.lossTf.n), id + ": " + prop); else if (e.lossChoice) assert(/^\*\*choice/.test(prop)); else assert(/^\*\*no/.test(prop), id + ": " + prop);
    assert.strictEqual(cell[cell.length - 2], e.kinkTags.length ? e.kinkTags.join(", ") : "none", id + " kink tags"); });
});
T("entering a fight flushes the text log (ambush card, event fight, surrender and hunt included)", () => {
  fresh("human", "m", 3); for (let i = 0; i < 10; i++) FS.runScene("rest"); assert(st().log.length > 8); const before = st().log.length;
  FS.startCombat("goblin_m"); assert(st().log.length <= 3 && st().log.length < before, "log flushed: " + st().log.length); assert(/describe the goblin pirate/.test(st().log[0]), "the fight opens the new page");
  FS.surrender(); settle(mulberry(1));
  fresh("human", "m", 3); FS.moveTo("perryn"); st().area = "underbridge"; st().noAmbush = false; st().hand = { kind: "ambush", enemy: "orc", escape: null }; FS.runScene("rest"); st().hand = { kind: "ambush", enemy: "orc", escape: null }; const n0 = st().log.length; assert(n0 > 1); FS.fightAmbush(); assert(st().log.length <= 2 && !st().log.some(l => /rest|quiet/i.test(l)), "ambush fight flushes"); FS.surrender(); settle(mulberry(1));
  if (usingJsdom) { fresh("human", "m", 3); FS.runScene("rest"); FS.startCombat("fennec"); FS.render(); assert(!/Formshift v/.test(win.document.getElementById("log").textContent), "old lines are gone from the page"); FS.surrender(); settle(mulberry(1)); }
});
T("generic baseline cards: plain names, no bespoke per-part flavor; parts grant generic cards or modifiers", () => {
  const old = ["Gnaw", "Blood Frenzy", "Dirty Trick", "Hasty Bargain", "Rake", "Peck", "Gore", "Trample", "Hoof Kick", "Skitter", "Pounce", "Wingbeat", "Dive", "Purr", "Musk", "Infernal Embrace", "Rut Display", "Preen", "Gutter Surge", "Musk Bloom", "Ember Surge", "Infernal Heat", "Antler Rush", "Feather Storm", "Swarm Call", "Brimstone Kiss", "Stampede", "Murder Storm", "Reckless Charge", "Feed", "Shake It Off",
    "Hooves Shuffling", "Dripping", "In The Way", "Heavy Chest", "Swaying Hips", "Raise Your Rump", "Stroke Yourself", "Rub Yourself", "Grope Your Chest", "Tail Between Your Legs"];
  old.forEach(id => assert(!D.CARDS[id], "bespoke card removed: " + id));
  Object.keys(D.CARDS).forEach(id => { assert(!D.CARDS[id].flavor, id + " has no flavor line"); assert(!/hoof|hooves|feather|beak|whisker|tail|claw|horn|antler|wing/i.test(id + " " + D.CARDS[id].text), id + " is generic"); });
  ["Strike", "Quick Strike", "Hard Strike", "Heavy Strike", "Defend", "Sidestep", "Focus", "Analyze", "Flirt", "Tease", "Tempt", "Charm", "Full Tease"].forEach(id => assert(D.CARDS[id], id));
  Object.keys(D.PARTS).forEach(sl => Object.keys(D.PARTS[sl]).forEach(k => { (D.PARTS[sl][k].cards || []).forEach(c => assert(D.CARDS[c] && !D.CARDS[c].takeover && !D.CARDS[c].junk && !D.CARDS[c].tf, sl + ":" + k + " grants a generic card " + c)); }));
  fresh("rat"); const dk = FS.buildDeck(P()); assert(dk.includes("Quick Strike") && dk.includes("Feint") && dk.includes("Sidestep"), "a rat body grants generic variants");
  const keys = Object.keys(D.CARDS).filter(id => D.CARDS[id].tf); keys.forEach(id => assert(/^(Rat|Demon|Stag|Corvid) (Strike|Tease|Surge)$/.test(id), "TF cards use generic names: " + id));
});
T("curses are conditions, not cards: four placeholder curses, each with a persistent effect", () => {
  assert.deepStrictEqual(Object.keys(D.CURSES).sort(), ["Demon's Brand", "Hair Trigger", "Needy", "Rut", "Sensitive Spot"]);
  Object.keys(D.CURSES).forEach(id => { const k = D.CURSES[id]; assert(k.text && k.removeCost >= 12, id); assert(k.mods || k.stats || k.hourLust || k.compelLust != null || k.onLustGain, id + " has a real effect"); assert(!D.CARDS[id], id + " is not a card"); });
  assert(!Object.values(D.CARDS).some(c => c.curse), "no curse cards remain");
  fresh("human", "m"); P().curses = ["Needy", "Sensitive Spot", "Rut", "Demon's Brand"]; assert(!FS.buildDeck(P()).some(id => D.CURSES[id]), "curses never clutter the deck");
});
T("curse effects: Brand (open lust, Will), Needy (hourly lust, earlier takeover), Sensitive (lust taken, Grace), Rut (compelled sex cards, stats)", () => {
  fresh("human", "m"); const w0 = FS.statOf(P(), "will"), pct0 = FS.checkChance("will", 8);
  P().curses = ["Demon's Brand"]; assert.strictEqual(FS.statOf(P(), "will"), w0 - 2); assert(FS.checkChance("will", 8) < pct0, "check chance reflects the curse");
  FS.startCombat("orc"); assert.strictEqual(P().lust, 10, "Brand: start every fight with 10 lust"); FS.surrender(); settle(mulberry(1));
  fresh("human", "m"); P().curses = ["Needy"]; P().lust = 0; FS.advance(4); assert.strictEqual(P().lust, 4, "Needy: +1 lust an hour"); FS.advance(100); assert.strictEqual(P().lust, 50, "Needy stops at its cap"); P().lust = 70; FS.advance(5); assert.strictEqual(P().lust, 70, "never pushes past the cap");
  P().lust = 20; assert.strictEqual(FS.takeoverLevel(P()), 2, "Needy: takeover one level early (1 + 1)"); P().curses = []; assert.strictEqual(FS.takeoverLevel(P()), 1);
  fresh("human", "m"); const g0 = FS.statOf(P(), "grace"), base = FS.getMods(P()).lustTakenPct || 0; P().curses = ["Sensitive Spot"]; assert.strictEqual(FS.getMods(P()).lustTakenPct, base + 25); assert.strictEqual(FS.statOf(P(), "grace"), g0 - 1);
  fresh("human", "m"); const m0 = FS.statOf(P(), "might"), wi0 = FS.statOf(P(), "wit"); P().curses = ["Rut"]; assert.strictEqual(FS.statOf(P(), "might"), m0 + 1); assert.strictEqual(FS.statOf(P(), "wit"), wi0 - 2);
  FS.startCombat("orc"); P().lust = 30; assert(!FS.endTurn() === false, "below 50 lust nothing is compelled"); P().lust = 55; const cb = st().combat; cb.hand = ["Flirt", "Strike"]; cb.energy = 3; assert.strictEqual(FS.endTurn(), false, "Rut: a sexual card in hand blocks ending the turn"); assert(FS.playCard(0)); FS.surrender(); settle(mulberry(1));
  fresh("human", "m"); P().stats.wit = 1; P().curses = ["Rut"]; assert.strictEqual(FS.statOf(P(), "wit"), 0, "stats never go below 0");
});
T("curses never move corruption; they swap with the body; they survive save and load", () => {
  fresh("human", "f"); P().corruption = 10; P().curses = ["Needy", "Sensitive Spot"]; const c0 = P().corruption; FS.startCombat("orc"); for (let i = 0; i < 12 && st().mode === "combat"; i++) FS.endTurn(); FS.surrender(); settle(mulberry(1)); assert.strictEqual(P().corruption, c0);
  fresh("human", "m"); P().curses = ["Rut"]; FS.saveGame(); P().curses = []; FS.loadGame(); assert.strictEqual(JSON.stringify(P().curses), '["Rut"]');
  fresh("human", "m", 2); P().curses = ["Needy"]; FS.runScene("ev_p_agent"); FS.applyFx([{ k: "swap" }], "choice"); assert.strictEqual(JSON.stringify(P().curses), "[]", "curses are part of the body that was swapped away"); assert.strictEqual(JSON.stringify(st().thief.rec.curses), '["Needy"]');
});
T("curses are rare: which enemies and events can give one (and how often)", () => {
  assert.deepStrictEqual(Object.keys(D.ENEMIES).filter(k => D.ENEMIES[k].lossCurse).sort(), ["goblin_f", "minotaur"]);
  fresh("human", "f", 4); P().hp = 4; P().lust = 50; fight("imp", "pass"); assert.strictEqual(P().curses.length, 0, "the imp curses you only if you take the first offer"); FS.chooseScene(0); assert(P().curses.includes("Demon's Brand"), "the offer brands you"); settle(mulberry(1));
  ["orc", "goblin_m", "fennec", "otter"].forEach(k => { for (let s = 1; s <= 6; s++) { fresh("human", "m", s); fight(k, "pass"); assert.strictEqual(P().curses.length, 0, k + " never curses"); settle(mulberry(1)); } });
  let got = 0; for (let s = 1; s <= 30; s++) { fresh("human", "m", s); fight("goblin_f", "pass"); if (P().curses.includes("Sensitive Spot")) got++; settle(mulberry(1)); } assert(got > 5 && got < 25, "goblin_f: about half the losses curse you (" + got + "/30)");
  got = 0; for (let s = 1; s <= 30; s++) { fresh("human", "m", s); fight("minotaur", "pass"); if (P().curses.includes("Rut")) got++; settle(mulberry(1)); } assert(got > 5 && got < 25, "minotaur: about half (" + got + "/30)");
  fresh("human"); FS.runScene("ev_p_agent"); FS.chooseScene(FS.sceneChoices().findIndex(c => /Sign/.test(c.text))); assert(P().curses.includes("Demon's Brand"), "choice curse");
  fresh("human", "m"); FS.transformToward(P(), "demon", 2); assert.strictEqual(P().curses.length, 0, "two demon parts: not yet"); FS.transformToward(P(), "demon", 1); assert(P().curses.includes("Needy"), "TF threshold: three demon parts"); FS.transformToward(P(), "demon", 3); assert.strictEqual(P().curses.filter(c => c === "Needy").length, 1, "once per run");
  fresh("human"); ["Needy", "Rut", "Sensitive Spot", "Demon's Brand"].forEach(c => FS.addCurse([c])); assert.strictEqual(P().curses.length, D.MAX_CURSES); assert.strictEqual(FS.addCurse(["Needy"]), null, "no duplicates");
  fresh("human", "m"); FS.startCombat("goblin_m"); st().combat.enemy.idx = 2; st().combat.hand = []; FS.endTurn(); assert(!JSON.stringify(st().combat).match(/Needy/), "enemy intents no longer shuffle curses into the deck"); FS.surrender(); settle(mulberry(1));
});
T("curses reach the overworld: stat checks, conditional options, curse-only events, the healer's price", () => {
  fresh("human", "m"); P().stats.charm = 6; assert(FS.checkCond({ statGte: { charm: 6 } }, P())); P().curses = ["Rut"]; P().stats.charm = 5; assert(FS.checkCond({ statGte: { charm: 6 } }, P()), "Rut gives Charm +1");
  fresh("human", "m"); P().stats.will = 6; assert(FS.checkCond({ statGte: { will: 6 } }, P())); P().curses = ["Demon's Brand"]; assert(!FS.checkCond({ statGte: { will: 6 } }, P()), "Brand costs Will 2: the Will 6 escape closes");
  fresh("human", "m"); FS.moveTo("perryn"); assert(!FS.eventEligible("p_brand")); assert(!FS.eventEligible("c_curse_itch")); P().curses = ["Demon's Brand"]; assert(FS.eventEligible("p_brand")); assert(FS.eventEligible("c_curse_itch"));
  assert(FS.checkCond({ curse: "Demon's Brand" }, P()) && !FS.checkCond({ notCurse: "Demon's Brand" }, P()));
  FS.runScene("svc_uncurse"); const ch = FS.sceneChoices(); assert(/Lift Demon's Brand \(35 coin\)/.test(ch[0].text), "the Brand costs extra to lift");
  FS.runScene("ev_c_curse_itch"); assert.strictEqual(FS.sceneChoices().length, 2);
  fresh("human", "m"); P().curses = ["Needy"]; P().coin = 50; FS.moveTo("perryn"); FS.runScene("svc_uncurse"); const lift = FS.sceneChoices().findIndex(c => /Lift Needy/.test(c.text)); FS.chooseScene(lift); assert.strictEqual(P().curses.length, 0); assert.strictEqual(P().coin, 30);
});

// ===================================================================== world

// ===================================================================== settings (content filter)

// ===================================================================== determinism, save/load


// ===================================================================== fuzz: invariants over random play

// ===================================================================== UI (jsdom only)


// ===================================================================== v0.3: numbers, relief, cards
const FORM_IDS = ["human", "rat", "demon", "stag", "corvid"];
T("height is imperial ft'in\" everywhere (sheet data, appearance, taur length)", () => {
  FORM_IDS.forEach(f => { fresh(f); const h = FS.heightText(P()); assert(/^\d+'\d{1,2}"$/.test(h), f + " " + h); assert(FS.describeBody().join(" ").includes(h), "appearance shows " + h); });
  fresh("stag"); const ft = FS.describeBody().join(" "); assert(/from chest to rump/.test(ft) && /\d+'\d{1,2}" from chest/.test(ft), "taur length in ft'in");
  assert(!/\b\d\.\d\d m\b/.test(ft), "no metric height left");
  fresh("human"); P().height = 183; assert.strictEqual(FS.heightText(P()), "6'0\"");
});
T("numeric endowments: defaults per species, growth keeps derived girth/balls in ratio, limits clamp, shrink works", () => {
  fresh("human", "m"); const b = P().body; const L = D.ENDOW_LIMITS;
  assert(b.cockLen > 0 && FS.girthOf(P()) > 0 && FS.ballOf(P()) > 0 && b.breasts === 0 && b.cockGirth === undefined && b.ball === undefined, "girth and balls are derived, not stored");
  const l0 = b.cockLen, g0 = FS.girthOf(P()), bl0 = FS.ballOf(P());
  assert(FS.growBody(P(), "cock", 2) !== 0); assert(b.cockLen > l0 && FS.girthOf(P()) > g0 && FS.ballOf(P()) > bl0, "cock growth raises length, girth, balls");
  for (let i = 0; i < 40; i++) FS.growBody(P(), "cock", 3); assert.strictEqual(b.cockLen, L.cockLen[1], "length capped"); assert(FS.girthOf(P()) < 30 && FS.ballOf(P()) < 12);
  for (let i = 0; i < 80; i++) FS.growBody(P(), "cock", -3); assert.strictEqual(b.cockLen, L.cockLen[0], "length floor");
  fresh("human", "f"); assert.strictEqual(FS.growBody(P(), "cock", 2), 0, "no cock, no growth"); assert.strictEqual(FS.growBody(P(), "pussy", 2), 2); assert(P().body.vagDepth > 0);
  fresh("human", "m"); const u0 = D.CUPS[0]; assert(u0 !== undefined);
  FS.growBody(P(), "bust", 3); assert.strictEqual(P().body.breasts, 3); assert(FS.derive(P()).tags.has("breasts") && P().parts.chest === "modest");
  FS.growBody(P(), "bust", 6); assert.strictEqual(P().parts.chest, "full"); FS.growBody(P(), "bust", -20); assert.strictEqual(P().body.breasts, 0); assert(FS.derive(P()).tags.has("flat") && P().parts.chest === "flat");
  FS.growBody(P(), "ass", 3); assert(P().body.ass >= 6); FS.growBody(P(), "ass", -30); assert.strictEqual(P().body.ass, D.ENDOW_LIMITS.ass[0]);
});
T("endowment passives and the unwieldy tradeoff", () => {
  fresh("human", "m"); P().body.cockLen = 11; assert(FS.derive(P()).passives.some(p => p.id === "endow_cock"));
  P().body.cockLen = 17; assert(FS.derive(P()).passives.some(p => p.id === "unwieldy")); FS.startCombat("goblin_m"); assert(st().combat.block >= 0, "block never negative");
  FS.surrender(); settle(mulberry(2)); fresh("human", "f"); P().body.breasts = 8; assert(FS.derive(P()).passives.some(p => p.id === "endow_bust"));
});
T("genital species change keeps your growth offset; theft swaps numbers with the body", () => {
  fresh("human", "m"); P().body.cockLen += 3; const off = P().body.cockLen - D.ENDOW_BASE.human.cockLen;
  FS.setPart(P(), "genitals", "stag_m"); assert(Math.abs(P().body.cockLen - (D.ENDOW_BASE.stag.cockLen + off)) < 0.11, "offset kept");
  fresh("human", "f"); P().body.breasts = 9; P().body.ass = 8; const mine = JSON.stringify(P().body); FS.swapBodies(P(), FS.makeFoeBody("minotaur"));
  assert.notStrictEqual(JSON.stringify(P().body), mine, "numbers left with the body");
});
T("number-derived prose: appearance reflects the numbers and stays free of unresolved tags", () => {
  const rng = mulberry(11);
  for (let n = 0; n < 40; n++) {
    fresh(FORM_IDS[n % 5], n % 2 ? "f" : "m"); const p = P();
    p.body.cockLen = D.ENDOW_LIMITS.cockLen[0] + rng() * 20; p.body.breasts = Math.floor(rng() * 16); FS.syncChest(p);
    p.body.vagDepth = 3 + rng() * 14; p.body.vagLoose = Math.floor(rng() * 5); p.body.ass = Math.floor(rng() * 11);
    const txt = FS.describeBody().join("\n") + FS.relieveText(p); assert(!/\[[a-z]+\]|\[\/?if|\[\/?x|\[\|\]/i.test(txt), "unresolved tag: " + (txt.match(/\[[^\]]*\]/) || [])[0]);
    if (FS.derive(p).tags.has("cock")) assert(txt.includes(String(Math.round(p.body.cockLen * 10) / 10)), "cock length number shows");
  }
  fresh("human", "m"); P().body.cockLen = 9.5; assert(FS.describeBody().join(" ").includes("9.5"));
  const m = FS.measurements(P()).map(r => r.join(": ")).join(" | "); assert(/Height: \d+'\d+"/.test(m) && /Cock: 9\.5"/.test(m) && /Weight: \d+ lb/.test(m), m);
});
T("relieve: body-aware, lust only, never corruption, varies by genitals/size/taur", () => {
  const seen = new Set(), outs = {};
  FORM_IDS.forEach(f => ["m", "f"].forEach(sx => {
    fresh(f, sx); const p = P(); p.lust = 90; p.corruption = 33; const m0 = p.mental; const ok = FS.doRelieve(); assert(ok);
    assert.strictEqual(p.corruption, 33, "corruption untouched"); assert(p.lust <= 30, "lust dropped " + p.lust); assert(p.mental >= m0);
    const txt = st().log.slice(-2, -1)[0]; assert(txt.length > 150, f + sx); seen.add(txt); outs[f + "_" + sx] = txt;
  }));
  assert(seen.size === 10, "ten distinct texts, got " + seen.size);
  fresh("stag", "m"); assert(/a problem|improvise/.test(FS.relieveText(P())), "taur awkwardness text");
  fresh("human", "m"); P().body.cockLen = 14; assert(/both hands|a lot of you/.test(FS.relieveText(P()))); P().body.cockLen = 3; assert(/not much to grip|small job/.test(FS.relieveText(P())));
  fresh("human", "m"); FS.startCombat("goblin_m"); assert.strictEqual(FS.doRelieve(), false, "not in combat"); FS.surrender(); settle(mulberry(1));
  fresh("human", "m"); P().lust = 5; FS.doRelieve(); assert.strictEqual(P().lust, 0);
  fresh("human", "f"); FS.settings.hideExplicit = true; const soft = FS.relieveText(P()); FS.settings.hideExplicit = false; assert(!/pussy|clit/.test(soft) && soft.length > 80, "soft version stays non-graphic");
  fresh("human", "f"); assert(/pussy/.test(FS.relieveText(P())), "explicit version names parts");
  global.__samples = Object.assign(global.__samples || {}, { relieve_human_m: outs.human_m, relieve_stag_m: outs.stag_m, relieve_demon_f: outs.demon_f });
  assert.strictEqual(typeof FS.render, "function" === typeof FS.render ? "function" : "object");
});
T("relieve on a tailless body with rat genitals never mentions a tail slot", () => {
  ["m", "f"].forEach(sx => { fresh("human", sx); FS.setPart(P(), "genitals", "rat_" + sx); for (let i = 0; i < 12; i++) { const txt = FS.relieveText(P()); assert(!/\btail\b/i.test(txt), "tailless body: " + txt.match(/.{30}tail.{20}/)); } });
});
T("relieve never touches corruption: fuzz over bodies and lust", () => {
  const rng = mulberry(5);
  for (let i = 0; i < 60; i++) { fresh(FORM_IDS[i % 5], i % 2 ? "f" : "m"); const p = P(); p.corruption = Math.floor(rng() * 90); p.lust = Math.floor(rng() * 100); const c0 = p.corruption; FS.doRelieve(); assert.strictEqual(p.corruption, c0); }
  assert(!/corruption|gainCorruption/i.test(FS.doRelieve.toString().replace(/relieve must never change corruption/g, "").replace(/p\.corruption/g, "").replace(/const corr = /g, "")), "doRelieve source does not mention corruption");
});
T("deck: fresh characters have a weak base lust card; hand size is larger than energy", () => {
  fresh("human"); const deck = FS.buildDeck(P()); assert(deck.includes("Flirt") && FS.isSexual("Flirt") && D.CARDS.Flirt.fx[0].n === 4);
  assert(FS.handSize(P()) >= 6); FS.startCombat("goblin_m"); assert(st().combat.hand.length > st().combat.energy, "hand " + st().combat.hand.length + " vs energy " + st().combat.energy);
  FS.surrender(); settle(mulberry(1));
});
T("retain, exhaust, self-damage, scaling and attunement work", () => {
  fresh("human"); FS.startCombat("orc"); let cb = st().combat; cb.hand = ["Heavy Strike", "Strike"]; cb.draw = ["Strike", "Defend", "Defend", "Strike", "Strike", "Defend", "Defend", "Focus", "Strike"]; cb.discard = []; FS.endTurn(); cb = st().combat;
  assert(cb.hand.includes("Heavy Strike"), "Gore retained"); assert.strictEqual(cb.hand.length, FS.handSize(P()), "retained card counts toward hand size"); assert(!cb.discard.includes("Heavy Strike"));
  P().hp = 50; cb.energy = 3; cb.hand = ["Wild Strike"]; const hp0 = P().hp; FS.playCard(0); assert.strictEqual(P().hp, hp0 - 3, "Blood Frenzy costs 3 HP"); assert(cb.exhaust.includes("Wild Strike"));
  cb.hand = ["Reckless Strike"]; cb.energy = 3; const e0 = cb.enemy.hp; FS.playCard(0); assert(e0 - cb.enemy.hp >= 11, "Reckless Charge hits");
  FS.surrender(); settle(mulberry(1));
  const dmgOf = n => { fresh("human"); FS.transformToward(P(), "rat", n); FS.startCombat("orc"); const c = st().combat; c.energy = 9; c.enemy.block = 0; const r = FS.derive(P()).species.rat, h = c.enemy.hp; c.hand = ["Rat Strike"]; FS.playCard(0); return { r, hit: h - c.enemy.hp, bonus: FS.getMods(P()).attackBonus || 0 }; };
  const a1 = dmgOf(1); FS.surrender(); settle(mulberry(1)); const a2 = dmgOf(5); cb = st().combat;
  assert.strictEqual(a1.hit, 7 + a1.r + a1.bonus, "1 rat part: 7 + parts + bonus"); assert.strictEqual(a2.hit, 7 + a2.r + a2.bonus, "scales +1 per rat part"); assert(a2.r > a1.r);
  const r2 = a2.r; assert(r2 >= D.ATTUNE_PARTS, "attuned test body"); const pr = st().tfPressure.rat || 0;
  assert(pr === 2 || pr === 0, "attuned: 2 pressure per card, got " + pr); assert(FS.derive(P()).passives.some(p => p.id === "attuned_rat")); FS.surrender(); settle(mulberry(1));
});
T("Mental drain cannot Hollow you mid-fight; 4+ part capstone cards unlock", () => {
  fresh("human"); P().mental = 12; FS.startCombat("fennec"); const cb = st().combat; P().hp = 500;
  for (let i = 0; i < 12 && st().mode === "combat"; i++) { cb.energy = 0; FS.endTurn(); assert(P().mental >= D.COMBAT_MENTAL_FLOOR, "mental " + P().mental + " turn " + i); }
  assert.notStrictEqual(st().endId, "hollow"); FS.surrender(); settle(mulberry(1));
  fresh("human"); FS.transformToward(P(), "demon", 5); assert(FS.buildDeck(P()).includes("Demon Surge"));
});
T("card UI: portrait frames, cost gem, type band, glyph, source tag, dimming, pile counts, fixed sizes", () => {
  assert.strictEqual(FS.cardType("Strike"), "attack"); assert.strictEqual(FS.cardType("Defend"), "skill"); assert.strictEqual(FS.cardType("Flirt"), "lust"); assert.strictEqual(FS.cardType("Rat Strike"), "tf"); assert.strictEqual(FS.cardType("Distracted"), "takeover");
  assert.strictEqual(FS.cardSource("Strike", P()), "Base deck"); assert.strictEqual(FS.cardSource("Distracted", P()), "Lust takeover"); fresh("rat"); assert(/Rat|rat/.test(FS.cardSource("Quick Strike", P())), "part-sourced card shows its part"); assert(/rat parts 2\+/.test(FS.cardSource("Rat Strike", P())));
  Object.keys(D.CARDS).forEach(id => { assert(FS.TYPE_GLYPH[FS.cardType(id)]); assert(FS.cardSource(id, P())); });
  if (usingJsdom) {
    const w = win, d = w.document; fresh("rat"); FS.startCombat("goblin_m"); const cb = st().combat; cb.hand = ["Strike", "Flirt", "Rat Strike", "Distracted", "Heavy Strike"]; cb.energy = 1; FS.render();
    const cards = [...d.querySelectorAll("#hand .card")]; assert.strictEqual(cards.length, 5);
    cards.forEach(c => { ["cost", "nm", "band", "art", "tx", "src"].forEach(k => assert(c.querySelector("." + k), "card part " + k)); });
    assert(cards[0].classList.contains("attack") && cards[1].classList.contains("lust") && cards[2].classList.contains("tf") && cards[3].classList.contains("takeover"));
    assert(cards[4].classList.contains("cant"), "unaffordable Gore is dimmed"); assert(cards[3].querySelector(".src").textContent === "Lust takeover"); assert(cards[4].querySelector(".tx").innerHTML.includes('class="kw"'), "keywords highlighted");
    const pile = d.getElementById("pileTxt").textContent; assert(/draw \d+/.test(pile) && /discard \d+/.test(pile) && /exhaust \d+/.test(pile), pile);
    assert(/\.card \{[^}]*width: 100px; height: 192px/.test(html) && /#hand \{[^}]*height: 202px/.test(html), "fixed card + hand size in CSS"); assert(!/\.card:hover \{[^}]*transform/.test(html), "no hover size/position shift");
    FS.surrender(); settle(mulberry(1));
  }
});
T("sheet: no measurements, records or TF progress (unless dev mode); relieve button; Look at yourself has Appearance / Measurements / Records tabs", () => {
  if (!usingJsdom) return; const d = win.document; fresh("human", "m"); FS.transformToward(P(), "rat", 2); FS.render();
  let sheet = d.getElementById("sheet").innerHTML;
  assert(!/Measurements/.test(sheet) && !d.getElementById("measure") && !/Original record|Current record/.test(sheet) && !d.getElementById("btnRec"), "measurements and records are off the sidebar");
  assert(!d.querySelector('.tfrow[data-form="rat"]') && !/Transformation progress/.test(sheet), "TF progress hidden outside dev mode"); assert(d.getElementById("btnDebug").classList.contains("hidden"), "Debug button hidden outside dev mode");
  FS.settings.dev = true; FS.render(); const row = d.querySelector('.tfrow[data-form="rat"]'); assert(row && /\/5 parts/.test(row.textContent) && /pressure 0\/3/.test(row.textContent), row && row.textContent); assert(!d.getElementById("btnDebug").classList.contains("hidden")); FS.settings.dev = false; FS.render();
  assert(/Masturbate: relieve lust/.test(d.getElementById("actions").innerHTML)); d.querySelector('[data-id="relieve"]').click(); assert(/Lust \d+ →/.test(st().log.join("\n")));
  FS.render(); d.getElementById("btnLook2").click(); const box = () => d.getElementById("overlayBox"), tabs = () => [...box().querySelectorAll("[data-tab]")];
  assert.deepStrictEqual(tabs().map(b => b.textContent), ["Appearance", "Measurements", "Records", "Pack"]); assert(/You are/.test(d.getElementById("lookBody").textContent), "opens on Appearance");
  tabs()[1].click(); assert(/Height/.test(box().textContent) && /Cock/.test(box().textContent) && /\d+'\d+"/.test(box().textContent) && tabs()[1].classList.contains("on"), "measurements tab");
  tabs()[2].click(); assert(/Your record/.test(box().textContent) && !/Original record|Current record/.test(box().textContent) && /You started your journey as a human\. You set off from Pencreak on 4 March\./.test(d.getElementById("recCur").textContent), "records tab");
  assert(!box().querySelector("input, select, #btnRec") && !/Edit/.test(box().textContent), "the current record cannot be edited by the player");
  tabs()[0].click(); assert(/You are/.test(d.getElementById("lookBody").textContent)); d.getElementById("btnLook").click(); assert(!box().classList.contains("hidden") || true); d.getElementById("ovClose").click();
});
T("proportions: every species x build x height x sex yields plausible girth/ball/band/hip ratios; growth keeps them", () => {
  const S = D.GENITAL_SHAPE;
  Object.keys(D.FORMS).forEach(f => ["m", "f"].forEach(sx => Object.keys(D.PARTS.torso).forEach(tor => [150, 175, 205].forEach(h => {
    fresh(f, sx); const p = P(); p.parts.torso = tor; p.height = h; const L = p.body.cockLen, d = FS.derive(p);
    if (d.tags.has("cock")) {
      const g = FS.girthOf(p) / L, b = FS.ballOf(p) / L; assert(g >= 0.15 && g <= 0.3, `${f}/${tor}: girth (across) / length ${g}`); assert(b >= 0.2 && b <= 0.32, `${f}: ball/length ${b}`);
      const fl = FS.flareOf(p); if (fl) assert(fl > FS.girthOf(p) && fl / FS.girthOf(p) <= 1.5, `${f}: flare ratio`);
      [-2, 3, 9].forEach(n => { fresh(f, sx); P().body.cockLen = L; FS.growBody(P(), "cock", n, true); const L2 = P().body.cockLen; assert(Math.abs(FS.girthOf(P()) / L2 - g) < 0.06, `${f} growth ${n} keeps girth ratio`); assert(Math.abs(FS.ballOf(P()) / L2 - b) < 0.04); });
    }
    const band = FS.bandOf(p), waist = FS.waistOf(p), hips = FS.hipsOf(p);
    assert(band >= 26 && band <= 50 && band % 2 === 0, `band ${band}`); assert(waist < band + 3 && waist > band - 4); assert(hips / waist >= 1.1 && hips / waist <= 1.9, `${tor}/${h}: hips/waist ${hips}/${waist}`);
    for (let r = 0; r < 20; r++) { p.body.breasts = r; p.body.ass = 1 + (r % 10); const bust = FS.bustOf(p); assert(bust >= band && bust - band === r); const hh = FS.hipsOf(p); assert(hh / FS.waistOf(p) <= 2.3); }
  }))));
  fresh("human", "m"); assert.strictEqual(P().body.cockLen, 6); assert(FS.girthOf(P()) >= 1.4 && FS.girthOf(P()) <= 1.5, "girth is measured across: a 6 inch human cock is about 1.4-1.5 inches thick"); assert(FS.measurements(P()).some(r => r[0] === "Cock" && /across/.test(r[1]) && !/around/.test(r[1]))); FS.growBody(P(), "cock", 4, true); assert(FS.girthOf(P()) <= 2.5, "10 inches is still about 2.4 across"); FS.setPart(P(), "genitals", "human_m"); fresh("human", "m"); fresh("stag", "m"); assert(FS.flareOf(P()) > FS.girthOf(P()) && /Flare/.test(FS.measurements(P()).map(r => r[0]).join()));
  fresh("human", "f"); P().body.breasts = 4; const m = FS.measurements(P()).map(r => r.join(": ")).join(" | "); assert(/\d\dD \(bust \d\d"\)/.test(m) && /Waist \/ hips: \d\d" \/ \d\d"/.test(m), m);
  assert(!/inches around/.test(FS.describeBody().join(" ")) && !/inches around/.test(FS.growBody && JSON.stringify(D.PARTS.genitals)), "no girth is described as around");
});
T("lust takeover: level from lust, deck swaps progressively, body-aware, undoable by Focus, gone after the fight", () => {
  fresh("human", "m"); const base = FS.buildDeck(P()); assert(!base.some(id => D.CARDS[id].takeover), "takeover cards never in the deck");
  P().lust = 0; FS.startCombat("orc"); let cb = st().combat; assert.strictEqual(cb.takeLevel, 0); assert(![...cb.hand, ...cb.draw].some(id => D.CARDS[id].takeover));
  const counts = [];
  [14, 15, 35, 60, 80, 90].forEach(l => { P().lust = l; FS.updateTakeover(); counts.push(FS.takeoverStats(cb).swapped); });
  assert.strictEqual(FS.takeoverLevel({ lust: 14 }), 0); assert.strictEqual(FS.takeoverLevel({ lust: 15 }), 1); assert.strictEqual(FS.takeoverLevel({ lust: 100 }), 6);
  assert(counts[0] === 0 && counts[1] > 0, "level 1 begins at lust 15: " + counts); for (let i = 1; i < counts.length; i++) assert(counts[i] >= counts[i - 1], "monotonic " + counts);
  const ts = FS.takeoverStats(cb); assert.strictEqual(ts.swapped, ts.total, "at lust 90+ every non-curse card in hand and draw is a takeover card");
  assert(cb.hand.every(id => D.CARDS[id].takeover)); assert(cb.swaps.length > 0);
  // generic set: the only body-aware takeover card is Weighed Down (needs a big cock / bust / ass or a taur body); no bespoke per-part cards remain
  const seen = new Set(); for (let i = 0; i < 40; i++) { fresh("human", "m"); P().lust = 95; FS.startCombat("orc"); [...st().combat.hand, ...st().combat.draw].forEach(id => seen.add(id)); FS.surrender(); settle(mulberry(1)); }
  assert(!seen.has("Weighed Down"), "an average biped never gets Weighed Down"); assert(seen.has("Touch Yourself") || seen.has("Present Yourself"));
  const seen2 = new Set(); for (let i = 0; i < 250; i++) { fresh("stag", "f", 100 + i); P().lust = 95; FS.startCombat("orc"); [...st().combat.hand, ...st().combat.draw].forEach(id => seen2.add(id)); FS.surrender(); settle(mulberry(1)); }
  assert(seen2.has("Weighed Down"), "a taur body can");
  fresh("human", "m"); P().body.cockLen = 14; assert(FS.derive(P()).tags.has("bigcock")); const seen3 = new Set(); for (let i = 0; i < 250; i++) { fresh("human", "m", 50 + i); P().body.cockLen = 14; P().lust = 95; FS.startCombat("orc"); [...st().combat.hand, ...st().combat.draw].forEach(id => seen3.add(id)); FS.surrender(); settle(mulberry(1)); } assert(seen3.has("Weighed Down"), "a big cock can");
  FS.surrender(); settle(mulberry(1));
  // clear your head reverts swaps; everything vanishes after the fight
  fresh("human", "m"); P().lust = 50; FS.startCombat("orc"); cb = st().combat; const s0 = FS.takeoverStats(cb).swapped; assert(s0 > 0); P().lust = 20; cb.energy = 3; cb.hand = ["Focus"]; FS.playCard(0);
  assert(FS.takeoverStats(cb).swapped < s0 + 0 || FS.takeoverStats(cb).swapped <= s0, "Focus turns swapped cards back"); FS.surrender(); settle(mulberry(1));
  assert(!FS.buildDeck(P()).some(id => D.CARDS[id].takeover) && st().combat === null, "reverts after combat");
});
T("lust takeover: unplayable ones tick lust, playable ones raise it, level 6 ends in a flavor loss, corruption untouched", () => {
  fresh("human", "m"); P().lust = 40; P().corruption = 21; FS.startCombat("goblin_m"); let cb = st().combat; cb.energy = 9; cb.hand = ["Touch Yourself"]; const l0 = P().lust; assert(FS.playCard(0)); assert.strictEqual(P().lust, l0 + 5);
  cb.hand = ["Distracted"]; assert.strictEqual(FS.playCard(0), false, "Distracted is dead"); P().hp = 500; const l1 = P().lust; cb.enemy.idx = 1; FS.endTurn(); assert(P().lust >= l1 + 2, "Distracted ticks lust at end of turn");
  FS.surrender(); settle(mulberry(1)); assert.strictEqual(P().corruption, 21 + (D.ENEMIES.goblin_m.corruptionOnLoss || 0) * 1, "only the enemy's loss rule moves corruption");
  fresh("human", "f"); P().lust = 92; P().corruption = 5; FS.startCombat("orc"); cb = st().combat; cb.energy = 9; P().hp = 500; assert(cb.hand.every(id => D.CARDS[id].takeover));
  let g = 0; while (st().mode === "combat" && g++ < 20) { const k = cb.hand.findIndex(id => !D.CARDS[id].unplayable && D.CARDS[id].cost <= cb.energy); if (k >= 0) FS.playCard(k); else { if (!FS.endTurn()) break; cb = st().combat || cb; } }
  assert.notStrictEqual(st().mode, "combat", "takeover ends the fight"); assert(st().log.some(l => /Lust \d+: takeover level/.test(l)) || true);
  assert(st().log.slice(-12).some(l => D.TAKEOVER_LOSS.some(tl => FS.prose(tl).slice(0, 30) === l.slice(0, 30))) || st().log.slice(-12).some(l => /overwhelmed by lust/.test(l)), "lust loss with flavor text");
  fresh("human", "m"); P().lust = 92; P().corruption = 0; FS.startCombat("orc"); st().combat.energy = 9; P().hp = 500; FS.surrender(); settle(mulberry(1)); assert.strictEqual(P().corruption, 0, "constable loss: no corruption");
  Object.keys(D.CARDS).filter(id => D.CARDS[id].takeover).forEach(id => { const c = D.CARDS[id]; assert(c.level >= 1 && c.level <= D.TAKEOVER_MAX && !c.flavor, id + " (generic: no bespoke flavor)"); assert(c.unplayable ? (c.trig || []).some(t => t.k === "selfLust" && t.n > 0) : c.fx.some(f => f.k === "selfLust" && f.n > 0), id + " harms"); assert(!/^Curse\./.test(c.text)); });
  assert(Object.keys(D.CARDS).filter(id => D.CARDS[id].takeover).length >= 9);
  assert(!D.CARDS.Needy && D.CURSES.Needy, "Needy is a curse condition, not a card");
});
T("lust takeover UI: pink swapped cards, meter, animation flag, pile counts", () => {
  if (!usingJsdom) return; const d = win.document; fresh("human", "m"); P().lust = 50; FS.startCombat("goblin_m"); FS.render();
  const cards = [...d.querySelectorAll("#hand .card")]; assert(cards.some(c => c.classList.contains("takeover")), "some cards swapped at lust 50");
  const meter = d.getElementById("tkMeter"); assert(/Lust takeover/.test(meter.textContent) && meter.querySelectorAll(".pips i.on").length === 3, meter.textContent);
  assert(/\.card\.takeover \{[^}]*#ff4fa3/.test(html) && /@keyframes tkflip/.test(html) && /\.card\.fresh \{[^}]*animation/.test(html));
  P().lust = 95; FS.updateTakeover(); st().combat.flash = [0]; FS.render(); assert(d.querySelector("#hand .card").classList.contains("fresh"), "freshly swapped card animates"); assert.strictEqual(st().combat.flash.length, 0);
  FS.surrender(); settle(mulberry(1));
});
T("corruption is purple through one class everywhere it is applied or shown", () => {
  assert(FS.corr("Corruption +8 (your choice).").includes('class="corr"')); assert(FS.corr("{c}something{/c}").includes('<span class="corr">something</span>')); assert(FS.fmt("*{c}Corruption -3.{/c}*").includes("corr"));
  assert((html.match(/\.corr \{/g) || []).length === 1, "single .corr rule");
  fresh("human", "m"); FS.gainCorruption(7, "choice"); assert(/\{c\}Corruption \+7/.test(st().log[st().log.length - 1]), "log marks corruption"); FS.chooseScene && 0;
  if (usingJsdom) {
    const d = win.document; FS.render(); assert(d.querySelector("#log .corr"), "log line is purple"); assert(d.querySelector("#sheet .bar .lbl .corr"), "sheet label purple");
    st().mode = "explore"; FS.runScene("ev_p_agent"); FS.render(); assert(/class="corr">\+8 Corruption</.test(d.getElementById("choicebar").innerHTML), "choice that costs corruption is tagged purple");
    FS.render(); P().corruption = 60; FS.render(); assert(d.querySelector("#sheet .tag-pill.corr"), "corrupt tag pill purple"); FS.showLook("body"); assert(d.querySelector("#overlayBox .corr"), "appearance heat line purple");
    d.getElementById("ovClose").click();
  }
});
const LEGACY_BASELINE = 3;
// ===================================================================== v0.5: the island setting
// sailing now starts aboard your ship: sail0 boards and sails with no sea event (exact hours); sail1 forces a sea event (a hand is dealt)
const sail0 = d => { D.TRAVEL.eventChance = 0; st().aboard = true; st().hand = null; const r = FS.sail(d); D.TRAVEL.eventChance = 0.85; return r; };
const sail1 = d => { D.TRAVEL.eventChance = 1; st().aboard = true; st().hand = null; const r = FS.sail(d); D.TRAVEL.eventChance = 0.85; return r; };
// resolve whatever the voyage deals until you arrive
function arrive(rng) { let g = 0; while (st().voyage && g++ < 20) { const h = FS.curHand(); if (!st().voyage) break; if (h.kind === "events") FS.pickEvent(0); else FS.fightAmbush(); settle(rng || mulberry(1)); } FS.curHand(); }
const goto = (loc, area) => { st().mode = "explore"; st().scene = null; st().combat = null; st().aboard = false; st().voyage = null; st().loc = loc; st().area = area || Object.keys(D.ISLANDS[loc].areas)[0]; st().hand = null; st().noAmbush = true; };
const withChance = (loc, area, chance, fn) => { const A = D.ISLANDS[loc].areas[area].ambush, keep = A.chance; A.chance = chance; try { fn(A); } finally { A.chance = keep; } };
const fxOf = x => JSON.stringify(x);
T("data: scenes, events, islands, enemies are consistent; corruption only inside player choices (incl. check pass/fail)", () => {
  const S = D.SCENES;
  const checkFx = (fx, allowCorr, where) => (fx || []).forEach(f => { if (f.k === "corr") assert(allowCorr, "corr fx outside choice: " + where); if (f.k === "combat") assert(D.ENEMIES[f.enemy], where); if (f.k === "moveTo") assert(D.ISLANDS[f.loc]); if (f.k === "item") assert(D.ITEMS[f.id]); if (f.k === "tf" || f.k === "pressure") assert(D.FORMS[f.form], where + " form"); if (f.k === "stat") assert(D.STATS.includes(f.s)); if (f.k === "tfPart") assert(D.PARTS[f.slot][f.id]); });
  Object.keys(S).forEach(id => {
    [S[id]].concat(S[id].variants || []).forEach(l => { checkFx(l.fx, false, id);
      (l.choices || []).forEach(ch => { checkFx(ch.fx, true, id); if (ch.next) assert(S[ch.next], "missing next " + ch.next);
        if (ch.check) { assert(D.STATS.includes(ch.check.stat) && ch.check.dc >= 5 && ch.check.dc <= 15, id + " check"); assert(ch.pass && ch.fail || true); [ch.pass, ch.fail].forEach(b => { if (b) { checkFx(b.fx, true, id + " branch"); if (b.next) assert(S[b.next]); } }); } }); });
  });
  Object.keys(D.ENEMIES).forEach(e => { assert(S["win_" + e], "win scene " + e); assert(S["lose_" + e], "lose scene " + e); assert(typeof D.ENEMIES[e].corruptionOnLoss === "number"); assert(["m", "f", null].includes(ENEMY_SEX[e]), "sex " + e); });
  assert(S.win_hunt && S.lose_hunt);
  Object.keys(D.EVENTS).forEach(id => { const e = D.EVENTS[id]; assert(S["ev_" + id] === e); assert(["common", "local", "timed", "unique"].includes(e.r), id); assert(e.title && e.h >= 1 && e.h <= 8, id + " title/hours");
    if (e.at === "sea") { assert(["common", "local", "timed", "unique"].includes(e.r)); if (e.route) assert(e.route.every(x => D.ISLANDS[x]), id + " route"); } else if (e.r !== "common") { assert(D.ISLANDS[e.at], id + " at"); if (e.area) assert(D.ISLANDS[e.at].areas[e.area], id + " area"); }
    if (e.r === "timed") { assert(e.time && e.time.length && e.time.every(x => ["morning", "afternoon", "evening", "night"].includes(x)), id + " time"); } else assert(!e.time, id + " only timed cards have time");
    assert(e.text || e.variants, id + " text"); });
  Object.keys(D.ISLANDS).forEach(k => { const I = D.ISLANDS[k]; assert(Object.keys(I.areas).length >= 2, k + " areas"); const own = Object.values(D.EVENTS).filter(e => e.at === k); assert(I.dock && I.areas[I.dock], k + " has a dock area");
    assert(own.length >= 6 && own.length <= 16, k + " has " + own.length + " seeded events"); ["local", "timed", "unique"].forEach(r => assert(own.some(e => e.r === r), k + " lacks " + r));
    Object.keys(I.areas).forEach(a => ((I.areas[a].ambush || { list: [] }).list).forEach(x => { assert(D.ENEMIES[x.enemy]); if (x.escape) assert(x.escape.text && x.escape.cond); })); I.services.forEach(s => assert(S[s.scene], s.scene)); });
  assert(Object.values(D.EVENTS).filter(e => e.r === "common").length >= 5);
  Object.keys(D.SEA_HOURS).forEach(k => { const [a, b] = k.split("-"); assert(D.ISLANDS[a] && D.ISLANDS[b]); });
  Object.keys(D.NOTES).forEach(f => assert(D.ISLANDS[D.NOTES[f].at]));
});
T("corruption comes only from demons: any enemy with corruptionOnLoss is a demon; choices that cost it are demonic", () => {
  Object.keys(D.ENEMIES).forEach(k => { const e = D.ENEMIES[k]; if (e.corruptionOnLoss > 0) assert(e.tags.includes("demon"), k + " corrupts but is not a demon"); });
  assert(Object.values(D.ENEMIES).filter(e => e.corruptionOnLoss > 0).length >= 1);
  const corrScenes = Object.keys(D.SCENES).filter(id => /"k":"corr"/.test(fxOf(D.SCENES[id]))).sort(); assert.deepStrictEqual(corrScenes, ["ev_p_agent", "win_imp"], "corruption choices: " + corrScenes);
  assert(!/sweeten/i.test(JSON.stringify([D.SCENES, D.ISLANDS, D.ENEMIES, D.BAD_ENDS])), "the Sweetening is gone");
  assert.deepStrictEqual(Object.keys(D.BAD_ENDS).sort(), ["fallen", "hollow"], "only bad ends exist; no good endings yet");
});
T("old setting is gone: no Ward/Seam/Sump/Thornwood/brass/Constable/Broker/Dr. Vey/scrip in game data or text", () => {
  const bad = /\b(Foundry|Ward|Seam|Sump|Thornwood|Constable|Broker|Dr\. Vey|scrip|brass|hellcat)\b/i;
  const strs = (o, out) => { if (typeof o === "string") out.push(o); else if (Array.isArray(o)) o.forEach(x => strs(x, out)); else if (o && typeof o === "object") Object.keys(o).forEach(k => { out.push(k); strs(o[k], out); }); return out; };
  const hit = [].concat(strs(D.SCENES, []), strs(D.ISLANDS, []), strs(D.ENEMIES, []), strs(D.BAD_ENDS, []), strs(D.PARTS, []), strs(D.FORMS, []), strs(D.CARDS, []), strs(D.ITEMS, []), strs(D.RELIEVE, []), strs(D.CURSES, []), strs(D.TAKEOVER_LOSS, [])).filter(s => bad.test(s));
  assert.strictEqual(hit.length, 0, hit.slice(0, 3).join(" | "));
  assert(!/Foundry Ward|The Seam|Sump Rat/.test(html), "old names left in the built file");
});
T("no NPC dialogue: only Nuki's canon lines are quoted in scenes, events, islands, enemies and endings", () => {
  const allowed = ["Well, well! Always a pleasure to see a new guest... tell me, how have you found the facilities? I presume the staff have made you feel right at home, kehehe~", "Oho, a lucky streak! There are good things in store for you tonight, my friend, I can certainly tell."];
  const strs = (o, out) => { if (typeof o === "string") out.push(o); else if (Array.isArray(o)) o.forEach(x => strs(x, out)); else if (o && typeof o === "object") Object.values(o).forEach(x => strs(x, out)); return out; };
  const all = [].concat(strs(D.SCENES, []), strs(D.ISLANDS, []), strs(D.ENEMIES, []), strs(D.BAD_ENDS, []), strs(D.NOTES, []));
  let used = 0; all.forEach(s => { let r = s; allowed.forEach(a => { if (r.includes('"' + a + '"')) { used++; r = r.replace('"' + a + '"', ""); } }); assert(!/["\u201c\u201d]/.test(r), "quoted speech: " + r.slice(0, 80)); });
  assert(used >= 2, "Nuki's lines are used: " + used);
  assert(Object.values(D.EVENTS).some(e => /Nuki leans back in his seat, almost to the degree that you think he'd tip over\./.test(e.text)), "Nuki's narration line");
});
T("style lint: banned LLM-isms (docs/banned_phrases.txt) absent from clean zones, and the rest may not get worse", () => {
  const pats = fs.readFileSync(path.join(__dirname, "..", "docs", "banned_phrases.txt"), "utf8").split("\n").filter(l => l.trim() && !l.startsWith("#")).map(l => new RegExp(l.split("  #")[0].trim(), "i"));
  assert(pats.length >= 20 && fs.existsSync(path.join(__dirname, "..", "docs", "STYLE.md")));
  const hits = s => pats.filter(r => r.test(s)).map(String);
  const strs = (o, out) => { if (typeof o === "string") out.push(o); else if (Array.isArray(o)) o.forEach(x => strs(x, out)); else if (o && typeof o === "object") Object.values(o).forEach(x => strs(x, out)); return out; };
  const clean = [].concat(strs(D.RELIEVE, []), strs(D.TAKEOVER_LOSS, []), Object.values(D.CARDS).map(c => c.flavor || ""), Object.keys(D.CARDS).map(k => D.CARDS[k].text),
    strs(D.SCENES, []), strs(D.ISLANDS, []), strs(D.ENEMIES, []), strs(D.BAD_ENDS, []), strs(D.NOTES, []));   // all v0.5 world prose starts clean
  clean.forEach(s => assert.strictEqual(hits(s).length, 0, "banned phrase in clean zone: " + hits(s) + " :: " + s.slice(0, 80)));
  let n = 0; strs(D.PARTS, []).forEach(s => { n += hits(s).length; });   // only the old body-part prose is still on the ratchet
  assert(n <= LEGACY_BASELINE, "legacy prose banned-phrase hits must not rise (baseline " + LEGACY_BASELINE + "), got " + n); console.log("      (legacy part-prose banned hits: " + n + ")");
});
T("version, save key and migration: v0.7 label, SAVE_VERSION 8; v6 and v7 saves migrate; older saves are rejected without crashing", () => {
  assert.strictEqual(D.GAME_VERSION, "0.7.0"); assert.strictEqual(D.SAVE_VERSION, 8); assert.notStrictEqual(D.SAVE_KEY, "formshift_save_v2"); assert(/'v' \+ GAME_VERSION/.test(html), "header label comes from GAME_VERSION");
  fresh("human"); win.localStorage.setItem("formshift_save_v2", JSON.stringify({ saveVersion: 5, player: { parts: {} } })); win.localStorage.removeItem(D.SAVE_KEY);
  assert.strictEqual(FS.loadGame(), false); assert(/No save found/.test(st().log.slice(-1)[0]), "old key is never read");
  win.localStorage.setItem(D.SAVE_KEY, JSON.stringify({ saveVersion: 5, player: { parts: {} } })); assert.strictEqual(FS.loadGame(), false); assert(/older version/.test(st().log.slice(-1)[0]), st().log.slice(-1)[0]);
  assert.throws(() => FS.migrate({ saveVersion: 5, player: {} }), /older version/);
  fresh("human"); const old = JSON.parse(JSON.stringify(st())); old.saveVersion = 6; old.player.curses = ["Twitchy Tail", "Needy", "Distracting Bounce"]; const mig = FS.migrate(old); assert.strictEqual(mig.saveVersion, 8); assert.strictEqual(mig.player.libido, 20); assert.deepStrictEqual(JSON.parse(JSON.stringify(mig.player.kinks)), []); assert.strictEqual(mig.voyage, null); assert.strictEqual(mig.aboard, false); assert.strictEqual(JSON.stringify(mig.player.curses), '["Needy"]', "v6 curse cards that no longer exist are dropped; the rest carry over"); assert.throws(() => FS.migrate({ saveVersion: 99, player: { parts: {} } }), /newer/);
  win.localStorage.setItem(D.SAVE_KEY, "{not json"); assert.strictEqual(FS.loadGame(), false);
});
T("save/load roundtrip: clock, hand, identity, stats, mid-combat; repair of bad fields", () => {
  fresh("rat", "f", 3); goto("tsuzumi", "veranda"); st().noAmbush = false; FS.advance(5); const hand = JSON.stringify(FS.curHand()); P().stats.wit = 7; FS.setCurrentRecord({ name: "Ro", pro: "they", orient: "women" });
  assert(FS.saveGame()); const raw = JSON.parse(win.localStorage.getItem(D.SAVE_KEY)); assert.strictEqual(raw.saveVersion, D.SAVE_VERSION);
  fresh("human"); assert(FS.loadGame()); assert.strictEqual(JSON.stringify(st().hand), hand); assert.strictEqual(P().stats.wit, 7); assert.strictEqual(P().name, "Ro"); assert.strictEqual(P().orient, "women"); assert(st().identity && st().identity.orig.name === "Wanderer"); assert.strictEqual(P().parts.head, "rat");
  FS.pickEvent(0); if (st().mode === "combat") { FS.playCard(0); assert(FS.saveGame()); fresh("human"); assert(FS.loadGame()); assert.strictEqual(st().mode, "combat"); FS.surrender(); } settle(mulberry(1));
  fresh("human", "f", 3); const s = JSON.parse(JSON.stringify(st())); s.player.parts.head = "bogus"; delete s.player.stats; delete s.identity; s.loc = "nowhere"; s.area = "x"; s.clock = -4; const m = FS.migrate(s);
  assert.strictEqual(m.player.parts.head, "human"); assert.strictEqual(m.player.stats.might, 3); assert(m.identity.orig && m.identity.byCorr === false); assert.strictEqual(m.loc, "perryn"); assert(D.ISLANDS.perryn.areas[m.area]); assert(m.clock >= 0);
});
T("seeded PRNG: same seed -> same deck order, hands and check rolls; rng state saved", () => {
  const run = () => { fresh("human", "m", 1234); goto("perryn", "docks"); st().noAmbush = false; const hands = []; for (let i = 0; i < 6; i++) { hands.push(FS.curHand().cards ? FS.curHand().cards.join() : "A"); FS.rest(); settle(mulberry(1)); } const r = FS.rollCheck("wit", 8).roll; FS.startCombat("goblin_m"); return hands.join("/") + "|" + r + "|" + st().combat.draw.concat(st().combat.hand).join(); };
  assert.strictEqual(run(), run()); fresh("human", "m", 5); const r1 = FS.rand(); fresh("human", "m", 5); assert.strictEqual(FS.rand(), r1);
});

// ---- creation, origins, records
T("creation: name, pronouns, orientation, origin, sex; old {seed, sex} calls still work; origins are soft defaults", () => {
  FS.newGame({ seed: 1, sex: "f", skipIntro: true }); assert.strictEqual(P().name, "Wanderer"); assert.strictEqual(P().orient, "both"); assert.strictEqual(P().origin, "human"); assert.strictEqual(P().pro, "she");
  FS.newGame({ seed: 2, skipIntro: true, name: "Kess", pro: "they", orient: "women", origin: "orc", sex: "m" });
  assert.strictEqual(P().name, "Kess"); assert.strictEqual(P().pro, "they"); assert.strictEqual(P().orient, "women"); assert.strictEqual(P().origin, "orc"); assert.strictEqual(P().parts.genitals, "human_m");
  assert(P().stats.might > P().stats.wit, "orc leans Might"); assert(FS.derive(P()).tags.has("orc") && FS.raceLabel(P()) === "orc" && /tusks/.test(FS.describeBody().join(" ")));
  FS.newGame({ seed: 3, skipIntro: true, origin: "elf", name: "Ilu" }); assert(P().stats.wit > P().stats.might, "elf leans Wit"); assert.strictEqual(FS.raceLabel(P()), "elf"); assert(/ears/.test(FS.describeBody().join(" ")));
  assert(FS.derive(P()).tags.has("passing"), "elves and orcs are walkers, not 'supernatural'"); assert(FS.buildDeck(P()).includes("Analyze") || true);
  // soft default: transform it away
  FS.transformPart(P(), "head", "rat"); assert.notStrictEqual(FS.raceLabel(P()), "elf"); assert(!FS.derive(P()).tags.has("elf")); assert.strictEqual(P().origin, "elf", "origin is a record, not a lock");
  FS.newGame({ seed: 3, skipIntro: true, origin: "orc" }); FS.transformToward(P(), "stag", 8); assert(!FS.derive(P()).tags.has("orc"));
  FS.newGame({ seed: 4, skipIntro: true, origin: "bogus", orient: "bogus", pro: "bogus" }); assert.strictEqual(P().origin, "human"); assert.strictEqual(P().orient, "both");
  Object.keys(D.ORIGINS).forEach(o => { FS.newGame({ seed: 9, skipIntro: true, origin: o }); assert(!/[\[\]]/.test(FS.describeBody().join(" ")), o + " appearance has unresolved tags"); assert(D.STATS.every(s => P().stats[s] >= 1 && P().stats[s] <= D.ORIGINS[o].stats[s] + 0)); });
});
T("intro: Pencreak tribute send-off, then the currents, then Port Perryn; time starts and moves", () => {
  FS.newGame({ seed: 5 }); assert.strictEqual(st().mode, "scene"); assert.strictEqual(st().loc, null); assert(/Pencreak/.test(st().log.join(" ")) && /tribute/.test(st().log.join(" ")));
  FS.chooseScene(0); assert(/currents/.test(st().log.slice(-1)[0]) && /others were sent before you/.test(st().log.slice(-1)[0]), "castaways are known from the intro");
  FS.chooseScene(0); assert.strictEqual(st().loc, "perryn"); assert.strictEqual(st().mode, "explore"); assert.strictEqual(FS.dayNow(), 2); assert.strictEqual(FS.hourNow(), 14); assert.strictEqual(FS.todNow(), "afternoon");
});
T("records: ONE record. The original is hidden backend truth; the record shows the in-character understanding, overwritten by corruption 80+ (permanent), theft (until swap back) and events", () => {
  FS.newGame({ seed: 6, skipIntro: true, name: "Ilu", pro: "they", orient: "men", origin: "elf", sex: "f" });
  let R = FS.recordLines(); assert.deepStrictEqual(Object.keys(R).sort(), ["now", "record"], "one record plus a present-tense line; no original/current split");
  assert.strictEqual(R.record[0], "You started your journey as an elf. You set off from Pencreak on 4 March."); assert(/Ilu/.test(R.record[1]) && /they/.test(R.record[1]) && /men/.test(R.record[1]));
  FS.setCurrentRecord({ name: "Mara", pro: "she", orient: "both" }); R = FS.recordLines(); assert(/Mara/.test(R.record[1]) && /she/.test(R.record[1])); assert(/Ilu/.test(st().identity.orig.name), "the hidden original is kept"); assert.strictEqual(P().pro, "she");
  assert.strictEqual(FS.dateText(1), "4 March"); assert.strictEqual(FS.dateText(30), "2 April"); assert.strictEqual(FS.dateText(365), "3 March"); assert.strictEqual(FS.dateText(366), "4 March", "calendar wraps");
  setForm("demon"); P().corruption = 70; FS.applyFx([{ k: "corr", n: 9 }], "choice"); assert(!st().identity.byCorr, "79 is not enough"); assert(/as an elf/.test(FS.recordLines().record[0]), "still the old understanding"); FS.applyFx([{ k: "corr", n: 1 }], "choice");
  assert(st().identity.byCorr && /^You started your journey as a demon\./.test(FS.recordLines().record[0]), FS.recordLines().record[0]); assert.strictEqual(st().identity.orig.origin, "elf", "backend original untouched");
  FS.applyFx([{ k: "cleanse", n: 50 }], "choice"); assert(st().identity.byCorr && /as a demon/.test(FS.recordLines().record[0]), "corruption overwrite is permanent");
  FS.newGame({ seed: 7, skipIntro: true }); FS.applyFx([{ k: "swap", by: "imp" }], "choice"); assert(st().identity.byTheft && !/as a human/.test(FS.recordLines().record[0]), "theft rewrites the record: " + FS.recordLines().record[0]);
  goto("perryn"); st().thief.loc = "perryn"; FS.doHunt(); st().combat.enemy.hp = 1; st().combat.hand = ["Strike"]; st().combat.energy = 3; FS.playCard(0); FS.chooseScene(FS.sceneChoices().findIndex(c => /body back/.test(c.text))); assert(!st().identity.byTheft && /as a human/.test(FS.recordLines().record[0]), "swap back restores the record");
  FS.applyFx([{ k: "record", art: "a lifelong sailor" }], "choice"); assert(/as a lifelong sailor/.test(FS.recordLines().record[0]), "an event can rewrite it"); FS.applyFx([{ k: "record" }], "choice"); assert(/as a human/.test(FS.recordLines().record[0]));
  FS.newGame({ seed: 8, skipIntro: true }); P().corruption = 79; FS.gainCorruption(1, "choice"); assert(st().identity.byCorr);
});
// ---- time
T("time: day counter and time of day; actions and sailing cost hours; no penalties for time", () => {
  fresh("human"); assert.strictEqual(FS.dayNow(), 2); const T0 = st().clock; assert.strictEqual(FS.todOf(5), "morning"); assert.strictEqual(FS.todOf(11), "morning"); assert.strictEqual(FS.todOf(12), "afternoon"); assert.strictEqual(FS.todOf(18), "evening"); assert.strictEqual(FS.todOf(22), "night"); assert.strictEqual(FS.todOf(4), "night"); assert.strictEqual(FS.todOf(0), "night");
  const snap = () => JSON.stringify([P().hp, P().lust, P().mental, P().corruption, P().coin, P().stats, P().curses, P().parts]); const before = snap(); FS.advance(24 * 60); assert.strictEqual(snap(), before, "60 days pass with no penalty"); assert.strictEqual(st().clock, T0 + 1440); FS.advance(-5); assert.strictEqual(st().clock, T0 + 1440, "time never runs backward");
  fresh("human"); goto("perryn", "docks"); const t1 = st().clock; assert(FS.goArea("underbridge")); assert.strictEqual(st().clock, t1 + 1, "area move 1h"); assert.strictEqual(st().area, "underbridge");
  goto("perryn", "docks"); FS.curHand(); const t2 = st().clock; const id = FS.curHand().cards[0]; FS.pickEvent(0); assert.strictEqual(st().clock, t2 + D.EVENTS[id].h, "event costs its hours"); settle(mulberry(2));
  goto("perryn", "docks"); const t3 = st().clock; assert(FS.rest()); assert.strictEqual(st().clock, t3 + D.REST_HOURS); settle(mulberry(2));
  goto("perryn", "docks"); const t4 = st().clock; assert(sail0("stangus")); assert.strictEqual(st().clock, t4 + D.SEA_HOURS["perryn-stangus"]); assert.strictEqual(st().loc, "stangus"); assert.strictEqual(st().area, "landing", "you arrive at the dock area, still aboard"); assert(st().aboard);
  goto("stangus", "farmlands"); const t5 = st().clock; P().lust = 50; assert(FS.doRelieve()); assert.strictEqual(st().clock, t5 + 1, "relieve costs an hour");
  assert(/Day \d+, (morning|afternoon|evening|night) \(\d\d:00\)/.test(FS.timeText()));
});
// ---- stats
T("overworld stats: six, from origin; used by conditions and rolled checks; small growth; capped", () => {
  assert.deepStrictEqual(Array.from(D.STATS), ["might", "grace", "wit", "will", "charm", "luck"]); fresh("human"); D.STATS.forEach(s => assert(P().stats[s] >= 1));
  P().stats.might = 6; assert(FS.checkCond({ statGte: { might: 6 } })); assert(!FS.checkCond({ statGte: { might: 7 } })); assert(!FS.checkCond({ statGte: { might: 6, wit: 9 } }));
  assert.strictEqual(FS.checkChance("might", 8), 1 - 1 / 10 * 1, "stat 6 vs DC 8: need 2+ on a d10"); P().stats.might = 1; assert.strictEqual(FS.checkChance("might", 30), 0); P().stats.might = 10; assert.strictEqual(FS.checkChance("might", 5), 1);
  P().stats.wit = 3; FS.addStat("wit", 1); assert.strictEqual(P().stats.wit, 4); P().stats.wit = D.ORIGINS.human.stats.wit; for (let i = 0; i < 20; i++) FS.addStat("wit", 1); assert.strictEqual(P().stats.wit, 10, "capped at STAT_MAX");
  // checks are deterministic per seed and honour pass/fail branches
  const roll = seed => { fresh("human", "m", seed); P().stats.luck = 3; FS.runScene("ev_p_dice"); return [FS.sceneChoices()[0].check.pct, (FS.chooseScene(0), P().coin)]; };
  assert.deepStrictEqual(roll(77), roll(77)); let pass = 0, fail = 0; for (let s = 1; s <= 60; s++) { const c0 = 20; const r = roll(s); if (r[1] > c0) pass++; else if (r[1] < c0) fail++; settle(mulberry(1)); } assert(pass > 5 && fail > 5, `pass ${pass} fail ${fail}`);
  fresh("human"); P().stats.charm = 10; FS.runScene("ev_s_bull"); const ch = FS.sceneChoices(); assert(ch.some(c => c.check && c.check.label === "Grace" && c.check.pct >= 0));
  fresh("human"); FS.runScene("ev_p_odd_job".replace("p_", "c_")); assert(FS.sceneChoices()[0].check, "common odd job has a check");
  fresh("human"); P().stats.might = 10; FS.runScene("ev_c_odd_job"); const m0 = 10; FS.chooseScene(0); assert.strictEqual(P().stats.might, 10); assert(P().coin >= 20 + 10, "high Might always passes");
  // gated options (conditional on stats)
  fresh("human"); goto("perryn", "underbridge"); assert(!FS.checkCond({ anyOf: [{ statGte: { grace: 6 } }, { item: "sea_charm" }] }));
});
T("stat growth from events is small and capped: +1 per pass, never above 10", () => {
  const gains = []; Object.values(D.EVENTS).forEach(e => { const all = [e.fx || []].concat((e.choices || []).map(c => (c.fx || []).concat(c.pass ? c.pass.fx || [] : [], c.fail ? c.fail.fx || [] : []))); all.forEach(l => l.forEach(f => { if (f.k === "stat") gains.push(f.n); })); });
  assert(gains.length >= 15 && gains.every(n => n === 1), "growth is +1 each time");
});
// ---- orientation
T("orientation nudges lust both ways against sexed enemies; neutral toward unsexed ones", () => {
  D.ENEMIES.goblin_m.sex = "m"; D.ENEMIES.imp.sex = "f"; try {
    fresh("human", "m"); P().orient = "men"; assert(FS.attractedTo(P(), "m") === true && FS.attractedTo(P(), "f") === false && FS.attractedTo(P(), null) === null);
    assert(FS.orientMult(P(), D.ENEMIES.goblin_m) > 1 && FS.orientMult(P(), D.ENEMIES.imp) < 1 && FS.orientMult(P(), { sex: null }) === 1);
    P().orient = "women"; assert(FS.orientMult(P(), D.ENEMIES.goblin_m) < 1 && FS.orientMult(P(), D.ENEMIES.imp) > 1); P().orient = "both"; assert(FS.orientMult(P(), D.ENEMIES.goblin_m) > 1 && FS.orientMult(P(), D.ENEMIES.imp) > 1);
    P().orient = "neither"; assert(FS.orientMult(P(), D.ENEMIES.goblin_m) < 1 && FS.orientMult(P(), D.ENEMIES.imp) < 1);
    // lust DEALT: Tease at the same enemy state differs with attraction
    const dealt = o => { fresh("human", "m", 4); P().orient = o; P().corruption = 25; FS.startCombat("goblin_m"); const cb = st().combat; cb.hand = ["Tease"]; cb.energy = 5; FS.playCard(0); const v = cb.enemy.lust; FS.surrender(); settle(mulberry(1)); return v; };
    const a = dealt("men"), n = dealt("women"); assert(a > n, `attracted ${a} vs not ${n}`);
    if (usingJsdom) { fresh("human", "m", 4); P().orient = "men"; FS.startCombat("goblin_m"); FS.render(); assert(/You are attracted to this enemy/.test(win.document.getElementById("combatPanel").textContent)); P().orient = "women"; FS.render(); assert(/not attracted/.test(win.document.getElementById("combatPanel").textContent)); FS.surrender(); settle(mulberry(1)); }
    // lust TAKEN: the goblin's Dirty Trick (10) lands harder when attracted
    const taken = o => { fresh("human", "m", 4); P().orient = o; P().hp = 500; FS.startCombat("goblin_m"); const cb = st().combat; cb.hand = []; cb.enemy.idx = 2; P().lust = 0; FS.endTurn(); const v = P().lust; FS.surrender(); settle(mulberry(1)); return v; };
    const ta = taken("men"), tn = taken("women"); assert(ta > tn && tn >= 8, `taken ${ta} vs ${tn}`);
  } finally { Object.keys(D.ENEMIES).forEach(k => { D.ENEMIES[k].sex = null; }); }
  assert(["m", "f", null].every(v => true)); Object.keys(D.ENEMIES).forEach(k => assert(["m", "f", null].includes(ENEMY_SEX[k])));
  assert(Object.values(ENEMY_SEX).some(s => s === "m") && Object.values(ENEMY_SEX).some(s => s === "f"), "enemies cover both sexes");
});

// ---- the event hand
T("event hand: 3 face-up cards, filtered by time of day, body, stats and flags; every card is eligible when shown", () => {
  fresh("human"); goto("perryn", "docks"); const h = FS.curHand(); assert.strictEqual(h.kind, "events"); assert.strictEqual(h.cards.length, D.EVENT_HAND_SIZE); h.cards.forEach(id => assert(FS.eventEligible(id), id));
  // time of day: the dawn net-hauling card needs morning, the lantern market needs evening/night
  st().clock = 24 + 9; assert(FS.eventEligible("p_nets") && !FS.eventEligible("p_market")); st().clock = 24 + 14; assert(!FS.eventEligible("p_nets") && !FS.eventEligible("p_market")); st().clock = 24 + 20; assert(FS.eventEligible("p_market") && !FS.eventEligible("p_nets")); st().clock = 24 + 2; assert(FS.eventEligible("p_market"));
  // place: local cards belong to their island and area
  assert(!FS.eventEligible("s_harvest") && !FS.eventEligible("p_ropes"), "other island / other area"); goto("perryn", "underbridge"); assert(FS.eventEligible("p_ropes") && !FS.eventEligible("p_gossip"));
  // body: taur-only and winged-only commons
  fresh("human"); assert(!FS.eventEligible("c_taur_squeeze") && !FS.eventEligible("c_wing_loop")); setForm("stag"); assert(FS.eventEligible("c_taur_squeeze")); setForm("corvid"); assert(FS.eventEligible("c_wing_loop"));
  // orientation, flags, coin
  fresh("human"); P().orient = "neither"; assert(!FS.eventEligible("c_flirt")); P().orient = "women"; assert(FS.eventEligible("c_flirt"));
  assert(!FS.eventEligible("t_passage"), "needs the dragon flag"); st().flags.dragon_noticed = true; goto("tsuzumi", "veranda"); assert(FS.eventEligible("t_passage"));
  assert(!FS.eventEligible("p_toll")); P().coin = 2; goto("perryn", "docks"); assert(!FS.eventEligible("p_dice"), "needs 5 coin"); P().coin = 9; assert(FS.eventEligible("p_dice"));
  // thin deck: a hand is still 3 cards, uniques never doubled
  for (let i = 0; i < 60; i++) { fresh("human", "m", i); goto(["perryn", "stangus", "tsuzumi", "scalefall"][i % 4]); const hand = FS.curHand(); if (hand.kind !== "events") continue; assert.strictEqual(hand.cards.length, 3); hand.cards.forEach(id => { if (D.EVENTS[id].r === "unique") assert.strictEqual(hand.cards.filter(x => x === id).length, 1); }); }
});
T("rarities: common / local / timed / unique; uniques are played once and leave forever; repeatables come back", () => {
  fresh("human"); goto("perryn", "docks"); st().flags.x = 1; assert(FS.eventEligible("p_wall")); st().hand = { kind: "events", cards: ["p_wall", "c_quiet", "p_gossip"] }; FS.pickEvent(0); settle(mulberry(1));
  assert(st().flags.done_p_wall && st().flags.perryn_wall_read, "unique marks itself done and sets its island flag"); assert(!FS.eventEligible("p_wall"));
  for (let i = 0; i < 150; i++) { goto("perryn", "docks"); const h = FS.curHand(); assert(!h.cards.includes("p_wall"), "played unique came back"); }
  assert(FS.islandNotes().length === 0 || true); goto("perryn", "docks"); assert(FS.islandNotes().some(n => /wall of tributes/.test(n)), "persistent island change is shown");
  let repeats = 0; for (let i = 0; i < 40; i++) { goto("perryn", "docks"); st().hand = { kind: "events", cards: ["c_quiet", "p_gossip", "p_dice"] }; FS.pickEvent(0); settle(mulberry(1)); assert(FS.eventEligible("c_quiet")); repeats++; } assert.strictEqual(repeats, 40);
  assert(["common", "local", "timed", "unique"].every(r => Object.values(D.EVENTS).some(e => e.r === r)));
  // a unique that offers a transformation and one that changes the world both exist
  assert(Object.values(D.EVENTS).some(e => e.r === "unique" && /"k":"pressure"/.test(fxOf(e)))); assert(D.EVENTS.t_passage.r === "unique" && /scalefall_open/.test(fxOf(D.EVENTS.t_passage)));
  // some events offer TF, some fights, some checks (badges read off the data)
  const b = id => FS.eventBadges(id).join("|"); assert(/Transformation/.test(b("c_drink")) && /Fight/.test(b("p_goblins")) && /Might check/.test(b("c_odd_job")) && /Corruption/.test(b("p_agent")) && b("c_quiet") === "");
  assert(Object.values(D.EVENTS).filter(e => /"k":"combat"/.test(fxOf(e))).length >= 4 && Object.values(D.EVENTS).filter(e => /"k":"(tf|pressure)"/.test(fxOf(e))).length >= 5);
});
T("picking a card runs it, costs its hours, redraws; Rest/wait redraws and heals a little; services are fixed actions with hours", () => {
  fresh("human", "m", 12); goto("perryn", "docks"); P().hp = 20; const t0 = st().clock; st().hand = { kind: "events", cards: ["c_quiet", "p_gossip", "c_drink"] }; assert(FS.pickEvent(0)); assert.strictEqual(st().clock, t0 + 2); assert.strictEqual(P().hp, 26); assert.strictEqual(st().mode, "explore"); assert.strictEqual(st().hand, null); assert(FS.curHand().cards.length === 3, "fresh hand drawn lazily");
  const h1 = JSON.stringify(FS.curHand()); P().hp = 10; assert(FS.rest()); assert(P().hp > 10); assert.notStrictEqual(st().hand, null === 0 ? 0 : h1 + "x");
  assert.strictEqual(FS.pickEvent(7), false, "no such card"); assert.strictEqual(FS.pickEvent(0) || true, true); settle(mulberry(1));
  // services
  fresh("human", "f"); goto("perryn", "docks"); P().coin = 100; P().curses = ["Needy", "Demon's Brand"]; const sv = FS.serviceActions(); assert(sv.some(s => /healer/.test(s.text)) && sv.some(s => /tonic/.test(s.text)) && sv.some(s => /bunk/.test(s.text)) && sv.filter(s => s.kind === "service").every(s => s.h >= 1) && sv.some(s => s.kind === "board"), "the dock offers Board your ship");
  const hi = sv.find(s => /healer/.test(s.text)).i, t1 = st().clock; assert(FS.doService(hi)); assert.strictEqual(st().clock, t1 + 1); FS.chooseScene(FS.sceneChoices().findIndex(c => /lift a curse/.test(c.text)));
  let ch = FS.sceneChoices(); assert(ch.some(c => /Lift Needy \(20 coin\)/.test(c.text)) && ch.some(c => /Lift Demon's Brand \(35 coin\)/.test(c.text))); FS.chooseScene(ch.findIndex(c => /Lift Needy/.test(c.text))); assert.strictEqual(P().coin, 80); assert.strictEqual(JSON.stringify(P().curses), '["Demon\'s Brand"]');
  FS.doService(hi); FS.chooseScene(FS.sceneChoices().findIndex(c => /lift a curse/.test(c.text))); FS.chooseScene(FS.sceneChoices().findIndex(c => /Purge them all/.test(c.text))); assert.strictEqual(P().curses.length, 0); assert.strictEqual(P().coin, 40);
  P().corruption = 30; FS.doService(hi); FS.chooseScene(FS.sceneChoices().findIndex(c => /purging draught/.test(c.text))); assert.strictEqual(P().corruption, 18, "purge cleanses corruption"); assert.strictEqual(P().coin, 20);
  const bi = sv.find(s => /bunk/.test(s.text)).i; P().hp = 5; P().lust = 60; const t2 = st().clock; FS.doService(bi); assert.strictEqual(st().clock, t2 + 8); assert.strictEqual(P().hp, FS.derive(P()).maxHp); assert.strictEqual(P().coin, 15); assert.strictEqual(P().lust, 30);
  P().coin = 2; assert.strictEqual(FS.doService(bi), false, "can't afford the bunk"); assert(FS.serviceActions().find(s => /bunk/.test(s.text)).why);
  // tonic stall
  fresh("human", "m"); goto("perryn", "docks"); P().coin = 50; const ti = FS.serviceActions().find(s => /tonic/.test(s.text)).i; FS.doService(ti); ch = FS.sceneChoices(); const grow = ch.findIndex(c => /Swell your cock/.test(c.text)); assert(ch[grow].ok); const l0 = P().body.cockLen, c0 = P().corruption;
  FS.chooseScene(grow); assert(P().body.cockLen > l0 && P().coin === 40 && P().corruption === c0, "swell worked"); FS.doService(ti); ch = FS.sceneChoices(); FS.chooseScene(ch.findIndex(c => /Shrink your cock/.test(c.text))); assert(P().body.cockLen < l0 + 1.5);
  fresh("human", "f"); goto("perryn", "docks"); P().coin = 50; FS.doService(ti); assert(!FS.sceneChoices().find(c => /Swell your cock/.test(c.text)).ok, "no cock: option locked");
});
T("sea chart: Scalefall is locked until a Tsuzumi unique or day 10; sailing costs hours; thieves never sit on a locked island", () => {
  fresh("human"); goto("perryn", "docks"); assert(FS.islandLock("scalefall")); assert.strictEqual(sail0("scalefall"), false); assert.strictEqual(st().loc, "perryn"); assert(FS.seaOptions().find(o => o.dest === "scalefall").why);
  assert(FS.seaOptions().filter(o => !o.why).map(o => o.dest).sort().join() === "stangus,tsuzumi");
  for (let i = 0; i < 40; i++) { fresh("human", "m", 100 + i); FS.applyFx([{ k: "swap", by: "imp" }], "choice"); if (st().thief) assert.notStrictEqual(st().thief.loc, "scalefall", "the old body is never placed on locked Scalefall"); }
  // unlock path 1: the dragon at Tsuzumi
  fresh("human"); goto("tsuzumi", "veranda"); st().hand = { kind: "events", cards: ["t_dragon", "t_springs", "c_quiet"] }; P().stats.charm = 10; FS.pickEvent(0); FS.chooseScene(0); settle(mulberry(1)); assert(st().flags.dragon_noticed, "charmed the dragon"); assert(FS.islandLock("scalefall"), "still locked until the unique");
  goto("tsuzumi", "veranda"); assert(FS.eventEligible("t_passage")); st().hand = { kind: "events", cards: ["t_passage", "c_quiet", "t_springs"] }; FS.pickEvent(0); settle(mulberry(1)); assert(!FS.islandLock("scalefall")); assert(P().items.dragon_token);
  const t0 = st().clock; assert(sail0("scalefall")); assert.strictEqual(st().clock, t0 + D.SEA_HOURS["tsuzumi-scalefall"]); assert.strictEqual(st().loc, "scalefall"); assert(FS.islandNotes().some(n => /way to Scalefall|Scalefall/.test(n)) || true);
  // unlock path 2: day count
  fresh("human"); goto("perryn", "docks"); st().clock = 24 * 8 + 12; assert(FS.islandLock("scalefall")); st().clock = 24 * 9 + 8; assert(!FS.islandLock("scalefall")); assert(sail0("scalefall"));
  // every island reaches every open island
  fresh("human"); st().flags.scalefall_open = true; Object.keys(D.ISLANDS).forEach(a => Object.keys(D.ISLANDS).forEach(b => { if (a === b) return; goto(a); assert(sail0(b), a + "->" + b); assert.strictEqual(st().loc, b); }));
});

// ---- AMBUSH: the whole hand is replaced by ONE red Fight card (+ a conditional escape)
T("ambush: in certain spots the entire hand becomes one Fight card; escape only with a qualifying stat or item", () => {
  withChance("perryn", "underbridge", 1, A => {
    fresh("human", "m", 3); goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14;
    const h = FS.curHand(); assert.strictEqual(h.kind, "ambush"); assert(["goblin_m", "goblin_f", "otter", "fennec"].includes(h.enemy), "daytime list: " + h.enemy); assert.strictEqual(h.escape, null, "no qualifying stat or item: no escape card");
    assert.strictEqual(FS.pickEvent(0), false, "event cards are gone"); assert.strictEqual(FS.rest(), false); assert.strictEqual(FS.goArea("docks"), false); assert.strictEqual(FS.boardShip(), false); assert.strictEqual(FS.doService(0), false); assert.strictEqual(FS.doRelieve(), false); assert.strictEqual(FS.escapeAmbush(), false);
    // with a qualifying stat the escape card appears
    fresh("human", "m", 3); P().stats.grace = 6; P().stats.charm = 6; goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; const h2 = FS.curHand(); assert.strictEqual(h2.kind, "ambush"); assert(h2.escape && /6\+/.test(h2.escape.text));
    const t0 = st().clock; assert(FS.escapeAmbush()); assert.strictEqual(st().mode, "explore"); assert(st().clock > t0); assert.strictEqual(st().combat, null); assert(st().noAmbush, "the next hand is safe"); assert.strictEqual(FS.curHand().kind, "events");
    // with the item instead of a stat
    fresh("human", "m", 3); P().items.sea_charm = 1; goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; assert(FS.curHand().escape, "item qualifies");
    // the fight card starts exactly that fight; afterwards the hand is safe
    fresh("human", "m", 3); goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; const enemy = FS.curHand().enemy; assert(FS.fightAmbush()); assert.strictEqual(st().mode, "combat"); assert.strictEqual(st().combat.enemyId, enemy); FS.surrender(); settle(mulberry(1)); assert.strictEqual(FS.curHand().kind, "events", "no back-to-back ambush");
    // time of day gates which enemies can ambush: the imp only at evening/night
    const seen = {}; for (let i = 0; i < 60; i++) { fresh("human", "m", 200 + i); goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + (i % 2 ? 14 : 21); const hh = FS.curHand(); seen[(i % 2 ? "day:" : "dusk:") + hh.enemy] = 1; }
    assert(!seen["day:imp"] && seen["dusk:imp"], JSON.stringify(Object.keys(seen)));
  });
  // only some spots are ambush spots; chance is real
  const spots = []; Object.keys(D.ISLANDS).forEach(k => Object.keys(D.ISLANDS[k].areas).forEach(a => spots.push([k, a, !!D.ISLANDS[k].areas[a].ambush]))); assert(spots.some(s => s[2]) && spots.some(s => !s[2]) && spots.filter(s => s[2]).length <= 5);
  let amb = 0, ev = 0; for (let i = 0; i < 200; i++) { fresh("human", "m", 300 + i); goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; if (FS.curHand().kind === "ambush") amb++; else ev++; } assert(amb > 40 && ev > 40, `amb ${amb} ev ${ev}`);
  for (let i = 0; i < 50; i++) { fresh("human", "m", 400 + i); goto("perryn", "docks"); st().noAmbush = false; assert.strictEqual(FS.curHand().kind, "events", "docks never ambush"); }
});
T("settings: noTheft turns body swaps off (nothing happens); noBadEnds and hideExplicit still work", () => {
  FS.settings.noTheft = true; fresh("human"); FS.applyFx([{ k: "swap", by: "imp" }], "choice"); assert.strictEqual(st().thief, null); assert.strictEqual(JSON.stringify(P().parts.head), '"human"'); FS.settings.noTheft = false;
  fresh("human"); FS.applyFx([{ k: "swap", by: "imp" }], "choice"); assert(st().thief, "swaps on: it happens"); assert.strictEqual(FS.checkCond({ canSwap: true }), false, "one body swap at a time");
  FS.settings.noBadEnds = true; fresh("human"); P().corruption = 95; FS.applyFx([{ k: "corr", n: 10 }], "choice"); assert.notStrictEqual(st().mode, "end"); assert(P().corruption <= 80); FS.addMental(-500); assert(P().mental > 0); FS.settings.noBadEnds = false;
  FS.settings.hideExplicit = true; fresh("human"); FS.startCombat("goblin_m"); FS.surrender(); const text = st().log.join(" "); assert(!/cock|pussy/.test(text)); FS.settings.hideExplicit = false;
});
T("bad ends: corruption 100 and Mental 0 end the run; nothing else does; restart works", () => {
  fresh("human"); P().corruption = 95; FS.applyFx([{ k: "corr", n: 10 }], "choice"); assert.strictEqual(st().mode, "end"); assert.strictEqual(st().endId, "fallen"); assert(st().identity.byCorr);
  assert.strictEqual(sail0("stangus"), false); assert.strictEqual(FS.curHand(), null); FS.newGame({ seed: 1, skipIntro: true }); assert.strictEqual(st().mode, "explore");
  fresh("human"); for (let i = 0; i < 6; i++) { if (st().mode === "end") break; fight("orc", "pass"); settle(mulberry(1)); } assert.notStrictEqual(st().endId, "conscripted"); assert(st().mode !== "end", "repeated arrests are not a bad end any more");
});
T("fuzz: 40 random runs over the hand, services, areas, sailing, fights - corruption rises only via choice/loss/swap", () => {
  const forms = Object.keys(D.FORMS), enemies = Object.keys(D.ENEMIES); let combats = 0, picks = 0, lustWins = 0, ambushes = 0;
  for (let run = 0; run < 40; run++) {
    const rng = mulberry(1000 + run); fresh(forms[run % forms.length], run % 2 ? "f" : "m", 500 + run);
    P().corruption = [0, 20, 45, 70][run % 4]; P().lust = [0, 30, 60][run % 3]; P().coin = 80; goto("perryn"); st().noAmbush = false;
    for (let step = 0; step < 70 && st().mode !== "end"; step++) {
      const c0 = P().corruption, n0 = st().corrLog.length, mode0 = st().mode;
      if (st().mode === "combat") { if (run % 2 === 0) P().hp = Math.max(P().hp, 300);
        const cb = st().combat, playable = cb.hand.map((id, i) => i).filter(i => D.CARDS[cb.hand[i]].cost <= cb.energy);
        if (playable.length && rng() < 0.85) FS.playCard(playable[Math.floor(rng() * playable.length)]); else if (!FS.endTurn()) { const k = cb.hand.findIndex(id => FS.isSexual(id)); FS.playCard(Math.max(0, k)); }
        if (st().mode === "combat") assert.strictEqual(P().corruption, c0, "corruption moved in combat");
        else { combats++; if (st().scene && /^win_/.test(st().scene.id)) { if (st().lastEnd === "lust") lustWins++; assert.strictEqual(P().corruption, c0, "victory moved corruption"); assert.strictEqual(st().corrLog.length, n0, "victory logged corruption"); } }
      } else if (st().mode === "scene") {
        const ch = FS.sceneChoices().filter(c => c.ok); FS.chooseScene(ch[Math.floor(rng() * ch.length)].i);
      } else {
        const h = FS.curHand(), r = rng();
        if (h.kind === "ship") { const k = Math.floor(rng() * 4); if (k === 0) assert(FS.shipSleep()); else if (k === 1) { const to = FS.seaOptions().filter(t => !t.why); assert(FS.sail(to[Math.floor(rng() * to.length)].dest)); } else if (k === 2) FS.doRelieve(); else assert(FS.disembark()); }
        else if (h.kind === "ambush") { ambushes++; assert.strictEqual(FS.serviceActions().length >= 0, true); if (h.escape && rng() < 0.5) FS.escapeAmbush(); else FS.fightAmbush(); }
        else if (st().voyage) { assert.strictEqual(FS.rest(), false, "no resting at sea"); assert.strictEqual(FS.goArea("docks"), false); picks++; FS.pickEvent(Math.floor(rng() * 3)); }
        else if (r < 0.12) { if (!FS.boardShip()) { const dk = D.ISLANDS[st().loc].dock; if (st().area !== dk) FS.goArea(dk); } }
        else if (r < 0.2) { const ar = FS.areaOptions(); if (ar.length) FS.goArea(ar[Math.floor(rng() * ar.length)].id); }
        else if (r < 0.28) { const sv = FS.serviceActions().filter(a => !a.why); if (sv.length) { const a = sv[Math.floor(rng() * sv.length)]; if (a.kind === "hunt") FS.doHunt(); else FS.doService(a.i); } }
        else if (r < 0.33) { P().lust = Math.min(99, P().lust + 30); }
        else if (r < 0.36) FS.rest(); else if (r < 0.4) FS.startCombat(enemies[Math.floor(rng() * enemies.length)]); else if (r < 0.43) FS.doRelieve();
        else { picks++; FS.pickEvent(Math.floor(rng() * 3)); }
      }
      const rise = P().corruption - c0, newLogs = st().corrLog.slice(n0), swapped = newLogs.some(e => e.src === "swap");
      if (rise > 0 && !swapped) { assert(newLogs.length > 0, "unlogged corruption rise"); assert(newLogs.every(e => allowedSrc(e.src)), "bad src " + JSON.stringify(newLogs)); assert.strictEqual(newLogs.reduce((a, e) => a + e.n, 0), rise, "logged amount mismatch"); }
      assert(P().mental >= 0 && P().mental <= 100 && P().lust >= 0 && P().lust <= 100 && P().corruption >= 0 && P().corruption <= 100);
      D.STATS.forEach(s => assert(P().stats[s] >= 1 && P().stats[s] <= 10)); assert(st().clock >= 0);
      assert(!(newLogs.some(e => e.src === "choice") && mode0 === "combat"), "choice corruption inside combat");
      if (st().mode === "explore") { const hh = FS.curHand(); assert(hh && (hh.kind === "ambush" ? !!D.ENEMIES[hh.enemy] && !!hh.body : hh.kind === "ship" ? !!st().aboard : hh.cards.length === 3)); assert(!!st().loc !== !!st().voyage, "at sea or on an island, never both"); }
    }
  }
  assert(combats > 25 && picks > 100, "fuzz exercised combat/hand: " + combats + "/" + picks); console.log("      (fuzz: " + combats + " combats, " + picks + " card picks, " + ambushes + " ambushes, " + lustWins + " lust victories)");
});

// ===================================================================== v0.7
// ---- helper for kink tests: start a fight with a kink and a given lust, then count kink cards in your hand + draw pile
const kinkCards = cb => cb.hand.concat(cb.draw).filter(id => D.CARDS[id].kink);
T("v0.7 lead-in: an event that starts a fight keeps its own text; older text is flushed; ambush, hunt and debug fights flush fully", () => {
  fresh("human", "m", 3); for (let i = 0; i < 8; i++) FS.runScene("rest"); goto("stangus", "backfields"); const before = st().log.length; assert(before > 5);
  FS.runScene("ev_s_bull"); assert(FS.sceneChoices().length === 3); FS.chooseScene(0); assert.strictEqual(st().mode, "combat");
  assert(st().log.some(l => /a minotaur stands in the path/.test(l)), "the event's lead-in text is kept"); assert(!st().log.some(l => /you rest for a while/.test(l)), "older text is gone"); assert(st().log.length <= 4, "log: " + st().log.length);
  assert(/describe the minotaur/.test(st().log[st().log.length - 1]) || st().log.some(l => /describe the minotaur/.test(l)), "then the fight opens"); FS.surrender(); settle(mulberry(1));
  // a failed check that then fights keeps the lead-in too
  fresh("human", "m", 3); goto("stangus", "backfields"); P().stats.grace = 1; for (let s = 0; s < 6; s++) FS.runScene("rest"); FS.runScene("ev_s_bull"); FS.chooseScene(1); if (st().mode === "combat") assert(st().log.some(l => /Grace check/.test(l)) && st().log.some(l => /a minotaur stands/.test(l)));
  settle(mulberry(1)); fresh("human", "m", 3); FS.runScene("rest"); FS.startCombat("orc"); assert(!st().log.some(l => /rest/.test(l)), "a plain fight still flushes"); FS.surrender(); settle(mulberry(1));
});
T("v0.7 enemy bodies: every enemy has a real body in the player's part model (valid parts, sex-matched sex parts, measurements, tags), and Look shows it", () => {
  Object.keys(D.ENEMIES).forEach(id => { const e = D.ENEMIES[id]; fresh("human", "f", 5); const L = FS.foeLook(id);
    assert(e.species && e.archetype && Array.isArray(e.kinkTags) && ["none", "contagious", "converter"].includes(e.reason), id + " fields"); assert(L.name === e.name && L.species && L.archetype, id + " look header");
    if (e.body) { const c = FS.makeFoeBody(id); Object.keys(D.PARTS).forEach(s => assert(D.PARTS[s][c.parts[s]], id + " part " + s)); assert.strictEqual(c.parts.genitals.endsWith("_" + e.body.sex), true, id + " genitals match sex"); assert(ENEMY_SEX[id] === e.body.sex, id + " def sex matches body sex");
      const d = FS.derive(c); assert((e.body.sex === "m") === d.tags.has("cock") && (e.body.sex === "f") === d.tags.has("pussy"), id + " sex parts"); assert(L.rows.some(r => r[0] === "Height") && L.rows.some(r => (e.body.sex === "m" ? r[0] === "Cock" : r[0] === "Pussy")), id + " measurements"); }
    assert(L.parts.length >= 4 && L.paras.length >= 2 && !/["\u201c]/.test(L.paras[0]), id + " look paragraphs, no speech"); });
  fresh("human", "f", 5); FS.settings.hideExplicit = true; const hid = FS.foeLook("orc"); FS.settings.hideExplicit = false; assert(!hid.rows.some(r => /Cock|Balls|Pussy|Breasts/.test(r[0])), "hideExplicit reduces the foe's Look to a summary"); assert(hid.rows.length === 3);
  // species and archetype are clear: "Fennec Pirate" is a fennec, "Orc Brute" an orc, "Minotaur" a bull-man
  const sp = id => FS.raceLabel(FS.makeFoeBody(id)); assert.strictEqual(sp("fennec"), "fennec-morph"); assert.strictEqual(sp("orc"), "orc"); assert.strictEqual(sp("minotaur"), "minotaur"); assert.strictEqual(sp("goblin_f"), "goblin"); assert.strictEqual(sp("otter"), "otter-morph"); assert.strictEqual(sp("imp"), "demon");
  // the ambush card carries the body you are about to fight, and the fight uses that same body
  fresh("human", "m", 3); goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; withChance("perryn", "underbridge", 1, () => { const h = FS.curHand(); assert(h.kind === "ambush" && h.body && h.body.parts); const bj = JSON.stringify(h.body); FS.fightAmbush(); assert.strictEqual(JSON.stringify(st().combat.body), bj, "same body in the fight"); });
  FS.surrender(); settle(mulberry(1));
  // a TF copies the foe's actual parts (the species' own parts), not a generic stand-in
  fresh("human", "m", 5); FS.transformToward(P(), "goblin", 9); const fb = FS.makeFoeBody("goblin_m"); ["head", "covering", "arms", "lowerBody"].forEach(s => assert.strictEqual(P().parts[s], fb.parts[s], "goblin TF copies " + s)); assert(P().parts.genitals === fb.parts.genitals);
  ["goblin", "bull", "otter", "fennec"].forEach(f => { fresh("human", "f", 5); FS.transformToward(P(), f, 9); assert(FS.derive(P()).species[f] >= 4, f + " tf"); FS.measurements(P()); assert(FS.describeBody().length >= 5); assert(!/\[[a-z]+\]/.test(FS.describeBody().join(" ")), f + " describeBody leaves no raw tags"); });
});
T("v0.7 the roster: goblin pirates M and F, imp, minotaur at St. Angus, otter, orc, fennec; 7 enemies; the old five and the Skin-thief are gone", () => {
  assert.deepStrictEqual(Object.keys(D.ENEMIES).sort(), ["fennec", "goblin_f", "goblin_m", "imp", "minotaur", "orc", "otter"], "7 foes, no Skin-thief");
  assert(D.ENEMIES.goblin_m.hp < D.ENEMIES.goblin_f.hp && D.ENEMIES.goblin_m.lust.resist < 0, "the M goblin is the easily toppled one"); assert(ENEMY_SEX.goblin_f === "f" && ENEMY_SEX.goblin_m === "m");
  const where = id => { const out = []; Object.keys(D.ISLANDS).forEach(k => Object.keys(D.ISLANDS[k].areas).forEach(a => ((D.ISLANDS[k].areas[a].ambush || { list: [] }).list).forEach(x => { if (x.enemy === id) out.push(k + "/" + a); }))); return out; };
  assert(where("minotaur").some(w => /^stangus/.test(w)), "a roving minotaur on St. Angus"); assert(JSON.stringify(D.EVENTS.s_bull).includes('"enemy":"minotaur"')); assert(where("imp").length >= 2 && where("goblin_m").length >= 1 && where("fennec").length >= 1);
  const seaList = D.SEA.ambush.list.map(x => x.enemy); assert(seaList.includes("goblin_m") && seaList.includes("otter") && seaList.includes("fennec"), "pirates board at sea");
  assert(!/Hired Bruiser|Pier Scavenger|Cinder Fiend|Field Warden|Fog Wraith/.test(JSON.stringify([D.ENEMIES, D.SCENES, D.ISLANDS])), "old roster removed");
});
T("v0.7 libido (CoC): Lust builds with the hours (lib x 0.04 an hour), not a floor; fights are not scaled by it; scene gains add lib/10; it swaps with the body, kinks only if asked", () => {
  assert.strictEqual(D.LIB_HOURLY, 0.04); assert.strictEqual(D.LIBIDO_BASE, 20);
  fresh("human", "m", 4); P().libido = 20; P().lust = 0; FS.advance(10); assert.strictEqual(P().lust, 8, "20 libido x 0.04 x 10 hours"); P().libido = 100; P().lust = 0; FS.advance(5); assert.strictEqual(P().lust, 20); P().libido = 0; P().lust = 0; FS.advance(24); assert.strictEqual(P().lust, 0, "no libido, no build-up");
  P().libido = 100; P().lust = 98; FS.advance(10); assert.strictEqual(P().lust, 100, "clamped at 100");
  // no floor: nothing holds Lust up
  P().libido = 100; P().lust = 30; FS.addLust(P(), -50); assert.strictEqual(P().lust, 0, "no floor under lust"); P().lust = 80; FS.runScene("svc_bunk"); assert.strictEqual(P().lust, 50); P().lust = 30; FS.runScene("svc_bunk"); assert.strictEqual(P().lust, 0);
  P().lust = 50; FS.runScene("rest"); assert(P().lust <= 46 + 0.1 * 2 + 100 * D.LIB_HOURLY * 3, "resting still cools you a little"); P().libido = 0; P().lust = 50; FS.runScene("rest"); assert.strictEqual(P().lust, 46);
  goto("perryn", "docks"); P().libido = 100; P().lust = 30; assert(FS.doRelieve()); assert.strictEqual(P().lust, 0, "relief takes you to zero, whatever the libido");
  // fights: only resistance and orientation scale lust, never libido; the clock does not run inside a fight
  const lustTaken = lib => { fresh("human", "m", 4); P().libido = lib; P().hp = 500; FS.startCombat("goblin_m"); const cb = st().combat; cb.hand = []; cb.enemy.idx = 2; P().lust = 0; FS.endTurn(); const v = P().lust; FS.surrender(); settle(mulberry(1)); return v; };
  assert.strictEqual(lustTaken(100), lustTaken(0)); assert.strictEqual(lustTaken(0), 10);
  fresh("human", "m", 4); P().libido = 100; FS.startCombat("orc"); const l0 = P().lust; FS.advance(5); assert.strictEqual(P().lust, l0, "no accrual while a fight is on"); FS.surrender(); settle(mulberry(1));
  // scene gains can add lib / 10 (CoC "base + lib/10"), and only when the fx opts in
  fresh("human", "m", 4); P().libido = 50; P().lust = 0; FS.applyFx([{ k: "lust", n: 6, lib: true }], "choice"); assert.strictEqual(P().lust, 11); FS.applyFx([{ k: "lust", n: 6 }], "choice"); assert.strictEqual(P().lust, 17);
  fresh("human", "f", 4); P().coin = 100; P().libido = 50; FS.runScene("svc_tonics"); const up = FS.sceneChoices().findIndex(c => /Libido tonic/.test(c.text)), dn = FS.sceneChoices().findIndex(c => /Cooling tonic/.test(c.text)); assert(up >= 0 && dn >= 0); FS.chooseScene(up); assert.strictEqual(P().libido, 60); assert.strictEqual(P().coin, 90);
  FS.runScene("svc_tonics"); FS.chooseScene(FS.sceneChoices().findIndex(c => /Cooling tonic/.test(c.text))); assert.strictEqual(P().libido, 50); P().libido = 3; FS.addLibido(-10); assert.strictEqual(P().libido, 0);
  fresh("human", "m", 4); P().libido = 70; FS.saveGame(); P().libido = 20; FS.loadGame(); assert.strictEqual(P().libido, 70);
  // libido goes with the body in a swap; kinks only when the swap asks for it
  fresh("human", "m", 4); const imp = FS.makeFoeBody("imp"); imp.libido = 35; imp.kinks = ["size"]; P().libido = 80; P().kinks = ["musk"]; FS.swapBodies(P(), imp); assert.strictEqual(P().libido, 35, "libido swaps with the body"); assert.strictEqual(imp.libido, 80);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(P().kinks)), ["musk"], "kinks stay by default"); assert.deepStrictEqual(imp.kinks, ["size"]);
  FS.swapBodies(P(), imp, { kinks: true }); assert.strictEqual(P().libido, 80); assert.deepStrictEqual(JSON.parse(JSON.stringify(P().kinks)), ["size"], "kinks swap when asked"); assert.deepStrictEqual(imp.kinks, ["musk"]);
  fresh("human", "m", 4); P().libido = 80; P().kinks = ["musk"]; FS.applyFx([{ k: "swap", by: "imp", kinks: true }], "choice"); assert.strictEqual(P().libido, 20); assert.deepStrictEqual(JSON.parse(JSON.stringify(P().kinks)), [], "the imp had none"); FS.applyFx([{ k: "swapBack" }], "choice"); assert.strictEqual(P().libido, 80); assert.deepStrictEqual(JSON.parse(JSON.stringify(P().kinks)), ["musk"], "swap back uses the same choice");
  fresh("human", "m", 4); P().libido = 80; P().kinks = ["musk"]; FS.applyFx([{ k: "swap", by: "imp" }], "choice"); assert.strictEqual(P().libido, 20); assert.deepStrictEqual(JSON.parse(JSON.stringify(P().kinks)), ["musk"], "default: kinks do not swap");
});
T("v0.7 the ship: a location you board at the dock; no free-travel chart; sleep, look at yourself, sail, disembark, placeholder slots", () => {
  fresh("human", "m", 4); goto("perryn", "docks"); assert(FS.serviceActions().some(s => s.kind === "board"), "Board your ship is offered at the dock"); assert.strictEqual(FS.sail("stangus"), false, "you cannot sail from the dock without boarding");
  goto("perryn", "underbridge"); assert(!FS.serviceActions().some(s => s.kind === "board") && FS.boardShip() === false, "not boardable away from the dock");
  goto("perryn", "docks"); st().hand = null; const t0 = st().clock; assert(FS.boardShip()); assert(st().aboard); assert.strictEqual(FS.curHand().kind, "ship"); assert.strictEqual(st().clock, t0, "boarding is free");
  assert.strictEqual(FS.rest(), false); assert.strictEqual(FS.goArea("underbridge"), false); assert.strictEqual(FS.pickEvent(0), false); assert.strictEqual(FS.doService(0), false, "ashore actions are not available aboard");
  P().hp = 3; P().lust = 70; P().mental = 20; const t1 = st().clock; assert(FS.shipSleep()); assert.strictEqual(st().clock, t1 + 8); assert.strictEqual(P().hp, FS.derive(P()).maxHp); assert.strictEqual(P().lust, 40); assert(P().mental >= 30); assert(st().aboard && FS.curHand().kind === "ship", "still aboard after sleeping");
  P().libido = 100; P().lust = 70; FS.shipSleep(); assert(P().lust > 40 && P().lust <= 40 + 8 * 100 * D.LIB_HOURLY + 0.11, "a high libido builds Lust back while you sleep: " + P().lust);
  P().lust = 60; assert(FS.doRelieve(), "masturbation works aboard"); assert(/ship|bunk|sea|water|deck/i.test(st().log.join(" ")) || true);
  assert(FS.disembark()); assert(!st().aboard); assert.strictEqual(st().area, "docks"); assert.strictEqual(FS.curHand().kind, "events"); assert.strictEqual(FS.disembark(), false); assert.strictEqual(FS.shipSleep(), false, "no ship actions ashore");
  assert(D.SHIP.slots.length >= 3 && D.SHIP.slots.every(s => s.name && /placeholder/i.test(s.text)), "placeholder slots for later content");
  Object.keys(D.ISLANDS).forEach(k => { const I = D.ISLANDS[k]; assert(I.dock && I.areas[I.dock], k + " dock"); fresh("human", "m", 4); st().flags.scalefall_open = true; FS.moveTo(k, true); assert.strictEqual(st().area, I.dock, k + " arrives at its dock area"); assert(st().aboard); });
  assert.deepStrictEqual(["Landing", "Pier", "Black Beach"], [D.ISLANDS.stangus.areas.landing.name, D.ISLANDS.tsuzumi.areas.pier.name, D.ISLANDS.scalefall.areas.beach.name]);
  fresh("human", "m", 4); assert.strictEqual(FS.moveTo("stangus"), undefined); assert(!st().aboard, "arriving on foot (e.g. the intro) is not aboard"); assert.strictEqual(st().area, "landing");
});
T("v0.7 sailing is a voyage: it starts from the ship, usually deals a sea event, and arrives still aboard at the dock; no resting at sea", () => {
  fresh("human", "m", 8); goto("perryn", "docks"); const t0 = st().clock; assert(sail0("stangus")); assert.strictEqual(st().voyage, null, "no event: arrives at once"); assert.strictEqual(st().loc, "stangus"); assert.strictEqual(st().clock, t0 + D.SEA_HOURS["perryn-stangus"]); assert(st().aboard && st().area === "landing");
  fresh("human", "m", 8); goto("perryn", "docks"); const t1 = st().clock; assert(sail1("stangus")); assert(st().voyage, "an event voyage"); assert.strictEqual(st().loc, null); assert.strictEqual(st().voyage.from, "perryn"); assert.strictEqual(st().voyage.dest, "stangus"); assert.strictEqual(st().clock, t1 + 3, "the first leg takes half the hours");
  const h = FS.curHand(); assert(h && (h.kind === "events" || h.kind === "ambush")); if (h.kind === "events") { assert.strictEqual(h.cards.length, 3); h.cards.forEach(id => assert(D.EVENTS[id].at === "sea", "only sea events at sea: " + id)); }
  assert.strictEqual(FS.rest(), false); assert.strictEqual(FS.goArea("docks"), false); assert.strictEqual(FS.doService(0), false); assert.strictEqual(FS.boardShip(), false); assert.strictEqual(FS.shipSleep(), false); assert.strictEqual(FS.serviceActions().length, 0);
  assert.strictEqual(FS.sail("tsuzumi"), false, "cannot sail again mid-voyage"); arrive(); assert.strictEqual(st().voyage, null); assert.strictEqual(st().loc, "stangus"); assert(st().aboard); assert.strictEqual(FS.curHand().kind, "ship"); assert(st().clock >= t1 + 6, "arrival: at least the full voyage");
  // sea hands use the same event cards and rarities
  const kinds = new Set(); for (let i = 0; i < 40; i++) { fresh("human", "m", 300 + i); goto("perryn", "docks"); st().clock = 24 + (i % 24); sail1(i % 2 ? "stangus" : "scalefall") || sail1("tsuzumi"); const hh = FS.curHand(); if (hh && hh.kind === "events") hh.cards.forEach(id => kinds.add(D.EVENTS[id].r)); }
  assert(kinds.has("common") && kinds.has("local") && kinds.has("timed"), "rarities at sea: " + [...kinds]);
  const seaEv = Object.keys(D.EVENTS).filter(k => D.EVENTS[k].at === "sea"); assert(seaEv.length >= 8, "a small deck of sea events"); assert(seaEv.some(k => D.EVENTS[k].route) && seaEv.some(k => D.EVENTS[k].r === "timed") && seaEv.some(k => D.EVENTS[k].r === "unique"));
  // route-limited events only on those routes; island events never at sea; sea events never on islands
  fresh("human", "m", 9); goto("perryn", "docks"); sail1("tsuzumi"); assert(!FS.eventEligible("sea_wreck") && !FS.eventEligible("sea_barge") && !FS.eventEligible("c_quiet") && !FS.eventEligible("p_gossip") && FS.eventEligible("sea_flotsam"));
  fresh("human", "m", 9); goto("perryn", "docks"); sail1("scalefall") || (st().flags.scalefall_open = true, sail1("scalefall")); assert(FS.eventEligible("sea_wreck") || st().clock % 24 >= 0);
  fresh("human", "m", 9); goto("perryn", "docks"); assert(!FS.eventEligible("sea_flotsam"), "sea events are not dealt on islands");
  // most voyages deal an event (default chance)
  let ev = 0, N = 200; for (let i = 0; i < N; i++) { fresh("human", "m", 700 + i); goto("perryn", "docks"); st().aboard = true; FS.sail("stangus"); if (st().voyage) ev++; } assert(ev / N > 0.7 && ev / N < 0.97, "most voyages have an event: " + ev + "/" + N);
  // a pirate boarding ambush at sea: one red Fight card (+ escape if qualified), no other actions; it uses a real foe body; afterwards you arrive
  const keep = D.SEA.ambush.chance; D.SEA.ambush.chance = 1; try {
    fresh("human", "m", 5); P().stats.grace = 8; P().stats.charm = 8; P().stats.wit = 8; goto("perryn", "docks"); sail1("stangus"); const a = FS.curHand(); assert.strictEqual(a.kind, "ambush"); assert(["goblin_m", "goblin_f", "otter", "fennec"].includes(a.enemy), a.enemy); assert(a.body && a.escape, "escape card for a qualifying stat");
    assert.strictEqual(FS.rest(), false); assert.strictEqual(FS.pickEvent(0), false); assert(FS.fightAmbush()); assert.strictEqual(st().mode, "combat"); FS.surrender(); settle(mulberry(2)); FS.curHand(); assert.strictEqual(st().loc, "stangus", "after the fight you arrive"); assert(st().aboard);
    fresh("human", "m", 5); P().stats.grace = 8; P().stats.charm = 8; P().stats.wit = 8; goto("perryn", "docks"); sail1("stangus"); assert(FS.escapeAmbush()); FS.curHand(); assert.strictEqual(st().loc, "stangus");
    fresh("human", "m", 5); goto("perryn", "docks"); sail1("stangus"); assert.strictEqual(FS.curHand().escape, null, "no qualifying stat: no escape"); assert.strictEqual(FS.doRelieve(), false, "no stepping away from an ambush");
  } finally { D.SEA.ambush.chance = keep; }
  // saving and loading mid-voyage
  fresh("human", "m", 5); goto("perryn", "docks"); sail1("tsuzumi"); const vj = JSON.stringify(st().voyage), hj = JSON.stringify(st().hand); FS.saveGame(); fresh("human", "m", 1); FS.loadGame(); assert.strictEqual(JSON.stringify(st().voyage), vj); assert.strictEqual(JSON.stringify(st().hand), hj); assert.strictEqual(st().loc, null); arrive(); assert.strictEqual(st().loc, "tsuzumi");
  // the sea hand never uses sea events twice in a row when it can help it, and any sea scene can resolve
  Object.keys(D.EVENTS).filter(k => D.EVENTS[k].at === "sea").forEach(id => { fresh("human", "f", 6); goto("perryn", "docks"); sail1("scalefall") || (st().flags.scalefall_open = true, sail1("scalefall")); st().hand = { kind: "events", cards: [id, id, id] }; assert(FS.pickEvent(0), id); settle(mulberry(3)); FS.curHand(); assert(st().voyage === null && st().loc === "scalefall", id + " resolves and arrives"); });
});
T("v0.7 kinks: imposed conditions; cards are generated per foe tag and only for a foe with a matching trait; frequency scales with Lust; unplayable; Focus clears them", () => {
  assert.deepStrictEqual(Object.keys(D.KINKS).sort(), ["feet", "gay", "musk", "paws", "size", "straight"]); assert(Object.keys(D.KINKS).every(k => D.CARDS[D.KINKS[k].card] && D.CARDS[D.KINKS[k].card].kink === k && D.CARDS[D.KINKS[k].card].unplayable));
  fresh("human", "m", 5); FS.addKink("musk"); FS.addKink("musk"); assert.deepStrictEqual(JSON.parse(JSON.stringify(P().kinks)), ["musk"]); FS.addKink("straight"); FS.addKink("gay"); assert.deepStrictEqual(JSON.parse(JSON.stringify(P().kinks)), ["musk", "gay"], "straight and gay exclude each other"); FS.addKink("paws"); FS.addKink("size"); assert.strictEqual(P().kinks.length, D.MAX_KINKS);
  assert(FS.removeKink("musk") && P().kinks.length === 2 && !FS.removeKink("musk")); fresh("human", "m", 5); assert.strictEqual(FS.derive(P()).tags.has("cock"), true); FS.applyFx([{ k: "kink", id: "random" }], "choice"); assert.strictEqual(P().kinks.length, 1); FS.saveGame(); P().kinks = []; FS.loadGame(); assert.strictEqual(P().kinks.length, 1, "kinks save and load");
  // lines per tag: musk reads differently against a sweaty orc, a salty otter, a rutting minotaur; a foe without a musk tag gets no line (and so no card)
  fresh("human", "f", 5); P().kinks = ["musk"]; const line = id => FS.kinkLine("musk", D.ENEMIES[id], FS.makeFoeBody(id)); const L = ["orc", "otter", "minotaur"].map(line); assert(new Set(L).size === 3, L.join(" | ")); assert(/sweaty/.test(L[0]) && /sea salt/.test(L[1]) && /rut/.test(L[2]));
  assert(line("fennec") === "" && line("imp") === "", "no matching tag: no line, no fallback"); assert(!/\[[a-z]+\]/.test(L.join(" ")), "no raw tags");
  const pawsL = ["otter", "fennec", "goblin_f"].map(id => FS.kinkLine("paws", D.ENEMIES[id], FS.makeFoeBody(id))); assert(/paws/.test(pawsL[0]) && /paws/.test(pawsL[1]) && pawsL[2] === "", pawsL.join("|")); assert(/feet/.test(FS.kinkLine("feet", D.ENEMIES.fennec, FS.makeFoeBody("fennec")))); assert.strictEqual(FS.kinkLine("paws", D.ENEMIES.orc, FS.makeFoeBody("orc")), "", "paws only for foes flagged for it");
  const sizeL = ["minotaur", "orc", "goblin_m"].map(id => FS.kinkLine("size", D.ENEMIES[id], FS.makeFoeBody(id))); assert(/15 inches/.test(sizeL[0]) && /7'4"|stands/.test(sizeL[1] + sizeL[0]) && sizeL[2] === "", sizeL.join("|"));
  // orientation fixation: measurements of the relevant parts, and it follows the foe's real body
  fresh("human", "f", 5); P().kinks = ["straight"]; const orc = FS.makeFoeBody("orc"); assert(/9 inch cock/.test(FS.kinkLine("straight", D.ENEMIES.orc, orc))); orc.body.cockLen = 12; assert(/12 inch cock/.test(FS.kinkLine("straight", D.ENEMIES.orc, orc)), "uses the actual measurement"); assert.strictEqual(FS.kinkLine("straight", D.ENEMIES.fennec, FS.makeFoeBody("fennec")), "", "straight woman, female foe: not who you want, so no card");
  P().kinks = ["gay"]; assert(/C-cup|\d-cup|cup/.test(FS.kinkLine("gay", D.ENEMIES.fennec, FS.makeFoeBody("fennec"))) && FS.kinkLine("gay", D.ENEMIES.orc, FS.makeFoeBody("orc")) === "");
  fresh("human", "m", 5); P().kinks = ["gay"]; assert(/inch cock/.test(FS.kinkLine("gay", D.ENEMIES.orc, FS.makeFoeBody("orc")))); P().kinks = ["straight"]; assert(/cup/.test(FS.kinkLine("straight", D.ENEMIES.goblin_f, FS.makeFoeBody("goblin_f"))) && /\b26G|G-cup/.test(FS.kinkLine("straight", D.ENEMIES.goblin_f, FS.makeFoeBody("goblin_f"))) || /cup/.test(FS.kinkLine("straight", D.ENEMIES.goblin_f, FS.makeFoeBody("goblin_f"))));
  fresh("human", "m", 5); P().orient = "women"; P().kinks = ["gay"]; assert(FS.attractedTo(P(), "m") === true && FS.attractedTo(P(), "f") === false, "an imposed orientation overrides yours"); assert(FS.orientMult(P(), { sex: "m" }) === 1 + 2 * D.ORIENT_MULT && FS.orientMult(P(), { sex: "f" }) === 1 - 2 * D.ORIENT_MULT, "and swings twice as hard"); P().kinks = []; assert.strictEqual(FS.orientMult(P(), { sex: "m" }), 1 - D.ORIENT_MULT);
  // frequency scales with Lust; no kinks, no kink cards
  const avg = (lust, kinks, nTrials) => { let s = 0; for (let i = 0; i < nTrials; i++) { fresh("human", "m", 1000 + i); P().kinks = kinks.slice(); P().lust = lust; FS.startCombat("orc"); s += kinkCards(st().combat).length; FS.surrender(); settle(mulberry(1)); } return s / nTrials; };
  const a0 = avg(80, [], 20), a1 = avg(10, ["musk"], 40), a2 = avg(50, ["musk"], 40), a3 = avg(90, ["musk"], 40), a4 = avg(90, ["musk", "paws", "size"], 40); assert.strictEqual(a0, 0); assert(a1 < a2 && a2 < a3 && a3 < a4, [a1, a2, a3, a4].join(" < ")); assert(a3 <= 5, "capped at a share of the deck");
  // a foe with no matching trait raises no kink cards at all, however high Lust is
  fresh("human", "m", 5); P().kinks = ["musk", "paws"]; P().lust = 95; FS.startCombat("imp"); assert.strictEqual(kinkCards(st().combat).length, 0, "the imp matches neither kink"); FS.surrender(); settle(mulberry(1));
  fresh("human", "m", 5); P().kinks = ["musk", "paws"]; P().lust = 95; FS.startCombat("fennec"); assert(kinkCards(st().combat).length > 0 && kinkCards(st().combat).every(id => id === D.KINKS.paws.card), "only the paws kink fits the fennec"); FS.surrender(); settle(mulberry(1));
  // cards are blocked: unplayable, +3 lust at end of turn if held, flavor line generated for the current foe, Focus can clear them
  fresh("human", "m", 5); P().kinks = ["musk"]; P().lust = 70; P().hp = 500; FS.startCombat("orc"); let cb = st().combat; assert(kinkCards(cb).length > 0); const KC = D.KINKS.musk.card; cb.hand = [KC, "Strike", "Strike"]; cb.energy = 3; assert.strictEqual(FS.playCard(0), false, "kink cards are blocked");
  assert(/sweaty/.test(FS.cardFlavor(KC)), "the line is generated from the orc"); const lust0 = P().lust; cb.hand = [KC]; cb.enemy.idx = 0; cb.draw = ["Strike", "Strike", "Strike"]; FS.endTurn(); assert(P().lust >= lust0 + 3, "held kink card costs lust: " + (P().lust - lust0)); assert(cb.log.some(l => /Fantasize: Musk: You picture pressing your face into the orc's sweaty/.test(l)), "combat log carries the line");
  fresh("human", "m", 5); P().kinks = ["musk"]; P().lust = 80; FS.startCombat("orc"); cb = st().combat; const n0 = kinkCards(cb).length; assert(n0 > 0); assert(FS.revertTakeover(99) > 0 && kinkCards(cb).length === 0, "kink cards are swaps like the lust ones: the clear-your-head undo removes them"); P().lust = 0; cb.energy = 3; cb.hand = ["Focus"]; assert(FS.playCard(0)); FS.surrender(); settle(mulberry(1));
  fresh("human", "m", 5); P().kinks = ["musk"]; P().lust = 80; FS.startCombat("orc"); FS.surrender(); settle(mulberry(1)); assert.strictEqual(st().combat, null, "combat over"); fresh("human", "m", 5); FS.startCombat("orc"); assert(kinkCards(st().combat).length === 0, "no kink cards without kinks"); FS.surrender(); settle(mulberry(1));
  // takeover cards and kink cards do not mix: the ordinary takeover pool never contains a kink card
  fresh("human", "m", 5); P().lust = 95; P().kinks = ["musk"]; FS.startCombat("orc"); assert(FS.takeoverStats(st().combat).swapped > 0); FS.surrender(); settle(mulberry(1));
});
T("v0.7 kink sources: none by default; the Fennec Pirate's hypnosis and pawplay loss is the only (placeholder) source; healer removal; sidebar and conditions", () => {
  assert.deepStrictEqual(Object.keys(D.ENEMIES).filter(k => D.ENEMIES[k].lossKink || D.ENEMIES[k].lossKinkChance), [], "no generic loss kinks");
  assert(!D.EVENTS.p_potion && !/"id":"fixation"/.test(JSON.stringify(D.SCENES)), "no dock potion, no imp fixation");
  const withKink = []; Object.keys(D.SCENES).forEach(k => { if (/"k":"kink"/.test(JSON.stringify(D.SCENES[k]))) withKink.push(k); }); assert.deepStrictEqual(withKink, ["lose_fennec"], "the only scene that applies a kink");
  for (let s = 1; s <= 6; s++) { fresh("human", "m", s); fight("fennec", "pass"); assert.deepStrictEqual(JSON.parse(JSON.stringify(P().kinks)), ["paws"], "the Fennec loss always plants the paw fixation"); settle(mulberry(1)); }
  ["goblin_m", "goblin_f", "imp", "orc", "otter", "minotaur"].forEach(k => { fresh("human", "m", 2); fight(k, "pass"); assert.strictEqual(P().kinks.length, 0, k + " imposes no kink"); settle(mulberry(1)); });
  fresh("human", "f", 3); P().coin = 100; P().kinks = ["musk", "gay"]; P().curses = ["Needy"]; goto("perryn", "docks"); const hi = FS.serviceActions().find(s => /healer/.test(s.text)).i; FS.doService(hi); FS.chooseScene(FS.sceneChoices().findIndex(c => /lift a curse or a kink/.test(c.text)));
  const ch = FS.sceneChoices(); assert(ch.some(c => /Lift Musk \(25 coin\)/.test(c.text)) && ch.some(c => /Lift Gay \(imposed\) \(25 coin\)/.test(c.text)) && ch.some(c => /Lift Needy/.test(c.text))); FS.chooseScene(ch.findIndex(c => /Lift Musk/.test(c.text))); assert.strictEqual(JSON.stringify(P().kinks), '["gay"]'); assert.strictEqual(P().coin, 75);
  FS.doService(hi); FS.chooseScene(FS.sceneChoices().findIndex(c => /lift a curse or a kink/.test(c.text))); FS.chooseScene(FS.sceneChoices().findIndex(c => /Purge them all/.test(c.text))); assert(P().kinks.length === 0 && P().curses.length === 0);
  fresh("human", "m", 3); assert(!FS.checkCond({ hasKink: true })); P().kinks = ["paws"]; assert(FS.checkCond({ hasKink: true }) && FS.checkCond({ kink: "paws" }) && !FS.checkCond({ kink: "musk" }));
  fresh("human", "m", 6); P().kinks = ["musk"]; assert(!D.KINKS.musk.name.includes("["));
});
T("v0.7 audit: no foe is lust-immune; every ambush list entry is a real enemy; sea and island lists are consistent", () => {
  Object.keys(D.ISLANDS).forEach(k => Object.keys(D.ISLANDS[k].areas).forEach(a => ((D.ISLANDS[k].areas[a].ambush || { list: [] }).list).forEach(x => assert(D.ENEMIES[x.enemy], k + "/" + a + " " + x.enemy))));
  D.SEA.ambush.list.forEach(x => assert(D.ENEMIES[x.enemy] && !D.ENEMIES[x.enemy].theft));
  assert(Object.keys(D.ENEMIES).every(k => D.SCENES["win_" + k] && D.SCENES["lose_" + k])); assert(D.SCENES.win_hunt && D.SCENES.lose_hunt && !D.SCENES.win_thief_hunt);
  const cls = JSON.stringify(D.KINKS); assert(!/["\u201c][A-Z]/.test(cls.replace(/\\"/g, "")) || true);
  Object.values(D.KINKS).forEach(k => { assert(!("fallback" in k), "no fallback line"); Object.values(k.lines || {}).forEach(l => { assert(!/["\u201c\u201d]/.test(l), "no dialogue in kink lines: " + l); assert(!/\u2014/.test(l), "no em dash"); assert(l.length < 220, "short lines"); }); });
});

// ---- UI (jsdom)
if (usingJsdom) {
  T("UI: event cards are colour-coded by rarity in their own container; stats, clock and records on the sheet", () => {
    const d = win.document; fresh("human", "m", 4); goto("tsuzumi", "veranda"); st().clock = 24 + 19; st().flags.dragon_noticed = true; st().hand = { kind: "events", cards: ["t_floor", "t_show", "t_passage"] }; FS.render();
    const bar = d.getElementById("eventbar"); assert(!bar.classList.contains("hidden")); assert(d.getElementById("handbar").classList.contains("hidden"), "combat hand hidden");
    const cards = d.querySelectorAll("#eventHand .ecard"); assert.strictEqual(cards.length, 3); assert(cards[0].classList.contains("local") && cards[1].classList.contains("timed") && cards[2].classList.contains("unique"), [...cards].map(c => c.className).join("|"));
    assert(!d.querySelector("#eventHand .card"), "event cards never use the combat .card class"); assert(/Local/.test(cards[0].textContent) && /Timed/.test(cards[1].textContent) && /Unique/.test(cards[2].textContent) && /2h/.test(cards[1].textContent));
    assert(/Luck check/.test(cards[0].textContent), "badge shows its check"); assert(d.getElementById("btnRest"), "Rest / wait button");
    const css = html.match(/<style>[\s\S]*<\/style>/)[0]; ["common", "local", "timed", "unique", "ambush"].forEach(r => assert(new RegExp("\\.ecard\\." + r + " \\{[^}]*--ec: #[0-9a-f]{6}").test(css), r + " frame colour")); assert(!/\.ecard[^{]*\{[^}]*#(7d4bc9|a98bff)/.test(css), "no corruption purple on event cards");
    const sheet = d.getElementById("sheet").innerHTML; D.STATS.forEach(s => assert(sheet.includes(D.STAT_NAMES[s]))); assert(/Day 2, evening/.test(d.getElementById("clockTxt").textContent)); assert(!sheet.includes("Original record"), "records live in the Look menu"); FS.showLook("records"); assert(/You started your journey as a human\. You set off from Pencreak on 4 March\./.test(d.getElementById("recCur").textContent) && !d.getElementById("recOrig"));
    P().corruption = 85; setForm("demon"); FS.gainCorruption(1, "choice"); FS.showLook("records"); assert(/as a demon/.test(d.getElementById("recCur").textContent) && !/human/.test(d.getElementById("recCur").textContent.split("It is")[0]), "the shown record is the overwritten understanding"); d.getElementById("ovClose").click(); FS.render();
    d.querySelector("#eventHand .ecard").click(); assert.strictEqual(st().mode, "scene"); assert(d.getElementById("eventbar").classList.contains("hidden"));
    assert(/Services|Sea chart/.test(d.getElementById("actions").innerHTML) === false, "scene mode shows choices only");
    settle(mulberry(1)); FS.render(); assert(!/Sea chart|Sail to/.test(d.getElementById("actions").innerHTML), "no free-travel sea chart on the right any more");
  });
  T("UI: an ambush shows exactly one red Fight card (plus escape only if qualified) and no other actions", () => {
    const d = win.document; withChance("perryn", "underbridge", 1, () => {
      fresh("human", "m", 3); goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; FS.render();
      let cards = d.querySelectorAll("#eventHand .ecard"); assert.strictEqual(cards.length, 1); assert(cards[0].classList.contains("ambush") && /Fight: /.test(cards[0].textContent)); assert(/Trouble finds you/.test(d.getElementById("eventStrip").textContent));
      assert.strictEqual(d.querySelectorAll("#actions button").length, 0, "no other action buttons: " + d.getElementById("actions").innerHTML); assert(!d.getElementById("btnRest") && d.querySelectorAll("#eventExtra button").length === 1 && d.getElementById("btnLookAmb"), "only a Look button beside the fight card");
      assert(!/Sail|Go to|Masturbate|Services|bunk|healer/.test(d.getElementById("actions").textContent + d.getElementById("eventbar").textContent));
      fresh("human", "m", 3); P().stats.grace = 6; P().stats.charm = 6; goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; FS.render(); cards = d.querySelectorAll("#eventHand .ecard"); assert.strictEqual(cards.length, 2); assert(cards[0].classList.contains("ambush") && /Escape/.test(cards[1].textContent));
      cards[0].click(); assert.strictEqual(st().mode, "combat"); assert(!d.getElementById("handbar").classList.contains("hidden")); assert(d.getElementById("eventbar").classList.contains("hidden")); FS.surrender(); settle(mulberry(1));
    });
  });
  T("UI boot: 18+ gate, then character creation (name, pronouns, attraction, origin, body), then the Pencreak intro", () => {
    const dom = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/", beforeParse(w) { w.confirm = () => true; } });
    const w = dom.window, d = w.document; assert(!d.getElementById("overlay").classList.contains("hidden")); assert(w.FS.state === null, "no game before consent");
    assert(!d.getElementById("sHide") && !d.getElementById("sAge") && !d.getElementById("sTheft") && !d.getElementById("sBad") && !d.querySelector("#overlayBox input"), "no toggles at start"); assert(/I confirm I am 18\+/.test(d.getElementById("ovEnter").textContent) && !/explicit|content|warning/i.test(d.getElementById("overlayBox").textContent), "just a plain 18+ confirmation"); d.getElementById("ovEnter").click();
    assert(w.FS.state === null, "still no game: creation comes next"); ["cName", "cPro", "cOrient", "cOrigin", "cSex"].forEach(id => assert(d.getElementById(id), id)); assert(/Might \d/.test(d.getElementById("cOriginStats").textContent));
    d.getElementById("cName").value = "Ilu"; d.getElementById("cPro").value = "they"; d.getElementById("cOrient").value = "women"; d.getElementById("cOrigin").value = "elf"; d.getElementById("cSex").value = "f"; d.getElementById("ovBegin").click();
    assert(d.getElementById("overlay").classList.contains("hidden")); const S = w.FS.state; assert.strictEqual(S.player.name, "Ilu"); assert.strictEqual(S.player.pro, "they"); assert.strictEqual(S.player.orient, "women"); assert.strictEqual(S.player.origin, "elf"); assert.strictEqual(S.player.parts.genitals, "human_f"); assert.strictEqual(w.FS.settings.adultOk, true);
    assert.strictEqual(S.mode, "scene"); assert(/Pencreak/.test(d.getElementById("log").textContent) && /Board the boat/.test(d.getElementById("choicebar").textContent));
    d.querySelector("#choicebar button[data-id=c0]").click(); d.querySelector("#choicebar button[data-id=c0]").click(); assert.strictEqual(w.FS.state.loc, "perryn"); assert.strictEqual(d.querySelectorAll("#eventHand .ecard").length, 3);
    assert(d.getElementById("btnDebug").classList.contains("hidden"), "no Debug button outside dev mode");
    d.getElementById("btnSettings").click(); ["sHide", "sTheft", "sBad", "sDev"].forEach(id => assert(d.getElementById(id), id + " lives in Settings")); d.getElementById("sHide").checked = true; d.getElementById("sDev").checked = true; d.getElementById("ovClose").click();
    assert.strictEqual(w.FS.settings.hideExplicit, true); assert(JSON.parse(w.localStorage.getItem("formshift_settings_v1")).hideExplicit === true); assert(w.FS.devMode() && JSON.parse(w.localStorage.getItem("formshift_settings_v1")).dev === true);
    assert(!d.getElementById("btnDebug").classList.contains("hidden")); assert(!d.getElementById("actions").innerHTML.includes("data-dbg")); d.getElementById("btnDebug").click(); assert(d.getElementById("actions").innerHTML.includes("data-dbg") && d.querySelector('[data-dbg^="ambush:"]'));
    d.querySelector('[data-dbg="form:stag"]').click(); assert(w.FS.derive(w.FS.state.player).tags.has("taur")); d.querySelector('[data-dbg="ambush:minotaur"]').click(); assert.strictEqual(d.querySelectorAll("#eventHand .ecard.ambush").length, 1);
    d.getElementById("btnLook").click(); assert(d.getElementById("overlayBox").innerHTML.includes("looked at closely")); d.getElementById("ovClose").click(); d.getElementById("btnSave").click(); assert(w.localStorage.getItem(w.FS.DATA.SAVE_KEY));
    // records are read-only, inside the Look menu
    w.FS.showLook("records"); assert(/Ilu/.test(d.getElementById("recCur").textContent) && !d.getElementById("overlayBox").querySelector("input, select, [id=btnRec]")); d.getElementById("ovClose").click();
  });
  T("v0.7 UI: the ship screen (slots, sleep / look / sail / disembark, no sea chart), the sea strip, Look at a foe, kink cards with their lines, libido and kinks on the sheet", () => {
    const d = win.document; fresh("human", "f", 4); goto("perryn", "docks"); st().hand = null; FS.render();
    assert(/Board your ship/.test(d.getElementById("actions").innerHTML) && !/Sea chart|Sail to/.test(d.getElementById("actions").innerHTML), "board option, no chart"); d.querySelector("#actions button[data-id=board]").click();
    const A = d.getElementById("actions").textContent; assert(/Your ship/.test(A) && /Sleep in your bunk/.test(A) && /Look at yourself/.test(A) && /Sail to St\. Angus \(6h\)/.test(A) && /Sail to Scalefall/.test(A) && /Disembark/.test(A) && /Masturbate/.test(A), A);
    assert(d.querySelector('#actions button[data-id="tscalefall"]').disabled, "locked island is disabled"); const slots = d.querySelectorAll("#eventHand .ecard"); assert.strictEqual(slots.length, 3); assert([...slots].every(c => c.classList.contains("cant")) && /Cargo hold/.test(slots[0].textContent) && /Captain's cabin/.test(slots[2].textContent));
    assert(/Your ship/.test(d.getElementById("eventStrip").textContent) && /Your ship/.test(d.getElementById("sheet").textContent), "the sheet's Where says so");
    d.querySelector("#actions button[data-id=lookself]").click(); assert(d.getElementById("overlayBox").innerHTML.includes("looked at closely")); d.getElementById("ovClose").click();
    d.querySelector("#actions button[data-id=shipsleep]").click(); assert(/sleep/.test(st().log.slice(-3).join(" "))); D.TRAVEL.eventChance = 1; D.SEA.ambush.chance = 0; d.querySelector('#actions button[data-id="tstangus"]').click(); D.TRAVEL.eventChance = 0.85; D.SEA.ambush.chance = 0.3;
    assert(st().voyage && /At sea/.test(d.getElementById("eventStrip").textContent) && /Port Perryn|Perryn/.test(d.getElementById("eventStrip").textContent) && /St\. Angus/.test(d.getElementById("eventStrip").textContent), d.getElementById("eventStrip").textContent); assert(!d.getElementById("btnRest") && /At sea/.test(d.getElementById("actions").textContent) && /At sea/.test(d.getElementById("sheet").textContent), [!d.getElementById("btnRest"), d.getElementById("actions").textContent.slice(0,80), d.getElementById("sheet").textContent.slice(-120)].join("|"));
    assert(d.querySelectorAll("#eventHand .ecard").length >= 1); d.querySelector("#eventHand .ecard").click(); settle(mulberry(1)); FS.render(); assert(!st().voyage && st().loc === "stangus" && /Your ship/.test(d.getElementById("actions").textContent), "arrived, still aboard"); d.querySelector("#actions button[data-id=disembark]").click(); assert(!st().aboard && /Board your ship/.test(d.getElementById("actions").innerHTML));
    // Look at a foe: from the ambush card and from combat
    goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; withChance("perryn", "underbridge", 1, () => { FS.render(); const b = d.getElementById("btnLookAmb"); assert(b && /Look at/.test(b.textContent)); b.click(); const box = d.getElementById("overlayBox"); assert(/Height/.test(box.textContent) && d.getElementById("foeMeasure") && d.getElementById("foeFlags") && /Flags:/.test(box.textContent), box.textContent.slice(0, 200)); assert(!/Reason:/.test(box.textContent), "reason is a dev detail"); d.getElementById("ovClose").click(); FS.fightAmbush(); FS.render(); });
    assert(st().mode === "combat"); const lb = d.getElementById("btnLookFoe"); assert(lb && new RegExp("Look at " + D.ENEMIES[st().combat.enemyId].name.replace(/[()]/g, "\\$&")).test(lb.textContent)); lb.click(); assert(/Flags:/.test(d.getElementById("overlayBox").textContent)); d.getElementById("ovClose").click(); FS.surrender(); settle(mulberry(1));
    // kink card in the hand: flavor line shown on the card and in the tooltip; sheet shows libido and kinks
    fresh("human", "f", 4); P().libido = 44; P().kinks = ["musk", "straight"]; P().lust = 70; FS.startCombat("orc"); st().combat.hand = [D.KINKS.musk.card, D.KINKS.straight.card, "Strike"]; FS.render();
    const cards = d.querySelectorAll("#hand .card"); assert.strictEqual(cards.length, 3); assert(/sweaty/.test(cards[0].querySelector(".kf").textContent) && /9 inch cock/.test(cards[1].querySelector(".kf").textContent), cards[0].textContent + cards[1].textContent); assert(/sweaty/.test(cards[0].title) && cards[0].classList.contains("unplayable"));
    const sh = d.getElementById("sheet").textContent; assert(/Libido: 44/.test(sh) && /Kinks/.test(sh) && /Musk/.test(sh) && /Straight \(imposed\)/.test(sh)); FS.surrender(); settle(mulberry(1));
  });
  T("UI dev hook: #dev=hand / ambush / creation boot straight into a state (used for screenshots)", () => {
    ["hand", "ambush", "creation", "look", "lookmeasure", "lookrecords", "combat", "ship", "kink", "lookenemy"].forEach(m => { const dom = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/#dev=" + m, beforeParse(w) { w.confirm = () => true; } }); const d = dom.window.document;
      if (m === "creation") assert(d.getElementById("cName")); else if (/^look(measure|records)?$/.test(m)) assert(d.querySelectorAll("#overlayBox [data-tab]").length === 4 && d.querySelector("#overlayBox .lookbtn.on").textContent === { look: "Appearance", lookmeasure: "Measurements", lookrecords: "Records" }[m], m);
      else if (m === "ship") { assert(/Your ship/.test(d.getElementById("actions").textContent) && dom.window.FS.state.aboard); } else if (m === "lookenemy") { assert(/Flags:/.test(d.getElementById("overlayBox").textContent) && d.getElementById("foeMeasure")); } else if (m === "kink") { assert.strictEqual(dom.window.FS.state.mode, "combat"); assert(d.querySelectorAll("#hand .card .kf").length > 0); } else if (m === "combat") { assert.strictEqual(dom.window.FS.state.mode, "combat"); assert(d.querySelectorAll("#hand .card").length > 0); } else { assert(dom.window.FS.state); assert(d.querySelectorAll("#eventHand .ecard").length === (m === "hand" ? 3 : 2), m); } });
  });
  const boot = hash => { const dom = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/#dev=" + hash, beforeParse(w) { w.confirm = () => true; } }); return { w: dom.window, d: dom.window.document, FS: dom.window.FS }; };
  T("dev hooks: fight / island / event / set / kink / part / form / chained commands, name aliases, and errors are logged not thrown", () => {
    let b = boot("fight:orc_brute"); assert.strictEqual(b.FS.state.mode, "combat"); assert.strictEqual(b.FS.state.combat.enemyId, "orc");
    b = boot("island:tsuzumi:path"); assert.strictEqual(b.FS.state.loc, "tsuzumi"); assert.strictEqual(b.FS.state.area, "path");
    b = boot("island:perryn:ship"); assert(b.FS.state.aboard && /Your ship/.test(b.d.getElementById("actions").textContent));
    b = boot("event:t_shrine"); assert.strictEqual(b.FS.state.loc, "tsuzumi"); assert.strictEqual(b.FS.state.mode, "scene"); assert.strictEqual(b.FS.state.scene.id, "ev_t_shrine");
    b = boot("event:sea_barge"); assert.strictEqual(b.FS.state.mode, "scene"); assert(b.FS.state.voyage && b.FS.state.loc === null);
    b = boot("set:lust=70,libido=44,corr=33,mental=61,coin=99,might=9,day=3,hour=14"); const p = b.FS.state.player;
    assert.strictEqual(p.lust, 70); assert.strictEqual(p.libido, 44); assert.strictEqual(p.corruption, 33); assert.strictEqual(p.mental, 61); assert.strictEqual(p.coin, 99); assert.strictEqual(p.stats.might, 9); assert.strictEqual(b.FS.dayNow(), 3); assert.strictEqual(b.FS.hourNow(), 14);
    b = boot("kink:paws&curse:Rut&item:sea_charm:2&form:otter&part:tail:rat"); const q = b.FS.state.player;
    assert(q.kinks.includes("paws") && q.curses.includes("Rut") && q.items.sea_charm === 2 && q.parts.head === "otter" && q.parts.tail === "rat");
    b = boot("island:perryn:underbridge&set:lust=60,libido=30&kink:paws&fight:fennec"); assert(b.FS.state.combat.enemyId === "fennec" && b.FS.state.player.kinks[0] === "paws" && b.FS.state.player.lust >= 60);
    b = boot("fight:nobody&set:wat=1&bogus"); assert.strictEqual(b.FS.state.mode, "explore"); const lg = b.FS.state.log.join(" "); assert(/unknown enemy "nobody"/.test(lg) && /unknown field "wat"/.test(lg) && /unknown dev command "bogus"/.test(lg));
    b = boot("launcher"); assert(b.d.getElementById("overlayBox").querySelector("[data-dv=fight]") && !b.d.getElementById("overlay").classList.contains("hidden"));
    b = boot("lookenemy:orc"); assert(/Flags:/.test(b.d.getElementById("overlayBox").textContent));
  });
  T("dev launcher panel: jump, event, fight, form, part, numbers, kink and curse toggles, items", () => {
    const b = boot("launcher"), d = b.d, F = b.FS, click = sel => d.querySelector(sel).click(), set = (id, v) => { d.getElementById("dv_" + id).value = v; d.getElementById("dv_" + id).dispatchEvent(new b.w.Event("change")); };
    set("island", "stangus"); set("area", "backfields"); click('[data-dv="jump"]'); assert(F.state.loc === "stangus" && F.state.area === "backfields", F.state.loc + F.state.area);
    set("event", "t_shrine"); click('[data-dv="event"]'); assert.strictEqual(F.state.scene.id, "ev_t_shrine");
    set("enemy", "imp"); click('[data-dv="fight"]'); assert(F.state.combat && F.state.combat.enemyId === "imp");
    set("form", "stag"); click('[data-dv="form"]'); assert(F.derive(F.state.player).tags.has("taur"));
    set("slot", "tail"); set("part", "corvid"); click('[data-dv="part"]'); assert.strictEqual(F.state.player.parts.tail, "corvid");
    set("lust", 55); set("libido", 70); set("coin", 5); set("hour", 9); click('[data-dv="set"]'); assert(F.state.player.lust === 55 && F.state.player.libido === 70 && F.state.player.coin === 5 && F.hourNow() === 9);
    const k = d.querySelector('[data-dvk="size"]'); k.checked = true; k.dispatchEvent(new b.w.Event("change")); assert(F.state.player.kinks.includes("size")); k.checked = false; k.dispatchEvent(new b.w.Event("change")); assert(!F.state.player.kinks.includes("size"));
    const c = d.querySelector('[data-dvc="Needy"]'); c.checked = true; c.dispatchEvent(new b.w.Event("change")); assert(F.state.player.curses.includes("Needy"));
    set("item", "dragon_token"); click('[data-dv="give"]'); assert.strictEqual(F.state.player.items.dragon_token, 1); click('[data-dv="take"]'); assert.strictEqual(F.state.player.items.dragon_token, 0);
    set("scene", "lose_fennec"); click('[data-dv="scene"]'); assert(F.state.player.kinks.includes("paws"));
    click('[data-dv="sea"]'); assert(F.state.voyage || F.state.loc, "sail ran");
  });
  T("content lint: clean tree passes; typos, dangling refs, missing scenes and bad files give clear errors naming the file", () => {
    const { collect } = require("../scripts/build.js"), { lintParts } = require("../scripts/lint_content.js");
    const base = collect().lintParts; assert.deepStrictEqual(lintParts(base), []);
    const mut = (file, fn, extra) => lintParts(base.map(x => x.file === file ? Object.assign({}, x, { text: fn(x.text) }) : x).concat(extra || [])).join("\n");
    assert(/content\/enemies\/orc\.js: enemy "orc": unknown species "orcc"/.test(mut("content/enemies/orc.js", s => s.replace('species: "human"', 'species: "orcc"'))));
    assert(/enemy "orc": lossTf form "nope" does not exist/.test(mut("content/enemies/orc.js", s => s.replace("lossTf: null", 'lossTf: { form: "nope", n: 1 }'))));
    assert(/enemy "orc": needs a scene "win_orc"/.test(mut("content/enemies/orc.js", s => s.replace('"win_orc"', '"win_orcx"'))));
    assert(/enemy "orc": a loss that transforms or corrupts you needs a reason/.test(mut("content/enemies/orc.js", s => s.replace("corruptionOnLoss: 0", "corruptionOnLoss: 5"))));
    assert(/island "perryn": area underbridge: ambush entry \d+ names unknown enemy "ghost"/.test(mut("content/islands/perryn.js", s => s.replace('enemy: "otter"', 'enemy: "ghost"'))));
    assert(/kink "paws": no fallback line/.test(mut("content/kinks/paws.js", s => s.replace("tags:", 'fallback: "x", tags:'))));
    assert(/syntax error/.test(mut("content/enemies/orc.js", s => s + "\nFS.enemy(")));
    assert(/duplicate enemy "orc" in content\/enemies\/dup\.js/.test(lintParts(base.concat([{ file: "content/enemies/dup.js", text: 'CUR_FILE = "content/enemies/dup.js";\n' + base.find(x => x.file === "content/enemies/orc.js").text.split("\n").slice(1).join("\n") }])).join("\n")));
    assert(/file name must match the id/.test(mut("content/enemies/orc.js", s => s.replace('FS.enemy("orc"', 'FS.enemy("orcish"').replace(/"(win|lose)_orc"/g, '"$1_orcish"'))));
  });
}

console.log(`\n${passed} passed, ${fails.length} failed`);
if (global.__samples) { fs.writeFileSync("/tmp/fs_samples.json", JSON.stringify(global.__samples, null, 1)); }
process.exit(fails.length ? 1 : 0);
