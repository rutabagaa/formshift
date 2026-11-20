// ---------------------------------------------------------------- src/dialogue.js: Disco-style conversations (docs/FORMATS.md, dialogue), speech filters
// state.talk = { npc, conv, node } while a conversation runs (state.mode "talk"). Lines go to the main log; choices render as numbered lines under it.
const talkDef = (npc, conv) => (DIALOGUE[npc] && conv !== "shared" && DIALOGUE[npc][conv]) || null;
const dNode = (npc, conv, id) => { const D = DIALOGUE[npc] || {}, C = talkDef(npc, conv) || {}; return (C.nodes || {})[id] || (D.shared || {})[id] || null; };
function nodeSeen(npc, s) {   // "node" (this conversation, else any of the NPC's), "conv.node"
  if (!npc || !npcDef(npc)) return false; const seen = npcRec(npc).seen;
  if (s.includes(".")) return !!seen[s];
  if (state.talk && state.talk.npc === npc && seen[state.talk.conv + "." + s]) return true;
  return Object.keys(seen).some(k => k.endsWith("." + s));
}
// Conversations you can start with an NPC right now: every conversation whose cond holds (and that does not say talk: false), in file order
const talksWith = npc => Object.keys(DIALOGUE[npc] || {}).filter(k => k !== "shared" && DIALOGUE[npc][k].talk !== false && checkCond(DIALOGUE[npc][k].cond));
function startTalk(npc, conv, fromFx) {
  const C = talkDef(npc, conv); if (!C) return false;
  if (!fromFx) { if (!ashore() || !npcsHere().includes(npc) || !talksWith(npc).includes(conv)) return false; state.hand = null; state.turnCount++; advance(C.h == null ? TALK_HOURS : C.h); }
  state.mode = "talk"; state.scene = null; state.talk = { npc, conv, node: null }; meetNpc(npc); { const r = npcRec(npc); r.talks = (r.talks || 0) + 1; }   // talks: [if firsttalk] state.leadFrom = state.log.length;
  showNode(C.start); return true;
}
const npcLabel = npc => (npcDef(npc) ? npcName(npc) : "Someone").toUpperCase();
function showNode(id, again) {
  const t = state.talk, n = t && dNode(t.npc, t.conv, id); if (!n) { endTalk(); return; }
  t.node = id; const r = npcRec(t.npc), key = t.conv + "." + id;
  if (n.fx) applyFx(n.fx, "auto"); if (state.mode !== "talk") { state.talk = null; return; }
  if (n.narr && !again) log("*" + prose(n.narr) + "*");   // narration only on arrival, not on a back: return
  const alt = (n.alt || []).find(a => checkCond(a.cond)), line = again && n.again ? n.again : alt ? alt.say : n.say;
  if (line) log(npcLabel(t.npc) + ": " + prose(line));
  (n.interject || []).forEach(x => { if (x.say && checkCond(x.cond)) log("*" + (x.who ? prose(x.who) : "A voice in your body").toUpperCase() + ": " + prose(x.say) + "*"); });
  r.seen[key] = true;
}
// ---- choices
const choiceKey = (t, ch, i) => t.conv + "." + t.node + "." + (ch.id || i);
const checkMods = ch => Object.keys((ch.check && ch.check.mods) || {}).filter(tg => hasTag(state.player, tg) || !!derive(state.player).species[tg]).reduce((s, tg) => s + ch.check.mods[tg], 0);
const checkPct = ch => clamp((11 - (ch.check.dc - statOf(state.player, ch.check.stat) - checkMods(ch))) / 10, 0, 1);
function nodeChoices() {   // the node's choices plus any interject choices whose cond holds; the same list (and order) for rendering and choosing
  const t = state.talk, n = t && dNode(t.npc, t.conv, t.node); if (!n) return [];
  const list = (n.choices || []).concat((n.interject || []).filter(x => x.choice && checkCond(x.cond)).map(x => Object.assign({ voice: true }, x.choice)));
  // they call you by your body's name: on the conversation's first node, offer to correct them (once per body name, per NPC)
  const fix = npcRec(t.npc).nameFix;
  if (NPCS[t.npc] && misnamed() && t.node === talkDef(t.npc, t.conv).start && !(fix && fix.as === perceivedName(state.player)))
    list.push({ id: "correct_name", text: US.correctName(trueName()), fx: [{ k: "correctName" }], back: t.node, filter: false });
  return list.length ? list : [{ text: (typeof US !== "undefined" && US.talkLeave) || "Leave.", next: "end", filter: false }];   // a node with no choices gets a plain Leave
}
function checkState(t, ch, i) {   // null | "pass" | "locked" (a red check failed once, or a white one failed and nothing changed since)
  const c = npcRec(t.npc).checks[choiceKey(t, ch, i)]; if (!c) return null;
  if (c.pass) return "pass"; if (ch.check.red) return "locked";
  const r = npcRec(t.npc), st = stageOf(t.npc, "affection");
  return c.day === dayNow() && c.aff === r.affection && c.stage === (st ? st.id : null) ? "locked" : null;
}
function talkChoices() {
  const t = state.talk; if (!t) return [];
  return nodeChoices().map((ch, i) => ({ ch, i })).filter(({ ch, i }) => !choiceGate(ch).hidden && !(ch.once === "hide" && npcRec(t.npc).used[choiceKey(t, ch, i)])).map(({ ch, i }) => {
    const used = ch.once && npcRec(t.npc).used[choiceKey(t, ch, i)], cs = ch.check ? checkState(t, ch, i) : null;
    const gate = choiceGate(ch), ok = gate.ok && !used && cs !== "locked";
    const why = !gate.ok ? gate.why : used ? "Already said." : cs === "locked" ? (ch.check.red ? "Failed. This chance is gone." : "Failed. Try again later.") : null;
    return { i, text: playerLine(ch), ok, why, voice: !!ch.voice,
      check: ch.check ? { label: STAT_NAMES[ch.check.stat], dc: ch.check.dc, pct: Math.round(checkPct(ch) * 100), mods: checkMods(ch), red: !!ch.check.red, passed: cs === "pass" } : null };
  });
}
function chooseTalk(i) {
  const t = state.talk; if (state.mode !== "talk" || !t) return false;
  const list = nodeChoices(), ch = list[i], shown = talkChoices().find(x => x.i === i); if (!ch || !shown || !shown.ok) return false;
  const key = choiceKey(t, ch, i), C = talkDef(t.npc, t.conv);
  log("YOU: " + shown.text);
  if (ch.once) npcRec(t.npc).used[key] = true;
  if (ch.fx) applyFx(ch.fx, "choice"); if (state.mode !== "talk") { state.talk = null; return true; }
  let next;
  if (ch.check) {
    const r = npcRec(t.npc), prev = r.checks[key];
    if (prev && prev.pass) next = ch.pass;
    else { const roll = randInt(10) + 1, st = statOf(state.player, ch.check.stat), md = checkMods(ch), total = roll + st + md, pass = total >= ch.check.dc, sg = stageOf(t.npc, "affection");
      log(`*${STAT_NAMES[ch.check.stat]} check (DC ${ch.check.dc}${ch.check.red ? ", red" : ""}): rolled ${roll} + ${st}${md ? (md > 0 ? " + " : " - ") + Math.abs(md) : ""} = ${total}. ${pass ? "Success" : "Failure"}.*`);
      r.checks[key] = { pass, day: dayNow(), aff: r.affection, stage: sg ? sg.id : null }; next = pass ? ch.pass : ch.fail; }
  } else if (ch.back) { showNode(ch.back, true); return true; }
  else next = Array.isArray(ch.next) ? (ch.next.map(e => (typeof e === "string" ? { node: e } : e)).find(e => !e.cond || checkCond(e.cond)) || {}).node : ch.next;   // a branch list: [{ cond, node }, ..., "fallback"]
  if (!next || next === "end" || !dNode(t.npc, t.conv, next)) endTalk(); else showNode(next);
  return true;
}
function endTalk() {
  const t = state.talk; state.talk = null; if (state.mode === "talk") state.mode = "explore";
  const C = t && talkDef(t.npc, t.conv), E = C && C.end; if (!E) return;
  if (E.fx) applyFx(E.fx, "choice");
  if (E.next && state.mode === "explore") runScene(E.next, null, true);
}
// ---- speech filters (player lines). A hand-written choice `alt` wins; otherwise the first SPEECH_FILTERS entry whose cond holds rewrites the line, shown as ~~original~~ new.
function playerLine(ch) {
  const alt = (ch.alt || []).find(a => checkCond(a.cond)); if (alt) return prose(alt.text);
  const raw = prose(ch.text), f = ch.filter === false ? null : SPEECH_FILTERS.find(x => checkCond(x.cond)); if (!f) return raw;
  if (f.cond && f.cond.curse) feel(state.player, f.cond.curse);   // a curse that changes how you talk has been felt
  const out = speechRule(f.rule, raw); return out === raw ? raw : "~~" + raw + "~~ " + out;
}
const lineRand = (s, k) => { let h = 2166136261 ^ k; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };   // stable per line: filters do not flicker on re-render
function speechRule(rule, s) {
  const words = s.split(/(\s+)/);
  const mapWords = fn => words.map((w, i) => (/^\s*$/.test(w) || /^\[/.test(w) ? w : fn(w, i))).join("");
  if (rule === "stammer") { let done = 0; return mapWords((w, i) => (done < 2 && /^[A-Za-z]/.test(w) && lineRand(s, i) < 0.5 && ++done ? w[0] + "-" + w : w)); }
  if (rule === "drunk") return mapWords((w, i) => (lineRand(s, i) < 0.3 ? w.replace(/s/g, "sh").replace(/([aeiou])/, "$1$1") : w));
  if (rule === "bimbo") return mapWords((w, i) => (lineRand(s, i) < 0.15 ? "like, " + w : w)).replace(/[.!?]?$/, m => (m === "?" ? "?" : "!") + " Hehe.");
  if (rule === "feral") { const sc = (derive(state.player).nonhuman || 0) / VISIBLE.length;   // 0..1: share of visible parts that are not human
    return mapWords((w, i) => (lineRand(s, i) < sc * 0.6 ? (lineRand(w, i) < 0.5 ? "*grr*" : "*huff*") : w)); }
  return s;
}
