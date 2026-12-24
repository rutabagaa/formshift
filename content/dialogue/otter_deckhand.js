// DIALOGUE PILOT (placeholder text throughout: Writer fills it in). Reached in play: Port Perryn, Southern Docks (morning / afternoon) or Market Street (evening),
// Services: "Have a drink with the otter deckhand". It exercises: narr, say, again (via back), once, a check with mods (white: retry later), a red check,
// a stage-gated choice, an interject ("body voice", Writer's proposal awaiting the user's okay), a shared node, and the end hook.
FS.dialogue("otter_deckhand", {
  bar: { label: "Buy the otter a drink", start: "hello",
    end: { fx: [{ k: "mental", n: 1 }], next: "otter_bar_end" },
    nodes: {
      hello: { narr: `[if evening]The bar on Market Street is low and loud and smells of spilt grog, and [npcname] has the stool at the very end of it, with his tail curled round the leg[else][Npcname] fishes two bottles of grog out of a bucket of seawater, tosses you one, and kicks a crate over for you to sit on, his tail flicking against the planks[/if].`,
        say: `"There you are! Sit, sit."[if wants] He gives you a slow look up and down, and doesn't bother hiding it. "Better company than the fish, at any rate."[/if][if formchanged] Then he squints at you. "Here, you look different. Did you do something with your... everything?"[/if][if prejfirst] His eyes catch on your [prejtag] bits, and his whiskers twitch. "That's, uh. New. Right."[/if]`,
        again: `He takes a long pull of his grog. "Go on, then."`,
        interject: [{ cond: { anyOf: [{ corrGte: 20 }, { curse: "Hair Trigger" }, { flag: "pig_hexed" }] }, who: "Something below your belt",
          say: `[placeholder: a body voice: a cursed or stolen part, or your corruption, whispers]`,
          choice: { text: "[placeholder: let the voice do the talking]", next: "voice" } }],
        choices: [
          { text: "\"So what do you do for work?\"", once: true, fx: [{ k: "affection", n: 3 }], next: "ship" },
          { text: "\"Want to hear a story?\"", check: { stat: "charm", dc: 60, mods: { otter: 20, furred: 10, corrupt: -10 } }, pass: "story_ok", fail: "story_bad" },
          { text: "\"I bet I can drink you under the table.\"", check: { stat: "might", dc: 70, red: true }, pass: "dare_ok", fail: "dare_bad" },
          { text: "\"Tell me about that loft over the nets.\"", cond: { stage: "drinking_buddy" }, why: "He does not know you well enough yet.", next: "loft" },
          { text: "\"Where do the cattle barges go?\"", once: true, fx: [{ k: "unlock", f: "found_angus", island: "stangus" }], next: "angus" },
          // Two routes, one or the other: crew (needs TAM_CREW_AFFECTION; open until the fund is settled) or the fund (closes once he joins)
          { text: "\"Want a berth on my boat?\"", cond: { notFlag: ["tam_crew", "tam_fund_settled"], affectionGte: TAM_CREW_AFFECTION }, ifUnmet: "hide", fx: [{ k: "recruit", npc: "otter_deckhand" }, { k: "flag", f: "tam_crew" }], next: "crew_yes" },
          { text: "\"What are you saving all that coin for?\"", cond: { notFlag: ["tam_funded", "tam_crew"] }, ifUnmet: "hide", next: "fund" },
          { text: "\"So, about that engine money...\"", cond: { flag: "tam_funded", notFlag: ["tam_fund_settled", "tam_crew"] }, ifUnmet: "hide", next: "funded" },
          { text: "\"Any quicker way to raise that ship money?\"", cond: { notFlag: ["tam_relic_quest", "tam_relic_done", "tam_away"] }, ifUnmet: "hide", next: "relic_pitch" },
          { text: "\"I brought that runed sextant from the Tsuzumi wreck.\"", cond: { item: "tam_runed_sextant", notFlag: "tam_relic_done" }, ifUnmet: "hide", next: "relic_return" },
          { text: "[placeholder] \"Come up to the loft with me.\" (frotter)", cond: { npcFlag: "loft", measure: { cock: { gte: 1 } } }, ifUnmet: "hide", next: "frotter" },
          { text: "\"I'd better be going.\"", next: "bye" } ] },
      angus: { say: `"St. Angus. South-southwest, couple of days out." He snorts. "Farm island. Cows, sheep, milk, and more cows, and the barges come in twice a week stinking of hay." Then he leans in. "Mind you, I crewed on one, once, and the farmhands out there... big lads. *Very* big lads. Very friendly lads." He stares off into the middle distance and sighs.`, choices: [{ text: "Ask something else.", back: "hello" }] },
      // Tam's fund: [tamfund] of [tamgoal] coin given ([tamleft] to go). Chunks you can't afford are hidden.
      fund: { say: `He perks right up. "Not a boat - a *ship*. Well, a little one. Mostly it's the engine I'm after; there's a [pick]secondhand[|]barely-used[|]only slightly cursed[/pick] mana-engine down at the yard with my name on it, near enough." He fishes a battered tin out of his coat and gives it a shake. "[tamfund] coin saved. Need [tamgoal]."`,
        choices: [
          { text: "Give him 10 coin.", cond: { coinGte: 10, tamFundLt: TAM_FUND_GOAL }, ifUnmet: "hide", fx: [{ k: "tamFund", n: 10 }, { k: "affection", n: 1 }], next: "fund_after" },
          { text: "Give him 25 coin.", cond: { coinGte: 25, tamFundLt: TAM_FUND_GOAL - 10 }, ifUnmet: "hide", fx: [{ k: "tamFund", n: 25 }, { k: "affection", n: 2 }], next: "fund_after" },
          { text: "Give him the rest ([tamleft] coin).", cond: { tamFundAfford: true, tamFundLt: TAM_FUND_GOAL }, ifUnmet: "hide", fx: [{ k: "tamFund", n: "rest" }, { k: "affection", n: 3 }], next: "fund_after" },
          { text: "Ask something else.", back: "hello" } ] },
      fund_after: { say: `He stares at the coin, then at you, then tips it into the tin before you can change your mind. "You're mad, you know that? [tamfund] of [tamgoal]."[if flag:tam_funded] He shakes the tin, then shakes it again, and his whiskers go all a-quiver. "That's... that's all of it. That's the whole engine."[/if]`, choices: [{ text: "Ask something else.", back: "hello" }] },
      // once the fund is full, two ways it can go: gift (he owes you), or loan (he works his own ship and pays you
      // TAM_LOAN_INCOME a day for good, through an income stream; he leaves play: flag tam_away hides him, his talk and his events; cond npcAway is the cameo hook)
      funded: { say: `"So... what's this, then? Gift? Or am I in your debt?"`,
        choices: [
          { text: "\"It's a gift.\"", fx: [{ k: "flag", f: "tam_gift" }, { k: "flag", f: "tam_owes_favour" }, { k: "flag", f: "tam_fund_settled" }, { k: "affection", n: 10 }], next: "gift" },
          { text: "\"It's a loan. I'll want a cut.\"", fx: [{ k: "flag", f: "tam_loan" }, { k: "flag", f: "tam_fund_settled" }, { k: "income", id: "tam_ship", perDay: TAM_LOAN_INCOME, src: "Tam's ship" }], next: "loan" } ] },
      gift: { say: `"Don't be daft, of course I do." He pulls you into a hug that smells of salt and grog, and holds on a bit longer than a hug needs. "Whenever you need something - anything - you come find me. I mean it."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      loan: { say: `He looks at you a long moment, then laughs, spits in his paw, and holds it out. "A cut it is. Fair's fair; I'd not take that much off anyone for nothing." You shake on it, and his grip is warm and wet and very firm. "I'll get her running, and I'll work her, and every coin she makes, you'll see your share of it, wherever I am. Word of an otter." He tucks the tin under his arm, then looks out at the water, and back at you, and scratches the back of his neck. "Means I'll be off, though. Can't work a ship from a bar stool."`, choices: [{ text: "See him off.", fx: [{ k: "flag", f: "tam_away" }], next: "end" }] },
      crew_yes: { say: `"On *your* boat?" He looks you over, slow, with a grin to match. "Long as the captain's easy on the eyes... go on, then. I'll fetch my kit."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      ship: { say: `"Whatever's in port and short of hands." He waves his bottle at the harbour. "Fishing boats, mostly, and the barges when the pay's good, and once a pirate sloop, but we don't talk about that one. Hauling rope, scraping hulls, all of it." He flexes, grinning. "Good for the arms. Have a feel, if you like."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      story_ok: { say: `He listens to the whole thing with his chin in his paw, gasping in all the right places, and when you get to the bit with the [pick]sea serpent[|]three angry husbands[|]barrel of eels[/pick], he laughs so hard grog comes out of his nose. "You're a liar, [name], and a good one." He waves for another round. "This one's on me."`, fx: [{ k: "affection", n: 5 }, { k: "lust", npc: true, n: 5 }], choices: [{ text: "Ask something else.", back: "hello" }] },
      story_bad: { say: `He lets you get about halfway before he starts grinning, and by the end he's shaking his head. "Not a word of that's true, is it?" He clinks his bottle against yours anyway. "Still. Good effort."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      dare_ok: { say: `It's grog for grog, and he's quick, but you're steady, and by the seventh he's swaying and squinting at you like there's two of you. By the ninth there's a thump, and he's flat on his back with his tail in the air, giggling up at nothing. "All right! All right. You win. Somebody... somebody help me up."`, fx: [{ k: "affection", n: 8 }], choices: [{ text: "Ask something else.", back: "hello" }] },
      dare_bad: { say: `It's grog for grog, and he's quick, and by the sixth the world is tilting. By the eighth you're holding on to whatever's nearest to keep from sliding off it, and Tam is still going, cheerful as anything. "Lightweight!" He pats you on the back. "Don't worry, I'll get you home. Probably."`, fx: [{ k: "status", id: "drunk" }], choices: [{ text: "Ask something else.", back: "hello" }] },
      voice: { say: `[placeholder: he reacts to whatever the voice made you say]`, fx: [{ k: "lust", npc: true, n: 10 }], choices: [{ text: "Ask something else.", back: "hello" }] },
      relic_pitch: { say: `[placeholder: Tam lowers his voice and leans over the table. He heard a Crown survey barge went down in the Tsuzumi Isle Swamp carrying a Runed Brass Sextant - a harbour broker in Perryn would pay enough for it to buy his ship's engine outright, with a fat cut left over for whoever hauls it out. He scratches his whiskers and asks if you'd chase it down for him.]`,
        choices: [
          { text: "[placeholder] \"I'll go fish it out of the Tsuzumi Swamp for you.\"", fx: [{ k: "flag", f: "tam_relic_quest" }, { k: "unlock", f: "found_tsuzumi", island: "tsuzumi" }, { k: "affection", n: 4 }], next: "relic_accept" },
          { text: "Ask something else.", back: "hello" }
        ] },
      relic_accept: { say: `[placeholder: Tam grins wide and clinks his bottle to yours. "Tsuzumi Swamp, off the old boardwalk. Don't get yourself hexed by the swamp folk - bring it back here and I'll take it straight to the broker."]`, choices: [{ text: "Ask something else.", back: "hello" }] },
      relic_return: { say: `[placeholder: Tam's jaw drops when you set the muddy Runed Brass Sextant on the table. He wipes the runes with his sleeve, whistles low, and tells you the broker's good for well over a hundred coin - enough to put him right over the line for his ship.]`,
        choices: [
          { text: "[placeholder] Split the broker's payout (take 60 coin, put 75 into his ship fund)", fx: [{ k: "item", id: "tam_runed_sextant", n: -1 }, { k: "flag", f: "tam_relic_done" }, { k: "coin", n: 60 }, { k: "tamFund", n: 75 }, { k: "affection", n: 15 }], next: "relic_split" },
          { text: "[placeholder] Tell him to keep the whole payout for his ship", fx: [{ k: "item", id: "tam_runed_sextant", n: -1 }, { k: "flag", f: "tam_relic_done" }, { k: "tamFund", n: "rest" }, { k: "affection", n: 25 }], next: "relic_gift" }
        ] },
      relic_split: { say: `[placeholder: Tam laughs, slaps sixty coin into your hand, and drops the rest straight into his engine tin. "We make a damn good crew, [name]."]`, choices: [{ text: "Ask something else.", back: "hello" }] },
      relic_gift: { say: `[placeholder: Tam stares at you, whiskers twitching, then hauls you into a damp, salty hug. "You're completely mad - and I owe you a ship."]`, choices: [{ text: "Ask something else.", back: "hello" }] },
      loft: { say: `[if wants]He leans in close, grog on his breath and a paw on your knee. "There's a loft over the net store. Nobody goes up there but me and the nets, and the nets don't mind what they hear." He tips his head toward the ladder, grinning. "Want to see it?"[else]"Loft over the net store, where I sleep off the grog." He tips his head toward the ladder. "Come up and help me fold nets, if you're bored." He doesn't sound like he means anything else by it.[/if]`,
        choices: [
          { text: "[placeholder] Follow him up and grind against him (frotter)", cond: { measure: { cock: { gte: 1 } } }, ifUnmet: "hide", fx: [{ k: "npcFlag", f: "loft" }], next: "frotter" },
          { text: "Follow him up.", fx: [{ k: "npcFlag", f: "loft" }], next: "end" },
          { text: "Not now.", back: "hello" }
        ] },
      frotter: { narr: `[placeholder: up in the warm, tar-scented net loft, Tam kicks his trousers off with a wicked grin and pulls you down onto a pile of canvas sailcloth. Sleek otter fur, rough paws, and a slick, eager cock pressed flush against yours - frotter.]`,
        say: `[placeholder: "Come here, captain - let's see how well we rub together."]`,
        choices: [
          { text: "[placeholder] Keep it rough and fast, belly to belly", fx: [{ k: "lust", n: -35 }, { k: "lust", npc: true, n: 20 }, { k: "affection", n: 4 }], next: "frotter_end" },
          { text: "[placeholder] Take it slow, slicking both cocks together in his paws", fx: [{ k: "lust", n: -35 }, { k: "lust", npc: true, n: 25 }, { k: "affection", n: 5 }], next: "frotter_end" },
          { text: "Pull back for now.", back: "hello" }
        ] },
      frotter_end: { say: `[placeholder: breathless and grinning, his tail curled lazily around your calf as you both catch your breath on the nets. "Best part of being ashore, that."]`, choices: [{ text: "Head back down.", next: "end" }] }
    } },
  // shared nodes: any conversation of this NPC can go to them
  shared: {
    bye: { say: `He raises his bottle to you as you go. "Fair winds, [name]. Don't be a stranger."`, choices: [{ text: "Leave.", next: "end" }] }
  }
});
FS.scene("otter_bar_end", { text: `[if flag:tam_away]You walk him down to the yard, where the engine is already bolted into the back of a squat little boat with a fresh coat of paint on her, and Tam goes over every inch of her twice, patting the rails like she's a dog. Then he slings his kit aboard and turns round. "Right, then." He scratches the back of his neck. "Don't go getting yourself killed while I'm gone. Who'd I send your cut to?" He pulls you into a hug, short and hard, smelling of salt and grog and engine oil, and then he's aboard, and the engine coughs, and catches, and settles into a low hum.
You watch the little boat putter out past the end of the jetty, with Tam at the tiller waving his hat, until it's only a speck on the bright water, and then you can't see it at all.[else]You leave Tam to his grog and head off with the taste of it still in your mouth, and his whistling follows you a good way after.[/if]` });
