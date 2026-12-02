// Captain Roux, a pig-person hydroplane pilot. First meeting at sea.
// Flags: helped_roux (hid or warned him), reported_roux (told him you would report him).
// DEV: later, if helped_roux: a shortened voyage, a warning before a Crown patrol, and/or a sidegrade pair of aviator's goggles (Grace up, Might down, or a similar trade). The goggles item does not exist yet. Do not deal this card while reported_roux is set, and do not repeat the first-meeting offer once helped_roux is set.
FS.event("sea_roux", { r: "local", at: "sea", w: 1, cooldown: 24, cond: { notFlag: ["helped_roux", "reported_roux"] },
    blurb: "A crimson flying boat settles on the water.", title: "The Crimson Flying Boat", h: 1,
    text: `A little boat the colour of fresh paint comes down onto the water ahead of you, not sailing so much as settling, and the sea folds away from its floats in two clean lines. The engine cuts. A pig-person in a tidy flying-coat stands up in the cockpit, goggles pushed up into the pink of his brow, and one pale scar runs from the corner of his mouth into the white of his collar. He looks tired, and he looks polite, and he lifts two fingers from the rim in a small salute.
"Captain Roux," he says, as if you had already asked. "I'm sorry to trouble you. There's a Crown cutter nosing this lane, and I would rather it did not find me just now."[if sizegte:large] He has to tip his head well back to speak to you, and the little crimson boat looks suddenly very small beside your hull.[/if][if sizelte:small] He has to lean down a little to meet your eyes, and he does it without making a fuss of it.[/if]`,
    choices: [
      { text: "\"You can hide under my tarpaulin.\"", fx: [{ k: "flag", f: "helped_roux" }, { k: "xp", n: 8, key: "roux_hid", why: "hid Captain Roux from the cutter" }], next: "sea_roux_hide" },
      { text: "\"There's a Crown cutter not far back. Go low.\"", fx: [{ k: "flag", f: "helped_roux" }, { k: "xp", n: 8, key: "roux_warned", why: "warned Captain Roux about the cutter" }], next: "sea_roux_warn" },
      { text: "\"What's a boat like that doing in the air?\"", next: "sea_roux_ask" },
      { text: "\"I'll have to report you.\"", fx: [{ k: "flag", f: "reported_roux" }, { k: "rep", f: "crown", n: 2 }, { k: "coin", n: 6 }], next: "sea_roux_report" },
      { text: "Wave him off.", next: "sea_roux_wave" }
    ] });

FS.scene("sea_roux_hide", { text: `He looks at you for a long moment, as if he is weighing whether you mean it, and then he nods once. "That's kind." The crimson boat sidles in under your lee; he steps across, folds himself down under the tarpaulin with a surprising neatness for a man of his girth, and goes very still. You mind the tiller and do not look too obviously about. After a while a white Crown cutter slides along the far lane, too distant to hail, and when it is only a speck again he comes out, smooths his coat, and offers you that same small salute.
"I won't forget that," he says. "If we meet again, I hope I can be of use." He drops back into his own boat, the engine catches, and the little crimson thing runs along the water and then, quite calmly, lifts.` });

FS.scene("sea_roux_warn", { text: `He follows your gaze, and whatever he sees, or does not see, is enough. "Then I'll take the low road. Thank you." He settles his goggles, drops the nose of the little boat until the floats are almost kissing the swell, and skims away in a clean, quiet line, close enough to the water that a cutter's lookout would have to be lucky. Before he is gone he lifts two fingers again, and the crimson of the hull flashes once, like a bird turning, and then the sky has him.` });

FS.scene("sea_roux_ask", { text: `He almost smiles. "It is a boat first, and then it is a pair of wings." He taps the cowling with two knuckles, where a small mana-engine sits packed as neatly as a watch. "Once she is up, the wings take the weight, and I go where the weather lets me. It is not as unreasonable as it looks." He tips the goggles at you, polite and finished with the subject, and waits, still sitting in the open cockpit, for whatever else you mean to do about the cutter.`,
    choices: [
      { text: "\"You can hide under my tarpaulin.\"", fx: [{ k: "flag", f: "helped_roux" }, { k: "xp", n: 8, key: "roux_hid", why: "hid Captain Roux from the cutter" }], next: "sea_roux_hide" },
      { text: "\"There's a Crown cutter not far back. Go low.\"", fx: [{ k: "flag", f: "helped_roux" }, { k: "xp", n: 8, key: "roux_warned", why: "warned Captain Roux about the cutter" }], next: "sea_roux_warn" },
      { text: "\"I'll have to report you.\"", fx: [{ k: "flag", f: "reported_roux" }, { k: "rep", f: "crown", n: 2 }, { k: "coin", n: 6 }], next: "sea_roux_report" },
      { text: "Wave him off.", next: "sea_roux_wave" }
    ] });

FS.scene("sea_roux_report", { text: `He takes that without heat, and without surprise. "As you will." For a moment he only sits, looking at the line of the water as if it might offer a third choice, and then he settles his goggles, starts the engine, and turns the little crimson boat away. He does not look back, and he does not hurry in any way that would make a story of it; he is simply gone, a bright fleck on the horizon, and then not even that.` });

FS.scene("sea_roux_wave", { text: `He answers the wave with that same small salute, as if you had already done him a courtesy by not making more of it. The engine catches; the little crimson boat runs along the water and then, quite calmly, lifts, and he is a bright fleck heading away down the lane, and then he is only sky.` });
