// ---------------------------------------------------------------- src/prose.js: the prose tag language and Look-at-yourself text

// ---------------------------------------------------------------- prose parser (tiny tag language)
// A species' name for this body: sex-aware (labelF for a female body: a female minotaur is a cow-girl) and taur-aware (stag-taur / doe-taur).
function speciesLabel(k, c) {
  const f = c && c.parts && sexOf(c) === "f", taur = c && derive(c).tags.has("taur");
  if (k === "stag" && taur) return f ? "doe-taur" : "stag-taur";
  return (f && SPECIES_LABEL_F[k]) || SPECIES_LABEL[k] || k;
}
function raceLabel(c) {
  const d = derive(c), keys = Object.keys(d.species);
  if (c.race && !d.nonhuman) return c.race;   // a variant's race label (placeholder species with no form yet)
  if (!d.nonhuman) return d.tags.has("elf") && !d.tags.has("orc") ? "elf" : d.tags.has("orc") && !d.tags.has("elf") ? "orc" : "human";
  if (!keys.length) return "human";
  const lab = k => speciesLabel(k, c);
  if (keys.length === 1) return lab(keys[0]);
  keys.sort((a, b) => d.species[b] - d.species[a] || (a < b ? -1 : 1));
  return lab(keys[0]) + " with " + keys.slice(1).map(lab).join(" and ") + " traits";
}
// Prose conds usable in [if ...]: a part/body tag (hasTag), a time of day (morning, afternoon, evening, night, and day = morning or afternoon), or `first`
// (the first time this text id renders; see prose ctx.id and state.seenText). `!` negates any of them.
function condTrue(name, c, first, th) {
  if (name === "first") return !!first;
  if (name.startsWith("thief:")) {   // [if thief:<tag or part id>] reads the scene's thief; [if thief:<scenario>:<tag or part id>] reads that scenario's thief
    const p = name.split(":"), x = p[p.length - 1], t = p.length >= 3 ? thiefFor(p[1]) : th;
    return !!(t && (derive(t.rec).tags.has(x) || Object.values(t.rec.parts).includes(x)));
  }
  { const p = name.split(":");
    if (FIT_KEYS[p[0]] && p.length >= 2) return fitState(p[0], p.length >= 3 ? p[1] : curScope().npc, state.player, p[p.length - 1]);   // [if fit:big] / [if fit:<npc>:big]; fitvag, fitass the same
    const who = () => (p.length >= 3 ? p[1] : curScope().npc), last = p[p.length - 1];
    // Size and capacity (src/body.js). Holes: vag | ass | mouth. fits:<hole> = the scene NPC's insertion fits YOUR hole; npcfits:<hole> = yours fits theirs. "Fits" with no stretch;
    // fitsstretch:/npcfitsstretch: = fits if the scene stretches; toobig:/npctoobig: = blocked unless the scene stretches. [if fits:<npc>:<hole>] names the NPC.
    if (["fits", "fitsstretch", "toobig", "npcfits", "npcfitsstretch", "npctoobig"].includes(p[0]) && p.length >= 2 && HOLES[last]) {
      const kind = p[0].replace(/^npc/, "").replace(/^fitsstretch$/, "stretch"); return holeOk(holeState(p[0].startsWith("npc") ? "out" : "in", last, who()), kind);
    }
    if (p[0] === "blocked" && p.length >= 2) return !!blockedBy(c, last);   // [if blocked:relieve] / [if blocked:cock]: a chastity device or curse shuts that act off
    if (p[0] === "npctag" && p.length >= 2) { const nb = npcBody(p.length >= 3 ? p[1] : curScope().npc); return !!nb && hasTag(nb, last); }   // [if npctag:cock] / [if npctag:<npc>:herm]: the NPC's body tags
    if (p[0] === "gaped" && p.length >= 2) return last === "ass" ? analLoose(c) >= 3 : last === "vag" ? (c.body.gapeV || 0) >= 2 : false;   // [if gaped:ass] / [if gaped:vag]: visibly stretched out right now
    if (p[0] === "fem" && p.length === 3) return femRange(femOf(c), { [p[1]]: Number(p[2]) });   // [if fem:gte:25] [if fem:lt:-20]: the femininity score (gte gt lte lt)
    if (p[0] === "size" && p.length >= 2) return sizeOf(c).id === last;   // [if size:large]: your size category
    if (p[0] === "sizegte" && p.length >= 2) return SIZE_IDX[sizeOf(c).id] >= SIZE_IDX[last];   // [if sizegte:large]: large or bigger
    if (p[0] === "sizelte" && p.length >= 2) return SIZE_IDX[sizeOf(c).id] <= SIZE_IDX[last];
    if (p[0] === "npcsize" && p.length >= 2) { const m = npcMods(p.length >= 3 ? p[1] : curScope().npc); return !!m && m.cat === last; }   // [if npcsize:small] / [if npcsize:<npc>:small]
    if (p[0] === "bigger_than_npc" || p[0] === "smaller_than_npc" || p[0] === "same_size_npc") { const n = p.length >= 2 ? last : curScope().npc, d = npcMods(n) ? sizeCmp(c, n) : null; return d != null && (p[0] === "bigger_than_npc" ? d > 0 : p[0] === "smaller_than_npc" ? d < 0 : d === 0); }
    if (p[0] === "much_bigger_than_npc" || p[0] === "much_smaller_than_npc") { const n = p.length >= 2 ? last : curScope().npc, d = npcMods(n) ? sizeCmp(c, n) : 0; return p[0] === "much_bigger_than_npc" ? d >= 2 : d <= -2; }   // two or more categories apart
    if (p[0] === "stage" && p.length >= 2) return stageIs(who(), "affection", last);   // [if stage:friendly] / [if stage:<npc>:friendly]
    if (p[0] === "lust" && p.length >= 2) return stageIs(who(), "lust", last);         // [if lust:<stage>] / [if lust:<npc>:<stage>]
    if (p[0] === "npcflag" && p.length >= 2) { const n = who(); return !!(n && npcDef(n) && npcRec(n).flags[last]); }
    if (p[0] === "seen" && p.length >= 2) return nodeSeen(p.length >= 3 ? p[1] : curScope().npc, last);   // [if seen:<node>] / [if seen:<conv>.<node>] / [if seen:<npc>:<node>]
    if (["likes", "dislikes", "formchanged", "prejfirst"].includes(p[0])) { const n = p.length >= 2 ? p[1] : curScope().npc, d = npcDef(n); if (!d) return false;
      if (p[0] === "likes") return tagsMatch(d.likes).length > 0; if (p[0] === "dislikes") return tagsMatch(d.dislikes).length > 0;
      return !!npcRec(n)[p[0] === "formchanged" ? "formChanged" : "prejFirst"]; }
    if (p[0] === "wants") return npcWants(p.length >= 2 ? p[1] : curScope().npc);   // [if wants] / [if wants:<npc>]: that NPC is into you (npc field attracted)
    if (p[0] === "plan" && p.length >= 2) return planOf(c) === last;   // [if plan:naga]
    if (p[0] === "planflag" && p.length >= 2) return hasPlanFlag(c, last);   // [if planflag:noHands]
    if (p[0] === "flag" && p.length >= 3) return !!state && String(state.flags[p[1]]) === p[2];   // [if flag:<flag>:<value>] (e.g. flag:retriever_gave:cock)
    if (p[0] === "flag" && p.length >= 2) return !!(state && state.flags[last]);   // [if flag:<flag>] (e.g. tam_funded, tam_gift)
    if (p[0] === "wanted") return isWanted(p.length >= 2 ? last : "crown");   // [if wanted] / [if wanted:<faction>]: a bounty on this body, and you still match the poster
    if (p[0] === "bounty") return bountyOf(p.length >= 2 ? last : "crown") > 0;   // [if bounty]: a bounty on this body, poster or not
    if (p[0] === "stocks" && p.length >= 2) return stocksCur() === last;   // [if stocks:convict_gnoll]: who is in the stocks (yours while you serve)
    if (p[0] === "misnamed") return misnamed();   // [if misnamed]: people call you by your body's name, not yours
    if (p[0] === "knowsname") return npcKnowsYou(p.length >= 2 ? last : curScope().npc);   // [if knowsname] / [if knowsname:<npc>]: they use your true name (you corrected them)
    if (p[0] === "named") return nameKnown(p.length >= 2 ? last : curScope().npc);   // [if named] / [if named:<npc>]: you know their personal name ([if !named] / [if !named:<npc>] to negate)
    if (p[0] === "species" && p.length >= 2) return mainSpecies(c) === last;   // [if species:human] / [if species:otter]: the species most of your body is
    if (p[0] === "firsttalk") { const n = p.length >= 2 ? p[1] : curScope().npc; return !!(n && npcDef(n) && npcRec(n).talks === 1); }   // the first conversation ever opened with this NPC
    if (p[0] === "firstvisit" && state.mode === "talk" && state.talk) return npcRec(state.talk.npc).talks === 1;   // inside a talk, firstvisit = firsttalk
    if (p[0] === "firstvisit") return !!state.loc && !(state.visited || {})[state.loc + ":" + state.area];   // first time in this (sub-)area
    if (p[0] === "prej") return p.length === 1 ? prejIs(curScope().npc, state.player) : prejIs(p.length >= 3 ? p[1] : curScope().npc, state.player, p[p.length - 1]);   // [if prej] / [if prej:<reaction>] / [if prej:<npc>:<reaction or any>]
  }
  if (name === "likesmen" || name === "likeswomen") return attractedTo(c, name === "likesmen" ? "m" : "f") === true;   // attractedTo(): orientation, and an imposed straight / gay kink (the pig hex) overrides it; bi is both
  if (name === "scaled") {   // a scales covering, or any reptile / dragon / kobold part or tag (none of these forms exist yet; the cond works once they do)
    const d = derive(c), cov = PARTS.covering && PARTS.covering[c.parts.covering];
    return /scale/i.test(c.parts.covering || "") || !!(cov && ((cov.tags || []).includes("scales") || /scale/i.test(cov.name || ""))) || SCALED_SPECIES.some(sp => d.species[sp] || d.tags.has(sp));
  }
  if (name === "rain" || name === "fog" || name === "storm" || name === "overcast" || name === "clear") return weatherNow() === name;   // [if rain] [if fog] [if storm] [if overcast] [if clear]
  if (name === "day") return ["morning", "afternoon"].includes(todNow());
  if (["morning", "afternoon", "evening", "night"].includes(name)) return todNow() === name;
  return hasTag(c, name);
}
const SCALED_SPECIES = ["reptile", "dragon", "kobold", "naga"];
// The species most of this body is (the highest-weighted species in derive(); "human" when nothing else is).
function mainSpecies(c) { const d = derive(c), keys = Object.keys(d.species || {}).sort((a, b) => d.species[b] - d.species[a] || (a < b ? -1 : 1)); return d.nonhuman && keys.length ? keys[0] : (keys[0] || "human"); }
// Cosmetic randomness for [pick]: deliberately NOT the seeded game RNG, so picking words never desyncs seeded combat or saves.
const proseRand = () => Math.random();
// ---- Part words (docs/BODY_SYSTEM.md "Part words"): [covering:adj] [covering:word] [face:adj] [hand:word] ... draw from the part's FLAGS (FS.flag word pools), its colour and size word,
// and any species `words: { adj: [], word: [] }` on the part. A pick is locked per prose() call (`locks`); an empty pool falls back (adj: nothing, word: the plain noun).
const SLOT_TAG = { face: "head", covering: "covering", hands: "arms", hand: "arms", legs: "lowerBody", foot: "lowerBody", feet: "lowerBody", tail: "tail", wings: "wings", horns: "horns", chest: "chest", ass: "ass" };
const singularNoun = n => /hooves$/.test(n) ? n.replace(/hooves$/, "hoof") : n === "feet" ? "foot" : n.replace(/s$/, "");
function flagsOf(slot, id) { const d = PARTS[slot] && PARTS[slot][id]; return d ? [...new Set([].concat(d.flags || [], PART_FLAGS[slot + ":" + id] || []))] : []; }
function feetNoun(c) {   // plural: the lowerBody part's own `feet`, else from its flags, else "feet" (naga / slither: "coils", so [feet] never breaks)
  const id = partOf(c, "lowerBody"), lp = PARTS.lowerBody[id] || {}, f = flagsOf("lowerBody", id);
  if (lp.feet) return lp.feet;
  if ((typeof hasPlanFlag === "function" && hasPlanFlag(c, "slither")) || (typeof planOf === "function" && planOf(c) === "naga")) return "coils";
  return f.includes("hoofed") ? "hooves" : f.includes("taloned") ? "talons" : f.includes("pawed") ? "paws" : "feet";
}
const handNoun = c => { const p = PARTS.arms[partOf(c, "arms")] || {}; return p.hand || singularNoun(p.noun || "hands"); };
const footNoun = c => { const p = PARTS.lowerBody[partOf(c, "lowerBody")] || {}; return p.foot || singularNoun(feetNoun(c)); };
function partNoun(c, tag, slot, d) { return tag === "hand" ? handNoun(c) : tag === "foot" ? footNoun(c) : tag === "feet" ? feetNoun(c) : d.noun || tag; }
function partAdjs(c, slot, id, d) {
  const fl = flagsOf(slot, id), out = []; fl.forEach(f => out.push(...((FLAGS[f] || {}).adj || []))); out.push(...((d.words || {}).adj || []));
  if (slot === "covering") { const col = colorOf(c, fl.some(f => f === "furred" || f === "feathered") ? "fur" : "skin"); if (col) out.push(col); }
  if (slot === "chest" && bustSize(c) > 0) out.push(adjFor("bust", bustSize(c)));
  if (slot === "ass") out.push(adjFor("ass", c.body.ass));
  return out.filter(Boolean);
}
function partWord(c, tag, kind, locks) {   // null: not a part tag (leave the text alone)
  const slot = SLOT_TAG[tag]; if (!slot || !c || !c.body) return null; const key = tag + ":" + kind; if (key in locks) return locks[key];
  const id = partOf(c, slot), d = (PARTS[slot] || {})[id] || {}, one = a => a[Math.floor(proseRand() * a.length)], adjs = partAdjs(c, slot, id, d); let v = "";
  if (kind === "adj") v = adjs.length ? one(adjs) : "";
  else {
    const noun = partNoun(c, tag, slot, d), single = tag === "hand" || tag === "foot", fl = flagsOf(slot, id);
    const alts = single ? [] : fl.reduce((a, f) => a.concat(((FLAGS[f] || {}).nouns || {})[slot] || []), []), base = one([noun].concat(alts));
    v = one([base].concat(adjs.length ? [one(adjs) + " " + base] : [], single ? [] : (d.words || {}).word || []));
  }
  return (locks[key] = v);
}
// One pass over the tag language, innermost first, with a stack so [x], [if] and [pick] nest in any order.
// [x]a[|]b[/x]  [if cond]a[else]b[/if]  [pick]a[|]b[|]c[/pick]. A tag that does not match its opener is left as plain text.
function proseTags(s, c, first, th) {
  const re = /\[(x|\/x|\||else|\/if|pick|\/pick)\]|\[if (!?)([^\]\s]+)\]/g, root = { t: "root", br: [""], raw: "" }, stack = [root];
  const top = () => stack[stack.length - 1], add = str => { const f = top(); f.br[f.br.length - 1] += str; };
  const flat = f => f.raw + f.br.map((b, i) => (i ? (f.t === "if" ? "[else]" : "[|]") : "") + b).join("");   // an unclosed tag: put it back as it was
  let last = 0, m;
  while ((m = re.exec(s))) {
    add(s.slice(last, m.index)); last = re.lastIndex;
    const tag = m[1], f = top();
    if (m[3]) { stack.push({ t: "if", neg: !!m[2], cond: m[3], br: [""], raw: m[0] }); continue; }
    if (tag === "x" || tag === "pick") { stack.push({ t: tag, br: [""], raw: m[0] }); continue; }
    if (tag === "|") { if (f.t === "x" || f.t === "pick") f.br.push(""); else add(m[0]); continue; }
    if (tag === "else") { if (f.t === "if" && f.br.length === 1) f.br.push(""); else add(m[0]); continue; }
    const want = tag === "/x" ? "x" : tag === "/if" ? "if" : "pick";
    if (f.t !== want) { add(m[0]); continue; }
    stack.pop();
    const out = want === "x" ? (settings.hideExplicit ? (f.br[1] || "") : f.br[0])
      : want === "if" ? ((condTrue(f.cond, c, first, th) !== f.neg) ? f.br[0] : (f.br[1] || ""))
      : f.br[Math.floor(proseRand() * f.br.length)];
    add(out);
  }
  add(s.slice(last));
  while (stack.length > 1) { const f = stack.pop(); add(flat(f)); }
  return root.br[0];
}
// Body words for prose: the SAME map for you ([cockadj]) and for the scene's NPC ([npccockadj]); never a number. The primary cock is cocks[0].
//   [cock] [cocks] [cockcount] [pussy] [sex] [cockadj] [girthadj] [ballsadj] [ballobj] [bustadj] [cup] [rowcount] [assadj] [hipsadj] [bellyadj] [build]
//   [depthadj] [vdepth] [vloose] [aloose] [mouthadj] [size] [gender] [presentation] [presentationadj] [ballcount] [balls] ("heavy balls", empty with none) + colours. Old aliases kept: [cocklen] [cockgirth] [flare].
function bodyWords(c) {
  if (!c || !c.body) return {};
  const k = cockOf(c), P = pussyOf(c), n = cocksOf(c).length, cn = k ? organName("cock", k.type) : "";
  const w = { cockadj: k ? adjFor("cock", k.len) : "", girthadj: k ? adjFor("girth", k.girth) : "", flare: k ? adjFor("girth", flareOf(c) || k.girth) : "", ballsadj: adjFor("ball", ballOf(c)), ballobj: ballObj(ballOf(c)),
    bustadj: adjFor("bust", bustSize(c)), cup: cupOf(rowsOf(c)[0].size || 1), rowcount: countWord(rowsOf(c).length), assadj: adjFor("ass", c.body.ass), hipsadj: adjFor("hips", hipsOf(c) - waistOf(c)),
    bellyadj: adjFor("belly", bellyOf(c)), build: buildName(c), depthadj: P ? adjFor("depth", P.depth) : "", vloose: P ? LOOSE_WORDS[P.loose] || "snug" : "", aloose: ANAL_WORDS[analLoose(c)] || "tight",
    mouthadj: adjFor("mouth", holeCap(c, "mouth")), size: sizeOf(c).id, gender: genderOf(c),
    presentation: FEM_WORD3[presentationOf(c)], presentationadj: femWord(femOf(c)),
    ballcount: ballsOf(c) ? countWord(ballsOf(c).count || 2) : "", balls: ballsOf(c) ? `${adjFor("ball", ballOf(c))} balls` : "",
    cock: cn, cocks: cocksList(c), cockcount: countWord(n), pussy: P ? organName("pussy", P.type) : "",
    sex: k ? (organDef("cock", k.type) || {}).noun || "cock" : P ? (organDef("pussy", P.type) || {}).noun || "pussy" : "groin" };
  w.belly = (pregStage(c) || {}).belly || "";   // [belly]: the pregnancy stage's belly phrase (PREGNANCY in constants.js); empty when not pregnant
  w.cocklen = w.cockadj; w.cockgirth = w.girthadj; w.vdepth = w.depthadj;
  COLOR_KEYS.forEach(x => { w[x.replace(/s$/, "") + "color"] = colorOf(c, x); });   // [skincolor] [furcolor] [haircolor] [eyecolor] [cockcolor]
  return w;
}
const npcBodyWords = id => { const b = id && npcDef(id) ? npcBody(id) : null; return b ? bodyWords(b) : {}; };
// ctx: { c: the creature (default you), pro, id: a text id for [if first] (scene:<id>, area:<island>:<area>, arrive:<island>); the id is marked seen after the render }
// Indefinite article: "a" or "an" plus the phrase, by the first letter (vowel → an). [a:ice bear cock] → "an ice bear cock"; [A:...] capitalises the article.
const article = (s, cap) => { s = String(s || "").trim(); if (!s) return s; const a = /^[aeiou]/i.test(s) ? "an" : "a"; return (cap ? a[0].toUpperCase() + a.slice(1) : a) + " " + s; };
function prose(s, ctx) {
  ctx = ctx || {}; const c = ctx.c || state.player; const pro = PRONOUNS[ctx.pro || c.pro] || PRONOUNS.they;
  const first = !!(ctx.id && state && !(state.seenText || {})[ctx.id]);
  const th = thiefFor(ctx.scenario);   // [thief] tags and [if thief:..] read this thief: ctx.scenario, else the scene's, else the current one
  let out = proseTags(String(s), c, first, th);
  const locks = {};   // part-word picks lock for this whole call: two [covering:adj] read the same
  out = out.replace(/(\b[Aa] )?\[(\w+):(adj|word)\]( ?)/g, (m, art, t, kind, sp) => { const lw = t.toLowerCase(), v = partWord(c, lw, kind, locks); if (v === null) return m;
    const w = v && lw !== t ? v[0].toUpperCase() + v.slice(1) : v; return (art ? art[0] + (/^[aeiou]/i.test(w) ? "n" : "") + " " : "") + w + (w ? sp : ""); });
  if (ctx.id && state) { state.seenText = state.seenText || {}; state.seenText[ctx.id] = true; }
  const num = bodyWords(c);
  num.npcsize = ((m) => (m ? m.cat : ""))(c === (state && state.player) && curScope().npc ? npcMods(curScope().npc) : null);
  out = out.replace(/\b([Aa]) \[((?:npc)?(?:cockadj|ballsadj|bustadj|assadj|girthadj|bellyadj|hipsadj|mouthadj|depthadj|cocklen|cockgirth|flare|balls|vdepth|size|build|cock))\]/g, (m, a, t) => { const v = t.startsWith("npc") && t !== "npcsize" ? (npcBodyWords(curScope().npc)[t.slice(3)] || "") : (num[t] || ""); return a + (/^[aeiou]/i.test(v) ? "n" : "") + " [" + t + "]"; });
  const thiefVals = t => { const tp = PRONOUNS[t ? presentedPro(t.rec) : "they"], tn = t ? t.wearsName || "someone" : "someone", o = { thief: tn, thiefreal: t && t.name ? t.name : tn };   // [thief]: the name they go by now (your old one); [thiefreal]: their own name (the one you carry)
    ["he", "him", "his", "hers", "himself"].forEach(k => { o["thief" + k] = tp[k]; }); return o; };
  Object.assign(num, thiefVals(th));
  if (state) { const F = state.flags || {}, pn = organRefName;
    num.stoleninches = F.stolen_inches ? fmtNum(F.stolen_inches) : "0";
    num.shadyprice = String(+F.shady_price || 0);   // [shadyprice]: the Shady Deal's asking price this time   // Rughar's haul (the size thief)
    num.retrievertook = pn(F.retriever_took); num.clydesdaletook = pn(F.clydesdale_took); }   // the genitals the gloryhole partners took off you
  if (state) { const cv = stocksCur(); num.bounty = String(bountyOf("crown")); num.stocksname = cv ? npcName(cv) : "";
    { const v = npcVals(cv); ["he", "him", "his", "hers", "himself"].forEach(k => { num["stocks" + k] = cv ? v["npc" + k] : ""; }); }   // [stockshe] [stockshim] [stockshis] [stockshers] [stockshimself] (capitalised: [Stockshe])
    num.wantedname = perceivedName(state.player);   // the name on your poster: the same as [name]
    num.sentenceleft = state.sentence ? String(Math.max(0, Math.ceil(state.sentence.until - state.clock))) : "0"; num.impoundfee = String(IMPOUND_FEE); num.shipreportfee = String(SHIP_REPORT_FEE); }   // bounty, the stocks, sentences
  if (state) { const bc = bountyCur(), B = bc && bountyDef(bc);   // [btarget] [btitle] [breward] [bissuer] [bposter] [blead]: the current bounty contract (fx bountyCur / the board)
    num.btarget = B ? bountyTargetName(B) : ""; num.btitle = B ? bountyTitle(bc) : ""; num.breward = B ? String(B.reward || 0) : ""; num.bissuer = B ? (FACTIONS[B.issuer] || B.issuer || "") : ""; num.bposter = B && /\[bposter\]/.test(out) ? prose(B.poster || "") : ""; num.blead = B && /\[blead\]/.test(out) ? (bountyHint(bc) || "") : ""; }   // only when used: they run prose() themselves
  if (state) { num.tamfund = String(tamFund()); num.tamgoal = String(TAM_FUND_GOAL); num.tamleft = String(TAM_FUND_GOAL - tamFund()); }   // Tam's fund
  const nouns = { face: "head", covering: "covering", hands: "arms", legs: "lowerBody", tail: "tail", wings: "wings", horns: "horns", chest: "chest", ass: "ass" };
  out = out.replace(/\[(\w+)(?::(\w+))?\]/g, (m, t, arg) => {
    const lower = t.toLowerCase(); let v;
    if (arg) {   // scoped forms: [thief:imp] [thiefhe:imp] [Thiefhe:imp] [thiefreal:imp], [prejtag:<npc>] [prejreaction:<npc>]
      if (/^thief/.test(lower)) v = thiefVals(thiefFor(arg))[lower];
      else if (lower === "bounty") v = String(bountyOf(arg));   // [bounty:<faction>]
      else if (/^(npc|liketag|disliketag)/.test(lower)) v = npcDef(arg) ? npcVals(arg)[lower] : undefined;
      else if (lower === "prejtag" || lower === "prejreaction") { const pm = prejudiceOf(arg, state.player); v = pm ? (lower === "prejtag" ? pm.tag : pm.reaction) : ""; }
      if (v === undefined) return m;
      return v && t[0] !== lower[0] ? v[0].toUpperCase() + v.slice(1) : v;
    }
    if (lower === "prejtag" || lower === "prejreaction") { const pm = prejudiceOf(curScope().npc, state.player); v = pm ? (lower === "prejtag" ? pm.tag : pm.reaction) : ""; }   // what you carry that triggered the NPC's prejudice (empty if none)
    else if (/^(npc(name|he|him|his|hers|himself)|liketag|disliketag)$/.test(lower)) v = npcVals(curScope().npc)[lower];   // the scene's NPC
    else if (pro[lower]) v = pro[lower];
    else if (lower === "feet") v = feetNoun(c);   // plural: the part's own `feet`, else from its flags (hoofed, taloned, pawed), else "feet"
    else if (lower === "hand") v = handNoun(c);   // singular of the arms noun (paw, hand, claw); [hands] is the plural
    else if (lower === "foot") v = footNoun(c);
    else if (lower === "sound") v = voiceOf(mainSpecies(c), "climax")[Math.floor(proseRand() * voiceOf(mainSpecies(c), "climax").length)];   // a climax noise from the dominant species (SPECIES_NOISE), generic fallback
    else if (nouns[t]) v = PARTS[nouns[t]][partOf(c, nouns[t])].noun;
    else if (/^npc/.test(lower) && npcBodyWords(curScope().npc)[lower.slice(3)] !== undefined) v = npcBodyWords(curScope().npc)[lower.slice(3)];   // [npccockadj] [npccup] [npcbuild] ...: the scene NPC's body, same words as yours
    else if (t === "height") v = c.body ? sizeOf(c).id : "";   // a size WORD (tiny ... giant), never a number
    else if (num[lower] !== undefined) v = num[lower];
    else if (t === "race") v = raceLabel(c);
    else if (t === "name") v = (c === state.player && npcKnowsYou(curScope().npc) ? trueName() : perceivedName(c)) || "you";   // what the speaker calls you: your body's name, unless you corrected them   // perceived: the body's known name, else yours
    else if (t === "truename") v = (c === state.player ? trueName() : c.name) || "you";   // your own name, whatever body you are in
    else return m;
    return v && t[0] !== lower[0] ? v[0].toUpperCase() + v.slice(1) : v;
  });
  out = out.replace(/\[([Aa]):([^\]]+)\]/g, (m, A, phrase) => article(phrase, A === "A"));   // [a:ice bear cock] / [A:...]
  return out;
}

