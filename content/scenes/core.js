FS.scene("escape", { text: `You get clear of the trouble, and you keep [pick]moving[|]walking[|]going[/pick] until you're sure it isn't following.` });

FS.scene("rest", { sys: true, text: `You find somewhere to sit and stay there a while, until your [legs] stop aching.`, fx: [{ k: "hp", n: 4 }, { k: "mental", n: 1 }, { k: "lust", n: -4 }, { k: "clearDrain" }] });
