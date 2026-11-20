// The retriever (placeholder text: Writer fills it in). Prose tags: see the npc file and docs/FORMATS.md (Gloryhole partners).
FS.dialogue("retriever", {
  talk: { label: "Talk to the retriever", start: "hello",
    nodes: {
      hello: { say: `"Hey! Hey, it's you!" His tail goes so hard his whole back end wags with it. "From the wall!" He leans in close and drops his voice, though not by much. [if flag:retriever_gave:pussy]"Gotta say, I'm getting a lot of use out of your [retrievertook]. A *lot.*" He grins and glances down at your crotch. "How's the pussy treating you? Puffy, and always wet, right? Best thing about being a bitch, if you ask me, and I'd know."[/if][if flag:retriever_gave:cock]"Hope you're enjoying that knot. Felt *amazing* going in, I'll tell you that for free." He pats the front of his shorts, where your old [retrievertook] is sitting now. "Fair trade, right?"[/if]`, again: `"Anything else? I've got all night!"`,
        choices: [
          { text: "\"So what's that wall all about?\"", next: "wall" },
          { text: "Leave.", next: "end" } ] },
      wall: { say: `"Best thing in the Underdock, that wall." He scratches behind one ear. "You never know what's coming through. Sometimes it's a little one, sometimes it's a big one, and sometimes it's a really nice one and you want to keep it for a bit." His tail thumps the piling. "So I keep it for a bit. Nobody's complained yet! Not much, anyway."`, choices: [{ text: "Ask something else.", back: "hello" }] }
    } }
});
