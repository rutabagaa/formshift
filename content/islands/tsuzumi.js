FS.island("tsuzumi", { name: "Tsuzumi Isle", short: "Tsuzumi",
    flavour: [`The lanterns {sway|bob|tilt} gently, though there's no wind at all.`, `A tanuki attendant passes with a tray of {drinks|pears|steamed buns}, and very politely does not look at you.`, { text: `The lanterns come on all at once, as if somebody had clapped their hands.`, tod: ["evening"] }, { text: `Steam hangs over the springs in the rain, and the lantern-light glows through it.`, weather: ["rain"] }, `From somewhere up on the veranda comes the clatter of dice, and a great roar of laughter.`],
    desc: `[placeholder: describe Tsuzumi Isle, Nuki's resort-casino. Yokai and spirit content lives here]`,
    lock: { cond: { flag: "found_tsuzumi" }, hidden: true, why: `[placeholder: you have not heard of such a place]` },   // hidden: not shown as a destination until discovered (an event with { k: "unlock" } finds it)
    arrive: `[placeholder: you arrive at Tsuzumi Isle]`,
    services: [] });   // Here lists live on each area. Island-wide entries would use everywhere: true here.

FS.note("nuki_guest", { at: "tsuzumi", text: "[placeholder] Nuki has written your name in his guest book." });

FS.note("scalefall_open", { at: "tsuzumi", text: "[placeholder] You know the way to Scalefall." });

FS.relieveWhere("tsuzumi", "You find a screened corner away from the lanterns and get your [hand] on yourself.");
