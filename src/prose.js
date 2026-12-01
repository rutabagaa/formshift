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
    if (p[0] === "gaped" && p.length >= 2) return last === "ass" ? (c.body.analLoose || 1) >= 3 : last === "vag" ? (c.body.gapeV || 0) >= 2 : false;   // [if gaped:ass] / [if gaped:vag]: visibly stretched out right now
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
    if (p[0] === "flag" && p.length >= 3) return !!state && String(state.flags[p[1]]) === p[2];   // [if flag:<flag>:<value>] (e.g. flag:retriever_gave:cock)
    if (p[0] === "flag" && p.length >= 2) return !!(state && state.flags[last]);   // [if flag:<flag>] (e.g. tam_funded, tam_gift)
    if (p[0] === "wanted") return isWanted(p.length >= 2 ? last : "crown");   // [if wanted] / [if wanted:<faction>]: a bounty on this body, and you still match the poster
    if (p[0] === "bounty") return bountyOf(p.length >= 2 ? last : "crown") > 0;   // [if bounty]: a bounty on this body, poster or not
    if (p[0] === "stocks" && p.length >= 2) return stocksCur() === last;   // [if stocks:convict_gnoll]: who is in the stocks (yours while you serve)
    if (p[0] === "misnamed") return misnamed();   // [if misnamed]: people call you by your body's name, not yours
    if (p[0] === "knowsname") return npcKnowsYou(p.length >= 2 ? last : curScope().npc);   // [if knowsname] / [if knowsname:<npc>]: they use your true name (you corrected them)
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
const SCALED_SPECIES = ["reptile", "dragon", "kobold"];
// The species most of this body is (the highest-weighted species in derive(); "human" when nothing else is).
function mainSpecies(c) { const d = derive(c), keys = Object.keys(d.species || {}).sort((a, b) => d.species[b] - d.species[a] || (a < b ? -1 : 1)); return d.nonhuman && keys.length ? keys[0] : (keys[0] || "human"); }
// Cosmetic randomness for [pick]: deliberately NOT the seeded game RNG, so picking words never desyncs seeded combat or saves.
const proseRand = () => Math.random();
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
// ctx: { c: the creature (default you), pro, id: a text id for [if first] (scene:<id>, area:<island>:<area>, arrive:<island>); the id is marked seen after the render }
function prose(s, ctx) {
  ctx = ctx || {}; const c = ctx.c || state.player; const pro = PRONOUNS[ctx.pro || c.pro] || PRONOUNS.they;
  const first = !!(ctx.id && state && !(state.seenText || {})[ctx.id]);
  const th = thiefFor(ctx.scenario);   // [thief] tags and [if thief:..] read this thief: ctx.scenario, else the scene's, else the current one
  let out = proseTags(String(s), c, first, th);
  if (ctx.id && state) { state.seenText = state.seenText || {}; state.seenText[ctx.id] = true; }
  const b = c.body || {};
  // Prose never shows a body number: [cocklen] [cockgirth] [flare] [balls] [vdepth] are kept only so old text still reads (they now give the same words as [cockadj] [girthadj] [ballsadj] [depthadj]).
  const num = { cocklen: c.body ? adjFor("cock", b.cockLen) : "", girthadj: c.body ? adjFor("girth", girthOf(c)) : "", cockgirth: c.body ? adjFor("girth", girthOf(c)) : "", flare: c.body ? adjFor("girth", flareOf(c) || girthOf(c)) : "", balls: c.body ? adjFor("ball", ballOf(c)) : "",
    bellyadj: adjFor("belly", b.belly || 0), hipsadj: c.body ? adjFor("hips", hipsOf(c) - waistOf(c)) : "", mouthadj: c.body ? adjFor("mouth", holeCap(c, "mouth")) : "", aloose: ANAL_WORDS[b.analLoose || 1] || "tight",
    size: c.body ? sizeOf(c).id : "", npcsize: ((m) => (m ? m.cat : ""))(c === (state && state.player) && curScope().npc ? npcMods(curScope().npc) : null), depthadj: adjFor("depth", b.vagDepth),
    ballobj: c.body ? (BALL_OBJECTS.find(r => ballOf(c) < r[0]) || BALL_OBJECTS[BALL_OBJECTS.length - 1])[1] : "balls", cockadj: adjFor("cock", b.cockLen), ballsadj: adjFor("ball", ballOf(c)),
    cup: CUPS[b.breasts] || "A", bustadj: adjFor("bust", b.breasts), vdepth: adjFor("depth", b.vagDepth), vloose: LOOSE_WORDS[b.vagLoose] || "snug", assadj: adjFor("ass", b.ass) };
  out = out.replace(/\b([Aa]) \[(cockadj|ballsadj|bustadj|assadj|girthadj|bellyadj|hipsadj|mouthadj|depthadj|cocklen|cockgirth|flare|balls|vdepth|size|npcsize)\]/g, (m, a, t) => a + (/^[aeiou]/i.test(num[t]) ? "n" : "") + " [" + t + "]");
  const gp = PARTS.genitals[c.parts.genitals], cv = PARTS.covering[c.parts.covering], co = c.colors || {};
  num.cockcolor = co.cock || (gp && (gp.color || GENITAL_COLORS[gp.species])) || DEFAULT_COLORS.cock;
  num.skincolor = co.skin || (cv && cv.color) || DEFAULT_COLORS.skin; num.furcolor = co.fur || (cv && cv.color) || DEFAULT_COLORS.fur;
  const thiefVals = t => { const tp = PRONOUNS[t ? presentedPro(t.rec) : "they"], tn = t ? t.wearsName || "someone" : "someone", o = { thief: tn, thiefreal: t && t.name ? t.name : tn };   // [thief]: the name they go by now (your old one); [thiefreal]: their own name (the one you carry)
    ["he", "him", "his", "hers", "himself"].forEach(k => { o["thief" + k] = tp[k]; }); return o; };
  Object.assign(num, thiefVals(th));
  if (state) { const F = state.flags || {}, G = PARTS.genitals, pn = id => (G[id] ? G[id].name : "");
    num.stoleninches = F.stolen_inches ? fmtNum(F.stolen_inches) : "0";   // Rughar's haul (the size thief)
    num.retrievertook = pn(F.retriever_took); num.clydesdaletook = pn(F.clydesdale_took); }   // the genitals the gloryhole partners took off you
  if (state) { const cv = stocksCur(); num.bounty = String(bountyOf("crown")); num.stocksname = cv ? npcName(cv) : "";
    { const v = npcVals(cv); ["he", "him", "his", "hers", "himself"].forEach(k => { num["stocks" + k] = cv ? v["npc" + k] : ""; }); }   // [stockshe] [stockshim] [stockshis] [stockshers] [stockshimself] (capitalised: [Stockshe])
    num.wantedname = perceivedName(state.player);   // the name on your poster: the same as [name]
    num.sentenceleft = state.sentence ? String(Math.max(0, Math.ceil(state.sentence.until - state.clock))) : "0"; num.impoundfee = String(IMPOUND_FEE); num.shipreportfee = String(SHIP_REPORT_FEE); }   // bounty, the stocks, sentences
  if (state) { num.tamfund = String(tamFund()); num.tamgoal = String(TAM_FUND_GOAL); num.tamleft = String(TAM_FUND_GOAL - tamFund()); }   // Tam's fund
  const nouns = { face: "head", covering: "covering", hands: "arms", legs: "lowerBody", tail: "tail", wings: "wings", horns: "horns", sex: "genitals", chest: "chest", ass: "ass" };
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
    else if (nouns[t]) v = PARTS[nouns[t]][c.parts[nouns[t]]].noun;
    else if (t === "height") v = c.body ? sizeOf(c).id : "";   // a size WORD (tiny ... giant), never a number
    else if (num[lower] !== undefined) v = num[lower];
    else if (t === "build") v = PARTS.torso[c.parts.torso].name.replace(" build", "");
    else if (t === "race") v = raceLabel(c);
    else if (t === "name") v = (c === state.player && npcKnowsYou(curScope().npc) ? trueName() : perceivedName(c)) || "you";   // what the speaker calls you: your body's name, unless you corrected them   // perceived: the body's known name, else yours
    else if (t === "truename") v = (c === state.player ? trueName() : c.name) || "you";   // your own name, whatever body you are in
    else return m;
    return v && t[0] !== lower[0] ? v[0].toUpperCase() + v.slice(1) : v;
  });
  return out;
}