// ---------------------------------------------------------------- appearance ("Look at yourself"): stable paragraph order
// Names. Perceived ([name]): what people call you, the name this BODY is known by (c.bodyName: a convict's, or yours stamped on your own body when it is stolen),
// else your own. True ([truename]): your own name, the mind's (state.player.name). It lives on in records (journal, ledgers, the Wall) and is what people
// call you again once you are back in your own body. Only a deliberate rename (a Mental break, the imp's Deal) changes it.
const perceivedName = c => { c = c || state.player; return c.bodyName || c.name || ""; };
const trueName = () => (state && state.player && state.player.name) || "";
const mindTaken = () => Object.values((state && state.thieves) || {}).some(t => t && t.mindTaken);   // a swap that took the mind too (SWAP_MIND_TAKEN / fx mindTaken)
const nameNote = () => (mindTaken() ? perceivedName() : trueName()) || trueName();   // the sheet name: your true name, unless the mind was taken with the body. NPCs still use perceivedName ([name])
function describeBody(c) {
  c = c || state.player;
  const P = slot => PARTS[slot][partOf(c, slot)], r = s => prose(s, { c }), d = derive(c);
  const race = raceLabel(c), art = /^[aeiou]/i.test(race) ? "an" : "a";
  const taurLine = d.tags.has("taur") ? ` Your animal half is a long way from chest to rump.` : "";
  const paras = [];
  paras.push(r(`You are ${art} ${race}, [height] in size.${taurLine} ${P("torso").desc}`));
  paras.push(r([P("head").desc, P("horns").desc, P("covering").desc].filter(Boolean).join(" ")));
  paras.push(r([P("arms").desc, P("wings").desc].filter(Boolean).join(" ")));
  paras.push(r(P("chest").desc + (rowsOf(c).length > 1 ? " " + US.lookRows : "")));
  { const L = wearSources(c).map(s => s.def.look).filter(Boolean); if (L.length) paras.push(r(L.join(" "))); }   // lasting effects and worn gear that show (curse / equip `look`)
  if (bellyOf(c) >= 3 || (c.body.stretchA || 0) + (c.body.stretchV || 0) > 0.5) paras.push(r((bellyOf(c) >= 3 ? US.lookBelly : "") + (d.tags.has("pussy") && (c.body.stretchV || 0) > 0.5 ? US.lookUsed : "")).trim());
  { const st = pregStage(c); if (st && st.look) paras.push(r(st.look)); }   // the pregnancy stage's Look line
  paras.push(r([P("lowerBody").desc, P("tail").desc, P("ass").desc].filter(Boolean).join(" ")));
  // genitals: the primary cock's type desc, a line for any more cocks, the pussy's type desc; nothing at all reads as smooth
  const k = cockOf(c), pu = pussyOf(c), sp = (k ? organDef("cock", k.type) : pu ? organDef("pussy", pu.type) : null) || {}, ck = k && organDef("cock", k.type);
  // balls line: skipped only when the cock type covers them (`mentionsBalls: true`, or its desc contains an `[if balls]` block — not a raw "ball" word match)
  const g = settings.hideExplicit
    ? `Below the waist you are ${genderOf(c) === "neuter" ? "smooth" : `[gender]-bodied, ${speciesLabel(sp.species || "human", c)} in shape`}, and you will leave the details to yourself.`
    : [k ? ck.desc : "", cocksOf(c).length > 1 ? US.lookCocks : "",
       ballsOf(c) && !mentionsBalls(ck) ? US.lookBalls : "",
       ballsOf(c) && ballsOf(c).bonus > 0.2 ? US.lookSwollen : "",
       pu ? organDef("pussy", pu.type).desc : "", !k && !pu ? US.lookSmooth : ""].filter(Boolean).join(" ") + TAUR_GENITAL_NOTE;
  paras.push(r(g));
  if (!settings.hideExplicit) {   // the rear hole: how it looks follows its looseness (organs.anus.loose, stretched by sex scenes, recovering with time)
    paras.push(r(US.lookRear(d.tags.has("tailed"), ANAL_WORDS[analLoose(c)], analLoose(c))));
  }
  { const T = (c.traits || []).map(t => TRAITS[t] && TRAITS[t].desc).filter(Boolean); if (T.length) paras.push(r(T.join(" "))); }   // body traits (stank, body hair)
  const worn = wornClothes(c).sort((a, b) => CLOTH_SLOTS.indexOf(a.slot) - CLOTH_SLOTS.indexOf(b.slot));   // clothing, slot by slot
  paras.push(r((hasTag(c, "naked") ? [US.naked] : []).concat(worn.map(g => ITEMS[g.id].equip.wear)).join(" ")));
  const mood = [];
  if (c.lust >= 60) mood.push("You are flushed and acutely aware of every brush of air on your skin.");
  if (c.corruption >= 40) mood.push("{c}There is a heat under you that was never there before, patient and pleased with itself.{/c}");
  if (statOf(c, "will") < WILL_LOW * 2) mood.push("Your thoughts keep slipping away from you, like soap in a bath.");
  if (mood.length) paras.push(mood.join(" "));
  return paras;
}
