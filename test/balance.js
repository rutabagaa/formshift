// SANITY SIM ONLY (v0.4): the owner wants an unbalanced game, so this is a crash/invariant smoke run, NOT a tuning target.
// It plays N fights per form x enemy with a simple bot and prints win rates; nothing here should be tuned to hit a band.
// Run: node test/balance.js [N seeds=60] [file.html]
// Each fight: a fresh character of the form (full HP, lust 0, Mental 70, no curses) vs one enemy.
// The bot commits to the closer victory track (HP or lust), plays the most progress per energy, blocks when hit hard,
// uses Focus when lust runs high, and respects unplayable/junk/retain. It is a rough "reasonable player", not an optimiser.
let JSDOM; for (const p of ["jsdom", "/tmp/jsd/node_modules/jsdom"]) { try { JSDOM = require(p).JSDOM; break; } catch (e) {} }
if (!JSDOM) { console.log("jsdom required (npm i jsdom)"); process.exit(1); }
const fs = require("fs"), path = require("path");
const N = +process.argv[2] || 60, file = process.argv[3] || path.join(__dirname, "..", "formshift_prototype.html");
const dom = new JSDOM(fs.readFileSync(file, "utf8"), { runScripts: "dangerously", url: "http://localhost/", beforeParse(w) { w.__FS_NOBOOT = true; } });
const FS = dom.window.FS, D = FS.DATA;
// optional live tuning experiments: BAL='{"rat":{"hp":1.3,"dmg":1.2,"lust":1.1,"lustMax":1.2}}' node test/balance.js  (multipliers; not saved)
if (process.env.BAL) { const o = JSON.parse(process.env.BAL); Object.keys(o).forEach(k => { const E = D.ENEMIES[k], m = o[k]; if (m.hp) E.hp = Math.round(E.hp * m.hp); if (m.lustMax) E.lust.max = Math.round(E.lust.max * m.lustMax);
  E.pattern.forEach(it => { if (it.dmg && m.dmg) it.dmg = Math.round(it.dmg * m.dmg); if (it.lust && m.lust) it.lust = Math.round(it.lust * m.lust); }); }); }
function setForm(f, sex) { const F = D.FORMS[f], p = FS.state.player; Object.keys(F.parts).forEach(s => FS.setPart(p, s, F.parts[s])); FS.setPart(p, "genitals", F.species + "_" + sex); FS.setPart(p, "torso", F.torso); p.hp = FS.derive(p).maxHp; }
function fight(enemy) {
  FS.startCombat(enemy); let guard = 0;
  while (FS.state.mode === "combat" && guard++ < 600) {
    const cb = FS.state.combat, p = FS.state.player, E = D.ENEMIES[cb.enemyId], e = cb.enemy, it = FS.intentOf(cb);
    const lustOK = E.lust.max > 0, mult = lustOK ? FS.enemyLustMult(E, p) : 0;
    const hpFrac = 1 - e.hp / e.maxHp, lustFrac = lustOK ? e.lust / e.lustMax : 0;
    const lustTrack = lustOK && mult > 0 && (lustFrac >= hpFrac * 0.9 || mult >= 1);
    const incoming = (it.dmg || 0) - cb.block;
    let played = false;
    for (let k = 0; k < 12 && !played; k++) {
      const hand = cb.hand.map((id, i) => ({ id, i, c: D.CARDS[id] })).filter(x => x.c.cost <= cb.energy && !x.c.unplayable);
      const score = x => {
        let s = 0;
        x.c.fx.forEach(f => {
          const n = f.n + (f.scale ? f.scale.n * (FS.derive(p).species[f.scale.sp] || 0) : 0);
          if (f.k === "dmg") s += n * (lustTrack ? 0.35 : 1) * (e.block ? 0.8 : 1);
          if (f.k === "lust" && lustOK) s += n * mult * (e.maxHp / Math.max(1, e.lustMax)) * (lustTrack ? 1.3 : 0.45);
          if (f.k === "block") s += n * (incoming > 0 ? 0.9 : 0.25);
          if (f.k === "draw") s += 3.5 * n;
          if (f.k === "selfLust") s += n < 0 ? -n * (p.lust > 50 ? 1.1 : 0.2) : -n * (p.lust > 55 ? 2.5 : 0.7);
          if (f.k === "selfDmg") s -= n * 0.8;
        });
        if (x.c.junk) s -= 1; if (x.c.clear) s += 1;
        return s / Math.max(0.6, x.c.cost + 0.25 * (x.c.cost === 0 ? 0 : 0));
      };
      hand.sort((a, b) => score(b) - score(a));
      if (hand.length && score(hand[0]) > 0.4) { FS.playCard(hand[0].i); played = true; } else break;
    }
    if (!played && FS.state.mode === "combat") { if (!FS.endTurn()) { const kk = cb.hand.findIndex(id => FS.isSexual(id)); FS.playCard(Math.max(0, kk)); } }
  }
  return FS.state.lastEnd;
}
const enemies = Object.keys(D.ENEMIES).filter(e => e !== "thief" || true), forms = Object.keys(D.FORMS), table = {}, totals = {};
for (const f of forms) {
  table[f] = {}; let sum = 0, cnt = 0;
  for (const e of enemies) {
    let wins = 0, byLust = 0;
    for (let i = 0; i < N; i++) {
      FS.newGame({ seed: i + 1, sex: "m", skipIntro: true }); setForm(f, "m"); const L0 = FS.state.losses[e] || 0;
      const how = fight(e); const won = (FS.state.losses[e] || 0) === L0; if (won) { wins++; if (how === "lust") byLust++; }
      FS.state.mode = "explore"; FS.state.scene = null;
    }
    table[f][e] = { win: wins / N, lust: byLust / N }; sum += wins / N; cnt++;
    if (process.env.LUSTSHARE) console.log(f, e, "lust-wins", Math.round(100 * byLust / N) + "%");
  }
  totals[f] = sum / cnt;
}
const pct = x => String(Math.round(x * 100)).padStart(3) + "%";
console.log("form    " + enemies.map(e => e.padStart(10)).join("") + "     mean");
forms.forEach(f => console.log(f.padEnd(8) + enemies.map(e => pct(table[f][e].win).padStart(10)).join("") + pct(totals[f]).padStart(9)));
console.log("(" + N + " fights per cell, fresh character each; win = HP or lust victory)");