// ---------------------------------------------------------------- appearance ("Look at yourself"): stable paragraph order
// Names. Perceived ([name]): what people call you, the name this BODY is known by (c.bodyName: a convict's, or yours stamped on your own body when it is stolen),
// else your own. True ([truename]): your own name, the mind's (state.player.name). It lives on in records (journal, ledgers, the Wall) and is what people
// call you again once you are back in your own body. Only a deliberate rename (a Mental break, the imp's Deal) changes it.
const perceivedName = c => { c = c || state.player; return c.bodyName || c.name || ""; };
const trueName = () => (state && state.player && state.player.name) || "";
const nameNote = () => perceivedName() || trueName();   // the sheet shows only the perceived name; Records keep the true one
function describeBody(c) {
  c = c || state.player;
  const P = slot => PARTS[slot][c.parts[slot]], r = s => prose(s, { c }), d = derive(c);
  const race = raceLabel(c), art = /^[aeiou]/i.test(race) ? "an" : "a";
  const taurLine = d.tags.has("taur") ? ` Your animal half is a long way from chest to rump.` : "";
  const paras = [];
  paras.push(r(`You are ${art} ${race}, [height] in size.${taurLine} ${P("torso").desc}`));
  paras.push(r([P("head").desc, P("horns").desc, P("covering").desc].filter(Boolean).join(" ")));
  paras.push(r([P("arms").desc, P("wings").desc].filter(Boolean).join(" ")));
  paras.push(r(P("chest").desc));
  { const L = wearSources(c).map(s => s.def.look).filter(Boolean); if (L.length) paras.push(r(L.join(" "))); }   // lasting effects and worn gear that show (curse / equip `look`)
  if ((c.body.belly || 0) >= 3 || (c.body.stretchA || 0) + (c.body.stretchV || 0) > 0.5) paras.push(r(`(placeholder) ${(c.body.belly || 0) >= 3 ? "Your belly is [bellyadj] and shows it. " : ""}${d.tags.has("pussy") && (c.body.stretchV || 0) > 0.5 ? "Whoever has been in you has left you [vloose] and used to it. " : ""}`.trim()));
  paras.push(r([P("lowerBody").desc, P("tail").desc, P("ass").desc].filter(Boolean).join(" ")));
  const g = settings.hideExplicit
    ? `Below the waist you are [if male]male[else]female[/if]-bodied, ${speciesLabel(P("genitals").species, c)} in shape, and you will leave the details to yourself.`
    : P("genitals").desc + TAUR_GENITAL_NOTE;
  paras.push(r(g));
  if (!settings.hideExplicit) {   // the rear hole: how it looks follows its looseness (body.analLoose, stretched by sex scenes, recovering with time)
    const al = c.body.analLoose || 1, w = ANAL_WORDS[al];
    paras.push(r(`(placeholder) ${d.tags.has("tailed") ? "Under your tail, between" : "Between"} your cheeks sits a ${w} pucker${al >= 4 ? " that no longer quite closes, pink and puffy at the rim" : al >= 3 ? ", soft and a little swollen" : ", closed up neat"}.`));
  }
  { const T = (c.traits || []).map(t => TRAITS[t] && TRAITS[t].desc).filter(Boolean); if (T.length) paras.push(r(T.join(" "))); }   // body traits (stank, body hair)
  const worn = wornClothes(c).sort((a, b) => CLOTH_SLOTS.indexOf(a.slot) - CLOTH_SLOTS.indexOf(b.slot));   // clothing, slot by slot
  paras.push(r((hasTag(c, "naked") ? [US.naked] : []).concat(worn.map(g => ITEMS[g.id].equip.wear)).join(" ")));
  const mood = [];
  if (c.lust >= 60) mood.push("You are flushed and acutely aware of every brush of air on your skin.");
  if (c.corruption >= 40) mood.push("{c}There is a heat under you that was never there before, patient and pleased with itself.{/c}");
  if (c.mental < 30) mood.push("Your thoughts keep slipping away from you, like soap in a bath.");
  if (mood.length) paras.push(mood.join(" "));
  return paras;
}
