// hunts: you fight whoever is wearing your old body (win_hunt / lose_hunt for every thief)
FS.scene("win_hunt", { text: `[placeholder: win scene, the thief wearing your old body]`, choices: [{ text: "Take your body back", fx: [{ k: "swapBack" }], next: "thief_swapback" }, { text: "Let it keep running" }] });

// hunt_offer: the take-your-body-back choice alone, chained after a convict's own win scene (huntScene in src/combat.js)
FS.scene("hunt_offer", { text: `Your old body is right there in front of you, and in no state to run.`, choices: [{ text: "Take your body back", fx: [{ k: "swapBack" }], next: "thief_swapback" }, { text: "Let it keep running" }] });

FS.scene("thief_swapback", { text: `[placeholder: you take your body back]` });

FS.scene("lose_hunt", { text: `[placeholder: loss scene, the thief in your old body. It takes coin]`, fx: [{ k: "coin", n: -10 }, { k: "mental", n: -8 }] });
