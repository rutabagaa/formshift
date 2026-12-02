// A rare gold-sided jack flops into the boat. No cosmetic TF: cook is a meal (hp and mental); throw-back is a luck stat bump, since there is no luck status.
// DEV: no luck-buff status exists in STATUSES (only drunk, weak_knees, and the drain_* cap cuts). Used { k: "stat", s: "luck", n: 5 }, same pattern as the cracked egg on Scalefall.
FS.event("sea_golden_jack", { r: "unique", at: "sea",
    blurb: "A gold-sided fish flops into the boat.", title: "The Golden Jack", h: 1,
    text: `A jack with gold sides comes flashing over the gunwale and lands, [pick]flopping[|]slapping[|]bright and astonished[/pick], in the bottom of the boat. It is too pretty for a sensible catch; the light runs along it as if someone had laid gold leaf along a living fish and then sent it on its way.
Old sailors say a fish like this should go back. Others say it should go in the pan, and others still would take it to market and not ask questions.`,
    choices: [
      { text: "\"Back you go.\"", fx: [{ k: "stat", s: "luck", n: 5 }, { k: "xp", n: 5, key: "golden_jack_returned", why: "put the golden jack back" }], next: "sea_jack_back" },
      { text: "Cook it.", fx: [{ k: "hp", n: 20 }, { k: "mental", n: 8 }, { k: "xp", n: 3, key: "golden_jack_cooked", why: "cooked the golden jack" }], next: "sea_jack_cook" },
      { text: "\"You're coming to market with me.\"", fx: [{ k: "coin", n: 14 }], next: "sea_jack_sell" },
      { text: "Leave it where it is.", decline: true, next: "sea_jack_leave" }
    ] });

FS.scene("sea_jack_back", { text: `You lift it on your [hands] and tip it back over the side. It hangs a moment in the water, gold as a coin, and then it is gone, a bright streak fading into the green. Nothing announces itself; the wind does not change, and the sea does not part. All the same, something in the day seems to sit a little more kindly after that, as if you had put a small, shining thing back where it belonged.` });

FS.scene("sea_jack_cook", { text: `You make a small fire in the stove and cook it simply, and the jack comes out sweet and clean, without any of the oiliness you would expect of a fish so fine. You eat well, sitting with the tiller under your elbow, and when you are done the hunger has gone out of you, and your head feels clearer than it did. The gold of it does not linger on the tongue; it was only a very good meal, and that is plenty.` });

FS.scene("sea_jack_sell", { text: `You lay it in the shade, keep it damp with a cloth, and already know what it will fetch at the next harbour: a handsome price, and no questions if you can help it. The gold sides dull a little once it is still, as ordinary prizes do, but the coin will spend the same.` });

FS.scene("sea_jack_leave", { text: `You leave it where it is and mind the tiller. After a while it finds its own way back over the side, a last gold flash in the water, and the bottom of the boat is only wet boards again.` });
