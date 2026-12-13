// [proposal] THE FEATHERED STRANGER: the game's rescuer, the Mysterious Stranger. Writer's draft (round 4). Dev owns the mechanic.
// Her name is NEVER given. Narration says "a feathered stranger", "the feathered stranger" or "the albatross-woman". She is mature, graceful, warm and unhurried; never patronising; a little endearing
// (she walks badly on land; she's brisk and a bit shy). She has no fixed place and appears at a bad end, ANY bad end (a failed check, or a give-in), if the gate allows.
// The scene is GENERIC: it must read right whether you were vored, turned into an object, hypnotised, permanently transformed, made a lackey or anything else, so it never has you standing, walking or
// holding her wing, and it never says how she gets you out. She NEVER mentions money. The coin simply goes missing; the last line says so ("a few coins lighter") and nobody explains it.
//
// HOW IT WORKS (engine, src/player.js badEnd; constants RESCUE_BASE): on ANY bad end she comes if you can pay. First rescue free, then 50, 100, 200... doubling with no cap;
// state.rescue = { uses, lastUsed }, uses falling one per in-game day. Can't pay: nobody comes, game over, load a save. Settings > no bad ends skips all of it.
// A bad end can name its own lead-in scene: FS.badEnd(id, { ..., rescue: "<scene id>" }); that scene (FS.strangerLine) shows the peril and runs on into her scene. No rescue field: her scene plays directly.
// The engine sets the flag stranger_paid when this rescue cost coin, so the scene's "a few coins lighter" line shows only then.

// The generic rescue scene. It works after ANY bad end: it names no place, and the event's own short line (before it) has already described the peril.
// FS.strangerScene(id, opts): opts.tail is an optional paragraph added after her scene (an event's own aftermath); opts.fx runs with it.
FS.strangerScene = function (id, opts) {
    opts = opts || {};
    FS.scene(id, {
        text: `[pick]A wind comes up out of nowhere, smelling of salt and clean linen, and something broad and pale comes down through it. A feathered stranger folds her long wings about her shoulders like a grey-white cloak and looks you over, perfectly calm. "There you are," she says. "Hold still for me. This won't take long."[|]The air shifts, with a rustle like a sail being furled, and a tall albatross-woman is just there, her long pale bill tipped to one side as she studies the situation. "Oh dear," she says, without any alarm at all. "Yes, I see. Let's get you out of this."[|]A long white edge of wing comes first, against the light, and then the rest of her: a feathered stranger in a sea-grey shawl, grave and unhurried, with the careful, flat-footed walk of someone who doesn't trust the ground. "Good, I'm not too late," she says. "Don't fret. I've done this before."[/pick][if flag:met_stranger] She doesn't seem surprised to see you again, only patient.[/if]

[pick]She doesn't ask how you got into this. She just gets to work, quiet and unhurried, murmuring to herself now and then, and whatever had hold of you loosens... and lets go. You couldn't say how she does it. You're not sure she could.[|]It doesn't take long. A feather's touch, a word you don't quite catch, a tug somewhere you can't point to... and then it's over, and you're out, and it already feels distant, like something that happened to somebody else.[|]She works without any fuss, humming a tuneless little hum under her breath, and the trouble you were in comes apart a piece at a time. She never says what it was. She never seems to need to know.[/pick]

[pick]She looks you over, head tilted, and nods. "There. That's better," she says, and her voice is kind. "I like people who go into places. I just prefer it when they come back out." She touches you once, lightly, then trips over her own feet as she turns, laughs at herself, and takes off... and she's gone.[|]She gives a small, satisfied nod. "You'll do," she says. "Look after yourself. I won't always be passing." She backs off a few steps, tangles her own feet, mutters something rude to the ground, and launches herself into the wind... and then it's only the wind.[|]At the end of it she stops, and lets go, as if she'd only just noticed she was holding on. "Well. That's that," she says, brisk and a little shy. She turns, heads off in her awkward flat-footed way, and the wind lifts her up and carries her out of sight.[/pick]

[if flag:stranger_paid][pick]You find yourself a few coins lighter.[|]You find yourself a few gold lighter.[/pick][/if]` + (opts.tail ? "\n\n" + opts.tail : ""),
        fx: [{ k: "flag", f: "met_stranger" }].concat(opts.fx || []) });
};
FS.strangerScene("stranger_rescue");

// An event's own rescue line: the peril, then the white shadow. It runs on into the stranger scene by itself (no Continue button).
FS.strangerLine = function (id, text, stranger, fx) {
    FS.scene(id, { text: text, fx: (fx || []).concat([{ k: "roll", list: [{ id: id + "_on", w: 1, next: stranger || "stranger_rescue" }] }]) });
};
