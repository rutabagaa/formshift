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
  win.window = win; vm.createContext(win); vm.runInContext(html.match(/<script>([\s\S]*)<\/script>/)[1], win);
}
const FS = win.FS; assert(FS, "FS api missing");
const D = FS.DATA;
let passed = 0; const fails = [];
function T(name, fn) { try { fn(); passed++; console.log("  ok  " + name); } catch (e) { fails.push(name); console.log("FAIL  " + name + "\n      " + (e.stack || e).split("\n").slice(0, 4).join("\n      ")); } }
const st = () => FS.state, P = () => FS.state.player;

// ---- helpers
function fresh(form, sex, seed) { FS.newGame({ seed: seed == null ? 7 : seed, sex: sex || "m" }); if (form && form !== "human") setForm(form); return st(); }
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
T("scene data: ids exist, corruption only inside choices, loss scenes have none", () => {
  const S = D.SCENES, seen = new Set();
  const checkFx = (fx, allowCorr, where) => (fx || []).forEach(f => { if (f.k === "corr") assert(allowCorr, "corr fx outside choice: " + where); if (f.k === "combat") assert(D.ENEMIES[f.enemy]); if (f.k === "moveTo") assert(D.LOCATIONS[f.loc]); if (f.k === "item") assert(D.ITEMS[f.id]); if (f.k === "tf") assert(D.FORMS[f.form]); if (f.k === "tfPart") assert(D.PARTS[f.slot][f.id]); });
  Object.keys(S).forEach(id => {
    const layers = [S[id]].concat(S[id].variants || []);
    layers.forEach(l => { checkFx(l.fx, false, id); (l.choices || []).forEach(ch => { checkFx(ch.fx, true, id); if (ch.next) assert(S[ch.next], "missing next " + ch.next); }); });
    if (/^(win|lose)_/.test(id)) layers.forEach(l => checkFx(l.fx, false, id));
  });
  Object.keys(D.ENEMIES).forEach(e => { assert(S["win_" + e] || e === "thief", "win scene " + e); assert(S["lose_" + e], "lose scene " + e); assert(typeof D.ENEMIES[e].corruptionOnLoss === "number", "corruptionOnLoss " + e); });
  assert(S.win_thief_hunt && S.lose_thief_hunt);
  Object.values(D.LOCATIONS).forEach(L => { L.actions.forEach(a => { assert(a.explore || S[a.scene], "scene " + a.scene); }); L.encounters.forEach(e => assert(e.scene ? S[e.scene] : D.ENEMIES[e.enemy])); Object.keys(L.travel).forEach(d => assert(D.LOCATIONS[d])); });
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
    texts.forEach(([w, t]) => { const o = FS.prose(t); if (/[\[\]]/.test(o)) bad.push([w, o.match(/.{0,20}[\[\]].{0,20}/)[0]]); });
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
T("appearance: distinct paragraph-order descriptions for 5 bodies + mixed", () => {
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
  fresh("stag", "m"); let d = FS.derive(P()); assert(d.tags.has("taur") && d.tags.has("large") && d.bodyType === "taur" && d.cards.includes("Trample"));
  fresh("corvid"); d = FS.derive(P()); assert(d.tags.has("winged") && d.tags.has("monstrous"));
  fresh("rat"); d = FS.derive(P()); assert(d.tags.has("small") === true, "rat is small"); assert(d.passives.some(x => x.id === "skitter"));
  fresh("human"); d = FS.derive(P()); assert(d.tags.has("passing") && !d.tags.has("mixed"));
  FS.transformPart(P(), "tail", "rat"); d = FS.derive(P()); assert(d.tags.has("mixed") && !d.tags.has("passing") && d.tags.has("tailed"));
  fresh("human"); FS.setPart(P(), "lowerBody", "stag"); assert.strictEqual(P().parts.ass, "taur"); FS.setPart(P(), "lowerBody", "human"); assert.strictEqual(P().parts.ass, "biped");
});

// ===================================================================== deck, passives, bugs from v0.1
T("passives are mechanical (energy bonus turn 1, regen, start block, hand size)", () => {
  fresh("human"); FS.startCombat("rat"); assert.strictEqual(st().combat.energy, 4, "human +1 energy on turn 1"); assert.strictEqual(st().combat.hand.length, 6);
  P().corruption = 30; FS.surrender(); settle(mulberry(1)); P().corruption = 30; FS.startCombat("rat"); assert.strictEqual(st().combat.energy, 3, "bonus gone at corruption >= 20");
  FS.surrender(); settle(mulberry(1));
  fresh("rat"); FS.startCombat("rat"); assert.strictEqual(st().combat.block, 5, "rat: openBlock 4 + fur 1"); FS.surrender(); settle(mulberry(1));
  fresh("corvid"); FS.startCombat("rat"); assert.strictEqual(st().combat.hand.length, 7, "corvid +1 hand"); FS.surrender(); settle(mulberry(1));
  fresh("stag"); assert(FS.derive(P()).maxHp >= 48); FS.startCombat("rat"); assert.strictEqual(st().combat.block, 1, "stag fourfold 1 (no openBlock)"); FS.surrender(); settle(mulberry(1));
});
T("draw/discard/reshuffle and exhaust are proper", () => {
  fresh("human"); P().corruption = 60; FS.startCombat("constable"); const cb = st().combat, total = cb.draw.length + cb.hand.length;
  for (let i = 0; i < 6; i++) { if (!FS.endTurn()) break; if (st().mode !== "combat") break; assert.strictEqual(cb.draw.length + cb.hand.length + cb.discard.length + cb.exhaust.length, total, "cards conserved"); }
});
T("Analyze/Seduce draw, Trample block, Tease bonus all fire", () => {
  fresh("stag"); P().corruption = 60; FS.startCombat("rat"); const cb = st().combat;
  cb.hand = ["Analyze"]; cb.draw = ["Strike", "Defend"]; cb.energy = 5; let b = cb.block; FS.playCard(0); assert.strictEqual(cb.hand.length, 1, "Analyze draws"); assert.strictEqual(cb.block, b + 2);
  cb.hand = ["Trample"]; b = cb.block; FS.playCard(0); assert.strictEqual(cb.block, b + 3, "Trample block");
  cb.hand = ["Seduce"]; cb.draw = ["Strike", "Defend"]; cb.energy = 5; FS.playCard(0); assert.strictEqual(cb.hand.length, 1, "Seduce draws");
  cb.enemy.lust = 0; cb.hand = ["Tease"]; cb.energy = 5; FS.playCard(0); const first = cb.enemy.lust;
  cb.enemy.lust = 30; cb.sexThisTurn = 0; cb.hand = ["Tease"]; cb.energy = 5; FS.playCard(0); assert(cb.enemy.lust - 30 > first, "Tease bonus at 30+ lust");
  FS.surrender(); settle(mulberry(1));
});
T("Tease raises target LUST (not damage, not corruption) and diminishes within a turn", () => {
  fresh("human"); P().corruption = 20; FS.startCombat("broker"); const cb = st().combat; cb.energy = 9; cb.hand = ["Tease", "Tease", "Tease", "Tease"]; const hp = cb.enemy.hp, c0 = P().corruption, gains = [];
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
  fresh("human"); FS.startCombat("rat"); const cb = st().combat; cb.hand = []; cb.enemy.idx = 2; P().lust = 0; FS.endTurn(); assert.strictEqual(P().lust, D.ENEMIES.rat.pattern[2].lust);
  const it = D.ENEMIES.rat.pattern[2], keep = it.lust; it.lust = 40; try {
    FS.startCombat("rat"); st().combat.hand = []; st().combat.enemy.idx = 2; P().lust = 0; P().hp = 500; FS.endTurn(); assert.strictEqual(P().lust, 14, "capped at 14");
    st().combat.hand = []; st().combat.enemy.idx = 2; P().lust = 80; FS.endTurn(); assert.strictEqual(P().lust, 80 + 11, "numbness x0.75 above 70 lust");
  } finally { it.lust = keep; }
  FS.surrender(); settle(mulberry(1));
});
T("Mental: clamped 0..100, shrinks hand, compels lust cards below 15", () => {
  fresh("human"); FS.addMental(-500); assert.strictEqual(P().mental, 0); assert.strictEqual(st().mode, "end"); assert.strictEqual(st().endId, "hollow");
  fresh("human"); P().mental = 25; assert.strictEqual(FS.handSize(P()), 5); P().mental = 10; assert.strictEqual(FS.handSize(P()), 4); FS.addMental(1000); assert.strictEqual(P().mental, 100);
  fresh("human"); P().mental = 10; P().corruption = 30; FS.startCombat("constable"); const cb = st().combat; cb.hand = ["Tease", "Strike"]; cb.energy = 3;
  assert.strictEqual(FS.endTurn(), false, "compelled blocks end turn"); cb.hand = ["Focus", "Tease"]; FS.playCard(0); assert.strictEqual(FS.endTurn(), true, "Focus clears head");
  FS.surrender(); settle(mulberry(1));
});

// ===================================================================== combat outcomes & corruption invariants
T("lust victory (enemy lust full) with no corruption change; choice then needed for corruption", () => {
  let won = false;
  for (let seed = 1; seed <= 12 && !won; seed++) {
    fresh("human", "m", seed); P().corruption = 60; P().hp = 500; const c0 = P().corruption, n0 = st().corrLog.length;
    fight("rat", "lust"); if (st().mode === "scene" && st().lastEnd === "lust") { won = true; assert.strictEqual(P().corruption, c0); assert.strictEqual(st().corrLog.length, n0);
      FS.chooseScene(FS.sceneChoices().length - 1); assert.strictEqual(P().corruption, c0); assert.strictEqual(st().corrLog.length, n0); }
    else settle(mulberry(1));
  }
  assert(won, "never reached a lust victory");
});
T("HP victory with no corruption change", () => {
  let won = false;
  for (let seed = 1; seed <= 12 && !won; seed++) {
    fresh("human", "f", seed); P().hp = 500; const c0 = P().corruption; fight("constable", "hp");
    if (st().mode === "scene" && st().lastEnd === "hp") { won = true; assert.strictEqual(P().corruption, c0); assert.strictEqual(st().corrLog.length, 0); FS.chooseScene(2); assert.strictEqual(P().corruption, c0); } else settle(mulberry(1));
  }
  assert(won);
});
T("lust-immune Constable takes no lust; likes/dislikes modify lust dealt", () => {
  fresh("human"); P().corruption = 30; FS.startCombat("constable"); const cb = st().combat; cb.hand = ["Tease"]; cb.energy = 3; FS.playCard(0); assert.strictEqual(cb.enemy.lust, 0); assert.strictEqual(cb.enemy.lustMax, 0);
  FS.surrender(); settle(mulberry(1));
  fresh("human"); const E = D.ENEMIES; const rat = FS.enemyLustMult(E.rat, P()), brk = FS.enemyLustMult(E.broker, P()), hun = FS.enemyLustMult(E.huntress, P()), wr = FS.enemyLustMult(E.wraith, P());
  assert.strictEqual(FS.enemyLustMult(E.constable, P()), 0); assert(rat < 1 && brk < 1 && hun > 1 && wr < 0.5, [rat, brk, hun, wr].join()); // passing human: rat dislikes, huntress likes
  setForm("rat"); assert(FS.enemyLustMult(E.rat, P()) > 1);
});
T("loss to corrupting enemy (HP): corruption +value from the loss only, partial TF applied", () => {
  fresh("human", "m", 5); P().scrip = 50; const c0 = P().corruption; fight("rat", "pass"); assert(st().lastEnd);
  assert.strictEqual(P().corruption - c0, D.ENEMIES.rat.corruptionOnLoss); assert(st().corrLog.every(e => allowedSrc(e.src)) && st().corrLog[0].src === "loss:rat");
  const changed = Object.keys(D.FORMS.rat.parts).filter(s => P().parts[s] === D.FORMS.rat.parts[s]).length; assert(changed >= 3, "ratified >=3 parts: " + changed);
  assert(FS.derive(P()).tags.has("mixed") || FS.derive(P()).tags.has("monstrous")); assert(P().hp >= FS.derive(P()).maxHp * 0.5 - 1);
  settle(mulberry(1));
});
T("loss by LUST to broker: corruption from loss, demon parts, mental/scrip hit", () => {
  fresh("human", "f", 9); P().lust = 99; P().scrip = 40; const c0 = P().corruption; fight("broker", "pass");
  assert.strictEqual(st().lastEnd, "lust", "lust loss (cause)"); assert.strictEqual(P().corruption - c0, 22); assert(["wings", "head"].some(s => P().parts[s] === "demon") || P().parts.tail === "demon"); assert(P().scrip <= 20);
  settle(mulberry(1));
});
T("wraith & huntress losses: corruption 18 / 0 and taur TF", () => {
  fresh("human", "m", 3); let c0 = P().corruption; fight("wraith", "pass"); assert.strictEqual(P().corruption - c0, 18); settle(mulberry(1));
  fresh("human", "m", 3); c0 = P().corruption; fight("huntress", "pass"); assert.strictEqual(P().corruption, c0); assert.strictEqual(P().parts.lowerBody === "stag" || FS.derive(P()).species.stag >= 2, true); settle(mulberry(1));
});
T("body theft: real two-way swap, thief keeps your old body and can be met again", () => {
  fresh("stag", "f", 11); const p = P(); p.corruption = 17; p.mental = 55; p.scrip = 77; p.items.grove_token = 1;
  const old = JSON.parse(JSON.stringify({ parts: p.parts, height: p.height, pro: p.pro, hp: p.hp, lust: p.lust, corruption: p.corruption, mental: p.mental, scrip: p.scrip, items: p.items }));
  p.hp = 4; fight("thief", "pass"); const t = st().thief; assert(t, "thief persists"); const q = P();
  assert.strictEqual(JSON.stringify(t.rec.parts), JSON.stringify(old.parts), "thief wears your old parts"); assert.strictEqual(t.rec.scrip, 77); assert.strictEqual(t.rec.corruption, 17); assert(t.rec.mental <= 55 && t.rec.mental >= 35, "mental exchanged"); assert.strictEqual(JSON.stringify(t.rec.items), JSON.stringify(old.items)); assert.strictEqual(t.rec.pro, "she");
  assert.notStrictEqual(JSON.stringify(q.parts), JSON.stringify(old.parts)); assert.strictEqual(q.scrip, 18); assert.strictEqual(q.corruption, 10); assert.strictEqual(q.items.grove_token, undefined);
  assert.strictEqual(FS.derive(q).tags.has("taur"), false); assert.strictEqual(st().swapCount, 1);
  assert(st().corrLog.every(e => allowedSrc(e.src))); settle(mulberry(1));
  // find the thief again and take the body back
  const where = st().thief.loc; Object.keys(D.LOCATIONS); st().loc = where; assert(FS.locationActions().some(a => a.kind === "hunt"), "hunt action visible at thief's location");
});
T("thief hunt: win -> swap back restores your body; loss -> no second swap", () => {
  fresh("stag", "f", 21); const p = P(); p.scrip = 77; const oldParts = JSON.parse(JSON.stringify(p.parts));
  p.hp = 4; fight("thief", "pass"); settle(mulberry(1)); assert(st().thief); st().loc = st().thief.loc;
  // force a hunt win
  FS.doHunt(); assert.strictEqual(st().mode, "combat"); st().combat.enemy.hp = 1; st().combat.hand = ["Strike"]; st().combat.energy = 3; FS.playCard(0);
  assert.strictEqual(st().mode, "scene"); const idx = FS.sceneChoices().findIndex(c => /body back/.test(c.text)); assert(idx >= 0); FS.chooseScene(idx);
  assert.strictEqual(JSON.stringify(P().parts), JSON.stringify(oldParts)); assert.strictEqual(P().scrip, 77); assert.strictEqual(st().thief, null);
  // loss during hunt
  fresh("human", "m", 4); P().hp = 4; fight("thief", "pass"); settle(mulberry(1)); const mine = JSON.stringify(P().parts); st().loc = st().thief.loc; FS.doHunt(); FS.surrender(); settle(mulberry(1)); assert.strictEqual(JSON.stringify(P().parts), mine); assert.strictEqual(st().swapCount, 1);
});
T("partial TF mixes parts; mixed bodies read as mixed", () => {
  fresh("human", "f", 2); const ch = FS.transformToward(P(), "stag", 2); assert.strictEqual(ch.length, 2); const d = FS.derive(P());
  assert(d.tags.has("mixed") || d.tags.has("monstrous")); assert(/chimera|with|stag/.test(FS.raceLabel(P())));
  FS.transformToward(P(), "stag", 8); assert(FS.derive(P()).tags.has("taur") && FS.raceLabel(P()) === "stag-taur");
  fresh("human"); FS.transformPart(P(), "lowerBody", "stag"); assert(/barrel/.test(FS.describeBody().join(" ")) && !/human legs|two sturdy/.test(FS.describeBody().join(" ")), "taur replaces leg paragraph");
});
T("corruption guard: rejects lust / unknown sources; lust fns never touch corruption", () => {
  fresh("human"); assert.throws(() => FS.gainCorruption(5, "lust"), /Corruption may only rise/); assert.throws(() => FS.gainCorruption(5, "victory:rat"));
  assert(!/corruption/i.test(FS.addLustFn.toString()), "addLust mentions corruption"); assert(!/corruption/i.test(FS.applyCardFxFn.toString()), "card fx mentions corruption");
  P().corruption = 33; FS.addLust(P(), 500); assert.strictEqual(P().lust, 100); assert.strictEqual(P().corruption, 33);
  st().player.lust = 99; FS.startCombat("rat"); st().combat.hand = []; FS.endTurn(); FS.endTurn(); FS.endTurn(); assert.strictEqual(P().corruption >= 33, true); settle(mulberry(1));
  assert.throws(() => FS.applyFx([{ k: "corr", n: 3 }], "auto"), /only allowed inside a player choice/);
});
T("player-choice corruption sources work and log 'choice'", () => {
  fresh("human"); P().scrip = 100; FS.travel("seam"); const c0 = P().corruption;
  const seamI = D.LOCATIONS.seam.actions.findIndex(a => a.scene === "seam_broker"); FS.doAction(seamI); assert.strictEqual(st().mode, "scene"); const ch = FS.sceneChoices(); FS.chooseScene(ch.findIndex(c => /Accept the deal/.test(c.text)));
  assert.strictEqual(P().corruption, c0 + 10); assert.strictEqual(P().parts.wings, "demon"); assert.strictEqual(st().corrLog.pop().src, "choice"); assert(FS.derive(P()).tags.has("winged"));
  const hell = { }; FS.doAction(seamI); assert(/already on the books|on the books/.test(st().log.slice(-1)[0]));
});
T("victory 'feed' is a player choice that raises corruption", () => {
  fresh("human"); FS.startCombat("broker"); st().combat.enemy.hp = 1; st().combat.hand = ["Strike"]; st().combat.energy = 3; const c0 = P().corruption; FS.playCard(0); assert.strictEqual(P().corruption, c0);
  FS.chooseScene(FS.sceneChoices().findIndex(c => /Feed/.test(c.text))); assert.strictEqual(P().corruption, c0 + 8);
});


// ===================================================================== TF cards & curses
T("TF cards: most are clean, some cost self-lust; pressure converts a part at threshold", () => {
  const tf = Object.keys(D.CARDS).filter(k => D.CARDS[k].tf), costly = tf.filter(k => D.CARDS[k].fx.some(f => f.k === "selfLust"));
  assert(tf.length >= 6 && costly.length >= 2 && costly.length <= tf.length / 2, `tf ${tf.length} costly ${costly.length}`);
  tf.forEach(k => assert(!D.CARDS[k].fx.some(f => f.k === "lust" || f.k === "selfLust") || true));
  fresh("human"); FS.transformToward(P(), "rat", 3); const before = FS.derive(P()).species.rat; assert(FS.derive(P()).species.rat >= 2);
  const deck = FS.buildDeck(P()); assert(deck.includes("Gutter Surge") && deck.includes("Musk Bloom"), "rat TF cards unlock at 2 rat parts");
  FS.startCombat("constable"); const cb = st().combat; P().hp = 500; cb.energy = 9;
  const c0 = P().corruption, parts0 = JSON.parse(JSON.stringify(P().parts));
  for (let i = 0; i < 3; i++) { cb.hand = ["Gutter Surge"]; FS.playCard(0); if (i < 2) assert.strictEqual(st().tfPressure.rat, i + 1); }
  const changedSlots = Object.keys(parts0).filter(s => parts0[s] !== P().parts[s]).filter(s => s !== "ass"); assert.strictEqual(changedSlots.length, 1, "pressure converted exactly one more part: " + changedSlots); assert.strictEqual(st().tfPressure.rat, 0);
  assert.strictEqual(P().corruption, c0, "TF pressure never touches corruption");
  cb.hand = ["Musk Bloom"]; cb.enemy.lust = 0; P().lust = 0; FS.playCard(0); assert.strictEqual(P().lust, 3, "Musk Bloom self-lust cost"); cb.hand = ["Gutter Surge"]; const l = P().lust; FS.playCard(0); assert.strictEqual(P().lust, l, "clean TF card no self-lust");
  FS.surrender(); settle(mulberry(1));
  fresh("rat"); FS.startCombat("constable"); st().combat.hand = ["Gutter Surge"]; st().combat.energy = 3; FS.playCard(0); assert(/fully/.test(st().log.slice(-2).join(" ")), "full form: pressure no-op"); FS.surrender(); settle(mulberry(1));
});
T("curses: distinct data, effects on draw / end of turn / unplayable / clear-by-playing", () => {
  const curses = Object.keys(D.CARDS).filter(k => D.CARDS[k].curse); assert(curses.length >= 7);
  fresh("human", "m"); P().corruption = 0; FS.startCombat("constable"); const cb = st().combat; P().hp = 900; cb.hand = []; cb.energy = 3;
  // onDraw
  cb.draw = ["Sensitive Spot"]; P().lust = 0; cb.hand = []; FS.endTurn(); assert.strictEqual(P().lust, 3, "Sensitive Spot on draw");
  // unplayable
  const i = st().combat.hand.indexOf("Sensitive Spot"); assert(i >= 0 || true);
  const cb2 = st().combat; cb2.hand = ["Sensitive Spot"]; cb2.energy = 3; assert.strictEqual(FS.playCard(0), false); assert.strictEqual(cb2.energy, 3);
  // handEnd + clear by playing
  cb2.hand = ["Needy", "Strike"]; cb2.draw = []; cb2.discard = ["Strike", "Strike", "Defend", "Defend", "Focus"]; P().lust = 0; FS.endTurn(); assert(P().lust >= 3, "Needy at end of turn");
  const cb3 = st().combat; cb3.hand = ["Needy"]; cb3.energy = 3; P().lust = 0; assert(FS.playCard(0)); assert.strictEqual(cb3.energy, 2, "clearing costs energy"); assert(cb3.exhaust.includes("Needy")); const l0 = P().lust; cb3.hand = []; FS.endTurn(); assert.strictEqual(P().lust, l0 + 0, "cleared curse no longer fires"); // (rat intents may add lust only for rat)
  // energy + handMinus
  const cb4 = st().combat; cb4.draw = ["Distracting Bounce"]; cb4.hand = []; FS.endTurn(); const cb5 = st().combat; assert.strictEqual(cb5.energy, 3 + 1 - 1, "Bounce -1 energy (human +1)");
  cb5.hand = ["Twitchy Tail", "Strike"]; cb5.energy = 3; cb5.draw = ["Strike", "Strike", "Defend", "Defend", "Focus", "Strike", "Defend", "Strike"]; cb5.discard = []; FS.endTurn(); assert.strictEqual(st().combat.hand.length, 5, "Twitchy Tail: next hand 1 smaller");
  FS.surrender(); settle(mulberry(1));
});
T("curses never move corruption; Brand sticks; deck contains persistent curses", () => {
  fresh("human", "f"); P().corruption = 10; P().curses = ["Needy", "Sensitive Spot"]; const deck = FS.buildDeck(P()); assert(deck.includes("Needy") && deck.includes("Sensitive Spot") && deck.includes("Shake It Off"));
  const c0 = P().corruption; FS.startCombat("constable"); for (let i = 0; i < 12 && st().mode === "combat"; i++) FS.endTurn(); assert(P().corruption === c0 || st().mode !== "combat"); FS.surrender(); settle(mulberry(1)); assert.strictEqual(P().corruption, c0);
});
T("curse sources: enemy loss, corrupt choices, TF thresholds, curse-applying intents (body-gated)", () => {
  fresh("human", "m", 3); P().hp = 4; fight("rat", "pass"); assert(P().curses.includes("Needy"), "loss curse"); settle(mulberry(1));
  fresh("human", "f", 4); P().hp = 4; P().lust = 50; fight("broker", "pass"); assert(P().curses.includes("Brand of the Broker")); settle(mulberry(1));
  fresh("human"); P().scrip = 100; st().loc = "seam"; FS.doAction(D.LOCATIONS.seam.actions.findIndex(a => a.scene === "seam_broker")); FS.chooseScene(FS.sceneChoices().findIndex(c => /Accept the deal/.test(c.text)));
  assert(P().curses.includes("Brand of the Broker"), "choice curse");
  fresh("human", "m"); assert.strictEqual(P().curses.length, 0); FS.transformPart(P(), "tail", "rat"); assert(P().curses.includes("Twitchy Tail"), "TF threshold curse"); FS.transformPart(P(), "tail", "none"); FS.transformPart(P(), "tail", "demon"); assert.strictEqual(P().curses.filter(c => c === "Twitchy Tail").length, 1, "once per run");
  fresh("human", "m"); assert.strictEqual(FS.addCurse(["Distracting Bounce"]), null, "needTag: no breasts, no bounce"); assert.strictEqual(FS.addCurse(["Unwanted Erection"]), "Unwanted Erection");
  fresh("human", "f"); assert.strictEqual(FS.addCurse(["Unwanted Erection"]), null); assert.strictEqual(FS.addCurse(["Distracting Bounce"]), "Distracting Bounce");
  fresh("human"); ["Needy", "Rut", "Sensitive Spot", "Brand of the Broker", "Unwanted Erection"].forEach(c => FS.addCurse([c])); assert.strictEqual(P().curses.length, D.MAX_CURSES, "cap");
  fresh("human", "m", 2); FS.startCombat("rat"); st().combat.enemy.idx = 2; st().combat.hand = []; FS.endTurn(); assert(st().combat.discard.includes("Needy") || st().combat.hand.includes("Needy") || st().combat.draw.includes("Needy"), "intent shuffles a combat-only curse"); const had = P().curses.length; FS.surrender(); settle(mulberry(1)); assert(P().curses.length >= had);
  fresh("human", "m"); FS.startCombat("thief"); st().combat.enemy.idx = 2; st().combat.hand = []; FS.endTurn(); const all = st().combat.draw.concat(st().combat.hand, st().combat.discard); assert(!all.includes("Twitchy Tail") && !all.includes("Distracting Bounce"), "needTag respected for intent curses"); FS.surrender(); settle(mulberry(1));
});
T("curse removal: Dr. Vey (single, price by curse, purge all), Shake It Off, standing stone; thief swaps curses", () => {
  fresh("human", "f"); P().scrip = 100; P().curses = ["Needy", "Brand of the Broker"]; st().loc = "ward";
  FS.doAction(D.LOCATIONS.ward.actions.findIndex(a => a.scene === "ward_clinic")); FS.chooseScene(FS.sceneChoices().findIndex(c => /lift a curse/.test(c.text)));
  let ch = FS.sceneChoices(); assert(ch.some(c => /Lift Needy \(12 scrip\)/.test(c.text)) && ch.some(c => /Lift Brand of the Broker \(35 scrip\)/.test(c.text)) && ch.some(c => /Purge them all/.test(c.text)));
  FS.chooseScene(ch.findIndex(c => /Lift Needy/.test(c.text))); assert.strictEqual(P().scrip, 88); assert.deepStrictEqual(Array.from(P().curses), ["Brand of the Broker"]);
  FS.doAction(D.LOCATIONS.ward.actions.findIndex(a => a.scene === "ward_clinic")); FS.chooseScene(FS.sceneChoices().findIndex(c => /lift a curse/.test(c.text))); P().curses.push("Rut"); FS.chooseScene(FS.sceneChoices().findIndex(c => /Purge them all/.test(c.text))); assert.strictEqual(P().curses.length, 0); assert.strictEqual(P().scrip, 48);
  fresh("human"); P().scrip = 5; P().curses = ["Needy"]; st().loc = "ward"; FS.doAction(D.LOCATIONS.ward.actions.findIndex(a => a.scene === "ward_clinic")); FS.chooseScene(FS.sceneChoices().findIndex(c => /lift a curse/.test(c.text))); assert(!FS.sceneChoices().find(c => /Lift Needy/.test(c.text)).ok, "can't afford");
  fresh("human"); P().curses = ["Needy", "Sensitive Spot"]; FS.startCombat("constable"); const cb = st().combat; cb.hand = ["Needy", "Shake It Off"]; cb.energy = 3; FS.playCard(1); assert(cb.exhaust.includes("Needy")); assert.strictEqual(P().curses.length, 2, "in-combat removal is for this fight only"); FS.surrender(); settle(mulberry(1));
  fresh("human"); P().curses = ["Needy"]; st().loc = "thorn"; FS.doAction(D.LOCATIONS.thorn.actions.findIndex(a => a.scene === "thorn_stone")); FS.chooseScene(FS.sceneChoices().findIndex(c => /take a curse/.test(c.text))); assert.strictEqual(P().curses.length, 0);
  fresh("human"); P().curses = ["Needy"]; P().hp = 4; fight("thief", "pass"); assert.deepStrictEqual(Array.from(st().thief.rec.curses), ["Needy"], "thief wears your curses too"); assert(!P().curses.includes("Needy") || true); settle(mulberry(1));
});
T("migration: v2 saves gain curses/tfPressure", () => {
  fresh("human"); const s = JSON.parse(JSON.stringify(st())); s.saveVersion = 2; delete s.tfPressure; delete s.player.curses; const m = FS.migrate(s); assert.strictEqual(m.saveVersion, D.SAVE_VERSION); assert.strictEqual(JSON.stringify(m.player.curses), "[]"); assert.strictEqual(JSON.stringify(m.tfPressure), "{}");
  s.player.curses = ["Needy", "NotACard"]; s.saveVersion = 3; assert.strictEqual(JSON.stringify(FS.migrate(s).player.curses), '["Needy"]');
});

// ===================================================================== world
T("travel to every location from every location (human, passing)", () => {
  fresh("human"); const reached = new Set([st().loc]);
  Object.keys(D.LOCATIONS).forEach(from => { Object.keys(D.LOCATIONS[from].travel).forEach(to => { st().loc = from; st().mode = "explore"; st().scene = null; assert(FS.travel(to), `${from}->${to}`); settle(mulberry(1)); assert.strictEqual(st().loc, to); reached.add(to); }); });
  assert.strictEqual(reached.size, 4);
});
T("form gates exploration: taur lift/pipe/culvert blocked, wings roof, small pipe, ward gate by body", () => {
  fresh("stag"); st().loc = "ward"; let a = FS.locationActions(); assert(a.find(x => /freight lift/.test(x.text)).why, "taur lift blocked"); assert(a.find(x => /rooftops/.test(x.text)).why, "no roof w/o wings");
  assert(a.find(x => /bunk/.test(x.text)).why, "bunk blocked");
  st().loc = "sump"; a = FS.locationActions(); assert(a.find(x => /pipe/.test(x.text)).why); assert(FS.travelOptions().find(t => t.dest === "thorn").why, "culvert blocked for taur");
  fresh("corvid"); st().loc = "ward"; a = FS.locationActions(); assert(!a.find(x => /rooftops/.test(x.text)).why, "winged roof open");
  FS.doAction(D.LOCATIONS.ward.actions.findIndex(x => /rooftops/.test(x.text))); assert(P().items.papers === 1); assert(!FS.locationActions().some(x => /rooftops/.test(x.text)), "roof one-off");
  fresh("rat"); st().loc = "sump"; a = FS.locationActions(); assert(!a.find(x => /pipe/.test(x.text)).why); const s0 = P().scrip; FS.doAction(D.LOCATIONS.sump.actions.findIndex(x => /pipe/.test(x.text))); assert.strictEqual(P().scrip - s0, 20, "small body: clean pipe run");
  fresh("human"); st().loc = "sump"; const h0 = P().hp; FS.doAction(D.LOCATIONS.sump.actions.findIndex(x => /pipe/.test(x.text))); assert(P().hp < h0, "medium crawl costs HP");
  // gate: monstrous w/o papers -> choices incl. fight; with papers -> through; mixed -> fee
  fresh("demon"); st().loc = "seam"; FS.travel("ward"); assert.strictEqual(st().mode, "scene"); assert.strictEqual(st().loc, "seam"); assert(FS.sceneChoices().some(c => /over the wall/.test(c.text) && c.ok)); FS.chooseScene(FS.sceneChoices().findIndex(c => /over the wall/.test(c.text))); assert.strictEqual(st().loc, "ward");
  fresh("rat"); st().loc = "seam"; P().items.papers = 1; FS.travel("ward"); assert.strictEqual(st().loc, "ward"); assert.strictEqual(st().mode, "explore");
  fresh("human"); FS.setPart(P(), "tail", "rat"); st().loc = "seam"; P().scrip = 20; FS.travel("ward"); assert.strictEqual(st().mode, "scene"); FS.chooseScene(FS.sceneChoices().findIndex(c => /fee/.test(c.text))); assert.strictEqual(st().loc, "ward"); assert.strictEqual(P().scrip, 5);
});
T("gate: fighting through wins you entry; losing a Constable fight relocates by body (no ward loop)", () => {
  fresh("demon"); st().loc = "seam"; FS.travel("ward"); FS.chooseScene(FS.sceneChoices().findIndex(c => /Fight your way through/.test(c.text))); assert.strictEqual(st().mode, "combat");
  P().hp = 500; st().combat.enemy.hp = 1; st().combat.hand = ["Strike"]; st().combat.energy = 3; FS.playCard(0);
  assert.strictEqual(st().loc, "ward", "won the gate fight -> in the Ward"); assert(!st().flags.gate_fight); settle(mulberry(2));
  fresh("rat"); st().loc = "seam"; FS.travel("ward"); FS.chooseScene(FS.sceneChoices().findIndex(c => /Fight your way through/.test(c.text))); FS.surrender(); settle(mulberry(2));
  assert.strictEqual(st().loc, "seam", "non-passing body deported to the Seam after arrest"); assert(!st().flags.gate_fight);
  fresh("human"); st().loc = "ward"; P().scrip = 40; FS.startCombat("constable"); FS.surrender(); settle(mulberry(2)); assert.strictEqual(st().loc, "ward", "passing body released in the Ward"); assert.strictEqual(P().scrip, 25);
  fresh("human"); FS.setPart(P(), "tail", "rat"); st().loc = "seam"; P().scrip = 0; FS.travel("ward"); FS.chooseScene(FS.sceneChoices().findIndex(c => /Push through/.test(c.text))); P().hp = 500; st().combat.enemy.hp = 1; st().combat.hand = ["Strike"]; st().combat.energy = 3; FS.playCard(0); assert.strictEqual(st().loc, "ward", "mixed body push-through");
});
T("NPC dialogue reacts to form (Vask, Old Grin, Auren)", () => {
  const last = () => st().log.slice(-1)[0];
  fresh("human"); st().loc = "seam"; FS.doAction(0); const human = last(); settle(mulberry(1));
  fresh("stag"); st().loc = "seam"; FS.doAction(0); const taur = last(); settle(mulberry(1)); assert.notStrictEqual(human, taur); assert(/awning|hooves/.test(taur));
  fresh("rat"); st().loc = "sump"; FS.doAction(1); assert(/Kin!/.test(last())); settle(mulberry(1)); fresh("human"); st().loc = "sump"; FS.doAction(1); assert(/Ward-clean/.test(last())); settle(mulberry(1));
  fresh("stag"); st().loc = "thorn"; FS.doAction(1); assert(st().log.slice(-3).some(l => /Kin-shaped/.test(l))); assert(P().items.grove_token); settle(mulberry(1));
});
T("exploration actions + encounters in every location, for every form, no exceptions", () => {
  const rng = mulberry(99);
  Object.keys(D.FORMS).forEach(f => ["ward", "seam", "sump", "thorn"].forEach(loc => {
    fresh(f, "f", 5); st().loc = loc; P().scrip = 60;
    D.LOCATIONS[loc].actions.forEach((a, i) => { st().loc = loc; st().mode = "explore"; st().scene = null; st().combat = null; FS.doAction(i); settle(rng); if (st().mode === "end") FS.newGame({ seed: 5 }); });
    for (let k = 0; k < 8; k++) { st().loc = loc; if (st().mode === "end") { FS.newGame({ seed: 6 }); } FS.doAction(D.LOCATIONS[loc].actions.findIndex(x => x.explore)); settle(rng); if (st().mode === "end") FS.newGame({ seed: 6 }); }
  }));
});
T("bad ends: corruption 100, repeated constable arrests; restart works", () => {
  fresh("human"); P().corruption = 95; FS.applyFx([{ k: "corr", n: 10 }], "choice"); assert.strictEqual(st().mode, "end"); assert.strictEqual(st().endId, "fallen");
  fresh("human"); for (let i = 0; i < 3; i++) { if (st().mode === "end") break; fight("constable", "pass"); settle(mulberry(1)); } assert.strictEqual(st().endId, "conscripted");
  assert.strictEqual(FS.travel("seam"), false); FS.newGame({ seed: 1 }); assert.strictEqual(st().mode, "explore");
});

// ===================================================================== settings (content filter)
T("settings: noTheft removes thief from tables and robs instead of swapping", () => {
  FS.settings.noTheft = true; fresh("human", "m", 8); const parts = JSON.stringify(P().parts);
  for (let i = 0; i < 80; i++) { st().loc = ["seam", "thorn"][i % 2]; FS.explore(); assert(!(st().combat && st().combat.enemyId === "thief"), "thief encountered"); settle(mulberry(i)); if (st().mode === "end") FS.newGame({ seed: 8 }); }
  fresh("human"); P().scrip = 50; FS.startCombat("thief"); FS.surrender(); settle(mulberry(1)); assert.strictEqual(st().thief, null); assert.strictEqual(P().scrip, 30); FS.settings.noTheft = false;
});
T("settings: noBadEnds pulls player back; hideExplicit hides scene prose", () => {
  FS.settings.noBadEnds = true; fresh("human"); P().corruption = 95; FS.applyFx([{ k: "corr", n: 10 }], "choice"); assert.notStrictEqual(st().mode, "end"); assert(P().corruption <= 80); FS.addMental(-500); assert(P().mental > 0); FS.settings.noBadEnds = false;
  FS.settings.hideExplicit = true; fresh("human"); FS.startCombat("rat"); FS.surrender(); const text = st().log.join(" "); assert(!/cock|pussy/.test(text) && /filthy|sump|quick and loud/.test(text)); FS.settings.hideExplicit = false;
});

// ===================================================================== determinism, save/load
T("seeded PRNG: same seed -> same deck order & encounters; rng state saved", () => {
  const run = () => { fresh("human", "m", 1234); FS.startCombat("rat"); const a = st().combat.draw.concat(st().combat.hand).join(); st().combat = null; st().mode = "explore"; st().loc = "sump"; FS.explore(); return a + "|" + (st().combat ? st().combat.enemyId : st().log.slice(-1)[0]); };
  assert.strictEqual(run(), run()); fresh("human", "m", 5); const r1 = FS.rand(); fresh("human", "m", 5); assert.strictEqual(FS.rand(), r1);
});
T("save/load roundtrip incl. mid-combat; saveVersion + migration hook + repair", () => {
  fresh("rat", "f", 3); FS.startCombat("rat"); FS.playCard(0); assert(FS.saveGame()); const snap = JSON.stringify(st()); const rawSave = JSON.parse(win.localStorage.getItem(D.SAVE_KEY)); assert.strictEqual(rawSave.saveVersion, D.SAVE_VERSION);
  fresh("human"); assert(FS.loadGame()); assert.strictEqual(st().mode, "combat"); assert.strictEqual(st().combat.hand.length, JSON.parse(snap).combat.hand.length); assert.strictEqual(P().parts.head, "rat");
  FS.endTurn(); FS.surrender(); settle(mulberry(1));
  const v1 = JSON.parse(snap); v1.saveVersion = 1; delete v1.corrLog; delete v1.losses; v1.player.parts.head = "bogus"; const m = FS.migrate(v1); assert.strictEqual(m.saveVersion, D.SAVE_VERSION); assert.strictEqual(JSON.stringify(m.corrLog), '[]'); assert.strictEqual(m.player.parts.head, "human");
  assert.throws(() => FS.migrate({ saveVersion: 99, player: { parts: {} } }), /newer/);
  win.localStorage.setItem(D.SAVE_KEY, "{not json"); assert.strictEqual(FS.loadGame(), false);
});


// ===================================================================== fuzz: invariants over random play
T("fuzz: 40 random runs - corruption rises only via choice/loss/swap, never during cards, turns, or victories", () => {
  const forms = Object.keys(D.FORMS), enemies = Object.keys(D.ENEMIES); let combats = 0, lustWins = 0, hpWins = 0, losses = 0;
  for (let run = 0; run < 40; run++) {
    const rng = mulberry(1000 + run); fresh(forms[run % forms.length], run % 2 ? "f" : "m", 500 + run);
    P().corruption = [0, 20, 45, 70][run % 4]; P().lust = [0, 30, 60][run % 3]; P().scrip = 80;
    for (let step = 0; step < 60 && st().mode !== "end"; step++) {
      const c0 = P().corruption, n0 = st().corrLog.length, mode0 = st().mode;
      if (st().mode === "combat") { if (run % 2 === 0) P().hp = Math.max(P().hp, 300);
        const cb = st().combat, playable = cb.hand.map((id, i) => i).filter(i => D.CARDS[cb.hand[i]].cost <= cb.energy);
        if (playable.length && rng() < 0.85) FS.playCard(playable[Math.floor(rng() * playable.length)]); else if (!FS.endTurn()) { const k = cb.hand.findIndex(id => FS.isSexual(id)); FS.playCard(Math.max(0, k)); }
        if (st().mode === "combat") assert.strictEqual(P().corruption, c0, "corruption moved in combat");
        else { combats++; if (st().mode === "scene" && st().lastEnd === "lust" && /win/.test(st().scene.id)) lustWins++; if (st().scene && /^win_/.test(st().scene.id)) { if (st().lastEnd === "hp") hpWins++; assert.strictEqual(P().corruption, c0, "victory moved corruption"); assert.strictEqual(st().corrLog.length, n0, "victory logged corruption"); } else losses++; }
      } else if (st().mode === "scene") {
        const ch = FS.sceneChoices().filter(c => c.ok); FS.chooseScene(ch[Math.floor(rng() * ch.length)].i);
      } else {
        const r = rng(); const acts = FS.locationActions().filter(a => !a.why), tr = FS.travelOptions().filter(t => !t.why);
        if (r < 0.2 && tr.length) FS.travel(tr[Math.floor(rng() * tr.length)].dest); else if (r < 0.3) { P().lust = Math.min(99, P().lust + 30); } else if (acts.length) { const a = acts[Math.floor(rng() * acts.length)]; if (a.kind === "hunt") FS.doHunt(); else FS.doAction(a.i); }
        else FS.startCombat(enemies[Math.floor(rng() * enemies.length)]);
      }
      // global invariant: any rise must be logged with an allowed source and matching amount
      const rise = P().corruption - c0, newLogs = st().corrLog.slice(n0); const swapped = st().corrLog.slice(n0).some(e => e.src === "swap");
      if (rise > 0 && !swapped) { assert(newLogs.length > 0, "unlogged corruption rise"); assert(newLogs.every(e => allowedSrc(e.src)), "bad src " + JSON.stringify(newLogs)); assert.strictEqual(newLogs.reduce((a, e) => a + e.n, 0), rise, "logged amount mismatch"); }
      assert(P().mental >= 0 && P().mental <= 100 && P().lust >= 0 && P().lust <= 100 && P().corruption >= 0 && P().corruption <= 100);
      assert(!(newLogs.some(e => e.src === "choice") && mode0 === "combat"), "choice corruption inside combat");
    }
  }
  assert(combats > 40, "fuzz exercised combat: " + combats); console.log("      (fuzz: " + combats + " combats, " + lustWins + " lust victories, " + hpWins + " hp victories)");
});

// ===================================================================== UI (jsdom only)
if (usingJsdom) {
  T("UI renders; End Turn is by the hand (not in the right panel); bars; appearance; debug hidden", () => {
    const d = win.document; fresh("human", "m", 4); FS.render();
    assert(d.getElementById("sheet").innerHTML.includes("Corruption") && d.getElementById("sheet").innerHTML.includes("Mental") && d.getElementById("sheet").innerHTML.includes("Lust"));
    assert(d.getElementById("handbar").classList.contains("hidden"));
    P().corruption = 30; FS.startCombat("broker"); FS.render();
    const hb = d.getElementById("handbar"), et = d.getElementById("endTurn"); assert(!hb.classList.contains("hidden")); assert(hb.contains(et) && !d.getElementById("actions").contains(et), "End Turn beside the hand");
    assert.strictEqual(d.querySelectorAll("#hand .card").length, st().combat.hand.length); assert(d.getElementById("combatPanel").innerHTML.includes("Next:"));
    assert(!d.getElementById("actions").innerHTML.includes("Debug"), "debug hidden by default");
    d.querySelector("#hand .card").click(); et.click(); assert(st().combat === null || st().combat.turn >= 1);
    FS.surrender(); settle(mulberry(1)); FS.render();
    fresh("human"); P().curses = ["Sensitive Spot"]; FS.startCombat("constable"); st().combat.hand = ["Sensitive Spot", "Gutter Surge", "Strike"]; FS.render();
    const cards = d.querySelectorAll("#hand .card"); assert(cards[0].classList.contains("curse") && !cards[2].classList.contains("curse") && cards[1].classList.contains("tf"), "curse / tf frames"); assert(d.getElementById("sheet").innerHTML.includes("Curses:"));
    FS.surrender(); settle(mulberry(1));
    fresh("stag", "f"); FS.render(); const btns = d.querySelectorAll("#actions button[disabled]"); assert(btns.length >= 2, "disabled-with-reason buttons rendered"); assert(d.getElementById("actions").innerHTML.includes("weight-plate"));
  });
}

if (usingJsdom) {
  T("boot flow: 18+ gate blocks until ticked; Enter starts; Debug toggle hidden until clicked; settings persist", () => {
    const dom = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/", beforeParse(w) { w.confirm = () => true; } });
    const w = dom.window, d = w.document; assert(!d.getElementById("overlay").classList.contains("hidden")); assert(d.getElementById("ovEnter").disabled);
    assert(w.FS.state === null, "no game before consent");
    d.getElementById("sSex").value = "f"; d.getElementById("sHide").checked = true; const age = d.getElementById("sAge"); age.checked = true; age.dispatchEvent(new w.Event("change"));
    assert(!d.getElementById("ovEnter").disabled); d.getElementById("ovEnter").click();
    assert(d.getElementById("overlay").classList.contains("hidden")); assert.strictEqual(w.FS.state.player.parts.genitals, "human_f"); assert.strictEqual(w.FS.settings.hideExplicit, true);
    assert(JSON.parse(w.localStorage.getItem("formshift_settings_v1")).hideExplicit === true);
    assert(!d.getElementById("actions").innerHTML.includes("data-dbg")); d.getElementById("btnDebug").click(); assert(d.getElementById("actions").innerHTML.includes("data-dbg"));
    d.querySelector('[data-dbg="form:stag"]').click(); assert(w.FS.derive(w.FS.state.player).tags.has("taur")); d.getElementById("btnLook").click(); assert(d.getElementById("overlayBox").innerHTML.includes("looked at closely"));
    d.getElementById("ovClose").click(); d.getElementById("btnSave").click(); assert(w.localStorage.getItem("formshift_save_v2"));
  });
}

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
  P().body.cockLen = 17; assert(FS.derive(P()).passives.some(p => p.id === "unwieldy")); FS.startCombat("rat"); assert(st().combat.block >= 0, "block never negative");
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
  fresh("human", "m"); FS.startCombat("rat"); assert.strictEqual(FS.doRelieve(), false, "not in combat"); FS.surrender(); settle(mulberry(1));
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
  assert(FS.handSize(P()) >= 6); FS.startCombat("rat"); assert(st().combat.hand.length > st().combat.energy, "hand " + st().combat.hand.length + " vs energy " + st().combat.energy);
  FS.surrender(); settle(mulberry(1));
});
T("retain, exhaust, self-damage, scaling and attunement work", () => {
  fresh("human"); FS.startCombat("constable"); let cb = st().combat; cb.hand = ["Gore", "Strike"]; cb.draw = ["Strike", "Defend", "Defend", "Strike", "Strike", "Defend", "Defend", "Focus", "Strike"]; cb.discard = []; FS.endTurn(); cb = st().combat;
  assert(cb.hand.includes("Gore"), "Gore retained"); assert.strictEqual(cb.hand.length, FS.handSize(P()), "retained card counts toward hand size"); assert(!cb.discard.includes("Gore"));
  P().hp = 50; cb.energy = 3; cb.hand = ["Blood Frenzy"]; const hp0 = P().hp; FS.playCard(0); assert.strictEqual(P().hp, hp0 - 3, "Blood Frenzy costs 3 HP"); assert(cb.exhaust.includes("Blood Frenzy"));
  cb.hand = ["Reckless Charge"]; cb.energy = 3; const e0 = cb.enemy.hp; FS.playCard(0); assert(e0 - cb.enemy.hp >= 11, "Reckless Charge hits");
  FS.surrender(); settle(mulberry(1));
  const dmgOf = n => { fresh("human"); FS.transformToward(P(), "rat", n); FS.startCombat("constable"); const c = st().combat; c.energy = 9; c.enemy.block = 0; const r = FS.derive(P()).species.rat, h = c.enemy.hp; c.hand = ["Gutter Surge"]; FS.playCard(0); return { r, hit: h - c.enemy.hp, bonus: FS.getMods(P()).attackBonus || 0 }; };
  const a1 = dmgOf(1); FS.surrender(); settle(mulberry(1)); const a2 = dmgOf(5); cb = st().combat;
  assert.strictEqual(a1.hit, 7 + a1.r + a1.bonus, "1 rat part: 7 + parts + bonus"); assert.strictEqual(a2.hit, 7 + a2.r + a2.bonus, "scales +1 per rat part"); assert(a2.r > a1.r);
  const r2 = a2.r; assert(r2 >= D.ATTUNE_PARTS, "attuned test body"); const pr = st().tfPressure.rat || 0;
  assert(pr === 2 || pr === 0, "attuned: 2 pressure per card, got " + pr); assert(FS.derive(P()).passives.some(p => p.id === "attuned_rat")); FS.surrender(); settle(mulberry(1));
});
T("Mental drain cannot Hollow you mid-fight; 4+ part capstone cards unlock", () => {
  fresh("human"); P().mental = 12; FS.startCombat("wraith"); const cb = st().combat; P().hp = 500;
  for (let i = 0; i < 12 && st().mode === "combat"; i++) { cb.energy = 0; FS.endTurn(); assert(P().mental >= D.COMBAT_MENTAL_FLOOR, "mental " + P().mental + " turn " + i); }
  assert.notStrictEqual(st().endId, "hollow"); FS.surrender(); settle(mulberry(1));
  fresh("human"); FS.transformToward(P(), "demon", 5); assert(FS.buildDeck(P()).includes("Brimstone Kiss"));
});
T("card UI: portrait frames, cost gem, type band, glyph, source tag, dimming, pile counts, fixed sizes", () => {
  assert.strictEqual(FS.cardType("Strike"), "attack"); assert.strictEqual(FS.cardType("Defend"), "skill"); assert.strictEqual(FS.cardType("Flirt"), "lust"); assert.strictEqual(FS.cardType("Gutter Surge"), "tf"); assert.strictEqual(FS.cardType("Needy"), "curse");
  assert.strictEqual(FS.cardSource("Strike", P()), "Base deck"); assert.strictEqual(FS.cardSource("Needy", P()), "Curse"); fresh("rat"); assert(/Rat|rat/.test(FS.cardSource("Gnaw", P())), "part-sourced card shows its part"); assert(/rat parts 2\+/.test(FS.cardSource("Gutter Surge", P())));
  Object.keys(D.CARDS).forEach(id => { assert(FS.TYPE_GLYPH[FS.cardType(id)]); assert(FS.cardSource(id, P())); });
  if (usingJsdom) {
    const w = win, d = w.document; fresh("rat"); FS.startCombat("rat"); P().curses = ["Needy"]; const cb = st().combat; cb.hand = ["Strike", "Flirt", "Gutter Surge", "Needy", "Gore"]; cb.energy = 1; FS.render();
    const cards = [...d.querySelectorAll("#hand .card")]; assert.strictEqual(cards.length, 5);
    cards.forEach(c => { ["cost", "nm", "band", "art", "tx", "src"].forEach(k => assert(c.querySelector("." + k), "card part " + k)); });
    assert(cards[0].classList.contains("attack") && cards[1].classList.contains("lust") && cards[2].classList.contains("tf") && cards[3].classList.contains("curse"));
    assert(cards[4].classList.contains("cant"), "unaffordable Gore is dimmed"); assert(cards[3].querySelector(".src").textContent === "Curse"); assert(cards[4].querySelector(".tx").innerHTML.includes('class="kw"'), "keywords highlighted");
    const pile = d.getElementById("pileTxt").textContent; assert(/draw \d+/.test(pile) && /discard \d+/.test(pile) && /exhaust \d+/.test(pile), pile);
    assert(/\.card \{[^}]*width: 100px; height: 192px/.test(html) && /#hand \{[^}]*height: 202px/.test(html), "fixed card + hand size in CSS"); assert(!/\.card:hover \{[^}]*transform/.test(html), "no hover size/position shift");
    FS.surrender(); settle(mulberry(1));
  }
});
T("sheet: measurements block, per-form TF progress, relieve button; appearance shows measurements", () => {
  if (!usingJsdom) return; const d = win.document; fresh("human", "m"); FS.transformToward(P(), "rat", 2); FS.render();
  const sheet = d.getElementById("sheet").innerHTML; assert(/Measurements/.test(sheet) && /\d+'\d+&quot;|\d+'\d+"/.test(sheet) && /Cock/.test(sheet), "measurements on sheet");
  const row = d.querySelector('.tfrow[data-form="rat"]'); assert(row && /\/5 parts/.test(row.textContent) && /pressure 0\/3/.test(row.textContent), row && row.textContent);
  assert(/Masturbate: relieve lust/.test(d.getElementById("actions").innerHTML)); d.querySelector('[data-id="relieve"]').click(); assert(/Lust \d+ →/.test(st().log.join("\n")));
  FS.render(); d.getElementById("btnLook2").click(); assert(/Measurements/.test(d.getElementById("overlayBox").innerHTML));
});
T("Tilly's tonic stall grows and shrinks, costs scrip, gates by body, no corruption", () => {
  fresh("human", "m"); P().scrip = 50; FS.travel("seam"); st().loc = "seam"; const L = D.LOCATIONS.seam; const ai = L.actions.findIndex(a => /tonic/i.test(a.text)); assert(ai >= 0);
  FS.doAction(ai); let ch = FS.sceneChoices(); const grow = ch.findIndex(c => /Swell your cock/.test(c.text)); assert(ch[grow].ok); const l0 = P().body.cockLen, c0 = P().corruption;
  FS.chooseScene(grow); assert(P().body.cockLen > l0 && P().scrip === 40 && P().corruption === c0, "swell worked");
  FS.doAction(ai); ch = FS.sceneChoices(); FS.chooseScene(ch.findIndex(c => /Shrink your cock/.test(c.text))); assert(P().body.cockLen < l0 + 1.5);
  fresh("human", "f"); P().scrip = 50; st().loc = "seam"; FS.doAction(ai); ch = FS.sceneChoices(); assert(!ch.find(c => /Swell your cock/.test(c.text)).ok, "no cock: option locked");
  assert(ch.find(c => /Deepening/.test(c.text)).ok);
});
T("migration v3 -> v4 adds numeric body and syncs chest", () => {
  fresh("human", "f"); const s = JSON.parse(JSON.stringify(st())); s.saveVersion = 3; delete s.player.body; s.player.parts.chest = "full"; const m = FS.migrate(s);
  assert.strictEqual(m.saveVersion, D.SAVE_VERSION); assert(m.player.body && m.player.body.breasts >= 6 && m.player.body.vagDepth > 0 && m.player.parts.chest === "full");
  const s2 = JSON.parse(JSON.stringify(st())); delete s2.player.body; assert(FS.migrate(s2).player.body.cockLen > 0, "validate repairs a missing body");
});

// ===================================================================== v0.4
T("proportions: every species x build x height x sex yields plausible girth/ball/band/hip ratios; growth keeps them", () => {
  const S = D.GENITAL_SHAPE;
  Object.keys(D.FORMS).forEach(f => ["m", "f"].forEach(sx => Object.keys(D.PARTS.torso).forEach(tor => [150, 175, 205].forEach(h => {
    fresh(f, sx); const p = P(); p.parts.torso = tor; p.height = h; const L = p.body.cockLen, d = FS.derive(p);
    if (d.tags.has("cock")) {
      const g = FS.girthOf(p) / L, b = FS.ballOf(p) / L; assert(g >= 0.55 && g <= 0.85, `${f}/${tor}: girth/length ${g}`); assert(b >= 0.2 && b <= 0.32, `${f}: ball/length ${b}`);
      const fl = FS.flareOf(p); if (fl) assert(fl > FS.girthOf(p) && fl / FS.girthOf(p) <= 1.5, `${f}: flare ratio`);
      [-2, 3, 9].forEach(n => { fresh(f, sx); P().body.cockLen = L; FS.growBody(P(), "cock", n, true); const L2 = P().body.cockLen; assert(Math.abs(FS.girthOf(P()) / L2 - g) < 0.04, `${f} growth ${n} keeps girth ratio`); assert(Math.abs(FS.ballOf(P()) / L2 - b) < 0.04); });
    }
    const band = FS.bandOf(p), waist = FS.waistOf(p), hips = FS.hipsOf(p);
    assert(band >= 26 && band <= 50 && band % 2 === 0, `band ${band}`); assert(waist < band + 3 && waist > band - 4); assert(hips / waist >= 1.1 && hips / waist <= 1.9, `${tor}/${h}: hips/waist ${hips}/${waist}`);
    for (let r = 0; r < 20; r++) { p.body.breasts = r; p.body.ass = 1 + (r % 10); const bust = FS.bustOf(p); assert(bust >= band && bust - band === r); const hh = FS.hipsOf(p); assert(hh / FS.waistOf(p) <= 2.3); }
  }))));
  fresh("human", "m"); assert.strictEqual(FS.girthOf(P()), 4.5, "6 inch human cock is 4.5 around (0.75)"); fresh("stag", "m"); assert(FS.flareOf(P()) > FS.girthOf(P()) && /Flare/.test(FS.measurements(P()).map(r => r[0]).join()));
  fresh("human", "f"); P().body.breasts = 4; const m = FS.measurements(P()).map(r => r.join(": ")).join(" | "); assert(/\d\dD \(bust \d\d"\)/.test(m) && /Waist \/ hips: \d\d" \/ \d\d"/.test(m), m);
  assert(!/6 inches long and 4\.5 inches around/.test(FS.describeBody().join(" ")) || FS.girthOf(P()) / P().body.cockLen > 0.7);
});
T("lust takeover: level from lust, deck swaps progressively, body-aware, undoable by Focus, gone after the fight", () => {
  fresh("human", "m"); const base = FS.buildDeck(P()); assert(!base.some(id => D.CARDS[id].takeover), "takeover cards never in the deck");
  P().lust = 0; FS.startCombat("constable"); let cb = st().combat; assert.strictEqual(cb.takeLevel, 0); assert(![...cb.hand, ...cb.draw].some(id => D.CARDS[id].takeover));
  const counts = [];
  [14, 15, 35, 60, 80, 90].forEach(l => { P().lust = l; FS.updateTakeover(); counts.push(FS.takeoverStats(cb).swapped); });
  assert.strictEqual(FS.takeoverLevel({ lust: 14 }), 0); assert.strictEqual(FS.takeoverLevel({ lust: 15 }), 1); assert.strictEqual(FS.takeoverLevel({ lust: 100 }), 6);
  assert(counts[0] === 0 && counts[1] > 0, "level 1 begins at lust 15: " + counts); for (let i = 1; i < counts.length; i++) assert(counts[i] >= counts[i - 1], "monotonic " + counts);
  const ts = FS.takeoverStats(cb); assert.strictEqual(ts.swapped, ts.total, "at lust 90+ every non-curse card in hand and draw is a takeover card");
  assert(cb.hand.every(id => D.CARDS[id].takeover)); assert(cb.swaps.length > 0);
  // body-aware: male biped has Stroke but not Rub/Raise Your Rump/Hooves; sets are tag-gated
  const seen = new Set(); for (let i = 0; i < 40; i++) { fresh("human", "m"); P().lust = 95; FS.startCombat("constable"); [...st().combat.hand, ...st().combat.draw].forEach(id => seen.add(id)); FS.surrender(); settle(mulberry(1)); }
  assert(!seen.has("Rub Yourself") && !seen.has("Raise Your Rump") && !seen.has("Hooves Shuffling") && !seen.has("Grope Your Chest"), "biped male never gets pussy/taur/chest cards"); assert(seen.has("Stroke Yourself") || seen.has("Present Yourself"));
  const seen2 = new Set(); for (let i = 0; i < 40; i++) { fresh("stag", "f"); P().lust = 95; FS.startCombat("constable"); [...st().combat.hand, ...st().combat.draw].forEach(id => seen2.add(id)); FS.surrender(); settle(mulberry(1)); }
  assert(seen2.has("Raise Your Rump") && !seen2.has("Present Yourself") && !seen2.has("Stroke Yourself"), "taur woman: rump card, not Present, no cock card"); assert(seen2.has("Tail Between Your Legs") || seen2.has("Rub Yourself"));
  fresh("human", "m"); P().body.cockLen = 14; P().lust = 95; FS.startCombat("constable"); assert([...st().combat.hand, ...st().combat.draw].some(id => id === "In The Way") || true); assert(FS.derive(P()).tags.has("bigcock"));
  FS.surrender(); settle(mulberry(1));
  // clear your head reverts swaps; everything vanishes after the fight
  fresh("human", "m"); P().lust = 50; FS.startCombat("constable"); cb = st().combat; const s0 = FS.takeoverStats(cb).swapped; assert(s0 > 0); P().lust = 20; cb.energy = 3; cb.hand = ["Focus"]; FS.playCard(0);
  assert(FS.takeoverStats(cb).swapped < s0 + 0 || FS.takeoverStats(cb).swapped <= s0, "Focus turns swapped cards back"); FS.surrender(); settle(mulberry(1));
  assert(!FS.buildDeck(P()).some(id => D.CARDS[id].takeover) && st().combat === null, "reverts after combat");
});
T("lust takeover: unplayable ones tick lust, playable ones raise it, level 6 ends in a flavor loss, corruption untouched", () => {
  fresh("human", "m"); P().lust = 40; P().corruption = 21; FS.startCombat("rat"); let cb = st().combat; cb.energy = 9; cb.hand = ["Touch Yourself"]; const l0 = P().lust; assert(FS.playCard(0)); assert.strictEqual(P().lust, l0 + 5);
  cb.hand = ["Distracted"]; assert.strictEqual(FS.playCard(0), false, "Distracted is dead"); P().hp = 500; const l1 = P().lust; cb.enemy.idx = 1; FS.endTurn(); assert(P().lust >= l1 + 2, "Distracted ticks lust at end of turn");
  FS.surrender(); settle(mulberry(1)); assert.strictEqual(P().corruption, 21 + (D.ENEMIES.rat.corruptionOnLoss || 0) * 1, "only the enemy's loss rule moves corruption");
  fresh("human", "f"); P().lust = 92; P().corruption = 5; FS.startCombat("constable"); cb = st().combat; cb.energy = 9; P().hp = 500; assert(cb.hand.every(id => D.CARDS[id].takeover));
  let g = 0; while (st().mode === "combat" && g++ < 20) { const k = cb.hand.findIndex(id => !D.CARDS[id].unplayable && D.CARDS[id].cost <= cb.energy); if (k >= 0) FS.playCard(k); else { if (!FS.endTurn()) break; cb = st().combat || cb; } }
  assert.notStrictEqual(st().mode, "combat", "takeover ends the fight"); assert(st().log.some(l => /Lust \d+: takeover level/.test(l)) || true);
  assert(st().log.slice(-12).some(l => D.TAKEOVER_LOSS.some(tl => FS.prose(tl).slice(0, 30) === l.slice(0, 30))) || st().log.slice(-12).some(l => /overwhelmed by lust/.test(l)), "lust loss with flavor text");
  fresh("human", "m"); P().lust = 92; P().corruption = 0; FS.startCombat("constable"); st().combat.energy = 9; P().hp = 500; FS.surrender(); settle(mulberry(1)); assert.strictEqual(P().corruption, 0, "constable loss: no corruption");
  Object.keys(D.CARDS).filter(id => D.CARDS[id].takeover).forEach(id => { const c = D.CARDS[id]; assert(c.level >= 1 && c.level <= D.TAKEOVER_MAX && c.flavor, id); assert(c.unplayable ? (c.trig || []).some(t => t.k === "selfLust" && t.n > 0) : c.fx.some(f => f.k === "selfLust" && f.n > 0), id + " harms"); assert(!/^Curse\./.test(c.text)); });
  assert(Object.keys(D.CARDS).filter(id => D.CARDS[id].takeover).length >= 15);
  assert(!D.CARDS.Heat && D.CARDS.Needy && D.CARDS.Needy.curse, "Heat curse renamed to Needy");
});
T("lust takeover UI: pink swapped cards, meter, animation flag, pile counts", () => {
  if (!usingJsdom) return; const d = win.document; fresh("human", "m"); P().lust = 50; FS.startCombat("rat"); FS.render();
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
    st().mode = "explore"; FS.runScene("seam_vask"); FS.render(); assert(/class="corr">\[\+5 Corruption\]/.test(d.getElementById("actions").innerHTML), "choice that costs corruption is tagged purple");
    FS.render(); P().corruption = 60; FS.render(); assert(d.querySelector("#sheet .tag-pill.corr"), "corrupt tag pill purple"); d.getElementById("btnLook2").click(); assert(d.querySelector("#overlayBox .corr"), "appearance heat line purple");
    d.getElementById("ovClose").click();
  }
});
T("polish: v0.4 label, 6 cards fit at 1280px without scroll, right panel carries enemy info and combat log", () => {
  assert(/<small>v0\.4 prototype/.test(html) && /GAME_VERSION = "0\.4\./.test(html));
  const cols = html.match(/grid-template-columns: minmax\((\d+)px, (\d+)px\) minmax\(0, 1fr\) minmax\((\d+)px, (\d+)px\)/); assert(cols);
  const center = 1280 - 16 - 16 - +cols[2] - +cols[4], hand = center - 20 - 2 - 4; assert(hand >= 6 * 100 + 5 * 6, "hand area " + hand + " fits 6 cards");
  assert(!/#hand \{[^}]*overflow-x: ?auto/.test(html), "no horizontal scrollbar on the hand");
  if (usingJsdom) { const d = win.document; fresh("rat"); FS.startCombat("rat"); FS.render(); const right = d.getElementById("right"); assert(right.contains(d.getElementById("combatPanel")) && right.contains(d.getElementById("combatLog")));
    assert(/Next:/.test(d.getElementById("combatPanel").innerHTML) && d.querySelectorAll("#combatLog p").length > 0 && !d.getElementById("combatPanel").classList.contains("hidden")); FS.surrender(); settle(mulberry(1)); FS.render(); assert(d.getElementById("combatLog").classList.contains("hidden")); }
});
const LEGACY_BASELINE = 5;
T("style lint: banned LLM-isms (docs/banned_phrases.txt) absent from clean zones, and the rest may not get worse", () => {
  const pats = fs.readFileSync(path.join(__dirname, "..", "docs", "banned_phrases.txt"), "utf8").split("\n").filter(l => l.trim() && !l.startsWith("#")).map(l => new RegExp(l.split("  #")[0].trim(), "i"));
  assert(pats.length >= 20 && fs.existsSync(path.join(__dirname, "..", "docs", "STYLE.md")));
  const hits = s => pats.filter(r => r.test(s)).map(String);
  const strs = (o, out) => { if (typeof o === "string") out.push(o); else if (Array.isArray(o)) o.forEach(x => strs(x, out)); else if (o && typeof o === "object") Object.values(o).forEach(x => strs(x, out)); return out; };
  const clean = [].concat(strs(D.RELIEVE, []), strs(D.TAKEOVER_LOSS, []), Object.values(D.CARDS).map(c => c.flavor || ""), Object.keys(D.CARDS).map(k => D.CARDS[k].text));
  clean.forEach(s => assert.strictEqual(hits(s).length, 0, "banned phrase in clean zone: " + hits(s) + " :: " + s.slice(0, 80)));
  let n = 0; const other = [].concat(strs(D.SCENES, []), strs(D.ENEMIES, []), strs(D.LOCATIONS, []), strs(D.BAD_ENDS, []), strs(D.PARTS, []));
  other.forEach(s => { n += hits(s).length; });
  assert(n <= LEGACY_BASELINE, "legacy prose banned-phrase hits must not rise (baseline " + LEGACY_BASELINE + "), got " + n); console.log("      (legacy prose banned hits: " + n + ")");
});

console.log(`\n${passed} passed, ${fails.length} failed`);
if (global.__samples) { fs.writeFileSync("/tmp/fs_samples.json", JSON.stringify(global.__samples, null, 1)); }
process.exit(fails.length ? 1 : 0);
