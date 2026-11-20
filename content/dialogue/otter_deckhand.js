// DIALOGUE PILOT (placeholder text throughout: Writer fills it in). Reached in play: Port Perryn, Southern Docks (morning / afternoon) or Market Street (evening),
// Services: "Have a drink with the otter deckhand". It exercises: narr, say, again (via back), once, a check with mods (white: retry later), a red check,
// a stage-gated choice, an interject ("body voice", Writer's proposal awaiting the user's okay), a shared node, and the end hook.
FS.dialogue("otter_deckhand", {
  bar: { label: "Buy the otter a drink", start: "hello",
    end: { fx: [{ k: "mental", n: 1 }], next: "otter_bar_end" },
    nodes: {
      hello: { narr: `[placeholder: narration. The bar, the grog, the otter's tail flicking under the stool]`,
        say: `[placeholder: the otter's opening line][if formchanged] (placeholder: he notices you look different from last time)[/if][if prejfirst] (placeholder: he eyes your [prejtag] parts, the first time he sees this form)[/if]`,
        again: `[placeholder: short line when you come back to this topic list]`,
        interject: [{ cond: { anyOf: [{ corrGte: 20 }, { curse: "Hair Trigger" }, { flag: "pig_hexed" }] }, who: "Something below your belt",
          say: `[placeholder: a body voice: a cursed or stolen part, or your corruption, whispers]`,
          choice: { text: "[placeholder: let the voice do the talking]", next: "voice" } }],
        choices: [
          { text: "[placeholder: ask about his ship]", once: true, fx: [{ k: "affection", n: 3 }], next: "ship" },
          { text: "[placeholder: spin a story about yourself]", check: { stat: "charm", dc: 8, mods: { otter: 2, furred: 1, corrupt: -1 } }, pass: "story_ok", fail: "story_bad" },
          { text: "[placeholder: dare him to a drinking contest]", check: { stat: "might", dc: 9, red: true }, pass: "dare_ok", fail: "dare_bad" },
          { text: "[placeholder: ask about the net loft]", cond: { stage: "drinking_buddy" }, why: "He does not know you well enough yet.", next: "loft" },
          { text: "[placeholder: ask where the cattle barges go]", once: true, fx: [{ k: "unlock", f: "found_angus", island: "stangus" }], next: "angus" },
          // Two routes, one or the other: crew (needs TAM_CREW_AFFECTION; open until the fund is settled) or the fund (closes once he joins)
          { text: "[placeholder: offer him a berth on your crew]", cond: { notFlag: ["tam_crew", "tam_fund_settled"], affectionGte: TAM_CREW_AFFECTION }, ifUnmet: "hide", fx: [{ k: "recruit", npc: "otter_deckhand" }, { k: "flag", f: "tam_crew" }], next: "crew_yes" },
          { text: "[placeholder: ask about the ship he is saving for]", cond: { notFlag: ["tam_funded", "tam_crew"] }, ifUnmet: "hide", next: "fund" },
          { text: "[placeholder: tell him what you want for the money]", cond: { flag: "tam_funded", notFlag: ["tam_fund_settled", "tam_crew"] }, ifUnmet: "hide", next: "funded" },
          { text: "[placeholder: say goodbye]", next: "bye" } ] },
      angus: { say: `[placeholder: he tells you about St. Angus, the farm island the cattle barges sail to]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      // Tam's fund: [tamfund] of [tamgoal] coin given ([tamleft] to go). Chunks you can't afford are hidden.
      fund: { say: `[placeholder: he has [tamfund] of [tamgoal] coin saved toward a ship or a mana-engine]`,
        choices: [
          { text: "[placeholder: give him 10 coin]", cond: { coinGte: 10, tamFundLt: TAM_FUND_GOAL }, ifUnmet: "hide", fx: [{ k: "tamFund", n: 10 }, { k: "affection", n: 1 }], next: "fund_after" },
          { text: "[placeholder: give him 25 coin]", cond: { coinGte: 25, tamFundLt: TAM_FUND_GOAL - 10 }, ifUnmet: "hide", fx: [{ k: "tamFund", n: 25 }, { k: "affection", n: 2 }], next: "fund_after" },
          { text: "[placeholder: give him the rest ([tamleft] coin)]", cond: { tamFundAfford: true, tamFundLt: TAM_FUND_GOAL }, ifUnmet: "hide", fx: [{ k: "tamFund", n: "rest" }, { k: "affection", n: 3 }], next: "fund_after" },
          { text: "[placeholder: ask something else]", back: "hello" } ] },
      fund_after: { say: `[placeholder: he counts it: [tamfund] of [tamgoal]][if flag:tam_funded] (placeholder: that's all of it)[/if]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      // once the fund is full, two ways it can go: gift (he owes you), or loan (he works his own ship and pays you
      // TAM_LOAN_INCOME a day for good, through an income stream; he leaves play: flag tam_away hides him, his talk and his events; cond npcAway is the cameo hook)
      funded: { say: `[placeholder: he has the whole [tamgoal]. What is it to you?]`,
        choices: [
          { text: "[placeholder: it's a gift]", fx: [{ k: "flag", f: "tam_gift" }, { k: "flag", f: "tam_owes_favour" }, { k: "flag", f: "tam_fund_settled" }, { k: "affection", n: 10 }], next: "gift" },
          { text: "[placeholder: it's a loan: I'll want a cut]", fx: [{ k: "flag", f: "tam_loan" }, { k: "flag", f: "tam_fund_settled" }, { k: "income", id: "tam_ship", perDay: TAM_LOAN_INCOME, src: "Tam's ship" }], next: "loan" } ] },
      gift: { say: `[placeholder: he swears he'll pay you back in some other way, someday]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      loan: { say: `[placeholder: he shakes on it, takes the coin and heads off to find his ship]`, choices: [{ text: "[placeholder: see him off]", fx: [{ k: "flag", f: "tam_away" }], next: "end" }] },
      crew_yes: { say: `[placeholder: he grins and says he'll bring his kit aboard]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      ship: { say: `[placeholder: he talks about his ship]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      story_ok: { say: `[placeholder: he buys the story, and the next round]`, fx: [{ k: "affection", n: 5 }, { k: "lust", npc: true, n: 5 }], choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      story_bad: { say: `[placeholder: he grins; he does not buy a word of it]`, choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      dare_ok: { say: `[placeholder: you drink him under the table]`, fx: [{ k: "affection", n: 8 }], choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      dare_bad: { say: `[placeholder: he drinks you under the table]`, fx: [{ k: "status", id: "drunk" }], choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      voice: { say: `[placeholder: he reacts to whatever the voice made you say]`, fx: [{ k: "lust", npc: true, n: 10 }], choices: [{ text: "[placeholder: ask something else]", back: "hello" }] },
      loft: { say: `[placeholder: he nods at the ladder]`, choices: [{ text: "[placeholder: follow him up]", fx: [{ k: "npcFlag", f: "loft" }], next: "end" }, { text: "[placeholder: not tonight]", back: "hello" }] }
    } },
  // shared nodes: any conversation of this NPC can go to them
  shared: {
    bye: { say: `[placeholder: he raises his mug as you go]`, choices: [{ text: "[placeholder: leave]", next: "end" }] }
  }
});
FS.scene("otter_bar_end", { text: `[placeholder: the end hook's scene: you step out of the bar]` });
