// The ringed orc (placeholder text: Writer fills it in). Prose tags: see the npc file and docs/FORMATS.md (Gloryhole partners).
FS.dialogue("rughar", {
  talk: { label: "Talk to the orc", start: "hello",
    nodes: {
      hello: { say: `He looks down at you, all the way down, and grins around his tusks. "You. From the wall." He gives his crotch a slow, proud pat, and something heavy shifts under the cloth. [if flag:stolen_inches]"Still got your [stoleninches] inches, if you're wondering. Fit right in. Biggest on Perryn, now."[else]"You came and took them back, didn't you?" He doesn't seem very bothered. "Plenty more where they came from. Still biggest on Perryn."[/if]`, again: `"What?"`,
        choices: [
          { text: "\"That wall. What's it for?\"", next: "wall" },
          { text: "\"What's your name?\"", once: true, fx: [{ k: "flag", f: "rughar_named" }], next: "name" },
          { text: "Leave.", next: "end" } ] },
      name: { say: `"Name?" He thinks about it for a while, like nobody's asked him in years, then thumps his chest with a fist. "[npcname]." He thumps it again, harder. "[npcname]. Biggest on Perryn."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      wall: { say: `"Good wall." He nods at it, very serious. "Everybody puts it through. Little ones, big ones. I take a bit off the big ones." He grins. "More off the little ones. Every bit makes me bigger." Then he looks down at the front of you, measuring, and sniffs. [if cock]"Come back when it grows."[else]"Nothing there for me now. Shame."[/if]`, choices: [{ text: "Ask something else.", back: "hello" }] }
    } }
});
