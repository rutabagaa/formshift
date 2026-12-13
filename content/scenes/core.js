FS.scene("escape", { text: `You get clear of the trouble, and you keep [pick]moving[|]walking[|]going[/pick] until you're sure it isn't following.` });

FS.scene("rest", { sys: true, text: `You sit and rest for a while.`, fx: [{ k: "hp", n: 4 }, { k: "mental", n: 1 }, { k: "lust", n: -4 }, { k: "clearDrain" }] });
