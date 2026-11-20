// The Crown officer at the stocks (placeholder text: Writer fills it in).
FS.dialogue("crown_officer", {
  duty: { label: "Speak to the Crown officer", start: "hello",
    nodes: {
      hello: { say: `The officer looks you up and down, the way a clerk looks over a form. "Good [if morning]morning[else]afternoon[/if], citizen."[if wanted] Then the officer's eyes settle on your face, and stay there, and a hand drifts to the ledger. "Have we met?"[/if]`, again: `"Anything else, citizen?"`,
        choices: [
          { text: "\"How do the stocks work, then?\"", next: "stocks" },
          { text: "\"What does the Crown do around here?\"", next: "crown" },
          { text: "Leave.", next: "end" } ] },
      stocks: { say: `"Twelve hours, for the petty sort of crime: theft, brawling, indecency, fines gone unpaid, that kind of thing." The officer taps the chalk board with a knuckle. "The board says how long is left, and I change the number on the hour. They get water at noon and at six, and anyone who wants to throw things may throw fruit, but not stones, and not fish." A pause. "That's a Company rule, not mine. I'd allow the fish."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      crown: { say: `"The Crown Maritime Company keeps the peace on these waters, citizen." It comes out like something learned by heart. "We chart the currents, we see off pirates, we collect the mooring dues, and we put up a poster for anyone who forgets the rules. The Freeholders can argue all they like about who runs the town, but the docks, and the water, are ours." The officer looks you over again. "Keep your nose clean and you'll hardly know we're here. Earn yourself a bounty, and you'll find us everywhere."`, choices: [{ text: "Ask something else.", back: "hello" }] }
    } }
});
