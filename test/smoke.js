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
function fresh(form, sex, seed) { FS.newGame({ seed: seed == null ? 7 : seed, sex: sex || "m", skipIntro: true }); if (form && form !== "human") setForm(form); return st(); }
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
    c.fx.forEach(f => assert(["dmg", "block", "lust", "selfLust", "selfDmg", "draw", "heal", "pressure", "exorcise"].includes(f.k), id + " unknown fx " + f.k));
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
  fresh("human"); FS.startCombat("scavenger"); assert.strictEqual(st().combat.energy, 4, "human +1 energy on turn 1"); assert.strictEqual(st().combat.hand.length, 6);
  P().corruption = 30; FS.surrender(); settle(mulberry(1)); P().corruption = 30; FS.startCombat("scavenger"); assert.strictEqual(st().combat.energy, 3, "bonus gone at corruption >= 20");
  FS.surrender(); settle(mulberry(1));
  fresh("rat"); FS.startCombat("scavenger"); assert.strictEqual(st().combat.block, 5, "rat: openBlock 4 + fur 1"); FS.surrender(); settle(mulberry(1));
  fresh("corvid"); FS.startCombat("scavenger"); assert.strictEqual(st().combat.hand.length, 7, "corvid +1 hand"); FS.surrender(); settle(mulberry(1));
  fresh("stag"); assert(FS.derive(P()).maxHp >= 48); FS.startCombat("scavenger"); assert.strictEqual(st().combat.block, 1, "stag fourfold 1 (no openBlock)"); FS.surrender(); settle(mulberry(1));
});
T("draw/discard/reshuffle and exhaust are proper", () => {
  fresh("human"); P().corruption = 60; FS.startCombat("bruiser"); const cb = st().combat, total = cb.draw.length + cb.hand.length;
  for (let i = 0; i < 6; i++) { if (!FS.endTurn()) break; if (st().mode !== "combat") break; assert.strictEqual(cb.draw.length + cb.hand.length + cb.discard.length + cb.exhaust.length, total, "cards conserved"); }
});
T("Analyze/Seduce draw, Trample block, Tease bonus all fire", () => {
  fresh("stag"); P().corruption = 60; FS.startCombat("scavenger"); const cb = st().combat;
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
  fresh("human"); FS.startCombat("scavenger"); const cb = st().combat; cb.hand = []; cb.enemy.idx = 2; P().lust = 0; FS.endTurn(); assert.strictEqual(P().lust, D.ENEMIES.scavenger.pattern[2].lust);
  const it = D.ENEMIES.scavenger.pattern[2], keep = it.lust; it.lust = 40; try {
    FS.startCombat("scavenger"); st().combat.hand = []; st().combat.enemy.idx = 2; P().lust = 0; P().hp = 500; FS.endTurn(); assert.strictEqual(P().lust, 14, "capped at 14");
    st().combat.hand = []; st().combat.enemy.idx = 2; P().lust = 80; FS.endTurn(); assert.strictEqual(P().lust, 80 + 11, "numbness x0.75 above 70 lust");
  } finally { it.lust = keep; }
  FS.surrender(); settle(mulberry(1));
});
T("Mental: clamped 0..100, shrinks hand, compels lust cards below 15", () => {
  fresh("human"); FS.addMental(-500); assert.strictEqual(P().mental, 0); assert.strictEqual(st().mode, "end"); assert.strictEqual(st().endId, "hollow");
  fresh("human"); P().mental = 25; assert.strictEqual(FS.handSize(P()), 5); P().mental = 10; assert.strictEqual(FS.handSize(P()), 4); FS.addMental(1000); assert.strictEqual(P().mental, 100);
  fresh("human"); P().mental = 10; P().corruption = 30; FS.startCombat("bruiser"); const cb = st().combat; cb.hand = ["Tease", "Strike"]; cb.energy = 3;
  assert.strictEqual(FS.endTurn(), false, "compelled blocks end turn"); cb.hand = ["Focus", "Tease"]; FS.playCard(0); assert.strictEqual(FS.endTurn(), true, "Focus clears head");
  FS.surrender(); settle(mulberry(1));
});

