// ---------------------------------------------------------------- src/bounty.js: bounties (FS.bounty, content/bounties/). They wrap the thief hunt, no tracking system of their own.
// A contract (BOUNTIES[id]): { target (npc or enemy id), reward, issuer (faction id), side? (the target's faction), title?, poster, accept?, here?, leads: [ "island" | "island:zone" | { at, cond, hint, found } ],
// confront: "fight" (default) | "talk", outcomes: { turnin | bribe | release: { coin?, issuerRep?, sideRep?, text?, fx? } or false to take it off the list }, cond? }.
// State: state.bounties[id] = { state: "active" | "turnin" | "bribe" | "release" | "open" (dropped), lead (leads reached), losses }. No record = "open" (on the board).
// Leads: reaching lead i (you are at its place and its cond holds) logs its `found` and points you at the next one (`hint`); the LAST lead is where the target is. At that place a
// "Confront" option shows in the same list as a thief hunt (doHunt "bounty:<id>"): a fight (startCombat, a normal fight: a loss takes the normal loss / TF path) or a talk (scene bounty_talk).
// A win runs scene bounty_win_<id> if it exists, else bounty_win. Both offer the outcomes with fx bountyComplete. The generic scenes live in content/scenes/bounty.js.
const BOUNTY_DONE = ["turnin", "bribe", "release"];
const bountyRec = id => ((state && state.bounties) || {})[id] || null;
const bountyState = id => { const r = bountyRec(id); return r ? r.state : "open"; };
const bountyIs = (id, st) => BOUNTIES[id] && [].concat(st).some(x => x === bountyState(id) || (x === "done" && BOUNTY_DONE.includes(bountyState(id))));   // cond { bounty: { id, state } }: open | active | done | turnin | bribe | release
const bountyCur = () => (state && state.bountyCur && BOUNTIES[state.bountyCur] ? state.bountyCur : null);
const bountyLeads = B => (B.leads || []).map(L => (typeof L === "string" ? { at: L } : L));
const bountyTargetName = B => (NPCS[B.target] ? npcName(B.target) : (ENEMIES[B.target] || {}).name || B.target);
const bountyTitle = id => BOUNTIES[id].title || bountyTargetName(BOUNTIES[id]);
const placeOf = at => { const [loc, area] = String(at || "").split(":"); return { loc, area: area || null }; };
const bountyPlace = id => { const L = bountyLeads(BOUNTIES[id]); const x = L.length ? L[L.length - 1] : null; return x && x.at ? placeOf(x.at) : null; };   // where the target is: the last lead's place
const bountyListed = id => { const B = BOUNTIES[id]; return bountyState(id) === "open" && (!B.cond || checkCond(B.cond)); };
const bountyActive = () => Object.keys((state && state.bounties) || {}).filter(id => BOUNTIES[id] && state.bounties[id].state === "active");
const leadHere = L => { if (L.cond && !checkCond(L.cond)) return false; if (!L.at) return true; const p = placeOf(L.at); return state.loc === p.loc && !state.voyage && (!p.area || state.area === p.area); };
const bountyHint = id => { const r = bountyRec(id), B = BOUNTIES[id], L = bountyLeads(B); if (!r || r.state !== "active") return ""; return prose(r.lead < L.length ? (L[r.lead].hint || US.bountyLeadDefault) : (B.here || US.bountyHere)); };
function bountyProgress() {   // after you move or time passes: reach leads in order (several at once if they are the same place)
  if (!state || !state.bounties || state.voyage || !state.loc) return;
  bountyActive().forEach(id => { const r = state.bounties[id], B = BOUNTIES[id], L = bountyLeads(B);
    while (r.lead < L.length && leadHere(L[r.lead])) { const x = L[r.lead]; r.lead++; log("*" + prose(x.found || US.bountyLead(bountyTitle(id))) + (r.lead < L.length ? " " + bountyHint(id) : "") + "*"); } });
}
function bountyAccept(id) {
  id = id || bountyCur(); const B = BOUNTIES[id]; if (!B || !bountyListed(id)) return false;
  if (bountyActive().length >= BOUNTY_MAX_ACTIVE) { log("*" + US.bountyFull + "*"); return false; }
  state.bounties = state.bounties || {}; const old = state.bounties[id];
  state.bounties[id] = { state: "active", lead: 0, losses: old ? old.losses : 0, since: state.clock };
  log("*" + prose(B.accept || US.bountyAccepted(bountyTitle(id))) + " " + bountyHint(id) + "*");
  state.flags["bounty_" + id + "_accepted"] = true; bountyProgress(); return true;
}
function bountyAbandon(id) {
  id = id || bountyCur(); const r = bountyRec(id); if (!r || r.state !== "active") return false;
  state.bounties[id] = { state: "open", lead: 0, losses: r.losses || 0 }; log("*" + US.bountyAbandoned(bountyTitle(id)) + "*"); return true;
}
function bountyOutcomeDef(id, o) { const B = BOUNTIES[id]; if (!B || !BOUNTY_OUTCOMES[o] || (B.outcomes && B.outcomes[o] === false)) return null; return Object.assign({}, BOUNTY_OUTCOMES[o], (B.outcomes && B.outcomes[o]) || {}); }
function bountyComplete(o, id) {   // fx { k: "bountyComplete", outcome: "turnin" | "bribe" | "release", id? }: pay out, move the reputation, close the contract
  id = id || bountyCur(); const B = BOUNTIES[id], r = bountyRec(id), D = bountyOutcomeDef(id, o); if (!B || !r || r.state !== "active" || !D) return false;
  const coin = D.coin != null ? D.coin : o === "turnin" ? B.reward || 0 : Math.round((B.reward || 0) * (D.coinPct || 0));
  if (coin) { state.player.coin += coin; log(US.bountyCoin(coin)); }
  const rep = (f, n) => { if (!f || !n) return; applyFx([{ k: "rep", f, n }], "auto"); log(US.bountyRepLine(FACTIONS[f] || f, n)); };
  rep(B.issuer, D.issuerRep); rep(B.side, D.sideRep);
  r.state = o; r.done = state.clock; state.flags["bounty_" + id + "_" + o] = true; state.flags["bounty_" + id + "_done"] = true;
  log("*" + prose(D.text || US.bountyDone[o]) + "*"); if (D.fx) applyFx(D.fx, "auto");
  return true;
}
// ---- the confrontation: the same list and the same doHunt as a thief; a fight is a normal fight against the target's own enemy and body.
const bountyAt = () => bountyActive().filter(id => { const r = state.bounties[id], B = BOUNTIES[id], p = bountyPlace(id); return p && r.lead >= bountyLeads(B).length && p.loc === state.loc && (!p.area || p.area === state.area); });
function bountyBody(B) { const n = NPCS[B.target]; return n ? npcBodyRec(B.target) : makeFoeBody(B.target); }
const bountyEnemy = B => (NPCS[B.target] ? NPCS[B.target].enemy : null) || (ENEMIES[B.target] ? B.target : "imp");
function bountyFight(id) {
  id = id || bountyCur(); const B = BOUNTIES[id]; if (!B) return false;
  state.bountyCur = id; state.hand = null; startCombat(bountyEnemy(B), { body: bountyBody(B), bounty: id, lead: true }); return true;
}
function confrontBounty(id) {
  const B = BOUNTIES[id]; if (!B || !bountyAt().includes(id)) return false;
  state.bountyCur = id; state.hand = null; state.turnCount++; advance(1);
  if (B.confront === "talk") { runScene(SCENES["bounty_talk_" + id] ? "bounty_talk_" + id : "bounty_talk"); return true; }
  return bountyFight(id);
}
const bountyWinScene = id => (SCENES["bounty_win_" + id] ? "bounty_win_" + id : "bounty_win");
