// Marrow, the Fishery forewoman (placeholder text: Writer fills it in).
FS.dialogue("marrow", {
  talk: { label: "Find the forewoman at the Fishery", start: "hello",
    nodes: {
      hello: { say: `"You want something, or are you just standing in my way?"[if stage:known] She sighs. "Oh, it's you. Go on, then."[/if]`, again: `"Well?"`,
        choices: [
          { text: "\"How does the Fishery run, then?\"", once: true, fx: [{ k: "affection", n: 2 }], next: "fishery" },
          { text: "\"What do you know about the Lantern Guild?\"", next: "guild" },
          { text: "\"What are the waters like round here?\"", next: "waters" },
          { text: "Leave.", next: "end" } ] },
      fishery: { say: `"Four crews, six boats, and every fish that comes into this port goes over my tables first. Seal-folk, mostly; a few otters." She grunts. "Hard work. Honest, though, which is more than you can say for most of this town."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      guild: { say: `"Thieves with lanterns, is what they are. They run the Underdock, and they think they run the docks too." She spits into the water. "Someone down there offers you work, count your fingers after."`, choices: [{ text: "Ask something else.", back: "hello" }] },
      waters: { say: `"Currents are strange round here. Close in, they behave themselves." She nods out past the end of the jetty. "Go too far out and they get funny. Boats get turned about, or pushed right back where they started. You'd want something better than a skiff for that."`, choices: [{ text: "Ask something else.", back: "hello" }] }
    } }
});
