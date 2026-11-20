// The Clydesdale (placeholder text: Writer fills it in). Prose tags: see the npc file and docs/FORMATS.md (Gloryhole partners).
FS.dialogue("clydesdale", {
  talk: { label: "Talk to the Clydesdale", start: "hello",
    nodes: {
      hello: { say: `He has to bend nearly double under the beams to get a look at you, and when he does, he takes his time about it, slow and pleased, all the way down and back up again. "[if afternoon]Afternoon[else]Evening[/if]." His voice is deep enough to feel in the planks. [if flag:clydesdale_gave:pussy]"Thought it was you. Your walk's different now." He nods down at your hips. "That's a mare's walk. Suits you." He shifts his weight, and the front of his trousers shifts with it. "Your [clydesdaletook] suits me, too, if you were wondering. Bit small. I don't mind."[/if][if flag:clydesdale_gave:cock]"Thought it was you. You're carrying heavier now." He nods down at your crotch, unbothered. "That'll be the horsecock. Takes a while to learn to walk with one. You'll get there." He shifts his weight. "Your [clydesdaletook]'s doing all right by me, if you were wondering."[/if]`, again: `"Something else?"`,
        choices: [
          { text: "\"What's that wall under the bridge for?\"", next: "wall" },
          { text: "Leave.", next: "end" } ] },
      wall: { say: `"The wall?" He scratches his chin, slow. "Been coming down here for years. I can't fit through the front door of most places in this town, so I take my company where it comes to me." He winks. "Bit of give and take, under that bridge. Mostly I give. Sometimes I take. Folk come back for more, more often than you'd think."`, choices: [{ text: "Ask something else.", back: "hello" }] }
    } }
});