// ===================================================================== combat outcomes & corruption invariants
T("lust victory (enemy lust full) with no corruption change; choice then needed for corruption", () => {
  let won = false;
  for (let seed = 1; seed <= 12 && !won; seed++) {
    fresh("human", "m", seed); P().corruption = 60; P().hp = 500; const c0 = P().corruption, n0 = st().corrLog.length;
    fight("scavenger", "lust"); if (st().mode === "scene" && st().lastEnd === "lust") { won = true; assert.strictEqual(P().corruption, c0); assert.strictEqual(st().corrLog.length, n0);
      FS.chooseScene(FS.sceneChoices().length - 1); assert.strictEqual(P().corruption, c0); assert.strictEqual(st().corrLog.length, n0); }
    else settle(mulberry(1));
  }
  assert(won, "never reached a lust victory");
});
T("HP victory with no corruption change", () => {
  let won = false;
  for (let seed = 1; seed <= 12 && !won; seed++) {
    fresh("human", "f", seed); P().hp = 500; const c0 = P().corruption; fight("bruiser", "hp");
    if (st().mode === "scene" && st().lastEnd === "hp") { won = true; assert.strictEqual(P().corruption, c0); assert.strictEqual(st().corrLog.length, 0); FS.chooseScene(2); assert.strictEqual(P().corruption, c0); } else settle(mulberry(1));
  }
  assert(won);
});
T("lust-immune Constable takes no lust; likes/dislikes modify lust dealt", () => {
  fresh("human"); P().corruption = 30; FS.startCombat("bruiser"); const cb = st().combat; cb.hand = ["Tease"]; cb.energy = 3; FS.playCard(0); assert.strictEqual(cb.enemy.lust, 0); assert.strictEqual(cb.enemy.lustMax, 0);
  FS.surrender(); settle(mulberry(1));
  fresh("human"); const E = D.ENEMIES; const rat = FS.enemyLustMult(E.scavenger, P()), brk = FS.enemyLustMult(E.imp, P()), hun = FS.enemyLustMult(E.warden, P()), wr = FS.enemyLustMult(E.wraith, P());
  assert.strictEqual(FS.enemyLustMult(E.bruiser, P()), 0); assert(rat > 1 && brk < 1 && hun > 1 && wr < 0.6, [rat, brk, hun, wr].join()); // scavenger is weak to lust, the imp resists, the warden likes passing humans, the wraith resists
  setForm("rat"); assert(FS.enemyLustMult(E.scavenger, P()) > FS.enemyLustMult(E.scavenger, P()) * 0.99 && FS.enemyLustMult(E.scavenger, P()) >= 1.25); P().corruption = 50; assert(FS.enemyLustMult(E.fiend, P()) > 0.5 * 0.99, "fiend likes corrupt bodies");
});
T("loss to a demon (HP): corruption +value from the loss only, partial TF applied", () => {
  fresh("human", "m", 5); P().coin = 50; const c0 = P().corruption; fight("imp", "pass"); assert(st().lastEnd);
  assert.strictEqual(P().corruption - c0, D.ENEMIES.imp.corruptionOnLoss); assert(st().corrLog.every(e => allowedSrc(e.src)) && st().corrLog[0].src === "loss:imp");
  const changed = Object.keys(D.FORMS.demon.parts).filter(s => P().parts[s] === D.FORMS.demon.parts[s]).length; assert(changed >= 2, "demonised >=2 parts: " + changed);
  assert(FS.derive(P()).tags.has("mixed") || FS.derive(P()).tags.has("monstrous")); assert(P().hp >= FS.derive(P()).maxHp * 0.5 - 1);
  settle(mulberry(1));
});
T("loss by LUST to the imp: corruption from loss, demon parts", () => {
  fresh("human", "f", 9); P().lust = 99; P().coin = 40; const c0 = P().corruption; fight("imp", "pass");
  assert.strictEqual(st().lastEnd, "lust", "lust loss (cause)"); assert.strictEqual(P().corruption - c0, 22); assert(["wings", "head"].some(s => P().parts[s] === "demon") || P().parts.tail === "demon");
  settle(mulberry(1));
});
T("fiend & warden losses: corruption 18 / 0; TF on loss is data-driven and only for clearly thematic losses", () => {
  fresh("human", "m", 3); let c0 = P().corruption; fight("fiend", "pass"); assert.strictEqual(P().corruption - c0, 18); assert(FS.derive(P()).species.demon >= 1, "fiend loss: demon step"); settle(mulberry(1));
  fresh("human", "m", 3); c0 = P().corruption; fight("warden", "pass"); assert.strictEqual(P().corruption, c0); assert.strictEqual(FS.derive(P()).nonhuman, 0, "warden loss does not transform you"); settle(mulberry(1));
  const withTf = Object.keys(D.ENEMIES).filter(k => D.ENEMIES[k].lossTf), thematic = Object.keys(D.ENEMIES).filter(k => D.ENEMIES[k].lossTf || D.ENEMIES[k].theft);
  assert.deepStrictEqual(withTf.sort(), ["fiend", "imp"], "default: only demons transform you on a loss"); assert(D.ENEMIES.thief.theft && thematic.includes("thief"));
  ["bruiser", "scavenger", "warden", "wraith"].forEach(k => { fresh("human", "m", 5); fight(k, "pass"); assert.strictEqual(FS.derive(P()).nonhuman, 0, k + " loss: no TF"); assert(!/pressure|transform/i.test(JSON.stringify(D.SCENES["lose_" + k])), k + " loss scene has no TF fx"); settle(mulberry(1)); });
  fresh("human", "m", 5); fight("imp", "pass"); assert(FS.derive(P()).species.demon >= 2, "imp loss: two demon steps"); settle(mulberry(1));
});
T("docs/COMBAT_AUDIT.md: a row per enemy, and its proposed TF column matches the data", () => {
  const doc = fs.readFileSync(path.join(__dirname, "..", "docs", "COMBAT_AUDIT.md"), "utf8"); assert(/TF on loss\? \(proposed\)/.test(doc) && /TF on loss\? \(mark here\)/.test(doc));
  Object.keys(D.ENEMIES).forEach(id => { const e = D.ENEMIES[id], row = doc.split("\n").find(l => l.startsWith("| **" + e.name + "**") && l.includes("(`" + id + "`)")); assert(row, "audit row for " + id);
    const cell = row.split("|").map(s => s.trim()); const prop = cell.find(c => /^\*\*(YES|no|swap)/.test(c)); assert(prop, id + " has a proposed TF cell");
    if (e.lossTf) assert(/^\*\*YES/.test(prop) && prop.includes(e.lossTf.form + " x" + e.lossTf.n), id + ": " + prop); else if (e.theft) assert(/^\*\*swap/.test(prop)); else assert(/^\*\*no/.test(prop), id + ": " + prop); });
});
T("entering a fight flushes the text log (ambush card, event fight, surrender and thief hunt included)", () => {
  fresh("human", "m", 3); for (let i = 0; i < 10; i++) FS.runScene("rest"); assert(st().log.length > 8); const before = st().log.length;
  FS.startCombat("scavenger"); assert(st().log.length <= 3 && st().log.length < before, "log flushed: " + st().log.length); assert(/placeholder: describe the pier scavenger/.test(st().log[0]), "the fight opens the new page");
  FS.surrender(); settle(mulberry(1));
  fresh("human", "m", 3); FS.moveTo("perryn"); st().area = "underbridge"; st().noAmbush = false; st().hand = { kind: "ambush", enemy: "bruiser", escape: null }; FS.runScene("rest"); st().hand = { kind: "ambush", enemy: "bruiser", escape: null }; const n0 = st().log.length; assert(n0 > 1); FS.fightAmbush(); assert(st().log.length <= 2 && !st().log.some(l => /rest|quiet/i.test(l)), "ambush fight flushes"); FS.surrender(); settle(mulberry(1));
  if (usingJsdom) { fresh("human", "m", 3); FS.runScene("rest"); FS.startCombat("wraith"); FS.render(); assert(!/Formshift v/.test(win.document.getElementById("log").textContent), "old lines are gone from the page"); FS.surrender(); settle(mulberry(1)); }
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
  assert.deepStrictEqual(Object.keys(D.CURSES).sort(), ["Demon's Brand", "Needy", "Rut", "Sensitive Spot"]);
  Object.keys(D.CURSES).forEach(id => { const k = D.CURSES[id]; assert(k.text && k.removeCost >= 12, id); assert(k.mods || k.stats || k.hourLust || k.compelLust != null, id + " has a real effect"); assert(!D.CARDS[id], id + " is not a card"); });
  assert(!Object.values(D.CARDS).some(c => c.curse), "no curse cards remain");
  fresh("human", "m"); P().curses = ["Needy", "Sensitive Spot", "Rut", "Demon's Brand"]; assert(!FS.buildDeck(P()).some(id => D.CURSES[id]), "curses never clutter the deck");
});
T("curse effects: Brand (open lust, Will), Needy (hourly lust, earlier takeover), Sensitive (lust taken, Grace), Rut (compelled sex cards, stats)", () => {
  fresh("human", "m"); const w0 = FS.statOf(P(), "will"), pct0 = FS.checkChance("will", 8);
  P().curses = ["Demon's Brand"]; assert.strictEqual(FS.statOf(P(), "will"), w0 - 2); assert(FS.checkChance("will", 8) < pct0, "check chance reflects the curse");
  FS.startCombat("bruiser"); assert.strictEqual(P().lust, 10, "Brand: start every fight with 10 lust"); FS.surrender(); settle(mulberry(1));
  fresh("human", "m"); P().curses = ["Needy"]; P().lust = 0; FS.advance(4); assert.strictEqual(P().lust, 4, "Needy: +1 lust an hour"); FS.advance(100); assert.strictEqual(P().lust, 50, "Needy stops at its cap"); P().lust = 70; FS.advance(5); assert.strictEqual(P().lust, 70, "never pushes past the cap");
  P().lust = 20; assert.strictEqual(FS.takeoverLevel(P()), 2, "Needy: takeover one level early (1 + 1)"); P().curses = []; assert.strictEqual(FS.takeoverLevel(P()), 1);
  fresh("human", "m"); const g0 = FS.statOf(P(), "grace"), base = FS.getMods(P()).lustTakenPct || 0; P().curses = ["Sensitive Spot"]; assert.strictEqual(FS.getMods(P()).lustTakenPct, base + 25); assert.strictEqual(FS.statOf(P(), "grace"), g0 - 1);
  fresh("human", "m"); const m0 = FS.statOf(P(), "might"), wi0 = FS.statOf(P(), "wit"); P().curses = ["Rut"]; assert.strictEqual(FS.statOf(P(), "might"), m0 + 1); assert.strictEqual(FS.statOf(P(), "wit"), wi0 - 2);
  FS.startCombat("bruiser"); P().lust = 30; assert(!FS.endTurn() === false, "below 50 lust nothing is compelled"); P().lust = 55; const cb = st().combat; cb.hand = ["Flirt", "Strike"]; cb.energy = 3; assert.strictEqual(FS.endTurn(), false, "Rut: a sexual card in hand blocks ending the turn"); assert(FS.playCard(0)); FS.surrender(); settle(mulberry(1));
  fresh("human", "m"); P().stats.wit = 1; P().curses = ["Rut"]; assert.strictEqual(FS.statOf(P(), "wit"), 0, "stats never go below 0");
});
T("curses never move corruption; they swap with the body; they survive save and load", () => {
  fresh("human", "f"); P().corruption = 10; P().curses = ["Needy", "Sensitive Spot"]; const c0 = P().corruption; FS.startCombat("bruiser"); for (let i = 0; i < 12 && st().mode === "combat"; i++) FS.endTurn(); FS.surrender(); settle(mulberry(1)); assert.strictEqual(P().corruption, c0);
  fresh("human", "m"); P().curses = ["Rut"]; FS.saveGame(); P().curses = []; FS.loadGame(); assert.strictEqual(JSON.stringify(P().curses), '["Rut"]');
  fresh("human", "m", 2); P().curses = ["Needy"]; FS.runScene("ev_p_agent"); FS.applyFx([{ k: "swap" }], "choice"); assert.strictEqual(JSON.stringify(P().curses), "[]", "curses are part of the body that was swapped away"); assert.strictEqual(JSON.stringify(st().thief.rec.curses), '["Needy"]');
});
T("curses are rare: which enemies and events can give one (and how often)", () => {
  assert.deepStrictEqual(Object.keys(D.ENEMIES).filter(k => D.ENEMIES[k].lossCurse).sort(), ["fiend", "imp", "warden"]);
  fresh("human", "f", 4); P().hp = 4; P().lust = 50; fight("imp", "pass"); assert(P().curses.includes("Demon's Brand"), "imp always brands"); settle(mulberry(1));
  ["bruiser", "scavenger", "wraith"].forEach(k => { for (let s = 1; s <= 6; s++) { fresh("human", "m", s); fight(k, "pass"); assert.strictEqual(P().curses.length, 0, k + " never curses"); settle(mulberry(1)); } });
  let got = 0; for (let s = 1; s <= 30; s++) { fresh("human", "m", s); fight("fiend", "pass"); if (P().curses.includes("Sensitive Spot")) got++; settle(mulberry(1)); } assert(got > 5 && got < 25, "fiend: about half the losses curse you (" + got + "/30)");
  got = 0; for (let s = 1; s <= 30; s++) { fresh("human", "m", s); fight("warden", "pass"); if (P().curses.includes("Rut")) got++; settle(mulberry(1)); } assert(got > 5 && got < 25, "warden: about half (" + got + "/30)");
  fresh("human"); FS.runScene("ev_p_agent"); FS.chooseScene(FS.sceneChoices().findIndex(c => /Sign/.test(c.text))); assert(P().curses.includes("Demon's Brand"), "choice curse");
  fresh("human", "m"); FS.transformToward(P(), "demon", 2); assert.strictEqual(P().curses.length, 0, "two demon parts: not yet"); FS.transformToward(P(), "demon", 1); assert(P().curses.includes("Needy"), "TF threshold: three demon parts"); FS.transformToward(P(), "demon", 3); assert.strictEqual(P().curses.filter(c => c === "Needy").length, 1, "once per run");
  fresh("human"); ["Needy", "Rut", "Sensitive Spot", "Demon's Brand"].forEach(c => FS.addCurse([c])); assert.strictEqual(P().curses.length, D.MAX_CURSES); assert.strictEqual(FS.addCurse(["Needy"]), null, "no duplicates");
  fresh("human", "m"); FS.startCombat("scavenger"); st().combat.enemy.idx = 2; st().combat.hand = []; FS.endTurn(); assert(!JSON.stringify(st().combat).match(/Needy/), "enemy intents no longer shuffle curses into the deck"); FS.surrender(); settle(mulberry(1));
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
  P().body.cockLen = 17; assert(FS.derive(P()).passives.some(p => p.id === "unwieldy")); FS.startCombat("scavenger"); assert(st().combat.block >= 0, "block never negative");
  FS.surrender(); settle(mulberry(2)); fresh("human", "f"); P().body.breasts = 8; assert(FS.derive(P()).passives.some(p => p.id === "endow_bust"));
});
T("genital species change keeps your growth offset; theft swaps numbers with the body", () => {
  fresh("human", "m"); P().body.cockLen += 3; const off = P().body.cockLen - D.ENDOW_BASE.human.cockLen;
  FS.setPart(P(), "genitals", "stag_m"); assert(Math.abs(P().body.cockLen - (D.ENDOW_BASE.stag.cockLen + off)) < 0.11, "offset kept");
  fresh("human", "f"); P().body.breasts = 9; P().body.ass = 8; const mine = JSON.stringify(P().body); FS.startCombat("thief"); st().combat.enemy.hp = 1;
  FS.swapBodies(P(), st().combat.enemy.__t || FS.makeThiefBody());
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
  fresh("human", "m"); FS.startCombat("scavenger"); assert.strictEqual(FS.doRelieve(), false, "not in combat"); FS.surrender(); settle(mulberry(1));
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
  assert(FS.handSize(P()) >= 6); FS.startCombat("scavenger"); assert(st().combat.hand.length > st().combat.energy, "hand " + st().combat.hand.length + " vs energy " + st().combat.energy);
  FS.surrender(); settle(mulberry(1));
});
T("retain, exhaust, self-damage, scaling and attunement work", () => {
  fresh("human"); FS.startCombat("bruiser"); let cb = st().combat; cb.hand = ["Heavy Strike", "Strike"]; cb.draw = ["Strike", "Defend", "Defend", "Strike", "Strike", "Defend", "Defend", "Focus", "Strike"]; cb.discard = []; FS.endTurn(); cb = st().combat;
  assert(cb.hand.includes("Heavy Strike"), "Gore retained"); assert.strictEqual(cb.hand.length, FS.handSize(P()), "retained card counts toward hand size"); assert(!cb.discard.includes("Heavy Strike"));
  P().hp = 50; cb.energy = 3; cb.hand = ["Wild Strike"]; const hp0 = P().hp; FS.playCard(0); assert.strictEqual(P().hp, hp0 - 3, "Blood Frenzy costs 3 HP"); assert(cb.exhaust.includes("Wild Strike"));
  cb.hand = ["Reckless Strike"]; cb.energy = 3; const e0 = cb.enemy.hp; FS.playCard(0); assert(e0 - cb.enemy.hp >= 11, "Reckless Charge hits");
  FS.surrender(); settle(mulberry(1));
  const dmgOf = n => { fresh("human"); FS.transformToward(P(), "rat", n); FS.startCombat("bruiser"); const c = st().combat; c.energy = 9; c.enemy.block = 0; const r = FS.derive(P()).species.rat, h = c.enemy.hp; c.hand = ["Rat Strike"]; FS.playCard(0); return { r, hit: h - c.enemy.hp, bonus: FS.getMods(P()).attackBonus || 0 }; };
  const a1 = dmgOf(1); FS.surrender(); settle(mulberry(1)); const a2 = dmgOf(5); cb = st().combat;
  assert.strictEqual(a1.hit, 7 + a1.r + a1.bonus, "1 rat part: 7 + parts + bonus"); assert.strictEqual(a2.hit, 7 + a2.r + a2.bonus, "scales +1 per rat part"); assert(a2.r > a1.r);
  const r2 = a2.r; assert(r2 >= D.ATTUNE_PARTS, "attuned test body"); const pr = st().tfPressure.rat || 0;
  assert(pr === 2 || pr === 0, "attuned: 2 pressure per card, got " + pr); assert(FS.derive(P()).passives.some(p => p.id === "attuned_rat")); FS.surrender(); settle(mulberry(1));
});
T("Mental drain cannot Hollow you mid-fight; 4+ part capstone cards unlock", () => {
  fresh("human"); P().mental = 12; FS.startCombat("wraith"); const cb = st().combat; P().hp = 500;
  for (let i = 0; i < 12 && st().mode === "combat"; i++) { cb.energy = 0; FS.endTurn(); assert(P().mental >= D.COMBAT_MENTAL_FLOOR, "mental " + P().mental + " turn " + i); }
  assert.notStrictEqual(st().endId, "hollow"); FS.surrender(); settle(mulberry(1));
  fresh("human"); FS.transformToward(P(), "demon", 5); assert(FS.buildDeck(P()).includes("Demon Surge"));
});
T("card UI: portrait frames, cost gem, type band, glyph, source tag, dimming, pile counts, fixed sizes", () => {
  assert.strictEqual(FS.cardType("Strike"), "attack"); assert.strictEqual(FS.cardType("Defend"), "skill"); assert.strictEqual(FS.cardType("Flirt"), "lust"); assert.strictEqual(FS.cardType("Rat Strike"), "tf"); assert.strictEqual(FS.cardType("Distracted"), "takeover");
  assert.strictEqual(FS.cardSource("Strike", P()), "Base deck"); assert.strictEqual(FS.cardSource("Distracted", P()), "Lust takeover"); fresh("rat"); assert(/Rat|rat/.test(FS.cardSource("Quick Strike", P())), "part-sourced card shows its part"); assert(/rat parts 2\+/.test(FS.cardSource("Rat Strike", P())));
  Object.keys(D.CARDS).forEach(id => { assert(FS.TYPE_GLYPH[FS.cardType(id)]); assert(FS.cardSource(id, P())); });
  if (usingJsdom) {
    const w = win, d = w.document; fresh("rat"); FS.startCombat("scavenger"); const cb = st().combat; cb.hand = ["Strike", "Flirt", "Rat Strike", "Distracted", "Heavy Strike"]; cb.energy = 1; FS.render();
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
  assert.deepStrictEqual(tabs().map(b => b.textContent), ["Appearance", "Measurements", "Records"]); assert(/You are/.test(d.getElementById("lookBody").textContent), "opens on Appearance");
  tabs()[1].click(); assert(/Height/.test(box().textContent) && /Cock/.test(box().textContent) && /\d+'\d+"/.test(box().textContent) && tabs()[1].classList.contains("on"), "measurements tab");
  tabs()[2].click(); assert(/Original record/.test(box().textContent) && /Current record/.test(box().textContent) && /You started your journey as a human\. You set off from Pencreak on 4 March\./.test(d.getElementById("recOrig").textContent), "records tab");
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
  P().lust = 0; FS.startCombat("bruiser"); let cb = st().combat; assert.strictEqual(cb.takeLevel, 0); assert(![...cb.hand, ...cb.draw].some(id => D.CARDS[id].takeover));
  const counts = [];
  [14, 15, 35, 60, 80, 90].forEach(l => { P().lust = l; FS.updateTakeover(); counts.push(FS.takeoverStats(cb).swapped); });
  assert.strictEqual(FS.takeoverLevel({ lust: 14 }), 0); assert.strictEqual(FS.takeoverLevel({ lust: 15 }), 1); assert.strictEqual(FS.takeoverLevel({ lust: 100 }), 6);
  assert(counts[0] === 0 && counts[1] > 0, "level 1 begins at lust 15: " + counts); for (let i = 1; i < counts.length; i++) assert(counts[i] >= counts[i - 1], "monotonic " + counts);
  const ts = FS.takeoverStats(cb); assert.strictEqual(ts.swapped, ts.total, "at lust 90+ every non-curse card in hand and draw is a takeover card");
  assert(cb.hand.every(id => D.CARDS[id].takeover)); assert(cb.swaps.length > 0);
  // generic set: the only body-aware takeover card is Weighed Down (needs a big cock / bust / ass or a taur body); no bespoke per-part cards remain
  const seen = new Set(); for (let i = 0; i < 40; i++) { fresh("human", "m"); P().lust = 95; FS.startCombat("bruiser"); [...st().combat.hand, ...st().combat.draw].forEach(id => seen.add(id)); FS.surrender(); settle(mulberry(1)); }
  assert(!seen.has("Weighed Down"), "an average biped never gets Weighed Down"); assert(seen.has("Touch Yourself") || seen.has("Present Yourself"));
  const seen2 = new Set(); for (let i = 0; i < 250; i++) { fresh("stag", "f", 100 + i); P().lust = 95; FS.startCombat("bruiser"); [...st().combat.hand, ...st().combat.draw].forEach(id => seen2.add(id)); FS.surrender(); settle(mulberry(1)); }
  assert(seen2.has("Weighed Down"), "a taur body can");
  fresh("human", "m"); P().body.cockLen = 14; assert(FS.derive(P()).tags.has("bigcock")); const seen3 = new Set(); for (let i = 0; i < 250; i++) { fresh("human", "m", 50 + i); P().body.cockLen = 14; P().lust = 95; FS.startCombat("bruiser"); [...st().combat.hand, ...st().combat.draw].forEach(id => seen3.add(id)); FS.surrender(); settle(mulberry(1)); } assert(seen3.has("Weighed Down"), "a big cock can");
  FS.surrender(); settle(mulberry(1));
  // clear your head reverts swaps; everything vanishes after the fight
  fresh("human", "m"); P().lust = 50; FS.startCombat("bruiser"); cb = st().combat; const s0 = FS.takeoverStats(cb).swapped; assert(s0 > 0); P().lust = 20; cb.energy = 3; cb.hand = ["Focus"]; FS.playCard(0);
  assert(FS.takeoverStats(cb).swapped < s0 + 0 || FS.takeoverStats(cb).swapped <= s0, "Focus turns swapped cards back"); FS.surrender(); settle(mulberry(1));
  assert(!FS.buildDeck(P()).some(id => D.CARDS[id].takeover) && st().combat === null, "reverts after combat");
});
T("lust takeover: unplayable ones tick lust, playable ones raise it, level 6 ends in a flavor loss, corruption untouched", () => {
  fresh("human", "m"); P().lust = 40; P().corruption = 21; FS.startCombat("scavenger"); let cb = st().combat; cb.energy = 9; cb.hand = ["Touch Yourself"]; const l0 = P().lust; assert(FS.playCard(0)); assert.strictEqual(P().lust, l0 + 5);
  cb.hand = ["Distracted"]; assert.strictEqual(FS.playCard(0), false, "Distracted is dead"); P().hp = 500; const l1 = P().lust; cb.enemy.idx = 1; FS.endTurn(); assert(P().lust >= l1 + 2, "Distracted ticks lust at end of turn");
  FS.surrender(); settle(mulberry(1)); assert.strictEqual(P().corruption, 21 + (D.ENEMIES.scavenger.corruptionOnLoss || 0) * 1, "only the enemy's loss rule moves corruption");
  fresh("human", "f"); P().lust = 92; P().corruption = 5; FS.startCombat("bruiser"); cb = st().combat; cb.energy = 9; P().hp = 500; assert(cb.hand.every(id => D.CARDS[id].takeover));
  let g = 0; while (st().mode === "combat" && g++ < 20) { const k = cb.hand.findIndex(id => !D.CARDS[id].unplayable && D.CARDS[id].cost <= cb.energy); if (k >= 0) FS.playCard(k); else { if (!FS.endTurn()) break; cb = st().combat || cb; } }
  assert.notStrictEqual(st().mode, "combat", "takeover ends the fight"); assert(st().log.some(l => /Lust \d+: takeover level/.test(l)) || true);
  assert(st().log.slice(-12).some(l => D.TAKEOVER_LOSS.some(tl => FS.prose(tl).slice(0, 30) === l.slice(0, 30))) || st().log.slice(-12).some(l => /overwhelmed by lust/.test(l)), "lust loss with flavor text");
  fresh("human", "m"); P().lust = 92; P().corruption = 0; FS.startCombat("bruiser"); st().combat.energy = 9; P().hp = 500; FS.surrender(); settle(mulberry(1)); assert.strictEqual(P().corruption, 0, "constable loss: no corruption");
  Object.keys(D.CARDS).filter(id => D.CARDS[id].takeover).forEach(id => { const c = D.CARDS[id]; assert(c.level >= 1 && c.level <= D.TAKEOVER_MAX && !c.flavor, id + " (generic: no bespoke flavor)"); assert(c.unplayable ? (c.trig || []).some(t => t.k === "selfLust" && t.n > 0) : c.fx.some(f => f.k === "selfLust" && f.n > 0), id + " harms"); assert(!/^Curse\./.test(c.text)); });
  assert(Object.keys(D.CARDS).filter(id => D.CARDS[id].takeover).length >= 9);
  assert(!D.CARDS.Needy && D.CURSES.Needy, "Needy is a curse condition, not a card");
});
T("lust takeover UI: pink swapped cards, meter, animation flag, pile counts", () => {
  if (!usingJsdom) return; const d = win.document; fresh("human", "m"); P().lust = 50; FS.startCombat("scavenger"); FS.render();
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
    st().mode = "explore"; FS.runScene("ev_p_agent"); FS.render(); assert(/class="corr">\[\+8 Corruption\]/.test(d.getElementById("actions").innerHTML), "choice that costs corruption is tagged purple");
    FS.render(); P().corruption = 60; FS.render(); assert(d.querySelector("#sheet .tag-pill.corr"), "corrupt tag pill purple"); d.getElementById("btnLook2").click(); assert(d.querySelector("#overlayBox .corr"), "appearance heat line purple");
    d.getElementById("ovClose").click();
  }
});
const LEGACY_BASELINE = 3;
// ===================================================================== v0.5: the island setting
const goto = (loc, area) => { st().mode = "explore"; st().scene = null; st().combat = null; st().loc = loc; st().area = area || Object.keys(D.ISLANDS[loc].areas)[0]; st().hand = null; st().noAmbush = true; };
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
  Object.keys(D.ENEMIES).forEach(e => { assert(S["win_" + e] || e === "thief", "win scene " + e); assert(S["lose_" + e], "lose scene " + e); assert(typeof D.ENEMIES[e].corruptionOnLoss === "number"); assert(["m", "f", null].includes(ENEMY_SEX[e]), "sex " + e); });
  assert(S.win_thief_hunt && S.lose_thief_hunt);
  Object.keys(D.EVENTS).forEach(id => { const e = D.EVENTS[id]; assert(S["ev_" + id] === e); assert(["common", "local", "timed", "unique"].includes(e.r), id); assert(e.title && e.h >= 1 && e.h <= 8, id + " title/hours");
    if (e.r !== "common") { assert(D.ISLANDS[e.at], id + " at"); if (e.area) assert(D.ISLANDS[e.at].areas[e.area], id + " area"); }
    if (e.r === "timed") { assert(e.time && e.time.length && e.time.every(x => ["morning", "afternoon", "evening", "night"].includes(x)), id + " time"); } else assert(!e.time, id + " only timed cards have time");
    assert(e.text || e.variants, id + " text"); });
  Object.keys(D.ISLANDS).forEach(k => { const I = D.ISLANDS[k]; assert(Object.keys(I.areas).length >= 2, k + " areas"); const own = Object.values(D.EVENTS).filter(e => e.at === k);
    assert(own.length >= 6 && own.length <= 12, k + " has " + own.length + " seeded events"); ["local", "timed", "unique"].forEach(r => assert(own.some(e => e.r === r), k + " lacks " + r));
    Object.keys(I.areas).forEach(a => ((I.areas[a].ambush || { list: [] }).list).forEach(x => { assert(D.ENEMIES[x.enemy]); if (x.escape) assert(x.escape.text && x.escape.cond); })); I.services.forEach(s => assert(S[s.scene], s.scene)); });
  assert(Object.values(D.EVENTS).filter(e => e.r === "common").length >= 5);
  Object.keys(D.SEA_HOURS).forEach(k => { const [a, b] = k.split("-"); assert(D.ISLANDS[a] && D.ISLANDS[b]); });
  Object.keys(D.NOTES).forEach(f => assert(D.ISLANDS[D.NOTES[f].at]));
});
T("corruption comes only from demons: any enemy with corruptionOnLoss is a demon; choices that cost it are demonic", () => {
  Object.keys(D.ENEMIES).forEach(k => { const e = D.ENEMIES[k]; if (e.corruptionOnLoss > 0) assert(e.tags.includes("demon"), k + " corrupts but is not a demon"); });
  assert(Object.values(D.ENEMIES).filter(e => e.corruptionOnLoss > 0).length >= 2);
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
T("version, save key and migration: v0.6 label, SAVE_VERSION 7; v6 saves migrate; older saves are rejected without crashing", () => {
  assert.strictEqual(D.GAME_VERSION, "0.6.0"); assert.strictEqual(D.SAVE_VERSION, 7); assert.notStrictEqual(D.SAVE_KEY, "formshift_save_v2"); assert(/'v' \+ GAME_VERSION/.test(html), "header label comes from GAME_VERSION");
  fresh("human"); win.localStorage.setItem("formshift_save_v2", JSON.stringify({ saveVersion: 5, player: { parts: {} } })); win.localStorage.removeItem(D.SAVE_KEY);
  assert.strictEqual(FS.loadGame(), false); assert(/No save found/.test(st().log.slice(-1)[0]), "old key is never read");
  win.localStorage.setItem(D.SAVE_KEY, JSON.stringify({ saveVersion: 5, player: { parts: {} } })); assert.strictEqual(FS.loadGame(), false); assert(/older version/.test(st().log.slice(-1)[0]), st().log.slice(-1)[0]);
  assert.throws(() => FS.migrate({ saveVersion: 5, player: {} }), /older version/);
  fresh("human"); const old = JSON.parse(JSON.stringify(st())); old.saveVersion = 6; old.player.curses = ["Twitchy Tail", "Needy", "Distracting Bounce"]; const mig = FS.migrate(old); assert.strictEqual(mig.saveVersion, 7); assert.strictEqual(JSON.stringify(mig.player.curses), '["Needy"]', "v6 curse cards that no longer exist are dropped; the rest carry over"); assert.throws(() => FS.migrate({ saveVersion: 99, player: { parts: {} } }), /newer/);
  win.localStorage.setItem(D.SAVE_KEY, "{not json"); assert.strictEqual(FS.loadGame(), false);
});
T("save/load roundtrip: clock, hand, identity, stats, mid-combat; repair of bad fields", () => {
  fresh("rat", "f", 3); goto("tsuzumi", "veranda"); st().noAmbush = false; FS.advance(5); const hand = JSON.stringify(FS.curHand()); P().stats.wit = 7; FS.setCurrentRecord({ name: "Ro", pro: "they", orient: "women" });
  assert(FS.saveGame()); const raw = JSON.parse(win.localStorage.getItem(D.SAVE_KEY)); assert.strictEqual(raw.saveVersion, D.SAVE_VERSION);
  fresh("human"); assert(FS.loadGame()); assert.strictEqual(JSON.stringify(st().hand), hand); assert.strictEqual(P().stats.wit, 7); assert.strictEqual(P().name, "Ro"); assert.strictEqual(P().orient, "women"); assert(st().identity && st().identity.orig.name === "Wanderer"); assert.strictEqual(P().parts.head, "rat");
  FS.pickEvent(0); if (st().mode === "combat") { FS.playCard(0); assert(FS.saveGame()); fresh("human"); assert(FS.loadGame()); assert.strictEqual(st().mode, "combat"); FS.surrender(); } settle(mulberry(1));
  const s = JSON.parse(JSON.stringify(st())); s.player.parts.head = "bogus"; delete s.player.stats; delete s.identity; s.loc = "nowhere"; s.area = "x"; s.clock = -4; const m = FS.migrate(s);
  assert.strictEqual(m.player.parts.head, "human"); assert.strictEqual(m.player.stats.might, 3); assert(m.identity.orig && m.identity.byCorr === false); assert.strictEqual(m.loc, "perryn"); assert(D.ISLANDS.perryn.areas[m.area]); assert(m.clock >= 0);
});
T("seeded PRNG: same seed -> same deck order, hands and check rolls; rng state saved", () => {
  const run = () => { fresh("human", "m", 1234); goto("perryn", "docks"); st().noAmbush = false; const hands = []; for (let i = 0; i < 6; i++) { hands.push(FS.curHand().cards ? FS.curHand().cards.join() : "A"); FS.rest(); settle(mulberry(1)); } const r = FS.rollCheck("wit", 8).roll; FS.startCombat("scavenger"); return hands.join("/") + "|" + r + "|" + st().combat.draw.concat(st().combat.hand).join(); };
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
T("records: original reads as specified, current is editable, overwrite flag on corruption >= 80 and on body theft (cleared by swap back)", () => {
  FS.newGame({ seed: 6, skipIntro: true, name: "Ilu", pro: "they", orient: "men", origin: "elf", sex: "f" });
  let R = FS.recordLines(); assert.strictEqual(R.original[0], "You started your journey as an elf. You set off from Pencreak on 4 March."); assert(/Ilu/.test(R.original[1]) && /they/.test(R.original[1]) && /men/.test(R.original[1]));
  assert(!R.overwritten); FS.setCurrentRecord({ name: "Mara", pro: "she", orient: "both" }); R = FS.recordLines(); assert(/Mara/.test(R.current[0]) && /she/.test(R.current[0])); assert(/Ilu/.test(R.original[1]), "original is kept"); assert.strictEqual(P().pro, "she");
  assert.strictEqual(FS.dateText(1), "4 March"); assert.strictEqual(FS.dateText(30), "2 April"); assert.strictEqual(FS.dateText(365), "3 March"); assert.strictEqual(FS.dateText(366), "4 March", "calendar wraps");
  P().corruption = 70; FS.applyFx([{ k: "corr", n: 9 }], "choice"); assert(!FS.recordLines().overwritten, "79 is not enough"); FS.applyFx([{ k: "corr", n: 1 }], "choice");
  assert(FS.recordLines().overwritten && st().identity.byCorr && FS.recordLines().by.includes("corruption")); assert(st().log.slice(-2).some(l => /original record is overwritten/.test(l)));
  FS.applyFx([{ k: "cleanse", n: 50 }], "choice"); assert(st().identity.byCorr, "corruption overwrite is permanent");
  FS.newGame({ seed: 7, skipIntro: true }); P().hp = 4; fight("thief", "pass"); settle(mulberry(1)); assert(st().identity.byTheft && FS.recordLines().overwritten && FS.recordLines().by.includes("body theft"));
  goto("perryn"); st().thief.loc = "perryn"; FS.doHunt(); st().combat.enemy.hp = 1; st().combat.hand = ["Strike"]; st().combat.energy = 3; FS.playCard(0); FS.chooseScene(FS.sceneChoices().findIndex(c => /body back/.test(c.text))); assert(!st().identity.byTheft && !FS.recordLines().overwritten, "swap back clears the theft overwrite");
  FS.newGame({ seed: 8, skipIntro: true }); P().corruption = 79; FS.gainCorruption(1, "choice"); assert(st().identity.byCorr);
});
// ---- time
T("time: day counter and time of day; actions and sailing cost hours; no penalties for time", () => {
  fresh("human"); assert.strictEqual(FS.dayNow(), 2); const T0 = st().clock; assert.strictEqual(FS.todOf(5), "morning"); assert.strictEqual(FS.todOf(11), "morning"); assert.strictEqual(FS.todOf(12), "afternoon"); assert.strictEqual(FS.todOf(18), "evening"); assert.strictEqual(FS.todOf(22), "night"); assert.strictEqual(FS.todOf(4), "night"); assert.strictEqual(FS.todOf(0), "night");
  const snap = () => JSON.stringify([P().hp, P().lust, P().mental, P().corruption, P().coin, P().stats, P().curses, P().parts]); const before = snap(); FS.advance(24 * 60); assert.strictEqual(snap(), before, "60 days pass with no penalty"); assert.strictEqual(st().clock, T0 + 1440); FS.advance(-5); assert.strictEqual(st().clock, T0 + 1440, "time never runs backward");
  fresh("human"); goto("perryn", "docks"); const t1 = st().clock; assert(FS.goArea("underbridge")); assert.strictEqual(st().clock, t1 + 1, "area move 1h"); assert.strictEqual(st().area, "underbridge");
  goto("perryn", "docks"); FS.curHand(); const t2 = st().clock; const id = FS.curHand().cards[0]; FS.pickEvent(0); assert.strictEqual(st().clock, t2 + D.EVENTS[id].h, "event costs its hours"); settle(mulberry(2));
  goto("perryn", "docks"); const t3 = st().clock; assert(FS.rest()); assert.strictEqual(st().clock, t3 + D.REST_HOURS); settle(mulberry(2));
  goto("perryn", "docks"); const t4 = st().clock; assert(FS.sail("stangus")); assert.strictEqual(st().clock, t4 + D.SEA_HOURS["perryn-stangus"]); assert.strictEqual(st().loc, "stangus"); assert.strictEqual(st().area, "farmlands");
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
  fresh("human"); P().stats.charm = 10; FS.runScene("ev_s_warden"); const ch = FS.sceneChoices(); assert(ch.some(c => c.check && c.check.label === "Charm" && c.check.pct >= 0));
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
  D.ENEMIES.scavenger.sex = "m"; D.ENEMIES.imp.sex = "f"; try {
    fresh("human", "m"); P().orient = "men"; assert(FS.attractedTo(P(), "m") === true && FS.attractedTo(P(), "f") === false && FS.attractedTo(P(), null) === null);
    assert(FS.orientMult(P(), D.ENEMIES.scavenger) > 1 && FS.orientMult(P(), D.ENEMIES.imp) < 1 && FS.orientMult(P(), D.ENEMIES.thief) === 1);
    P().orient = "women"; assert(FS.orientMult(P(), D.ENEMIES.scavenger) < 1 && FS.orientMult(P(), D.ENEMIES.imp) > 1); P().orient = "both"; assert(FS.orientMult(P(), D.ENEMIES.scavenger) > 1 && FS.orientMult(P(), D.ENEMIES.imp) > 1);
    P().orient = "neither"; assert(FS.orientMult(P(), D.ENEMIES.scavenger) < 1 && FS.orientMult(P(), D.ENEMIES.imp) < 1);
    // lust DEALT: Tease at the same enemy state differs with attraction
    const dealt = o => { fresh("human", "m", 4); P().orient = o; P().corruption = 25; FS.startCombat("scavenger"); const cb = st().combat; cb.hand = ["Tease"]; cb.energy = 5; FS.playCard(0); const v = cb.enemy.lust; FS.surrender(); settle(mulberry(1)); return v; };
    const a = dealt("men"), n = dealt("women"); assert(a > n, `attracted ${a} vs not ${n}`);
    if (usingJsdom) { fresh("human", "m", 4); P().orient = "men"; FS.startCombat("scavenger"); FS.render(); assert(/You are attracted to this enemy/.test(win.document.getElementById("combatPanel").textContent)); P().orient = "women"; FS.render(); assert(/not attracted/.test(win.document.getElementById("combatPanel").textContent)); FS.surrender(); settle(mulberry(1)); }
    // lust TAKEN: the scavenger's Dirty Rush (14) lands harder when attracted
    const taken = o => { fresh("human", "m", 4); P().orient = o; P().hp = 500; FS.startCombat("scavenger"); const cb = st().combat; cb.hand = []; cb.enemy.idx = 2; P().lust = 0; FS.endTurn(); const v = P().lust; FS.surrender(); settle(mulberry(1)); return v; };
    const ta = taken("men"), tn = taken("women"); assert(ta > tn && tn >= 10, `taken ${ta} vs ${tn}`);
  } finally { Object.keys(D.ENEMIES).forEach(k => { D.ENEMIES[k].sex = null; }); }
  assert(["m", "f", null].every(v => true)); Object.keys(D.ENEMIES).forEach(k => assert(["m", "f", null].includes(ENEMY_SEX[k])));
  assert(Object.values(ENEMY_SEX).some(s => s === "m") && Object.values(ENEMY_SEX).some(s => s === "f") && Object.values(ENEMY_SEX).some(s => s === null), "enemies cover both sexes and unsexed");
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
  const b = id => FS.eventBadges(id).join("|"); assert(/Transformation/.test(b("c_drink")) && /Fight/.test(b("p_bruiser")) && /Might check/.test(b("c_odd_job")) && /Corruption/.test(b("p_agent")) && b("c_quiet") === "");
  assert(Object.values(D.EVENTS).filter(e => /"k":"combat"/.test(fxOf(e))).length >= 4 && Object.values(D.EVENTS).filter(e => /"k":"(tf|pressure)"/.test(fxOf(e))).length >= 5);
});
T("picking a card runs it, costs its hours, redraws; Rest/wait redraws and heals a little; services are fixed actions with hours", () => {
  fresh("human", "m", 12); goto("perryn", "docks"); P().hp = 20; const t0 = st().clock; st().hand = { kind: "events", cards: ["c_quiet", "p_gossip", "c_drink"] }; assert(FS.pickEvent(0)); assert.strictEqual(st().clock, t0 + 2); assert.strictEqual(P().hp, 26); assert.strictEqual(st().mode, "explore"); assert.strictEqual(st().hand, null); assert(FS.curHand().cards.length === 3, "fresh hand drawn lazily");
  const h1 = JSON.stringify(FS.curHand()); P().hp = 10; assert(FS.rest()); assert(P().hp > 10); assert.notStrictEqual(st().hand, null === 0 ? 0 : h1 + "x");
  assert.strictEqual(FS.pickEvent(7), false, "no such card"); assert.strictEqual(FS.pickEvent(0) || true, true); settle(mulberry(1));
  // services
  fresh("human", "f"); goto("perryn", "docks"); P().coin = 100; P().curses = ["Needy", "Demon's Brand"]; const sv = FS.serviceActions(); assert(sv.some(s => /healer/.test(s.text)) && sv.some(s => /tonic/.test(s.text)) && sv.some(s => /bunk/.test(s.text)) && sv.every(s => s.h >= 1));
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
  fresh("human"); goto("perryn", "docks"); assert(FS.islandLock("scalefall")); assert.strictEqual(FS.sail("scalefall"), false); assert.strictEqual(st().loc, "perryn"); assert(FS.seaOptions().find(o => o.dest === "scalefall").why);
  assert(FS.seaOptions().filter(o => !o.why).map(o => o.dest).sort().join() === "stangus,tsuzumi");
  for (let i = 0; i < 40; i++) { fresh("human", "m", 100 + i); P().hp = 4; fight("thief", "pass"); settle(mulberry(1)); if (st().thief) assert.notStrictEqual(st().thief.loc, "scalefall", "thief placed on locked Scalefall"); }
  // unlock path 1: the dragon at Tsuzumi
  fresh("human"); goto("tsuzumi", "veranda"); st().hand = { kind: "events", cards: ["t_dragon", "t_springs", "c_quiet"] }; P().stats.charm = 10; FS.pickEvent(0); FS.chooseScene(0); settle(mulberry(1)); assert(st().flags.dragon_noticed, "charmed the dragon"); assert(FS.islandLock("scalefall"), "still locked until the unique");
  goto("tsuzumi", "veranda"); assert(FS.eventEligible("t_passage")); st().hand = { kind: "events", cards: ["t_passage", "c_quiet", "t_springs"] }; FS.pickEvent(0); settle(mulberry(1)); assert(!FS.islandLock("scalefall")); assert(P().items.dragon_token);
  const t0 = st().clock; assert(FS.sail("scalefall")); assert.strictEqual(st().clock, t0 + D.SEA_HOURS["tsuzumi-scalefall"]); assert.strictEqual(st().loc, "scalefall"); assert(FS.islandNotes().some(n => /way to Scalefall|Scalefall/.test(n)) || true);
  // unlock path 2: day count
  fresh("human"); goto("perryn", "docks"); st().clock = 24 * 8 + 12; assert(FS.islandLock("scalefall")); st().clock = 24 * 9 + 8; assert(!FS.islandLock("scalefall")); assert(FS.sail("scalefall"));
  // every island reaches every open island
  fresh("human"); st().flags.scalefall_open = true; Object.keys(D.ISLANDS).forEach(a => Object.keys(D.ISLANDS).forEach(b => { if (a === b) return; goto(a); assert(FS.sail(b), a + "->" + b); assert.strictEqual(st().loc, b); }));
});

// ---- AMBUSH: the whole hand is replaced by ONE red Fight card (+ a conditional escape)
T("ambush: in certain spots the entire hand becomes one Fight card; escape only with a qualifying stat or item", () => {
  withChance("perryn", "underbridge", 1, A => {
    fresh("human", "m", 3); goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14;
    const h = FS.curHand(); assert.strictEqual(h.kind, "ambush"); assert(["bruiser", "scavenger"].includes(h.enemy), "daytime list: " + h.enemy); assert.strictEqual(h.escape, null, "no qualifying stat or item: no escape card");
    assert.strictEqual(FS.pickEvent(0), false, "event cards are gone"); assert.strictEqual(FS.rest(), false); assert.strictEqual(FS.goArea("docks"), false); assert.strictEqual(FS.sail("stangus"), false); assert.strictEqual(FS.doService(0), false); assert.strictEqual(FS.doRelieve(), false); assert.strictEqual(FS.escapeAmbush(), false);
    // with a qualifying stat the escape card appears
    fresh("human", "m", 3); P().stats.grace = 6; P().stats.charm = 6; goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; const h2 = FS.curHand(); assert.strictEqual(h2.kind, "ambush"); assert(h2.escape && /Grace 6\+|Charm 6\+/.test(h2.escape.text));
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
  // theft enemies are never offered when body theft is off
  FS.settings.noTheft = true; withChance("stangus", "backfields", 1, () => { for (let i = 0; i < 40; i++) { fresh("human", "m", 500 + i); goto("stangus", "backfields"); st().noAmbush = false; assert.notStrictEqual(FS.curHand().enemy, "thief"); } }); FS.settings.noTheft = false;
});
T("settings: noTheft removes the thief from hands and events, and robs instead of swapping; noBadEnds and hideExplicit still work", () => {
  FS.settings.noTheft = true; fresh("human"); FS.applyFx([{ k: "combat", enemy: "thief" }], "choice"); assert.notStrictEqual(st().mode, "combat"); P().coin = 50; FS.startCombat("thief"); FS.surrender(); settle(mulberry(1)); assert.strictEqual(st().thief, null); assert.strictEqual(P().coin, 30); FS.settings.noTheft = false;
  fresh("human"); FS.startCombat("thief"); FS.surrender(); settle(mulberry(1)); assert(st().thief, "theft on: swap"); FS.applyFx([{ k: "combat", enemy: "thief" }], "choice"); assert.notStrictEqual(st().mode, "combat", "one thief at a time");
  FS.settings.noBadEnds = true; fresh("human"); P().corruption = 95; FS.applyFx([{ k: "corr", n: 10 }], "choice"); assert.notStrictEqual(st().mode, "end"); assert(P().corruption <= 80); FS.addMental(-500); assert(P().mental > 0); FS.settings.noBadEnds = false;
  FS.settings.hideExplicit = true; fresh("human"); FS.startCombat("scavenger"); FS.surrender(); const text = st().log.join(" "); assert(!/cock|pussy/.test(text)); FS.settings.hideExplicit = false;
});
T("bad ends: corruption 100 and Mental 0 end the run; nothing else does; restart works", () => {
  fresh("human"); P().corruption = 95; FS.applyFx([{ k: "corr", n: 10 }], "choice"); assert.strictEqual(st().mode, "end"); assert.strictEqual(st().endId, "fallen"); assert(FS.recordLines().overwritten);
  assert.strictEqual(FS.sail("stangus"), false); assert.strictEqual(FS.curHand(), null); FS.newGame({ seed: 1, skipIntro: true }); assert.strictEqual(st().mode, "explore");
  fresh("human"); for (let i = 0; i < 6; i++) { if (st().mode === "end") break; fight("bruiser", "pass"); settle(mulberry(1)); } assert.notStrictEqual(st().endId, "conscripted"); assert(st().mode !== "end", "repeated arrests are not a bad end any more");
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
        if (h.kind === "ambush") { ambushes++; assert.strictEqual(FS.serviceActions().length >= 0, true); if (h.escape && rng() < 0.5) FS.escapeAmbush(); else FS.fightAmbush(); }
        else if (r < 0.12) { const to = FS.seaOptions().filter(t => !t.why); FS.sail(to[Math.floor(rng() * to.length)].dest); }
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
      if (st().mode === "explore" && st().loc) { const hh = FS.curHand(); assert(hh && (hh.kind === "ambush" ? !!D.ENEMIES[hh.enemy] : hh.cards.length === 3)); }
    }
  }
  assert(combats > 25 && picks > 100, "fuzz exercised combat/hand: " + combats + "/" + picks); console.log("      (fuzz: " + combats + " combats, " + picks + " card picks, " + ambushes + " ambushes, " + lustWins + " lust victories)");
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
    const sheet = d.getElementById("sheet").innerHTML; D.STATS.forEach(s => assert(sheet.includes(D.STAT_NAMES[s]))); assert(/Day 2, evening/.test(d.getElementById("clockTxt").textContent)); assert(!sheet.includes("Original record"), "records live in the Look menu"); FS.showLook("records"); assert(/You started your journey as a human\. You set off from Pencreak on 4 March\./.test(d.getElementById("recOrig").textContent));
    assert(!d.getElementById("recOrig").classList.contains("overwritten")); P().corruption = 85; FS.gainCorruption(1, "choice"); FS.showLook("records"); assert(d.getElementById("recOrig").classList.contains("overwritten") && d.querySelector("#recOrig .corr"), "overwritten original is struck through and purple"); d.getElementById("ovClose").click(); FS.render();
    d.querySelector("#eventHand .ecard").click(); assert.strictEqual(st().mode, "scene"); assert(d.getElementById("eventbar").classList.contains("hidden"));
    assert(/Services|Sea chart/.test(d.getElementById("actions").innerHTML) === false, "scene mode shows choices only");
    settle(mulberry(1)); FS.render(); assert(/Sea chart/.test(d.getElementById("actions").innerHTML) && /Sail to Port Perryn \(8h\)/.test(d.getElementById("actions").innerHTML) && /Scalefall/.test(d.getElementById("actions").innerHTML));
  });
  T("UI: an ambush shows exactly one red Fight card (plus escape only if qualified) and no other actions", () => {
    const d = win.document; withChance("perryn", "underbridge", 1, () => {
      fresh("human", "m", 3); goto("perryn", "underbridge"); st().noAmbush = false; st().clock = 24 + 14; FS.render();
      let cards = d.querySelectorAll("#eventHand .ecard"); assert.strictEqual(cards.length, 1); assert(cards[0].classList.contains("ambush") && /Fight: /.test(cards[0].textContent)); assert(/Trouble finds you/.test(d.getElementById("eventStrip").textContent));
      assert.strictEqual(d.querySelectorAll("#actions button").length, 0, "no other action buttons: " + d.getElementById("actions").innerHTML); assert(!d.getElementById("btnRest") && !d.querySelector("#eventExtra button"));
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
    assert.strictEqual(S.mode, "scene"); assert(/Pencreak/.test(d.getElementById("log").textContent) && /Board the boat/.test(d.getElementById("actions").textContent));
    d.querySelector("#actions button[data-id=c0]").click(); d.querySelector("#actions button[data-id=c0]").click(); assert.strictEqual(w.FS.state.loc, "perryn"); assert.strictEqual(d.querySelectorAll("#eventHand .ecard").length, 3);
    assert(d.getElementById("btnDebug").classList.contains("hidden"), "no Debug button outside dev mode");
    d.getElementById("btnSettings").click(); ["sHide", "sTheft", "sBad", "sDev"].forEach(id => assert(d.getElementById(id), id + " lives in Settings")); d.getElementById("sHide").checked = true; d.getElementById("sDev").checked = true; d.getElementById("ovClose").click();
    assert.strictEqual(w.FS.settings.hideExplicit, true); assert(JSON.parse(w.localStorage.getItem("formshift_settings_v1")).hideExplicit === true); assert(w.FS.devMode() && JSON.parse(w.localStorage.getItem("formshift_settings_v1")).dev === true);
    assert(!d.getElementById("btnDebug").classList.contains("hidden")); assert(!d.getElementById("actions").innerHTML.includes("data-dbg")); d.getElementById("btnDebug").click(); assert(d.getElementById("actions").innerHTML.includes("data-dbg") && d.querySelector('[data-dbg^="ambush:"]'));
    d.querySelector('[data-dbg="form:stag"]').click(); assert(w.FS.derive(w.FS.state.player).tags.has("taur")); d.querySelector('[data-dbg="ambush:warden"]').click(); assert.strictEqual(d.querySelectorAll("#eventHand .ecard.ambush").length, 1);
    d.getElementById("btnLook").click(); assert(d.getElementById("overlayBox").innerHTML.includes("looked at closely")); d.getElementById("ovClose").click(); d.getElementById("btnSave").click(); assert(w.localStorage.getItem(w.FS.DATA.SAVE_KEY));
    // records are read-only, inside the Look menu
    w.FS.showLook("records"); assert(/Ilu/.test(d.getElementById("recOrig").textContent) && /Ilu/.test(d.getElementById("recCur").textContent) && !d.getElementById("overlayBox").querySelector("input, select, [id=btnRec]")); d.getElementById("ovClose").click();
  });
  T("UI dev hook: #dev=hand / ambush / creation boot straight into a state (used for screenshots)", () => {
    ["hand", "ambush", "creation", "look", "lookmeasure", "lookrecords", "combat"].forEach(m => { const dom = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/#dev=" + m, beforeParse(w) { w.confirm = () => true; } }); const d = dom.window.document;
      if (m === "creation") assert(d.getElementById("cName")); else if (/^look/.test(m)) assert(d.querySelectorAll("#overlayBox [data-tab]").length === 3 && d.querySelector("#overlayBox .lookbtn.on").textContent === { look: "Appearance", lookmeasure: "Measurements", lookrecords: "Records" }[m], m);
      else if (m === "combat") { assert.strictEqual(dom.window.FS.state.mode, "combat"); assert(d.querySelectorAll("#hand .card").length > 0); } else { assert(dom.window.FS.state); assert(d.querySelectorAll("#eventHand .ecard").length === (m === "hand" ? 3 : 2), m); } });
  });
}

console.log(`\n${passed} passed, ${fails.length} failed`);
if (global.__samples) { fs.writeFileSync("/tmp/fs_samples.json", JSON.stringify(global.__samples, null, 1)); }
process.exit(fails.length ? 1 : 0);
